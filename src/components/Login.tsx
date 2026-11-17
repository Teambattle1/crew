import { useState } from "react";
import { LogIn, Loader2 } from "lucide-react";
import { setSsoToken, supabase } from "../lib/supabase";
import { saveSession, writeSsoCookie } from "../lib/session";
import type { Employee, Session } from "../lib/types";

type Props = { onLoggedIn: (s: Session) => void };

type VerifyResponse = {
  type?: string;
  name?: string;
  role?: string;
  userType?: string;
  userId?: string;
  sites?: unknown[];
  sessionToken?: string;
};

export function Login({ onLoggedIn }: Props) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 4) {
      setError("Indtast 4-cifret kode");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { data, error: fnErr } = await supabase.functions.invoke<VerifyResponse>("ef-verify-code", {
        body: { code },
      });
      if (fnErr) throw fnErr;

      if (data?.type !== "user_sites" || !data.name) {
        setError("Koden er gyldig, men ikke koblet til en instruktør");
        setLoading(false);
        return;
      }

      // Tokenet skal være på plads FØR employees-opslaget nedenfor — efter
      // RLS-lockdown afviser databasen ellers opslaget (anonymt kald).
      if (data.sessionToken) {
        setSsoToken(data.sessionToken);
        writeSsoCookie(data.sessionToken);
      }

      // Slå medarbejderen op på det unikke id fra verify-code (userId) — navne
      // kan kollidere, hvilket får .maybeSingle() til at fejle ved to ens navne.
      const empQuery = supabase
        .from("employees")
        .select("id, navn, is_admin, status, role, color, location");
      const { data: emp } =
        data.userType === "employee" && data.userId
          ? await empQuery.eq("id", data.userId).maybeSingle()
          : await empQuery.eq("navn", data.name).maybeSingle();

      if (!emp) {
        setSsoToken(null);
        setError(`Bruger "${data.name}" ikke fundet i employees-tabellen`);
        setLoading(false);
        return;
      }

      const session: Session = {
        employee: emp as Employee,
        isAdmin: !!(emp as Employee).is_admin,
        loggedInAt: Date.now(),
        ssoToken: data.sessionToken,
      };
      saveSession(session);
      onLoggedIn(session);
    } catch {
      setError("Kunne ikke verificere kode. Prøv igen.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="ed-card w-full max-w-md p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-ed-orange flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 64 64" fill="none">
              <path d="M16 22h32M16 32h32M16 42h22" stroke="white" strokeWidth="5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">LEARN</h1>
            <p className="text-ed-mute text-sm">Eventday Crew Training</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="ed-label block mb-2">4-cifret kode</label>
            <input
              type="tel"
              inputMode="numeric"
              autoFocus
              maxLength={4}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
              className="ed-input text-center text-2xl tracking-[0.5em] font-bold"
              placeholder="••••"
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading || code.length !== 4}
            className="ed-btn-orange w-full disabled:opacity-50 disabled:cursor-not-allowed py-3"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogIn className="w-5 h-5" />}
            <span>Log ind</span>
          </button>
        </form>

        <p className="text-ed-mute text-xs mt-6 text-center">
          Samme kode som du bruger til app.eventday.dk
        </p>
      </div>
    </div>
  );
}
