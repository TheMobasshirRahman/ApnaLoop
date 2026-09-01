-- ==============================================================================
-- 014_rate_limits.sql
-- Per-user abuse limits enforced as BEFORE INSERT triggers — these run
-- regardless of whether the insert came from the browser client or through
-- the place_bid_atomic RPC, so they can't be bypassed from devtools.
-- ==============================================================================

-- Listings: cap active catalog size and daily posting burst.
CREATE OR REPLACE FUNCTION public.enforce_listing_rate_limit()
RETURNS TRIGGER AS $$
DECLARE
    v_active_count INT;
    v_recent_count INT;
BEGIN
    SELECT COUNT(*) INTO v_active_count FROM public.listings WHERE seller_id = NEW.seller_id AND status = 'ACTIVE';
    IF v_active_count >= 20 THEN
        RAISE EXCEPTION 'You have reached the limit of 20 active listings. Close or sell an existing listing before posting a new one.';
    END IF;

    SELECT COUNT(*) INTO v_recent_count FROM public.listings WHERE seller_id = NEW.seller_id AND created_at > NOW() - INTERVAL '24 hours';
    IF v_recent_count >= 10 THEN
        RAISE EXCEPTION 'You have posted the maximum of 10 listings in the last 24 hours. Please try again later.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_listing_rate_limit ON public.listings;
CREATE TRIGGER on_listing_rate_limit
BEFORE INSERT ON public.listings
FOR EACH ROW EXECUTE FUNCTION public.enforce_listing_rate_limit();

-- Messages: generous enough for a real conversation, tight enough to stop flooding.
CREATE OR REPLACE FUNCTION public.enforce_message_rate_limit()
RETURNS TRIGGER AS $$
DECLARE
    v_recent_count INT;
BEGIN
    SELECT COUNT(*) INTO v_recent_count FROM public.messages WHERE sender_id = NEW.sender_id AND created_at > NOW() - INTERVAL '10 minutes';
    IF v_recent_count >= 60 THEN
        RAISE EXCEPTION 'You are sending messages too quickly. Please wait a few minutes and try again.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_message_rate_limit ON public.messages;
CREATE TRIGGER on_message_rate_limit
BEFORE INSERT ON public.messages
FOR EACH ROW EXECUTE FUNCTION public.enforce_message_rate_limit();

-- Bids: generous enough for a legitimate last-minute bidding war, tight enough to stop bots.
CREATE OR REPLACE FUNCTION public.enforce_bid_rate_limit()
RETURNS TRIGGER AS $$
DECLARE
    v_recent_count INT;
BEGIN
    SELECT COUNT(*) INTO v_recent_count FROM public.bids WHERE bidder_id = NEW.bidder_id AND created_at > NOW() - INTERVAL '5 minutes';
    IF v_recent_count >= 30 THEN
        RAISE EXCEPTION 'You are bidding too quickly. Please wait a few minutes and try again.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_bid_rate_limit ON public.bids;
CREATE TRIGGER on_bid_rate_limit
BEFORE INSERT ON public.bids
FOR EACH ROW EXECUTE FUNCTION public.enforce_bid_rate_limit();
