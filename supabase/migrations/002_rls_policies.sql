-- ==============================================================================
-- 002_rls_policies.sql
-- Row Level Security (RLS) Policies for ApnaLoop
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listing_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.need_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exchange_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES
CREATE POLICY "Public profiles are viewable by everyone" 
    ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" 
    ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. CATEGORIES (Read-only for public, admin write)
CREATE POLICY "Categories are viewable by everyone" 
    ON public.categories FOR SELECT USING (true);

CREATE POLICY "Subcategories are viewable by everyone" 
    ON public.subcategories FOR SELECT USING (true);

-- 3. LISTINGS
CREATE POLICY "Active listings are viewable by everyone" 
    ON public.listings FOR SELECT 
    USING (status = 'ACTIVE' OR (auth.uid() = seller_id));

CREATE POLICY "Authenticated users can create listings" 
    ON public.listings FOR INSERT 
    WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their own listings" 
    ON public.listings FOR UPDATE 
    USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete their own listings" 
    ON public.listings FOR DELETE 
    USING (auth.uid() = seller_id);

-- 4. LISTING IMAGES
CREATE POLICY "Listing images are viewable by everyone" 
    ON public.listing_images FOR SELECT USING (true);

CREATE POLICY "Listing owners can manage listing images" 
    ON public.listing_images FOR ALL 
    USING (EXISTS (
        SELECT 1 FROM public.listings 
        WHERE listings.id = listing_images.listing_id 
        AND listings.seller_id = auth.uid()
    ));

-- 5. FAVORITES
CREATE POLICY "Users can view their own favorites" 
    ON public.favorites FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can add favorites" 
    ON public.favorites FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their favorites" 
    ON public.favorites FOR DELETE 
    USING (auth.uid() = user_id);

-- 6. AUCTIONS & BIDS
CREATE POLICY "Auctions are viewable by everyone" 
    ON public.auctions FOR SELECT USING (true);

CREATE POLICY "Listing owners can create auctions" 
    ON public.auctions FOR INSERT 
    WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Bids are viewable by everyone" 
    ON public.bids FOR SELECT USING (true);

-- Note: Bid insertion is strictly handled through the secure atomic RPC function place_bid_atomic()

-- 7. NEEDS & NEED RESPONSES
CREATE POLICY "Needs are viewable by everyone" 
    ON public.needs FOR SELECT USING (true);

CREATE POLICY "Authenticated users can post needs" 
    ON public.needs FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own needs" 
    ON public.needs FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Need responses viewable by requester and responder" 
    ON public.need_responses FOR SELECT 
    USING (
        auth.uid() = seller_id OR 
        EXISTS (
            SELECT 1 FROM public.needs 
            WHERE needs.id = need_responses.need_id 
            AND needs.user_id = auth.uid()
        )
    );

CREATE POLICY "Authenticated users can respond to needs" 
    ON public.need_responses FOR INSERT 
    WITH CHECK (auth.uid() = seller_id);

-- 8. EXCHANGE REQUESTS
CREATE POLICY "Exchange requests viewable by requester and listing owner" 
    ON public.exchange_requests FOR SELECT 
    USING (
        auth.uid() = requester_id OR 
        EXISTS (
            SELECT 1 FROM public.listings 
            WHERE listings.id = exchange_requests.listing_id 
            AND listings.seller_id = auth.uid()
        )
    );

CREATE POLICY "Users can create exchange requests" 
    ON public.exchange_requests FOR INSERT 
    WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Parties can update exchange requests" 
    ON public.exchange_requests FOR UPDATE 
    USING (
        auth.uid() = requester_id OR 
        EXISTS (
            SELECT 1 FROM public.listings 
            WHERE listings.id = exchange_requests.listing_id 
            AND listings.seller_id = auth.uid()
        )
    );

-- 9. CONVERSATIONS & MESSAGES
CREATE POLICY "Users can view conversations they participate in" 
    ON public.conversations FOR SELECT 
    USING (auth.uid() = participant1_id OR auth.uid() = participant2_id);

CREATE POLICY "Authenticated users can start conversations" 
    ON public.conversations FOR INSERT 
    WITH CHECK (auth.uid() = participant1_id OR auth.uid() = participant2_id);

CREATE POLICY "Participants can view conversation messages" 
    ON public.messages FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM public.conversations 
            WHERE conversations.id = messages.conversation_id 
            AND (conversations.participant1_id = auth.uid() OR conversations.participant2_id = auth.uid())
        )
    );

CREATE POLICY "Participants can send messages" 
    ON public.messages FOR INSERT 
    WITH CHECK (
        auth.uid() = sender_id AND
        EXISTS (
            SELECT 1 FROM public.conversations 
            WHERE conversations.id = messages.conversation_id 
            AND (conversations.participant1_id = auth.uid() OR conversations.participant2_id = auth.uid())
        )
    );

-- 10. REVIEWS
CREATE POLICY "Reviews are viewable by everyone" 
    ON public.reviews FOR SELECT USING (true);

CREATE POLICY "Authenticated users can post reviews" 
    ON public.reviews FOR INSERT 
    WITH CHECK (auth.uid() = reviewer_id);

-- 11. REPORTS
CREATE POLICY "Users can view their own filed reports" 
    ON public.reports FOR SELECT 
    USING (auth.uid() = reporter_id);

CREATE POLICY "Authenticated users can file reports" 
    ON public.reports FOR INSERT 
    WITH CHECK (auth.uid() = reporter_id);

-- 12. NOTIFICATIONS
CREATE POLICY "Users can view their own notifications" 
    ON public.notifications FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their notifications" 
    ON public.notifications FOR UPDATE 
    USING (auth.uid() = user_id);
