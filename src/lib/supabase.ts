import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!url || !anon) {
  console.warn("[LEARN] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local");
}

// RLS-lockdown: delte tabeller (employees, learn_* …) accepterer kun staff-kald med
// et gyldigt platform-SSO-token i headeren x-eventday-sso (Postgres verificerer det
// via sso_claims()/is_sso_crew_or_admin()). Tokenet sættes fra sessionen ved
// login/genskabelse (setSsoToken); ellers bruges den delte cookie «eventday_sso» på
// .eventday.dk. Læses pr. kald, så log ind/ud virker straks. Kun /rest/v1/: edge
// functions har egne CORS-regler for headers.
const SSO_HEADER = "x-eventday-sso";
const SSO_COOKIE_NAME = "eventday_sso";
let currentSsoToken: string | null = null;

/** Set (or clear with null) the SSO token the app got at login. */
export function setSsoToken(token: string | null | undefined) {
  currentSsoToken = token || null;
}

/** Read the shared SSO cookie (set on .eventday.dk at login). */
export function readSsoCookieToken(): string {
  try {
    const m = document.cookie.match(new RegExp("(?:^|; )" + SSO_COOKIE_NAME + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  } catch {
    return "";
  }
}

function fetchWithSso(input: RequestInfo | URL, init: RequestInit = {}) {
  const reqUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!reqUrl.includes("/rest/v1/")) return fetch(input, init);
  const token = currentSsoToken || readSsoCookieToken();
  if (!token) return fetch(input, init);
  const headers = new Headers(init.headers || {});
  headers.set(SSO_HEADER, token);
  return fetch(input, { ...init, headers });
}

export const supabase = createClient(url, anon, {
  auth: { persistSession: false },
  global: { fetch: fetchWithSso },
});
