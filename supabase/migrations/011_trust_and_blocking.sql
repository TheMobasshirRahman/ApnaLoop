-- ==============================================================================
-- 011_trust_and_blocking.sql
-- Phone verification badge, user blocking, admin visibility on reports, and
-- gated reviews (only after a recorded completed transaction).
-- ==============================================================================

-- 1. Phone verification badge — synced from auth.users, never client-settable.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN NOT NULL DEFAULT FALSE;

CREATE OR REPLACE FUNCTION public.sync_phone_verified()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.profiles
    SET phone_verified = (NEW.phone_confirmed_at IS NOT NULL)
    WHERE id = NEW.id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_phone_verified ON auth.users;
CREATE TRIGGER on_auth_user_phone_verified
AFTER INSERT OR UPDATE OF phone_confirmed_at ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.sync_phone_verified();

-- 2. Blocking
CREATE TABLE IF NOT EXISTS public.user_blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    blocked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(blocker_id, blocked_id),
    CHECK (blocker_id <> blocked_id)
);

ALTER TABLE public.user_blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own blocks" ON public.user_blocks
    FOR SELECT USING (auth.uid() = blocker_id);

CREATE POLICY "Users can create their own blocks" ON public.user_blocks
    FOR INSERT WITH CHECK (auth.uid() = blocker_id);

CREATE POLICY "Users can remove their own blocks" ON public.user_blocks
    FOR DELETE USING (auth.uid() = blocker_id);

CREATE INDEX IF NOT EXISTS idx_user_blocks_blocker ON public.user_blocks(blocker_id);
CREATE INDEX IF NOT EXISTS idx_user_blocks_blocked ON public.user_blocks(blocked_id);

-- Block-aware messaging: replaces the Phase 0 INSERT policy — same
-- participant check, plus neither party may message the other if either has
-- blocked the other. Enforced here (DB), not just hidden client-side.
DROP POLICY IF EXISTS "Participants can send messages" ON public.messages;
CREATE POLICY "Participants can send messages"
    ON public.messages FOR INSERT
    WITH CHECK (
        auth.uid() = sender_id AND
        EXISTS (
            SELECT 1 FROM public.conversations
            WHERE conversations.id = messages.conversation_id
            AND (conversations.participant1_id = auth.uid() OR conversations.participant2_id = auth.uid())
        )
        AND NOT EXISTS (
            SELECT 1 FROM public.conversations c
            JOIN public.user_blocks b ON (
                (b.blocker_id = c.participant1_id AND b.blocked_id = c.participant2_id) OR
                (b.blocker_id = c.participant2_id AND b.blocked_id = c.participant1_id)
            )
            WHERE c.id = messages.conversation_id
        )
    );

-- 3. Admin visibility on reports (Phase 0's 002 migration only let the
-- reporter see their own report — the moderation queue needs an admin-wide read/update).
CREATE POLICY "Admins can view all reports" ON public.reports
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

CREATE POLICY "Admins can update reports" ON public.reports
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- 4. Gated reviews — only after a recorded completed transaction.
-- SELL listings have no buyer record today, so sellers get a way to mark one:
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS completed_with_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;
-- (Writing this column is already covered by the existing Phase 0 policy
-- "Sellers can update their own listings" — USING (auth.uid() = seller_id) —
-- no new listings policy needed.)

CREATE OR REPLACE FUNCTION public.can_review(p_reviewer_id UUID, p_reviewee_id UUID, p_listing_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_listing RECORD;
BEGIN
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
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

DROP POLICY IF EXISTS "Authenticated users can post reviews" ON public.reviews;
CREATE POLICY "Only completed-transaction counterparts can review"
    ON public.reviews FOR INSERT
    WITH CHECK (
        auth.uid() = reviewer_id
        AND public.can_review(reviewer_id, reviewee_id, listing_id)
    );
