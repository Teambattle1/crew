// CREW — ét login for hele crew-universet (tidl. WELCOME + LEARN).
//
// - Personlig kode (6 cifre; gamle koder har 4 tegn) → edge function `ef-verify-session` (action "issue") udsteder et
//   stateless HMAC-token (WELCOME's flow). Svarer den ikke ok, prøves LEARN's gamle
//   flow `ef-verify-code`, så ingen kode der virkede før holder op med at virke.
// - Tokenet gemmes i den delte cookie `eventday_sso` (.eventday.dk) + localStorage
//   `crew_session` (30 dage).
// - Medarbejder-rækken (`employees`) slås op efter login, så LEARN har sin Employee.
// - Autologin: ?code=XXXX → husket session → delt SSO-cookie.
import { supabase, hasSupabase } from "./supabase";
import {
  SESSION_KEY, SSO_TTL_MS, clearSsoCookie, isUsableToken, readSsoCookie, setSsoToken, writeSsoCookie,
} from "./sso";
import type { Employee } from "../features/learn/lib/types";

export type CrewSession = {
  name: string;
  role: string | null;
  employeeId: string | null;
  /** WELCOME-admin: rolle `admin` fra ef-verify-session (server-side gate i welcome-step-save). */
  isAdmin: boolean;
  /** Medarbejder-rækken fra `employees` (null i demo-tilstand eller hvis den ikke findes). */
  employee: Employee | null;
  token?: string;
  expiresAt: number;
};

/** Admin i nogen del af CREW (WELCOME-rolle eller LEARN's employees.is_admin). */
export const isAnyAdmin = (s: CrewSession | null) => !!s && (s.isAdmin || !!s.employee?.is_admin);

const OLD_KEYS = ["ed_user_session", "learn_session"]; // fra de gamle WELCOME/LEARN-apps

// ── localStorage ───────────────────────────────────────────────────────
function readSession(): CrewSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as CrewSession;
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
function writeSession(s: CrewSession) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch { /* fuld/blokeret */ }
}
function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    OLD_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch { /* blokeret */ }
}

// ── Edge functions ─────────────────────────────────────────────────────
type SsoResponse = {
  ok?: boolean;
  valid?: boolean;
  token?: string;
  name?: string;
  role?: string;
  employeeId?: string | null;
  expiresAt?: number;
  exp?: number;
};

async function callSso(body: Record<string, unknown>): Promise<SsoResponse | null> {
  const { data, error } = await supabase.functions.invoke<SsoResponse>("ef-verify-session", { body });
  if (error) throw error;
  return data;
}

// validate svarer med exp i sekunder, issue med expiresAt i ms
function expiryMs(data: SsoResponse): number {
  if (typeof data.expiresAt === "number") return data.expiresAt;
  if (typeof data.exp === "number") return data.exp * 1000;
  return Date.now() + SSO_TTL_MS;
}

const EMP_COLS = "id, navn, is_admin, status, role, color, location";

async function lookupEmployee(employeeId: string | null | undefined, name?: string): Promise<Employee | null> {
  try {
    const q = supabase.from("employees").select(EMP_COLS);
    if (employeeId) {
      const { data } = await q.eq("id", employeeId).maybeSingle();
      return (data as Employee) ?? null;
    }
    if (name) {
      const { data } = await q.eq("navn", name).maybeSingle();
      return (data as Employee) ?? null;
    }
  } catch { /* falder igennem */ }
  return null;
}

async function buildSession(data: SsoResponse, token: string): Promise<CrewSession> {
  // Tokenet skal være sat FØR employees-opslaget (RLS kræver det)
  setSsoToken(token);
  const employee = await lookupEmployee(data.employeeId, data.name);
  return {
    name: data.name || employee?.navn || "",
    role: data.role ?? null,
    employeeId: data.employeeId ?? employee?.id ?? null,
    isAdmin: data.role === "admin",
    employee,
    token,
    expiresAt: expiryMs(data),
  };
}

type VerifyCodeResponse = {
  type?: string;
  name?: string;
  userType?: string;
  userId?: string;
  sessionToken?: string;
};

/** LEARN's gamle login-flow — kun som reserve, hvis ef-verify-session afviser koden. */
async function legacyVerifyCode(code: string): Promise<CrewSession | null> {
  const { data, error } = await supabase.functions.invoke<VerifyCodeResponse>("ef-verify-code", { body: { code } });
  if (error || data?.type !== "user_sites" || !data.name || !data.sessionToken) return null;
  const token = data.sessionToken;
  // Spørg ef-verify-session om rollen (WELCOME-admin), hvis den kan
  let role: string | null = null;
  try {
    const v = await callSso({ action: "validate", token });
    if (v && (v.ok || v.valid)) role = v.role ?? null;
  } catch { /* rolle ukendt */ }
  return buildSession(
    { name: data.name, role: role ?? undefined, employeeId: data.userType === "employee" ? data.userId : null },
    token,
  );
}

export type LoginResult = { ok: true; session: CrewSession } | { ok: false; error: string };

/** Login med personlig kode (samme kode som app.eventday.dk). */
export async function loginWithCode(code: string): Promise<LoginResult> {
  const trimmed = (code || "").trim().toUpperCase();
  if (!/^(.{4}|\d{6})$/.test(trimmed)) return { ok: false, error: "Koden skal være 6 cifre" };

  // Demo-tilstand uden database
  if (!hasSupabase) {
    const session: CrewSession = {
      name: `Demo ${trimmed}`, role: "crew", employeeId: null, isAdmin: false, employee: null,
      expiresAt: Date.now() + SSO_TTL_MS,
    };
    writeSession(session);
    return { ok: true, session };
  }

  try {
    let session: CrewSession | null = null;
    try {
      const data = await callSso({ action: "issue", code: trimmed });
      if (data?.ok && data.token) session = await buildSession(data, data.token);
    } catch { /* prøv reserve-flowet */ }
    if (!session) session = await legacyVerifyCode(trimmed);
    if (!session) return { ok: false, error: "Ukendt kode — prøv igen" };
    writeSession(session);
    if (session.token) writeSsoCookie(session.token);
    return { ok: true, session };
  } catch {
    setSsoToken(null);
    return { ok: false, error: "Noget gik galt — tjek forbindelsen" };
  }
}

/** Autologin: CREW's egen session, ellers en delt SSO-cookie fra en anden eventday-app. */
export async function restoreSession(): Promise<CrewSession | null> {
  const local = readSession();
  if (local && !hasSupabase) return local;
  if (local && isUsableToken(local.token)) {
    setSsoToken(local.token);
    return local;
  }

  if (hasSupabase) {
    const token = readSsoCookie();
    if (token) {
      try {
        // Begge svarformater understøttes (WELCOME: action/ok, LEARN: token/valid)
        const data = await callSso({ action: "validate", token });
        if (data && (data.ok || data.valid)) {
          const session = await buildSession(data, token);
          writeSession(session);
          return session;
        }
      } catch { /* falder igennem til kode-login */ }
    }
  }
  setSsoToken(null);
  clearSession();
  return null;
}

/** Log ud: tokenet er stateless (HMAC), så at rydde cookie + localStorage er logout. */
export function logout() {
  setSsoToken(null);
  clearSession();
  clearSsoCookie();
}
