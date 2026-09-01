-- ==============================================================================
-- seed_demo_listings.sql
--
-- Not a numbered migration — this is a one-time, manual seed script to run
-- AFTER 001–010 and after you have signed up in the app at least once (so a
-- real row exists in both auth.users and public.profiles). It creates 10
-- listings (8 SELL, 1 EXCHANGE, 1 AUCTION), all owned by ONE seller, plus one
-- "I Need" post, so the marketplace isn't empty right after cutting over to
-- the live database.
--
-- BEFORE RUNNING:
--   1. Sign up in the app once (email or phone).
--   2. Find that user's id: SELECT id, email FROM public.profiles;
--   3. Paste it below as v_seller_id.
--
-- Safe to re-run: it checks whether this seed already ran for that seller
-- (by the first listing's title) and exits without inserting duplicates.
--
-- Image URLs are generic Unsplash stock placeholders reused from the app's
-- existing demo image set (src/lib/mockData.ts / the create-listing sample
-- picker) — not literal product photos, just known-working image URLs so
-- nothing renders broken.
-- ==============================================================================

DO $$
DECLARE
    v_seller_id UUID := '00000000-0000-0000-0000-000000000000'; -- <-- REPLACE with a real public.profiles.id
    v_cat_electronics UUID;
    v_cat_computers UUID;
    v_cat_books UUID;
    v_cat_furniture UUID;
    v_cat_bicycles UUID;
    v_cat_gaming UUID;
    v_cat_home UUID;
    v_cat_hostel UUID;
    v_cat_sports UUID;
    v_listing_id UUID;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_seller_id) THEN
        RAISE EXCEPTION 'Seed aborted: no profiles row for id %. Sign up in the app first, then SELECT id FROM public.profiles to find your real user id and replace v_seller_id at the top of this script.', v_seller_id;
    END IF;

    IF EXISTS (
        SELECT 1 FROM public.listings
        WHERE seller_id = v_seller_id
        AND title = 'Hero Sprint 26T Mountain Bicycle – Front Suspension'
    ) THEN
        RAISE NOTICE 'Seed data already present for seller %, skipping.', v_seller_id;
        RETURN;
    END IF;

    SELECT id INTO v_cat_electronics FROM public.categories WHERE slug = 'electronics';
    SELECT id INTO v_cat_computers FROM public.categories WHERE slug = 'computers';
    SELECT id INTO v_cat_books FROM public.categories WHERE slug = 'books';
    SELECT id INTO v_cat_furniture FROM public.categories WHERE slug = 'furniture';
    SELECT id INTO v_cat_bicycles FROM public.categories WHERE slug = 'bicycles';
    SELECT id INTO v_cat_gaming FROM public.categories WHERE slug = 'gaming';
    SELECT id INTO v_cat_home FROM public.categories WHERE slug = 'home-appliances';
    SELECT id INTO v_cat_hostel FROM public.categories WHERE slug = 'hostel-essentials';
    SELECT id INTO v_cat_sports FROM public.categories WHERE slug = 'sports';

    IF v_cat_electronics IS NULL OR v_cat_computers IS NULL OR v_cat_books IS NULL THEN
        RAISE EXCEPTION 'Seed aborted: categories are missing. Run 004_seed_data.sql before this script.';
    END IF;

    -- 1. SELL — Bicycle (Knowledge Park III)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, city, neighborhood, latitude, longitude, view_count, favorite_count, featured)
    VALUES (v_seller_id, 'Hero Sprint 26T Mountain Bicycle – Front Suspension', 'Perfect for campus commuting. Well-maintained, front disc brake, newly replaced tires and water bottle holder.', v_cat_bicycles, 'SELL', 3400, true, 'USED_GOOD', 'Greater Noida', 'Knowledge Park III', 28.4744, 77.5040, 12, 2, true)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800&auto=format&fit=crop&q=80', true, 1);

    -- 2. SELL — GATE CS book set (Knowledge Park III)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, city, neighborhood, latitude, longitude, view_count, favorite_count)
    VALUES (v_seller_id, 'Made Easy GATE Computer Science (Full Set, 12 Books)', 'Complete edition notes plus 15 years of solved papers. Clean, minimal highlighting. Great for 3rd/4th year CSE.', v_cat_books, 'SELL', 1200, false, 'USED_GOOD', 'Greater Noida', 'Knowledge Park III', 28.4744, 77.5040, 8, 1)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&auto=format&fit=crop&q=80', true, 1);

    -- 3. SELL — Study table (Alpha 1 & 2)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, city, neighborhood, latitude, longitude, view_count, favorite_count)
    VALUES (v_seller_id, 'Solid Engineered Wood Study Table with Bookshelf Rack', 'Compact table with 3 side shelves, fits standard PG/hostel rooms. Minimal signs of use.', v_cat_furniture, 'SELL', 1800, true, 'USED_GOOD', 'Greater Noida', 'Alpha 1 & 2', 28.4812, 77.5186, 6, 0)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80', true, 1);

    -- 4. SELL — Wireless headphones (Pari Chowk)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, city, neighborhood, latitude, longitude, view_count, favorite_count)
    VALUES (v_seller_id, 'boAt Rockerz 450 Bluetooth Headphones', 'Lightly used, ~20 hours battery life, comes with charging cable. No box.', v_cat_electronics, 'SELL', 900, true, 'USED_GOOD', 'Greater Noida', 'Pari Chowk', 28.4673, 77.5138, 5, 0)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80', true, 1);

    -- 5. SELL — Monitor (Sector 62, Noida)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, city, neighborhood, latitude, longitude, view_count, favorite_count, featured)
    VALUES (v_seller_id, 'Dell 24-inch FHD Monitor with HDMI + VGA', '1080p IPS panel, great for coding/project demos. Minor scuff on the stand, screen is flawless.', v_cat_computers, 'SELL', 4200, true, 'USED_GOOD', 'Noida', 'Sector 62 (IT Hub)', 28.6280, 77.3649, 14, 3, true)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&auto=format&fit=crop&q=80', true, 1);

    -- 6. SELL — Induction cooktop (Beta 1 & 2)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, city, neighborhood, latitude, longitude, view_count, favorite_count)
    VALUES (v_seller_id, 'Prestige 1600W Induction Cooktop', 'Works perfectly, moving out of hostel so selling. Auto shut-off and temperature control both work fine.', v_cat_home, 'SELL', 1100, true, 'USED_GOOD', 'Greater Noida', 'Beta 1 & 2', 28.4878, 77.5122, 4, 0)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80', true, 1);

    -- 7. SELL — Hostel mattress (Gamma 1 & 2)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, city, neighborhood, latitude, longitude, view_count, favorite_count)
    VALUES (v_seller_id, 'Single Bed Foam Mattress (Hostel Size)', 'Used one semester only, no stains/tears, comes with a washable cover.', v_cat_hostel, 'SELL', 1500, true, 'USED_GOOD', 'Greater Noida', 'Gamma 1 & 2', 28.4950, 77.5250, 3, 0)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80', true, 1);

    -- 8. SELL — Badminton racket set (Beta 1 & 2)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, city, neighborhood, latitude, longitude, view_count, favorite_count)
    VALUES (v_seller_id, 'Yonex Graphite Badminton Rackets (Pair) + Shuttles', 'Two graphite rackets in good condition plus a box of feather shuttles. Great for evening games.', v_cat_sports, 'SELL', 1400, true, 'USED_GOOD', 'Greater Noida', 'Beta 1 & 2', 28.4878, 77.5122, 2, 0)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?w=800&auto=format&fit=crop&q=80', true, 1);

    -- 9. EXCHANGE — Mouse for keyboard (Alpha 1 & 2)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, has_item_description, wants_item_description, city, neighborhood, latitude, longitude, view_count, favorite_count, featured)
    VALUES (v_seller_id, 'Logitech G304 Wireless Mouse (Robot White)', 'Original Logitech G304 with fresh AA battery. Flawless condition, works with PC and laptop.', v_cat_gaming, 'EXCHANGE', 0, false, 'LIKE_NEW', 'Logitech G304 Wireless Mouse (9/10 condition, with dongle)', '60% or TKL Mechanical Keyboard with Red or Brown switches', 'Greater Noida', 'Alpha 1 & 2', 28.4812, 77.5186, 9, 1, true)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=800&auto=format&fit=crop&q=80', true, 1);

    -- 10. AUCTION — Sony headphones (Sector 62, Noida)
    INSERT INTO public.listings (seller_id, title, description, category_id, listing_type, price, is_negotiable, condition, city, neighborhood, latitude, longitude, view_count, favorite_count, featured)
    VALUES (v_seller_id, 'Sony WH-1000XM4 Noise Cancelling Headphones', 'Active noise cancelling flagship in Midnight Black, 30h battery. Comes with hard case and cables. Rapid blitz auction for quick pickup.', v_cat_electronics, 'AUCTION', 7000, false, 'LIKE_NEW', 'Noida', 'Sector 62 (IT Hub)', 28.6280, 77.3649, 20, 4, true)
    RETURNING id INTO v_listing_id;
    INSERT INTO public.listing_images (listing_id, image_url, is_primary, display_order)
    VALUES (v_listing_id, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80', true, 1);
    INSERT INTO public.auctions (listing_id, seller_id, starting_price, current_price, min_bid_increment, start_time, end_time, status, bid_count)
    VALUES (v_listing_id, v_seller_id, 7000, 7000, 250, NOW(), NOW() + INTERVAL '3 hours', 'ACTIVE', 0);

    -- One "I Need" post (Knowledge Park III)
    INSERT INTO public.needs (user_id, title, description, category_id, max_budget, city, neighborhood, latitude, longitude, radius_km, status)
    VALUES (v_seller_id, 'Need a 24-inch or 27-inch HDMI Monitor for Coding Setup', 'Looking for a 1080p or 1440p IPS monitor with HDMI/DisplayPort, for coding and project demos. Can pick up anywhere in Greater Noida.', v_cat_computers, 5000, 'Greater Noida', 'Knowledge Park III', 28.4744, 77.5040, 8, 'OPEN');

    RAISE NOTICE 'Seed complete: 10 listings (8 SELL, 1 EXCHANGE, 1 AUCTION) + 1 need created for seller %', v_seller_id;
END $$;
