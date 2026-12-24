-- Users may update their own profile row, but RLS cannot restrict columns:
-- without this trigger any signed-in user could set role = 'admin' on it.
-- Service role, SQL editor and the sign-up trigger carry no user id and run
-- under other database roles, so they keep working.
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER -- current_user must be the calling role
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.role IS NOT DISTINCT FROM OLD.role THEN
      RETURN NEW;
    END IF;
  ELSIF NEW.role IS NULL OR NEW.role = 'user' THEN
    RETURN NEW;
  END IF;

  IF (current_user IN ('anon', 'authenticated') OR auth.uid() IS NOT NULL)
     AND public.get_current_user_role() IS DISTINCT FROM 'admin' THEN
    RAISE EXCEPTION 'Only admins may change profile roles' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_role ON public.profiles;
CREATE TRIGGER protect_profile_role
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();
