import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Intro from "./features/welcome/pages/Intro";
import Landing from "./features/welcome/pages/Landing";
import Login from "./features/welcome/pages/Login";
import WelcomeSection from "./features/welcome/WelcomeSection";
import LearnSection from "./features/learn/LearnSection";
import Home from "./app/Home";
import CrewNav from "./app/CrewNav";
import CrewChecklist from "./shared/checklist/CrewChecklist";
import { loginWithCode, logout, restoreSession, type CrewSession } from "./shared/auth";

type Phase = "boot" | "intro" | "landing" | "login" | "app";

/**
 * CREW — én indgang for crew: Velkommen (tidl. WELCOME) + LEARN.
 * Ikke logget ind: intro → forside (rekruttering) → login. Logget ind: ruterne.
 */
export default function App() {
  const [phase, setPhase] = useState<Phase>("boot");
  const [session, setSession] = useState<CrewSession | null>(null);

  // Autologin: ?code=XXXX (link fra SMS/app) → husket session → delt SSO-cookie.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const params = new URLSearchParams(window.location.search);
      const urlCode = params.get("code");
      if (urlCode) {
        const r = await loginWithCode(urlCode);
        // Fjern ?code= fra URL'en uanset udfald, så koden ikke bliver liggende synligt
        params.delete("code");
        const rest = params.toString();
        window.history.replaceState({}, "", window.location.pathname + (rest ? `?${rest}` : ""));
        if (r.ok && !cancelled) { setSession(r.session); setPhase("app"); return; }
      }
      const s = await restoreSession();
      if (cancelled) return;
      if (s) { setSession(s); setPhase("app"); return; }
      setPhase("intro");
    })();
    return () => { cancelled = true; };
  }, []);

  const doLogout = () => {
    logout();
    setSession(null);
    setPhase("login");
  };

  const checklist = <CrewChecklist session={session} />;

  if (phase === "boot") return checklist; // kort opstart mens vi tjekker for eksisterende login
  if (phase === "intro") return <>{checklist}<div className="crew-welcome"><Intro onContinue={() => setPhase("landing")} /></div></>;
  if (phase === "landing") return <>{checklist}<div className="crew-welcome"><Landing onContinue={() => setPhase("login")} /></div></>;
  if (phase === "login" || !session) {
    return (
      <>
        {checklist}
        <div className="crew-welcome">
          <Login onLogin={(u: CrewSession) => { setSession(u); setPhase("app"); }} />
        </div>
      </>
    );
  }

  return (
    <>
      {checklist}
      <Routes>
        <Route path="/" element={<Home session={session} />} />
        <Route path="/velkommen" element={<WelcomeSection user={session} />} />
        <Route path="/learn/*" element={<LearnSection crew={session} onLogout={doLogout} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CrewNav session={session} onLogout={doLogout} />
    </>
  );
}
