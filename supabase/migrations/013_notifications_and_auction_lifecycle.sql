-- ==============================================================================
-- 013_notifications_and_auction_lifecycle.sql
--
-- IMPORTANT — run the next line BY ITSELF first (select it, run, then run the
-- rest of this file separately). Postgres cannot use a brand-new enum value
-- in the same transaction/script that added it, and the Supabase SQL editor
-- runs a pasted script as one implicit transaction.
-- ==============================================================================

ALTER TYPE notification_type_enum ADD VALUE IF NOT EXISTS 'AUCTION_ENDING_SOON';

-- ==============================================================================
-- Run everything below this line AFTER the ALTER TYPE above has been
-- committed on its own.
-- ==============================================================================

-- Notification: new message → the OTHER participant (not the sender).
CREATE OR REPLACE FUNCTION public.notify_new_message()
RETURNS TRIGGER AS $$
DECLARE
    v_conversation RECORD;
    v_recipient_id UUID;
    v_sender_name TEXT;
BEGIN
    SELECT * INTO v_conversation FROM public.conversations WHERE id = NEW.conversation_id;
    v_recipient_id := CASE WHEN v_conversation.participant1_id = NEW.sender_id
                           THEN v_conversation.participant2_id ELSE v_conversation.participant1_id END;
    SELECT full_name INTO v_sender_name FROM public.profiles WHERE id = NEW.sender_id;

    INSERT INTO public.notifications (user_id, type, title, body, link_url)
    VALUES (
        v_recipient_id,
        'NEW_MESSAGE',
        'New message from ' || COALESCE(v_sender_name, 'a neighbor'),
        LEFT(NEW.message_text, 140),
        '/chat?convId=' || NEW.conversation_id
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_message_notify ON public.messages;
CREATE TRIGGER on_message_notify
AFTER INSERT ON public.messages
FOR EACH ROW EXECUTE FUNCTION public.notify_new_message();

-- Notification: exchange offer → the listing's seller.
CREATE OR REPLACE FUNCTION public.notify_exchange_offer()
RETURNS TRIGGER AS $$
DECLARE
    v_seller_id UUID;
    v_listing_title TEXT;
    v_requester_name TEXT;
BEGIN
    SELECT seller_id, title INTO v_seller_id, v_listing_title FROM public.listings WHERE id = NEW.listing_id;
    SELECT full_name INTO v_requester_name FROM public.profiles WHERE id = NEW.requester_id;

    INSERT INTO public.notifications (user_id, type, title, body, link_url)
    VALUES (
        v_seller_id,
        'EXCHANGE_OFFER',
        'New swap proposal on "' || v_listing_title || '"',
        COALESCE(v_requester_name, 'A neighbor') || ' offered: ' || LEFT(NEW.offered_item_description, 140),
        '/listings/' || NEW.listing_id
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_exchange_request_notify ON public.exchange_requests;
CREATE TRIGGER on_exchange_request_notify
AFTER INSERT ON public.exchange_requests
FOR EACH ROW EXECUTE FUNCTION public.notify_exchange_offer();

-- Notification: need response → the need's owner.
CREATE OR REPLACE FUNCTION public.notify_need_response()
RETURNS TRIGGER AS $$
DECLARE
    v_need_owner UUID;
    v_need_title TEXT;
    v_seller_name TEXT;
BEGIN
    SELECT user_id, title INTO v_need_owner, v_need_title FROM public.needs WHERE id = NEW.need_id;
    SELECT full_name INTO v_seller_name FROM public.profiles WHERE id = NEW.seller_id;

    INSERT INTO public.notifications (user_id, type, title, body, link_url)
    VALUES (
        v_need_owner,
        'NEED_RESPONSE',
        'Someone can help with "' || v_need_title || '"',
        COALESCE(v_seller_name, 'A neighbor') || ': ' || LEFT(NEW.message, 140),
        '/needs'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_need_response_notify ON public.need_responses;
CREATE TRIGGER on_need_response_notify
AFTER INSERT ON public.need_responses
FOR EACH ROW EXECUTE FUNCTION public.notify_need_response();

-- Notification: review received.
CREATE OR REPLACE FUNCTION public.notify_review_received()
RETURNS TRIGGER AS $$
DECLARE
    v_reviewer_name TEXT;
BEGIN
    SELECT full_name INTO v_reviewer_name FROM public.profiles WHERE id = NEW.reviewer_id;
    INSERT INTO public.notifications (user_id, type, title, body, link_url)
    VALUES (
        NEW.reviewee_id,
        'REVIEW_RECEIVED',
        'You received a ' || NEW.rating || '-star review',
        COALESCE(v_reviewer_name, 'A neighbor') || ' left you a review.',
        '/profile'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_review_notify ON public.reviews;
CREATE TRIGGER on_review_notify
AFTER INSERT ON public.reviews
FOR EACH ROW EXECUTE FUNCTION public.notify_review_received();

-- Auction lifecycle sweep. Two jobs in one function:
--   1. "Ending soon" notice to the current highest bidder, fired once per
--      auction (ending_soon_notified guards against repeat spam every minute).
--   2. Actually closing auctions whose end_time has passed — without this,
--      an auction nobody re-bids on near the close time would stay ACTIVE
--      forever, its listing would never become SOLD/EXPIRED, and
--      can_review() could never treat it as a completed transaction.
ALTER TABLE public.auctions ADD COLUMN IF NOT EXISTS ending_soon_notified BOOLEAN NOT NULL DEFAULT FALSE;

CREATE OR REPLACE FUNCTION public.sweep_auctions()
RETURNS void AS $$
BEGIN
    INSERT INTO public.notifications (user_id, type, title, body, link_url)
    SELECT a.winner_id, 'AUCTION_ENDING_SOON', 'Auction ending soon!',
           'An auction you are bidding on ends in under 10 minutes.',
           '/auctions/' || a.id
    FROM public.auctions a
    WHERE a.status = 'ACTIVE'
      AND a.winner_id IS NOT NULL
      AND a.ending_soon_notified = FALSE
      AND a.end_time <= NOW() + INTERVAL '10 minutes'
      AND a.end_time > NOW();

    UPDATE public.auctions
    SET ending_soon_notified = TRUE
    WHERE status = 'ACTIVE'
      AND ending_soon_notified = FALSE
      AND end_time <= NOW() + INTERVAL '10 minutes'
      AND end_time > NOW();

    INSERT INTO public.notifications (user_id, type, title, body, link_url)
    SELECT a.winner_id, 'AUCTION_WON', 'You won the auction!',
           'Congratulations — you won an auction at ₹' || a.current_price,
           '/auctions/' || a.id
    FROM public.auctions a
    WHERE a.status = 'ACTIVE'
      AND a.end_time <= NOW()
      AND a.winner_id IS NOT NULL;

    UPDATE public.listings l
    SET status = 'SOLD', updated_at = NOW()
    FROM public.auctions a
    WHERE a.listing_id = l.id
      AND a.status = 'ACTIVE'
      AND a.end_time <= NOW()
      AND a.winner_id IS NOT NULL;

    UPDATE public.listings l
    SET status = 'EXPIRED', updated_at = NOW()
    FROM public.auctions a
    WHERE a.listing_id = l.id
      AND a.status = 'ACTIVE'
      AND a.end_time <= NOW()
      AND a.winner_id IS NULL;

    UPDATE public.auctions
    SET status = 'ENDED', updated_at = NOW()
    WHERE status = 'ACTIVE'
      AND end_time <= NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Schedule the sweep every minute via pg_cron. Guarded on both the extension
-- existing and the job not already being scheduled (safe to re-run). If
-- pg_cron isn't enabled on your project, enable it once under
-- Database → Extensions, then re-run just this DO block.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
        IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'sweep_auctions_every_minute') THEN
            PERFORM cron.schedule('sweep_auctions_every_minute', '* * * * *', 'SELECT public.sweep_auctions();');
        END IF;
    END IF;
END $$;
