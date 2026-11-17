import { supabase, hasSupabase } from "./supabase";
import { SSO_COOKIE, SESSION_KEY, isUsableToken, readSsoCookie } from "./sso";

// Cross-app login + SSO for *.eventday.dk.
// - localStorage 'ed_user_session': welcome's egen huskede login (inkl. SSO-tokenet,
//   så databasekald virker selv hvis den delte cookie er væk)
// - cookie 'eventday_sso' på .eventday.dk: delt token, så login på app også logger ind på welcome
// Tokens udstedes/valideres af ef-verify-session edge function (service_role).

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

// ── ef-verify-session edge function ─────────────────────────────────────
async function callSso(payload) {
  const { data, error } = await supabase.functions.invoke("ef-verify-session", { body: payload });
  if (error) throw error;
  return data;
}

// validate svarer med exp i sekunder, issue med expiresAt i ms
function expiryMs(data) {
  if (typeof data.expiresAt === "number") return data.expiresAt;
  if (typeof data.exp === "number") return data.exp * 1000;
  return Date.now() + TTL_MS;
}

function sessionFrom(data, token) {
  return {
    name: data.name,
    role: data.role,
    employeeId: data.employeeId ?? null,
    isAdmin: data.role === "admin",
    token,
    expiresAt: expiryMs(data),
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
    const session = sessionFrom(data, data.token);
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
  // Uden database er der intet token — demo-sessionen er nok
  if (local && !hasSupabase) return local;
  // Efter RLS-lockdown er en session uden brugbart token værdiløs (DB svarer ikke) —
  // ældre sessioner fra før tokenet blev gemt falder igennem til cookie / kode-login.
  if (local && isUsableToken(local.token)) return local;

  if (hasSupabase) {
    const token = readSsoCookie();
    if (token) {
      try {
        const data = await callSso({ action: "validate", token });
        if (data?.ok) {
          const session = sessionFrom(data, token);
          writeSession(session);
          return session;
        }
      } catch {
        /* falder igennem til kode-login */
      }
    }
  }
  clearSession();
  return null;
}

export async function logout() {
  // eventday_sso er stateless (HMAC) — der er ingen server-side session at revoke'e.
  // At rydde den delte .eventday.dk-cookie er logout (ingen nye auto-logins andre steder).
  clearSession();
  clearSsoCookie();
}
