// Platform-SSO for *.eventday.dk (fælles for hele CREW).
//
// Låste MAIN-tabeller (welcome_*, learn_*, employees, activities …) svarer kun på
// kald med et gyldigt SSO-token i headeren `x-eventday-sso` (Postgres tjekker det
// med sso_claims() / is_staff()). Tokenet er det HMAC-token som ef-verify-session
// udsteder, og som ligger i den delte cookie `eventday_sso` på .eventday.dk
// (delt med APP/MY/WORK m.fl.).
//
// Token-kilder, i prioriteret rækkefølge (læses pr. kald, så log ind/ud virker straks):
//   1) tokenet sat ved login/genskabelse i denne fane (setSsoToken)
//   2) CREW's egen huskede session (`crew_session.token`)
//   3) cookien `eventday_sso`

export const SSO_COOKIE = "eventday_sso";
export const SSO_HEADER = "x-eventday-sso";
export const SESSION_KEY = "crew_session";
// Roller som is_sso_crew_or_admin() accepterer — andre tokens hjælper ikke her
const STAFF_ROLES = ["admin", "ef_admin", "crew"];
const MS_PER_SECOND = 1000;
export const SSO_TTL_MS = 30 * 24 * 60 * 60 * MS_PER_SECOND; // 30 dage

let currentToken: string | null = null;

/** Sæt (eller ryd med null) tokenet appen fik ved login. */
export function setSsoToken(token: string | null | undefined) {
  currentToken = token || null;
}

function decodePayload(token: string): { exp?: number; role?: string } | null {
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

/** Klient-side forhåndstjek (udløb + staff-rolle). Signaturen tjekkes kun af Postgres. */
export function isUsableToken(token: unknown): token is string {
  if (!token || typeof token !== "string") return false;
  const p = decodePayload(token);
  if (!p) return false;
  if (typeof p.exp === "number" && p.exp * MS_PER_SECOND <= Date.now()) return false;
  return !p.role || STAFF_ROLES.includes(p.role);
}

export function readSsoCookie(): string {
  try {
    const hit = document.cookie.split("; ").find((c) => c.startsWith(SSO_COOKIE + "="));
    return hit ? decodeURIComponent(hit.split("=").slice(1).join("=")) : "";
  } catch {
    return "";
  }
}

function cookieDomain(): string {
  return location.hostname.endsWith("eventday.dk") ? "; Domain=.eventday.dk" : "";
}

/** Domain=.eventday.dk deler cookien på tværs af alle subdomæner (host-only på localhost). */
export function writeSsoCookie(token: string) {
  try {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${SSO_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${Math.floor(SSO_TTL_MS / MS_PER_SECOND)}${cookieDomain()}${secure}; SameSite=Lax`;
  } catch {
    // Cookies kan være blokeret — SSO er kun en bekvemmelighed.
  }
}

export function clearSsoCookie() {
  try {
    document.cookie = `${SSO_COOKIE}=; Path=/; Max-Age=0${cookieDomain()}; SameSite=Lax`;
  } catch {
    // intet at rydde
  }
}

function readSessionToken(): string {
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

/** Det bedste brugbare SSO-token lige nu, eller "" hvis brugeren ikke er logget ind. */
export function getSsoToken(): string {
  for (const t of [currentToken, readSessionToken(), readSsoCookie()]) {
    if (isUsableToken(t)) return t;
  }
  return "";
}

/** fetch til Supabase-klienten: tilføjer x-eventday-sso på REST-kald (/rest/v1/).
 *  Kun REST — edge functions tillader ikke headeren i CORS. */
export function fetchWithSso(input: RequestInfo | URL, init: RequestInit = {}) {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!url.includes("/rest/v1/")) return fetch(input, init);
  const token = getSsoToken();
  if (!token) return fetch(input, init);
  const headers = new Headers(init.headers || {});
  headers.set(SSO_HEADER, token);
  return fetch(input, { ...init, headers });
}
