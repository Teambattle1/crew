// Platform-SSO til RLS-lockdown på MAIN (2026-11).
//
// Når welcome_steps / welcome_step_buttons / activities er låst, svarer databasen
// kun på kald med et gyldigt SSO-token i headeren `x-eventday-sso` (Postgres tjekker
// det med sso_claims() / is_staff()). Tokenet er det samme HMAC-token som
// ef-verify-session udsteder og som ligger i den delte cookie `eventday_sso`.
//
// Token-kilder, i prioriteret rækkefølge:
//   1) welcome's egen huskede session (`ed_user_session.token`)
//   2) cookien `eventday_sso` (sat på .eventday.dk ved login her eller på app.eventday.dk)
// Tokenet læses pr. kald, så log ind/ud virker med det samme.

export const SSO_COOKIE = "eventday_sso";
export const SSO_HEADER = "x-eventday-sso";
export const SESSION_KEY = "ed_user_session";
// Roller som is_sso_crew_or_admin() accepterer — andre tokens hjælper ikke her
const STAFF_ROLES = ["admin", "ef_admin", "crew"];
const MS_PER_SECOND = 1000;

function decodePayload(token) {
  try {
    const body = token.split(".")[0];
    const b64 = body.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const json = decodeURIComponent(
      Array.from(atob(padded), (c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join(""),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// Klient-side forhåndstjek (udløb + staff-rolle). Signaturen tjekkes kun af Postgres.
export function isUsableToken(token) {
  if (!token || typeof token !== "string") return false;
  const p = decodePayload(token);
  if (!p) return false;
  if (typeof p.exp === "number" && p.exp * MS_PER_SECOND <= Date.now()) return false;
  return !p.role || STAFF_ROLES.includes(p.role);
}

export function readSsoCookie() {
  try {
    const hit = document.cookie.split("; ").find((c) => c.startsWith(SSO_COOKIE + "="));
    return hit ? decodeURIComponent(hit.split("=").slice(1).join("=")) : "";
  } catch {
    return "";
  }
}

function readSessionToken() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return "";
    const s = JSON.parse(raw);
    if (typeof s?.expiresAt === "number" && s.expiresAt <= Date.now()) return "";
    return typeof s?.token === "string" ? s.token : "";
  } catch {
    return "";
  }
}

// Det bedste brugbare SSO-token lige nu, eller "" hvis brugeren ikke er logget ind.
export function getSsoToken() {
  for (const t of [readSessionToken(), readSsoCookie()]) {
    if (isUsableToken(t)) return t;
  }
  return "";
}

// fetch til Supabase-klienten: tilføjer x-eventday-sso på REST-kald (/rest/v1/).
// Kun REST — edge functions (ef-verify-session m.fl.) tillader ikke headeren i CORS.
export function fetchWithSso(input, init = {}) {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!url.includes("/rest/v1/")) return fetch(input, init);
  const token = getSsoToken();
  if (!token) return fetch(input, init);
  const headers = new Headers(init.headers || {});
  headers.set(SSO_HEADER, token);
  return fetch(input, { ...init, headers });
}
