-- ==============================================================================
-- 015_security_hardening.sql
-- Resolves the Supabase database linter warnings raised against 001–014:
--   0011_function_search_path_mutable                (17 functions)
--   0014_extension_in_public                         (pg_trgm)
--   0028_anon_security_definer_function_executable   (13 functions)
--   0029_authenticated_security_definer_function_executable
--
-- Three independent problems:
--
-- 1. No function pinned `search_path`. For a SECURITY DEFINER function that is
--    a privilege-escalation vector: the caller controls name resolution inside
--    a body running as the owner. Pinned to `public, pg_temp` — pg_temp LAST,
--    which is the documented safeguard (unlisted, it is searched FIRST).
--
-- 2. Trigger and internal functions were EXECUTE-able by anon/authenticated,
--    so they were reachable as `/rest/v1/rpc/<name>`. Nothing should call
--    these directly — `sweep_auctions` in particular settles auctions and pays
--    out winners, and was callable by anonymous visitors. Revoking EXECUTE
--    does NOT break the triggers: Postgres checks EXECUTE at CREATE TRIGGER
--    time, not when the trigger fires.
--
-- 3. pg_trgm sat in `public`. It has no dependent index or object in this
--    schema (search uses the tsvector GIN index from 012, not trigrams), so
--    relocating it to `extensions` is inert here.
--
-- Only `place_bid_atomic` and `can_review` are called from application code
-- (auctions.service.ts / reviews.service.ts). Both keep EXECUTE for
-- `authenticated` and lose it for `anon` — neither is meaningful signed-out.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Pin search_path on every function the linter flagged.
--    Signatures are resolved from the catalog so overloads can't be missed.
-- ------------------------------------------------------------------------------
DO $$
DECLARE
    v_fn TEXT;
    v_names TEXT[] := ARRAY[
        'listings_search_vector_update', 'place_bid_atomic', 'calculate_distance_km',
        'update_profile_rating', 'prevent_role_self_escalation', 'handle_new_user',
        'touch_conversation_on_message', 'sync_phone_verified', 'can_review',
        'notify_new_message', 'notify_exchange_offer', 'notify_need_response',
        'notify_review_received', 'sweep_auctions', 'enforce_listing_rate_limit',
        'enforce_message_rate_limit', 'enforce_bid_rate_limit'
    ];
BEGIN
    FOR v_fn IN
        SELECT format('public.%I(%s)', p.proname, pg_get_function_identity_arguments(p.oid))
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public' AND p.proname = ANY(v_names)
    LOOP
        EXECUTE format('ALTER FUNCTION %s SET search_path = public, pg_temp', v_fn);
    END LOOP;
END $$;

-- ------------------------------------------------------------------------------
-- 2. Revoke EXECUTE on everything that is not a deliberate application RPC.
--    Covers the 13 trigger functions plus rls_auto_enable (event-trigger helper)
--    and sweep_auctions (pg_cron only — it runs as the job owner, not as a role
--    reaching it through PostgREST).
-- ------------------------------------------------------------------------------
DO $$
DECLARE
    v_fn TEXT;
    v_internal TEXT[] := ARRAY[
        'listings_search_vector_update', 'update_profile_rating',
        'prevent_role_self_escalation', 'handle_new_user',
        'touch_conversation_on_message', 'sync_phone_verified',
        'notify_new_message', 'notify_exchange_offer', 'notify_need_response',
        'notify_review_received', 'enforce_listing_rate_limit',
        'enforce_message_rate_limit', 'enforce_bid_rate_limit',
        'rls_auto_enable', 'sweep_auctions'
    ];
BEGIN
    FOR v_fn IN
        SELECT format('public.%I(%s)', p.proname, pg_get_function_identity_arguments(p.oid))
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public' AND p.proname = ANY(v_internal)
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', v_fn);
    END LOOP;
END $$;

-- ------------------------------------------------------------------------------
-- 3. The two genuine application RPCs: signed-in callers only.
--    Both already enforce their own authorisation internally (can_review mirrors
--    the reviews INSERT policy; place_bid_atomic re-checks the bidder) — this
--    just stops anonymous visitors reaching them at all.
-- ------------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.place_bid_atomic(uuid, uuid, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.place_bid_atomic(uuid, uuid, numeric) TO authenticated;

REVOKE ALL ON FUNCTION public.can_review(uuid, uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_review(uuid, uuid, uuid) TO authenticated;

-- `calculate_distance_km` stays callable: it is SECURITY INVOKER, pure
-- arithmetic over its arguments, reads no table, and leaks nothing. It only
-- needed the pinned search_path applied in step 1.

-- ------------------------------------------------------------------------------
-- 4. Move pg_trgm out of the public schema.
--    Guarded so this is safe to re-run and on projects where it was never
--    installed into public in the first place.
-- ------------------------------------------------------------------------------
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_extension e
        JOIN pg_namespace n ON n.oid = e.extnamespace
        WHERE e.extname = 'pg_trgm' AND n.nspname = 'public'
    ) THEN
        CREATE SCHEMA IF NOT EXISTS extensions;
        ALTER EXTENSION pg_trgm SET SCHEMA extensions;
    END IF;
END $$;
