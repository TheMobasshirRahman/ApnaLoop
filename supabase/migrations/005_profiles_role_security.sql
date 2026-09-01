-- ==============================================================================
-- 005_profiles_role_security.sql
-- Adds a database-checked role column and closes a privilege-escalation gap.
--
-- Gap found: 002_rls_policies.sql grants
--   "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id)
-- with no WITH CHECK and no column restriction. RLS is row-level, not
-- column-level, so any authenticated user could currently run
--   UPDATE profiles SET is_admin = true WHERE id = auth.uid()
-- and it would succeed. A client-side admin-menu check cannot close this;
-- it has to be enforced in the database. Fixed here with a BEFORE UPDATE
-- trigger that reverts role/is_admin changes unless the acting session is
-- already an admin.
-- ==============================================================================

DO $$ BEGIN
    CREATE TYPE user_role_enum AS ENUM ('user', 'moderator', 'admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS role user_role_enum NOT NULL DEFAULT 'user';

-- Backfill from the legacy is_admin flag so existing data isn't lost.
UPDATE public.profiles SET role = 'admin' WHERE is_admin = true AND role <> 'admin';

CREATE OR REPLACE FUNCTION public.prevent_role_self_escalation()
RETURNS TRIGGER AS $$
DECLARE
    v_acting_is_admin BOOLEAN;
BEGIN
    -- Only relevant when role or is_admin is actually being changed.
    IF NEW.role IS NOT DISTINCT FROM OLD.role AND NEW.is_admin IS NOT DISTINCT FROM OLD.is_admin THEN
        RETURN NEW;
    END IF;

    -- Service-role/server-side calls run with no auth.uid() (NULL) — allow those
    -- (e.g. admin dashboards using the service key). Anything running as a
    -- specific authenticated user must already be an admin to change role/is_admin,
    -- on themselves or anyone else.
    IF auth.uid() IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT (p.role = 'admin') INTO v_acting_is_admin
    FROM public.profiles p
    WHERE p.id = auth.uid();

    IF COALESCE(v_acting_is_admin, false) THEN
        RETURN NEW;
    END IF;

    -- Not an admin: silently discard the attempted change instead of erroring,
    -- so a normal profile-details save (name/bio/neighborhood) doesn't fail —
    -- it just can't smuggle a role change through the same request.
    NEW.role := OLD.role;
    NEW.is_admin := OLD.is_admin;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_role_update ON public.profiles;
CREATE TRIGGER on_profile_role_update
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_role_self_escalation();

-- Defense in depth: mirror the USING clause in a WITH CHECK too, so a client
-- can't UPDATE a row into one that no longer matches auth.uid() = id (not
-- currently exploitable since id is a PK referencing auth.users, but cheap
-- and correct to state explicitly).
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
