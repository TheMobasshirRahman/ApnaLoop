-- ==============================================================================
-- 006_auction_anti_sniping.sql
-- Extends the existing place_bid_atomic RPC (003_rpc_functions.sql) with
-- anti-sniping: a bid landing inside the final ANTI_SNIPE_WINDOW of an
-- auction pushes end_time forward by ANTI_SNIPE_EXTENSION, so a last-second
-- bid can always be answered instead of silently winning at the buzzer.
-- Same transaction, same FOR UPDATE row lock as before — this is an addition
-- to the existing validation, not a replacement of it.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.place_bid_atomic(
    p_auction_id UUID,
    p_bidder_id UUID,
    p_amount NUMERIC
)
RETURNS JSONB AS $$
DECLARE
    v_auction RECORD;
    v_min_valid_bid NUMERIC;
    v_anti_snipe_window CONSTANT INTERVAL := INTERVAL '2 minutes';
    v_anti_snipe_extension CONSTANT INTERVAL := INTERVAL '2 minutes';
    v_new_end_time TIMESTAMPTZ;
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

    -- Anti-sniping: if this bid lands inside the closing window, push the
    -- close time out so the auction can't end mid-bidding-war.
    IF v_auction.end_time - NOW() < v_anti_snipe_window THEN
        v_new_end_time := NOW() + v_anti_snipe_extension;
    ELSE
        v_new_end_time := v_auction.end_time;
    END IF;

    -- Insert immutable bid record
    INSERT INTO public.bids (auction_id, bidder_id, amount)
    VALUES (p_auction_id, p_bidder_id, p_amount);

    -- Update auction current price, winner, and (possibly) extended end_time
    UPDATE public.auctions
    SET current_price = p_amount,
        winner_id = p_bidder_id,
        bid_count = bid_count + 1,
        end_time = v_new_end_time,
        updated_at = NOW()
    WHERE id = p_auction_id;

    -- Sync parent listing price
    UPDATE public.listings
    SET price = p_amount,
        updated_at = NOW()
    WHERE id = v_auction.listing_id;

    -- Notify the previous highest bidder if there was one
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
        'bid_count', v_auction.bid_count + 1,
        'end_time', v_new_end_time,
        'extended', v_new_end_time <> v_auction.end_time
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
