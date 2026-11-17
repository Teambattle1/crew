import type { Session, Employee } from "./types";
import { readSsoCookieToken, setSsoToken, supabase } from "./supabase";

const KEY = "learn_session";
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (!parsed.loggedInAt || Date.now() - parsed.loggedInAt > TTL_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    // Uden token afviser databasen alle kald efter RLS-lockdown. En gammel session
    // uden token (og uden cookie) kasseres, så brugeren logger ind igen.
    const token = parsed.ssoToken || readSsoCookieToken();
    if (!token) {
      localStorage.removeItem(KEY);
      return null;
    }
    setSsoToken(token);
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function clearSession() {
  setSsoToken(null);
  clearSsoCookie();
  localStorage.removeItem(KEY);
}

// ── Delt cross-app SSO-cookie på .eventday.dk (samme nøglekort som MY/WORK) ──
const SSO_COOKIE = "eventday_sso";
const SSO_COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 dage

function ssoCookieDomain(): string {
  const h = typeof location !== "undefined" ? location.hostname : "";
  return h.endsWith("eventday.dk") ? "; domain=.eventday.dk" : "";
}
export function writeSsoCookie(token: string) {
  try {
    const secure = location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${SSO_COOKIE}=${encodeURIComponent(token)}${ssoCookieDomain()}; path=/; max-age=${SSO_COOKIE_MAX_AGE}; samesite=lax${secure}`;
  } catch {
    // Cookies kan være blokeret — SSO er kun en bekvemmelighed, så vi ignorerer fejlen.
  }
}
function readSsoCookie(): string | null {
  try {
    const m = document.cookie.match(new RegExp("(?:^|; )" + SSO_COOKIE + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
}
function clearSsoCookie() {
  try {
    document.cookie = `${SSO_COOKIE}=${ssoCookieDomain()}; path=/; max-age=0; samesite=lax`;
  } catch {
    // Cookies kan være blokeret — intet at rydde.
  }
}

interface SsoVerifyResponse {
  valid: boolean;
  name?: string;
  role?: string;
  employeeId?: string | null;
}

/** Auto-login fra det delte nøglekort, hvis der ikke er en lokal session. */
export async function restoreSessionFromSso(): Promise<Session | null> {
  const token = readSsoCookie();
  if (!token) return null;
  try {
    const { data, error } = await supabase.functions.invoke<SsoVerifyResponse>("ef-verify-session", {
      body: { token },
    });
    if (error || !data || !data.valid || !data.employeeId) return null;

    // Tokenet skal være sat FØR employees-opslaget (RLS kræver det)
    setSsoToken(token);

    const { data: emp } = await supabase
      .from("employees")
      .select("id, navn, is_admin, status, role, color, location")
      .eq("id", data.employeeId)
      .maybeSingle();
    if (!emp) {
      setSsoToken(null);
      return null;
    }

    const session: Session = {
      employee: emp as Employee,
      isAdmin: !!(emp as Employee).is_admin,
      loggedInAt: Date.now(),
      ssoToken: token,
    };
    saveSession(session);
    return session;
  } catch {
    return null;
  }
}
