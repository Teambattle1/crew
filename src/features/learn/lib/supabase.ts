// LEARN bruger CREW's fælles Supabase-klient og SSO (src/shared).
export { supabase, hasSupabase } from "../../../shared/supabase";
export { setSsoToken, readSsoCookie as readSsoCookieToken } from "../../../shared/sso";
