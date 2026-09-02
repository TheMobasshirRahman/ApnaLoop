-- ==============================================================================
-- 016_caller_identity_guards.sql
--
-- Closes a privilege-escalation hole in the two functions the application
-- calls as RPCs, and answers linter 0029 for both.
--
-- Both are SECURITY DEFINER (so they bypass RLS) and both take a user id as a
-- PARAMETER, but neither checked that the id belonged to the caller. Any
-- signed-in user could therefore act as any other user by passing a different
-- UUID:
--
--   place_bid_atomic(auction, <victim id>, 500)
--       -> recorded a real bid under the victim's name and set them as
--          winner_id. It also defeated the function's own self-bidding check:
--          a seller could shill-bid their own auction through a third party's
--          id. Reproduced against this schema before the fix.
--
--   can_review(<any a>, <any b>, listing)
--       -> let a signed-in user probe whether two arbitrary strangers had
--          completed a sale, swap or auction together. Read-only, so no write
--          escalation (the reviews INSERT policy is the real gate), but it
--          leaked private transaction relationships.
--
-- Revoking EXECUTE is not an option: these are the app's only two RPCs
-- (auctions.service.ts, reviews.service.ts). SECURITY INVOKER is not an option
-- for place_bid_atomic either -- it must write bids, auctions, listings and
-- notifications in one locked transaction. The correct fix is to stop trusting
-- the parameter, which is what a SECURITY DEFINER function must never do.
--
-- The guard compares the argument to auth.uid(), matching the auth.uid()
-- pattern already used throughout the RLS policies in 002 and 011. The exemption
-- is keyed on auth.role() (the JWT claim), NOT on current_user: inside a
-- SECURITY DEFINER body current_user is the function OWNER, not the caller, so a
-- current_user check silently never fires. Service and
-- admin callers presenting a service_role JWT stay exempt. Signatures are unchanged, so no client change is required -- the app
-- already passes the current user's own id in both cases.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.place_bid_atomic(p_auction_id uuid, p_bidder_id uuid, p_amount numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
    v_auction RECORD;
    v_min_valid_bid NUMERIC;
    v_anti_snipe_window CONSTANT INTERVAL := INTERVAL '2 minutes';
    v_anti_snipe_extension CONSTANT INTERVAL := INTERVAL '2 minutes';
    v_new_end_time TIMESTAMPTZ;
BEGIN
    -- Caller identity guard: never trust a caller-supplied user id in a
    -- SECURITY DEFINER body. Returns the function's normal failure shape so the
    -- UI surfaces it like any other rejected bid.
    IF coalesce(auth.role(), '') <> 'service_role'
       AND auth.uid() IS DISTINCT FROM p_bidder_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'You can only place bids as yourself.');
    END IF;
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
$function$;

CREATE OR REPLACE FUNCTION public.can_review(p_reviewer_id uuid, p_reviewee_id uuid, p_listing_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
    v_listing RECORD;
BEGIN
    -- Caller identity guard: only let a user ask about their own eligibility,
    -- so this cannot be used to probe strangers' transaction history.
    IF coalesce(auth.role(), '') <> 'service_role'
       AND auth.uid() IS DISTINCT FROM p_reviewer_id THEN
        RETURN FALSE;
    END IF;
    IF p_reviewer_id = p_reviewee_id THEN
        RETURN FALSE;
    END IF;

    SELECT * INTO v_listing FROM public.listings WHERE id = p_listing_id;
    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    -- Direct sale: seller explicitly marked this listing completed with this user.
    IF v_listing.completed_with_user_id IS NOT NULL AND (
        (v_listing.seller_id = p_reviewer_id AND v_listing.completed_with_user_id = p_reviewee_id) OR
        (v_listing.seller_id = p_reviewee_id AND v_listing.completed_with_user_id = p_reviewer_id)
    ) THEN
        RETURN TRUE;
    END IF;

    -- Exchange: a COMPLETED exchange_request between exactly these two on this listing.
    IF EXISTS (
        SELECT 1 FROM public.exchange_requests er
        WHERE er.listing_id = p_listing_id
        AND er.status = 'COMPLETED'
        AND (
            (er.requester_id = p_reviewer_id AND v_listing.seller_id = p_reviewee_id) OR
            (er.requester_id = p_reviewee_id AND v_listing.seller_id = p_reviewer_id)
        )
    ) THEN
        RETURN TRUE;
    END IF;

    -- Auction: the recorded winner and the seller of an ended auction.
    -- (auctions.status is swept to ENDED by the cron job in migration 013 —
    -- without that sweep, a naturally-expired auction nobody re-bid on would
    -- stay ACTIVE forever and never become reviewable.)
    IF EXISTS (
        SELECT 1 FROM public.auctions a
        WHERE a.listing_id = p_listing_id
        AND a.status = 'ENDED'
        AND a.winner_id IS NOT NULL
        AND (
            (a.winner_id = p_reviewer_id AND a.seller_id = p_reviewee_id) OR
            (a.winner_id = p_reviewee_id AND a.seller_id = p_reviewer_id)
        )
    ) THEN
        RETURN TRUE;
    END IF;

    RETURN FALSE;
END;
$function$;

