import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Journey from "./pages/Journey";
import { STEPS } from "./data/steps";
import { hasSupabase } from "../../shared/supabase";
import { loadSteps } from "./lib/stepContent";

// Velkommen-sektionen (tidl. welcome.eventday.dk): instruktør-rejsen.
// Login/intro ligger nu i CREW-skallen (src/App.tsx) — her er vi altid logget ind.
export default function WelcomeSection({ user }) {
  const navigate = useNavigate();
  const [steps, setSteps] = useState(STEPS.map((s) => ({ ...s, buttons: [] })));
  const [unlocked, setUnlocked] = useState([true, true, false, false, false, false, false]);
  const [done, setDone] = useState([true, false, false, false, false, false, false]);

  // Hent trin-indhold (title/sub/body) + knapper + aktivitets-pills fra DB
  // (fallback: statisk steps.js). Genindlæses når admin har gemt et trin.
  // Tabellerne er låst til staff (SSO-token) — vi er logget ind når sektionen vises.
  const reloadSteps = () => { loadSteps().then(setSteps); };
  useEffect(() => { if (user) reloadSteps(); }, [user]);

  // Hent medarbejderens fremgang når logget ind
  useEffect(() => {
    if (!user || !hasSupabase) return;
    (async () => {
      // TODO (Claude Code): hent fra welcome_employee_progress for user.employeeId
      // map data -> unlocked/done arrays
    })();
  }, [user]);

  const complete = async (i) => {
    const nd = [...done]; nd[i] = true; setDone(nd);
    // Sidste trin "Du er klar" → videre til LEARN (samme app nu — ingen iframe)
    if (steps[i]?.id === "klar") navigate("/learn");
    // TODO (Claude Code): upsert welcome_employee_progress status='done'
  };

  const toggleLock = async (i) => {
    const nu = [...unlocked]; nu[i] = !nu[i]; setUnlocked(nu);
    // TODO (Claude Code): upsert welcome_employee_progress status='open'/'locked' (admin only)
  };

  return (
    <div className="crew-welcome">
      <Journey
        steps={steps}
        unlocked={unlocked}
        done={done}
        onComplete={complete}
        onToggleLock={toggleLock}
        onReload={reloadSteps}
        isAdmin={!!user?.isAdmin}
      />
    </div>
  );
}
