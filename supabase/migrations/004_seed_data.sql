-- ==============================================================================
-- 004_seed_data.sql
-- Initial Categories and Data for ApnaLoop
-- ==============================================================================

-- Seed Categories
INSERT INTO public.categories (name_en, name_hi, slug, icon_name, display_order)
VALUES
    ('Electronics & Gadgets', 'इलेक्ट्रॉनिक्स और गैजेट्स', 'electronics', 'Smartphone', 1),
    ('Laptops & Computers', 'लैपटॉप और कंप्यूटर', 'computers', 'Laptop', 2),
    ('Books & Study Material', 'किताबें और अध्ययन सामग्री', 'books', 'BookOpen', 3),
    ('Furniture & Decor', 'फर्नीचर और सजावट', 'furniture', 'Armchair', 4),
    ('Bicycles & Rides', 'साइकिल और राइड्स', 'bicycles', 'Bike', 5),
    ('Gaming & Consoles', 'गेमिंग और कंसोल', 'gaming', 'Gamepad2', 6),
    ('Home & Kitchen Appliances', 'घरेलू और रसोई उपकरण', 'home-appliances', 'Tv', 7),
    ('Fashion & Apparel', 'फैशन और परिधान', 'fashion', 'Shirt', 8),
    ('Sports & Fitness', 'खेल और फिटनेस', 'sports', 'Dumbbell', 9),
    ('Hostel & PG Essentials', 'हॉस्टल और पीजी का सामान', 'hostel-essentials', 'Bed', 10)
ON CONFLICT (slug) DO NOTHING;

-- Seed Subcategories for Electronics
INSERT INTO public.subcategories (category_id, name_en, name_hi, slug)
SELECT id, 'Smartphones', 'स्मार्टफोन', 'smartphones' FROM public.categories WHERE slug = 'electronics'
UNION ALL
SELECT id, 'Headphones & Audio', 'हेडफ़ोन और ऑडियो', 'headphones' FROM public.categories WHERE slug = 'electronics'
UNION ALL
SELECT id, 'Smart Watches & Bands', 'स्मार्ट घड़ियाँ', 'smartwatches' FROM public.categories WHERE slug = 'electronics'
ON CONFLICT DO NOTHING;

-- Seed Subcategories for Laptops & Computers
INSERT INTO public.subcategories (category_id, name_en, name_hi, slug)
SELECT id, 'Laptops', 'लैपटॉप', 'laptops' FROM public.categories WHERE slug = 'computers'
UNION ALL
SELECT id, 'Monitors & Displays', 'मॉनिटर और डिस्प्ले', 'monitors' FROM public.categories WHERE slug = 'computers'
UNION ALL
SELECT id, 'Keyboards & Mice', 'कीबोर्ड और माउस', 'keyboards-mice' FROM public.categories WHERE slug = 'computers'
ON CONFLICT DO NOTHING;

-- Seed Subcategories for Books
INSERT INTO public.subcategories (category_id, name_en, name_hi, slug)
SELECT id, 'Engineering & Tech', 'इंजीनियरिंग और तकनीकी', 'engineering' FROM public.categories WHERE slug = 'books'
UNION ALL
SELECT id, 'Competitive Exams (GATE/CAT/UPSC)', 'प्रतियोगी परीक्षाएं', 'competitive' FROM public.categories WHERE slug = 'books'
UNION ALL
SELECT id, 'Novels & Fiction', 'उपन्यास और कहानियां', 'novels' FROM public.categories WHERE slug = 'books'
ON CONFLICT DO NOTHING;

-- Seed Subcategories for Furniture
INSERT INTO public.subcategories (category_id, name_en, name_hi, slug)
SELECT id, 'Study Tables & Desks', 'अध्ययन मेज', 'study-tables' FROM public.categories WHERE slug = 'furniture'
UNION ALL
SELECT id, 'Chairs & Ergonomics', 'कुर्सियां', 'chairs' FROM public.categories WHERE slug = 'furniture'
UNION ALL
SELECT id, 'Beds & Mattresses', 'बिस्तर और गद्दे', 'beds-mattresses' FROM public.categories WHERE slug = 'furniture'
ON CONFLICT DO NOTHING;
