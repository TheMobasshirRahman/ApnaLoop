# DATABASE SCHEMA & MIGRATIONS — APNALOOP

**Engine**: PostgreSQL 15+ (Supabase)  
**Extensions**: `uuid-ossp`, `pgcrypto`, `pg_trgm`

---

## 1. Entity Relationship Overview

```mermaid
erDiagram
    USERS ||--o| PROFILES : "1-to-1 profile"
    PROFILES ||--o{ LISTINGS : "owns"
    CATEGORIES ||--o{ SUBCATEGORIES : "has"
    CATEGORIES ||--o{ LISTINGS : "classifies"
    SUBCATEGORIES ||--o{ LISTINGS : "sub-classifies"
    LISTINGS ||--o{ LISTING_IMAGES : "has media"
    LISTINGS ||--o{ FAVORITES : "favorited by"
    LISTINGS ||--o| AUCTIONS : "auction details"
    AUCTIONS ||--o{ BIDS : "receives"
    PROFILES ||--o{ BIDS : "places"
    PROFILES ||--o{ NEEDS : "creates"
    NEEDS ||--o{ NEED_RESPONSES : "receives offers"
    LISTINGS ||--o{ EXCHANGE_REQUESTS : "target listing"
    PROFILES ||--o{ CONVERSATIONS : "participates in"
    CONVERSATIONS ||--o{ MESSAGES : "contains"
    PROFILES ||--o{ REVIEWS : "reviews & reviewed"
    PROFILES ||--o{ REPORTS : "files reports"
    PROFILES ||--o{ NOTIFICATIONS : "receives"
```

---

## 2. PostgreSQL DDL Schema

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 1. PROFILES (Extends Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    bio TEXT,
    phone_number TEXT,
    preferred_language VARCHAR(5) DEFAULT 'en', -- 'en', 'hi', etc.
    city TEXT DEFAULT 'Greater Noida',
    neighborhood TEXT DEFAULT 'Knowledge Park',
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    rating_avg NUMERIC(3,2) DEFAULT 5.00,
    rating_count INT DEFAULT 0,
    transaction_count INT DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CATEGORIES & SUBCATEGORIES
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_en TEXT NOT NULL UNIQUE,
    name_hi TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    icon_name TEXT NOT NULL,
    display_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.subcategories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
    name_en TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    slug TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(category_id, slug)
);

-- 3. LISTINGS
CREATE TYPE listing_type_enum AS ENUM ('SELL', 'EXCHANGE', 'AUCTION');
CREATE TYPE listing_status_enum AS ENUM ('ACTIVE', 'SOLD', 'EXCHANGED', 'EXPIRED', 'DELETED', 'UNDER_REVIEW');
CREATE TYPE item_condition_enum AS ENUM ('NEW', 'LIKE_NEW', 'USED_GOOD', 'USED_FAIR', 'REFURBISHED');

CREATE TABLE public.listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category_id UUID NOT NULL REFERENCES public.categories(id),
    subcategory_id UUID REFERENCES public.subcategories(id),
    listing_type listing_type_enum NOT NULL DEFAULT 'SELL',
    price NUMERIC(12,2) DEFAULT 0.00,
    is_negotiable BOOLEAN DEFAULT TRUE,
    condition item_condition_enum NOT NULL DEFAULT 'USED_GOOD',
    status listing_status_enum NOT NULL DEFAULT 'ACTIVE',
    
    -- Exchange metadata
    has_item_description TEXT,
    wants_item_description TEXT,
    
    -- Location & Privacy
    city TEXT NOT NULL DEFAULT 'Greater Noida',
    neighborhood TEXT NOT NULL DEFAULT 'Knowledge Park',
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    
    view_count INT DEFAULT 0,
    favorite_count INT DEFAULT 0,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. LISTING IMAGES
CREATE TABLE public.listing_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. FAVORITES
CREATE TABLE public.favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, listing_id)
);

-- 6. AUCTIONS & BIDS
CREATE TYPE auction_status_enum AS ENUM ('ACTIVE', 'ENDED', 'CANCELLED');

CREATE TABLE public.auctions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL UNIQUE REFERENCES public.listings(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    starting_price NUMERIC(12,2) NOT NULL CHECK (starting_price > 0),
    current_price NUMERIC(12,2) NOT NULL CHECK (current_price >= starting_price),
    min_bid_increment NUMERIC(12,2) NOT NULL DEFAULT 50.00 CHECK (min_bid_increment > 0),
    start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_time TIMESTAMPTZ NOT NULL,
    status auction_status_enum NOT NULL DEFAULT 'ACTIVE',
    winner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    bid_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.bids (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auction_id UUID NOT NULL REFERENCES public.auctions(id) ON DELETE CASCADE,
    bidder_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount NUMERIC(12,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. "I NEED" BOARD
CREATE TYPE need_status_enum AS ENUM ('OPEN', 'FULFILLED', 'EXPIRED', 'CANCELLED');

CREATE TABLE public.needs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category_id UUID NOT NULL REFERENCES public.categories(id),
    max_budget NUMERIC(12,2),
    city TEXT NOT NULL DEFAULT 'Greater Noida',
    neighborhood TEXT NOT NULL DEFAULT 'Knowledge Park',
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    radius_km INT DEFAULT 5,
    status need_status_enum NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.need_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    need_id UUID NOT NULL REFERENCES public.needs(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
    offer_price NUMERIC(12,2),
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. EXCHANGE REQUESTS
CREATE TYPE exchange_status_enum AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED');

CREATE TABLE public.exchange_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    offered_listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
    offered_item_description TEXT NOT NULL,
    status exchange_status_enum NOT NULL DEFAULT 'PENDING',
    requester_confirmed BOOLEAN DEFAULT FALSE,
    owner_confirmed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. CONVERSATIONS & MESSAGES
CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
    participant1_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    participant2_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    last_message_text TEXT,
    last_message_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(participant1_id, participant2_id, listing_id)
);

CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    message_text TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. REVIEWS & RATINGS
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(reviewer_id, reviewee_id, listing_id)
);

-- 11. REPORTS & MODERATION
CREATE TYPE report_reason_enum AS ENUM ('SCAM', 'FAKE_PRODUCT', 'OFFENSIVE_CONTENT', 'SPAM', 'PROHIBITED_ITEM', 'SUSPICIOUS_BEHAVIOR', 'OTHER');
CREATE TYPE report_status_enum AS ENUM ('PENDING', 'REVIEWED', 'ACTION_TAKEN', 'DISMISSED');

CREATE TABLE public.reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_type VARCHAR(20) NOT NULL, -- 'listing', 'user', 'message'
    target_id UUID NOT NULL,
    reason report_reason_enum NOT NULL,
    details TEXT,
    status report_status_enum NOT NULL DEFAULT 'PENDING',
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. NOTIFICATIONS
CREATE TYPE notification_type_enum AS ENUM ('BID_OUTBID', 'AUCTION_WON', 'EXCHANGE_OFFER', 'NEED_RESPONSE', 'NEW_MESSAGE', 'REVIEW_RECEIVED', 'SYSTEM');

CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type notification_type_enum NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    link_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 3. Atomic Database Functions & Triggers

### A. Automatic Profile Provisioning Trigger
```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'Neighbor ' || SUBSTRING(NEW.id::text, 1, 6)),
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### B. Atomic Bid Placement RPC
```sql
CREATE OR REPLACE FUNCTION public.place_bid_atomic(
    p_auction_id UUID,
    p_bidder_id UUID,
    p_amount NUMERIC
)
RETURNS JSONB AS $$
DECLARE
    v_auction RECORD;
BEGIN
    -- 1. Lock auction record row for concurrency safety
    SELECT * INTO v_auction
    FROM public.auctions
    WHERE id = p_auction_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Auction not found');
    END IF;

    -- 2. Validate status and end time
    IF v_auction.status != 'ACTIVE' OR NOW() > v_auction.end_time THEN
        RETURN jsonb_build_object('success', false, 'error', 'Auction is no longer active');
    END IF;

    -- 3. Prevent seller from bidding on their own auction
    IF v_auction.seller_id = p_bidder_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'Sellers cannot bid on their own auction');
    END IF;

    -- 4. Validate bid amount against current highest price + minimum increment
    IF p_amount < (v_auction.current_price + v_auction.min_bid_increment) THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Bid must be at least ₹' || (v_auction.current_price + v_auction.min_bid_increment)
        );
    END IF;

    -- 5. Insert immutable bid record
    INSERT INTO public.bids (auction_id, bidder_id, amount)
    VALUES (p_auction_id, p_bidder_id, p_amount);

    -- 6. Update current auction price and winner
    UPDATE public.auctions
    SET current_price = p_amount,
        winner_id = p_bidder_id,
        bid_count = bid_count + 1,
        updated_at = NOW()
    WHERE id = p_auction_id;

    -- 7. Update parent listing price
    UPDATE public.listings
    SET price = p_amount,
        updated_at = NOW()
    WHERE id = v_auction.listing_id;

    RETURN jsonb_build_object('success', true, 'new_price', p_amount);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### C. Distance Calculation Function (Haversine Formula)
```sql
CREATE OR REPLACE FUNCTION public.calculate_distance_km(
    lat1 DOUBLE PRECISION,
    lon1 DOUBLE PRECISION,
    lat2 DOUBLE PRECISION,
    lon2 DOUBLE PRECISION
)
RETURNS DOUBLE PRECISION AS $$
DECLARE
    r DOUBLE PRECISION := 6371; -- Earth's radius in km
    dlat DOUBLE PRECISION;
    dlon DOUBLE PRECISION;
    a DOUBLE PRECISION;
    c DOUBLE PRECISION;
BEGIN
    dlat := RADIANS(lat2 - lat1);
    dlon := RADIANS(lon2 - lon1);
    a := SIN(dlat / 2)^2 + COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * SIN(dlon / 2)^2;
    c := 2 * ASIN(SQRT(a));
    RETURN r * c;
END;
$$ LANGUAGE plpgsql IMMUTABLE;
```

---

## 4. Row-Level Security (RLS) Policy Matrix

| Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `profiles` | Public (non-sensitive fields) | Trigger only (`auth.users`) | `auth.uid() = id` | Admin only |
| `categories` | Public | Admin only | Admin only | Admin only |
| `listings` | Public (`status = 'ACTIVE'` or owner) | Authenticated (`auth.uid() = seller_id`) | `auth.uid() = seller_id` | `auth.uid() = seller_id` |
| `listing_images` | Public | Listing owner | Listing owner | Listing owner |
| `favorites` | `auth.uid() = user_id` | `auth.uid() = user_id` | N/A | `auth.uid() = user_id` |
| `auctions` | Public | Authenticated (`auth.uid() = seller_id`) | Stored Procedure / Owner | Owner |
| `bids` | Public (immutable history) | Stored Procedure (`place_bid_atomic`) | Disallowed | Disallowed |
| `needs` | Public | `auth.uid() = user_id` | `auth.uid() = user_id` | `auth.uid() = user_id` |
| `exchange_requests` | Requester or Listing Owner | Authenticated (`auth.uid() = requester_id`) | Requester or Listing Owner | Requester |
| `conversations` | Participants only (`participant1_id` or `participant2_id`) | Authenticated participant | Participants only | Admin only |
| `messages` | Conversation participants | Sender (`auth.uid() = sender_id`) | Disallowed | Sender only |
| `reviews` | Public | Authenticated reviewer | Reviewer only | Admin only |
| `reports` | Reporter & Admin | Authenticated reporter | Admin only | Admin only |
| `notifications` | `auth.uid() = user_id` | Server/Triggers | `auth.uid() = user_id` | `auth.uid() = user_id` |
