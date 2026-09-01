-- ==============================================================================
-- 010_enable_realtime.sql
-- Adds the tables the app subscribes to (chat messages, auction state, bids)
-- to Supabase's `supabase_realtime` publication so postgres_changes events
-- actually broadcast to subscribed clients. New Supabase projects ship this
-- publication by default; guarded with existence checks so this migration
-- can't fail a re-run or a project where a table was already added via the
-- dashboard.
-- ==============================================================================

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        IF NOT EXISTS (
            SELECT 1 FROM pg_publication_tables
            WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages'
        ) THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
        END IF;

        IF NOT EXISTS (
            SELECT 1 FROM pg_publication_tables
            WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'auctions'
        ) THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.auctions;
        END IF;

        IF NOT EXISTS (
            SELECT 1 FROM pg_publication_tables
            WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'bids'
        ) THEN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.bids;
        END IF;
    END IF;
END $$;
