import { supabase, hasSupabase } from "./supabase";

// Cross-app login + SSO for *.eventday.dk.
// - localStorage 'ed_user_session': welcome's egen huskede login (samme format som app/MY)
// - cookie 'ed_sso' på .eventday.dk: delt token, så login på app også logger ind på welcome
// Tokens udstedes/valideres af ed-sso edge function (service_role).

const SESSION_KEY = "ed_user_session";
const SSO_COOKIE = "eventday_sso";   // delt med MY/WORK/LEARN (ef-verify-session)
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 dage

// ── localStorage-session ────────────────────────────────────────────────
export function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s?.expiresAt || Date.now() > s.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return s;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}
function writeSession(s) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch {}
}
function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
}

// ── SSO-cookie på .eventday.dk ──────────────────────────────────────────
function getCookie(name) {
  const hit = document.cookie.split("; ").find((c) => c.startsWith(name + "="));
  return hit ? decodeURIComponent(hit.split("=").slice(1).join("=")) : null;
}
export function getSsoToken() {
  return getCookie(SSO_COOKIE);
}
function setSsoCookie(token) {
  // Domain=.eventday.dk deler cookien på tværs af alle subdomæner (kun i produktion).
  // På localhost sættes en host-only cookie, så dev stadig virker.
  const onEventday = location.hostname.endsWith("eventday.dk");
  const domain = onEventday ? "; Domain=.eventday.dk" : "";
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SSO_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${Math.floor(TTL_MS / 1000)}${domain}${secure}; SameSite=Lax`;
}
function clearSsoCookie() {
  const onEventday = location.hostname.endsWith("eventday.dk");
  const domain = onEventday ? "; Domain=.eventday.dk" : "";
  document.cookie = `${SSO_COOKIE}=; Path=/; Max-Age=0${domain}; SameSite=Lax`;
}

// ── ed-sso edge function ────────────────────────────────────────────────
async function callSso(payload) {
  const { data, error } = await supabase.functions.invoke("ef-verify-session", { body: payload });
  if (error) throw error;
  return data;
}

function sessionFrom(data) {
  return {
    name: data.name,
    role: data.role,
    employeeId: data.employeeId ?? null,
    isAdmin: data.role === "admin",
    expiresAt: data.expiresAt || Date.now() + TTL_MS,
  };
}

// Login med 4-tegns kode → udsteder SSO-token, gemmer session + cookie.
export async function loginWithCode(code) {
  const trimmed = (code || "").trim().toUpperCase();
  if (trimmed.length !== 4) return { ok: false, error: "Koden skal være 4 tegn" };

  // Demo-tilstand uden database
  if (!hasSupabase) {
    const session = { name: `Demo ${trimmed}`, role: "crew", employeeId: null, isAdmin: false, expiresAt: Date.now() + TTL_MS };
    writeSession(session);
    return { ok: true, session };
  }

  try {
    const data = await callSso({ action: "issue", code: trimmed });
    if (!data?.ok) return { ok: false, error: "Ukendt kode — prøv igen" };
    const session = sessionFrom(data);
    writeSession(session);
    setSsoCookie(data.token);
    return { ok: true, session };
  } catch {
    return { ok: false, error: "Noget gik galt — tjek forbindelsen" };
  }
}

// Autologin: brug welcome's egen session, ellers en delt SSO-cookie fra en anden eventday-app.
export async function restoreSession() {
  const local = readSession();
  if (local) return local;

  if (hasSupabase) {
    const token = getSsoToken();
    if (token) {
      try {
        const data = await callSso({ action: "validate", token });
        if (data?.ok) {
          const session = sessionFrom(data);
          writeSession(session);
          return session;
        }
      } catch {
        /* falder igennem til kode-login */
      }
    }
  }
  return null;
}

export async function logout() {
  // eventday_sso er stateless (HMAC) — der er ingen server-side session at revoke'e.
  // At rydde den delte .eventday.dk-cookie er logout (ingen nye auto-logins andre steder).
  clearSession();
  clearSsoCookie();
}
