-- ==============================================================================
-- 012_search_fulltext.sql
-- Postgres full-text search across title (weight A), category name (weight B),
-- and description (weight C). Maintained via trigger (not a generated column)
-- because the category name lives in a different table.
-- ==============================================================================

ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION public.listings_search_vector_update()
RETURNS TRIGGER AS $$
DECLARE
    v_category_name TEXT;
BEGIN
    SELECT name_en INTO v_category_name FROM public.categories WHERE id = NEW.category_id;
    NEW.search_vector :=
        setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(v_category_name, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS on_listings_search_vector_update ON public.listings;
CREATE TRIGGER on_listings_search_vector_update
BEFORE INSERT OR UPDATE OF title, description, category_id ON public.listings
FOR EACH ROW EXECUTE FUNCTION public.listings_search_vector_update();

-- Backfill anything inserted before this migration (including seed data).
UPDATE public.listings l
SET search_vector =
    setweight(to_tsvector('english', COALESCE(l.title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(c.name_en, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(l.description, '')), 'C')
FROM public.categories c
WHERE c.id = l.category_id;

CREATE INDEX IF NOT EXISTS idx_listings_search_vector ON public.listings USING GIN (search_vector);
