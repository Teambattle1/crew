import React, { useState, useEffect } from "react";
import Intro from "./pages/Intro";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Journey from "./pages/Journey";
import LearnModal from "./components/LearnModal";
import WelcomeChecklist from "./components/checklist/WelcomeChecklist";
import { STEPS } from "./data/steps";
import { hasSupabase } from "./lib/supabase";
import { restoreSession, loginWithCode } from "./lib/auth";
import { loadSteps } from "./lib/stepContent";

export default function App() {
  const [phase, setPhase] = useState("boot"); // boot | intro | landing | login | app
  const [user, setUser] = useState(null);

  const [steps, setSteps] = useState(STEPS.map((s) => ({ ...s, buttons: [] })));
  const [unlocked, setUnlocked] = useState([true, true, false, false, false, false, false]);
  const [done, setDone] = useState([true, false, false, false, false, false, false]);
  const [showLearn, setShowLearn] = useState(false); // learn.eventday.dk-iframe ved "du er klar"

  // Autologin: delt SSO-cookie (fra fx app.eventday.dk) eller welcome's egen huskede session.
  // Plus ?code=XXXX i URL'en → log direkte ind via et link (SMS/app).
  useEffect(() => {
    (async () => {
      const params = new URLSearchParams(window.location.search);
      const urlCode = params.get("code");
      if (urlCode) {
        const r = await loginWithCode(urlCode);
        // Fjern ?code= fra URL'en uanset udfald, så koden ikke bliver liggende synligt
        window.history.replaceState({}, "", window.location.pathname);
        if (r.ok) { setUser(r.session); setPhase("app"); return; }
      }
      const s = await restoreSession();
      if (s) { setUser(s); setPhase("app"); return; }
      setPhase("intro");
    })();
  }, []);

  // Hent trin-indhold (title/sub/body) + knapper + aktivitets-pills fra DB
  // (fallback: statisk steps.js). Genindlæses når admin har gemt et trin.
  // Hentes først efter login: tabellerne er låst til staff (SSO-token), så før
  // login svarer databasen ikke — og indholdet vises alligevel kun efter login.
  const reloadSteps = () => { loadSteps().then(setSteps); };
  useEffect(() => { if (user) reloadSteps(); }, [user]);

  // Hent medarbejderens fremgang når logget ind
  useEffect(() => {
    if (!user || !hasSupabase) return;
    (async () => {
      // TODO (Claude Code): hent fra welcome_employee_progress for user.employee_id
      // const { data } = await supabase
      //   .from("welcome_employee_progress")
      //   .select("step_id, status")
      //   .eq("employee_id", user.employeeId);
      // map data -> unlocked/done arrays
    })();
  }, [user]);

  const complete = async (i) => {
    const nd = [...done]; nd[i] = true; setDone(nd);
    // Sidste trin "Du er klar" → åbn træningsmodulet (learn.eventday.dk) i iframe
    if (steps[i]?.id === "klar") setShowLearn(true);
    // TODO (Claude Code): upsert welcome_employee_progress status='done'
  };

  const toggleLock = async (i) => {
    const nu = [...unlocked]; nu[i] = !nu[i]; setUnlocked(nu);
    // TODO (Claude Code): upsert welcome_employee_progress status='open'/'locked' (admin only)
  };

  if (phase === "boot") return null; // kort opstart mens vi tjekker for eksisterende login
  if (phase === "intro") return <Intro onContinue={() => setPhase("landing")} />;
  if (phase === "landing") return <Landing onContinue={() => setPhase("login")} />;
  if (phase === "login") return <Login onLogin={(u) => { setUser(u); setPhase("app"); }} />;
  return (
    <>
      <Journey
        steps={steps}
        unlocked={unlocked}
        done={done}
        onComplete={complete}
        onToggleLock={toggleLock}
        onReload={reloadSteps}
        isAdmin={!!user?.isAdmin}
      />
      {showLearn && <LearnModal user={user} onClose={() => setShowLearn(false)} />}
      <WelcomeChecklist user={user} />
    </>
  );
}
