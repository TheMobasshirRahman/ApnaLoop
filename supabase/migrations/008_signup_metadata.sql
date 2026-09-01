-- ==============================================================================
-- 008_signup_metadata.sql
-- Extends handle_new_user() (003_rpc_functions.sql) to also read
-- city/neighborhood/latitude/longitude from auth.users.raw_user_meta_data,
-- which the signup form now passes via supabase.auth.signUp({ options: { data } })
-- and supabase.auth.signInWithOtp({ options: { data } }). This matters
-- because with email-confirmation enabled there may be no active session
-- immediately after signUp() to run a follow-up profile UPDATE with — so the
-- profile has to be fully correct from the trigger at INSERT time.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url, city, neighborhood, latitude, longitude)
    VALUES (
        NEW.id,
        COALESCE(NEW.email, NEW.phone || '@phone.apnaloop.local'),
        COALESCE(NEW.raw_user_meta_data->>'full_name', 'Neighbor ' || SUBSTRING(NEW.id::text, 1, 6)),
        NEW.raw_user_meta_data->>'avatar_url',
        COALESCE(NEW.raw_user_meta_data->>'city', 'Greater Noida'),
        COALESCE(NEW.raw_user_meta_data->>'neighborhood', 'Knowledge Park'),
        COALESCE((NEW.raw_user_meta_data->>'latitude')::double precision, 28.4744),
        COALESCE((NEW.raw_user_meta_data->>'longitude')::double precision, 77.5040)
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- profiles.email is NOT NULL UNIQUE, but phone-only signups have NEW.email =
-- NULL — the COALESCE above gives phone-only users a synthetic placeholder
-- email so the insert doesn't violate NOT NULL. It's never shown in the UI
-- (UserProfile.email isn't rendered anywhere in the app today) and is only a
-- placeholder to satisfy the existing schema constraint without altering it.
