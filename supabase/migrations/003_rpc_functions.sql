-- ==============================================================================
-- 003_rpc_functions.sql
-- Atomic Stored Procedures & Triggers for ApnaLoop
-- ==============================================================================

-- 1. Automatic Profile Provisioning on User Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'Neighbor ' || SUBSTRING(NEW.id::text, 1, 6)),
        NEW.raw_user_meta_data->>'avatar_url'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 2. Atomic Bid Placement RPC
-- Prevents race conditions, checks minimum increments, prevents self-bidding
CREATE OR REPLACE FUNCTION public.place_bid_atomic(
    p_auction_id UUID,
    p_bidder_id UUID,
    p_amount NUMERIC
)
RETURNS JSONB AS $$
DECLARE
    v_auction RECORD;
    v_min_valid_bid NUMERIC;
BEGIN
    -- Acquire exclusive row lock on auction
    SELECT * INTO v_auction
    FROM public.auctions
    WHERE id = p_auction_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Auction not found');
    END IF;

    -- Validate status & expiry
    IF v_auction.status != 'ACTIVE' THEN
        RETURN jsonb_build_object('success', false, 'error', 'This auction is no longer active');
    END IF;

    IF NOW() > v_auction.end_time THEN
        UPDATE public.auctions SET status = 'ENDED' WHERE id = p_auction_id;
        RETURN jsonb_build_object('success', false, 'error', 'This auction has already ended');
    END IF;

    -- Prevent self-bidding
    IF v_auction.seller_id = p_bidder_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'Sellers are not permitted to bid on their own listings');
    END IF;

    -- Compute minimum valid bid
    IF v_auction.bid_count = 0 THEN
        v_min_valid_bid := v_auction.starting_price;
    ELSE
        v_min_valid_bid := v_auction.current_price + v_auction.min_bid_increment;
    END IF;

    IF p_amount < v_min_valid_bid THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Bid must be at least ₹' || v_min_valid_bid
        );
    END IF;

    -- Insert immutable bid record
    INSERT INTO public.bids (auction_id, bidder_id, amount)
    VALUES (p_auction_id, p_bidder_id, p_amount);

    -- Update auction current price and winner
    UPDATE public.auctions
    SET current_price = p_amount,
        winner_id = p_bidder_id,
        bid_count = bid_count + 1,
        updated_at = NOW()
    WHERE id = p_auction_id;

    -- Sync parent listing price
    UPDATE public.listings
    SET price = p_amount,
        updated_at = NOW()
    WHERE id = v_auction.listing_id;

    -- Create notification for previous highest bidder if exists
    IF v_auction.winner_id IS NOT NULL AND v_auction.winner_id != p_bidder_id THEN
        INSERT INTO public.notifications (user_id, type, title, body, link_url)
        VALUES (
            v_auction.winner_id,
            'BID_OUTBID',
            'You have been outbid!',
            'Someone placed a higher bid of ₹' || p_amount || ' on an auction you participated in.',
            '/auctions/' || p_auction_id
        );
    END IF;

    RETURN jsonb_build_object(
        'success', true, 
        'new_price', p_amount,
        'bid_count', v_auction.bid_count + 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 3. Haversine Distance Calculation Function
CREATE OR REPLACE FUNCTION public.calculate_distance_km(
    lat1 DOUBLE PRECISION,
    lon1 DOUBLE PRECISION,
    lat2 DOUBLE PRECISION,
    lon2 DOUBLE PRECISION
)
RETURNS DOUBLE PRECISION AS $$
DECLARE
    r DOUBLE PRECISION := 6371; -- Earth's mean radius in km
    dlat DOUBLE PRECISION;
    dlon DOUBLE PRECISION;
    a DOUBLE PRECISION;
    c DOUBLE PRECISION;
BEGIN
    dlat := RADIANS(lat2 - lat1);
    dlon := RADIANS(lon2 - lon1);
    a := SIN(dlat / 2)^2 + COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * SIN(dlon / 2)^2;
    c := 2 * ASIN(SQRT(a));
    RETURN ROUND((r * c)::numeric, 2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;


-- 4. Reputation & Rating Updater Function
CREATE OR REPLACE FUNCTION public.update_profile_rating()
RETURNS TRIGGER AS $$
DECLARE
    v_avg NUMERIC(3,2);
    v_count INT;
BEGIN
    SELECT COALESCE(AVG(rating), 5.00), COUNT(*)
    INTO v_avg, v_count
    FROM public.reviews
    WHERE reviewee_id = NEW.reviewee_id;

    UPDATE public.profiles
    SET rating_avg = v_avg,
        rating_count = v_count,
        updated_at = NOW()
    WHERE id = NEW.reviewee_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_review_created ON public.reviews;
CREATE TRIGGER on_review_created
AFTER INSERT OR UPDATE ON public.reviews
FOR EACH ROW EXECUTE FUNCTION public.update_profile_rating();
