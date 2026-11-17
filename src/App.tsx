import { useEffect, useState } from "react";
import { Login } from "./components/Login";
import { TopBar } from "./components/TopBar";
import { LearnCard } from "./components/LearnCard";
import { TrainingMatrix } from "./components/TrainingMatrix";
import { StepEditor } from "./components/StepEditor";
import LearnChecklist from "./components/checklist/LearnChecklist";
import { clearSession, loadSession, restoreSessionFromSso } from "./lib/session";
import { useActivities, useEmployees, useModules, useProgress, useSteps } from "./hooks/useLearn";
import type { Employee, Session } from "./lib/types";

type View = "me" | "matrix" | "editor";

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession());
  const [view, setView] = useState<View>("me");
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const [previewAsCrew, setPreviewAsCrew] = useState(false);
  // Udledt af samme session-værdi som ovenfor (ikke et ekstra loadSession()-kald), så de to altid stemmer overens.
  const [ssoChecking, setSsoChecking] = useState<boolean>(session == null);

  // Ingen lokal session? Prøv auto-login via det delte SSO-nøglekort (.eventday.dk).
  useEffect(() => {
    // Har vi allerede en session, er ssoChecking false fra start — intet at gøre.
    if (session) return;
    let cancelled = false;
    (async () => {
      const restored = await restoreSessionFromSso();
      if (!cancelled) {
        if (restored) setSession(restored);
        setSsoChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Data hentes først efter login (RLS kræver SSO-token) og hentes igen ved brugerskift.
  const authKey = session?.employee.id ?? null;
  const { activities } = useActivities(authKey);
  const { employees, reload: reloadEmployees } = useEmployees(authKey);
  const { steps, reload: reloadSteps } = useSteps(authKey);
  const { modules, reload: reloadModules } = useModules(authKey);
  const { progress, reload: reloadProgress } = useProgress(authKey);

  // Effective session is what the rest of the UI sees — admin powers stripped while previewing
  const effectiveSession: Session | null = session
    ? { ...session, isAdmin: previewAsCrew ? false : session.isAdmin }
    : null;
  const effectiveAdmin = !!effectiveSession?.isAdmin;

  // Ikke-admin (eller preview som crew) må kun se "me" — justeres under render i stedet for i en effekt.
  if (effectiveSession && !effectiveAdmin && view !== "me") setView("me");

  // When leaving "me" view, reset back to own LEARN card
  const changeView = (v: View) => {
    setView(v);
    if (v !== "me") setViewingEmployee(null);
  };

  // Previewing as crew = always see own card
  const togglePreview = () => {
    if (!previewAsCrew) setViewingEmployee(null);
    setPreviewAsCrew(!previewAsCrew);
  };

  // Checklist mode (kun admin) — med i ALLE grene, så laget slukker sig selv ved log ud.
  const checklist = <LearnChecklist session={session} view={view} />;

  if (!session && ssoChecking) return <div className="min-h-screen">{checklist}</div>;
  if (!session || !effectiveSession) return <>{checklist}<Login onLoggedIn={setSession} /></>;

  const targetEmployee: Employee = viewingEmployee || effectiveSession.employee;

  return (
    <div className="min-h-screen">
      {checklist}
      <TopBar
        session={effectiveSession}
        realIsAdmin={!!session.isAdmin}
        previewAsCrew={previewAsCrew}
        onTogglePreview={togglePreview}
        view={view}
        onChangeView={changeView}
        onLogout={() => { clearSession(); setSession(null); }}
      />
      {previewAsCrew && (
        <div className="bg-ed-orange/15 border-b border-ed-orange/40 text-ed-orange text-xs uppercase tracking-wider font-bold py-2 px-4 text-center">
          PREVIEW: DU SER APPEN SOM ET ALMINDELIGT CREW-MEDLEM. KLIK "AFSLUT PREVIEW" FOR AT GÅ TILBAGE.
        </div>
      )}
      {view === "me" && (
        <LearnCard
          session={effectiveSession}
          targetEmployee={targetEmployee}
          isViewingOther={!!viewingEmployee && viewingEmployee.id !== session.employee.id}
          onBackToOwn={() => setViewingEmployee(null)}
          activities={activities}
          steps={steps}
          modules={modules}
          progress={progress}
          onChanged={() => { reloadSteps(); reloadModules(); reloadProgress(); }}
        />
      )}
      {view === "matrix" && effectiveAdmin && (
        <TrainingMatrix
          session={effectiveSession}
          activities={activities}
          employees={employees}
          steps={steps}
          progress={progress}
          onProgressChanged={() => { reloadProgress(); reloadEmployees(); }}
          onPickEmployee={(emp) => { setViewingEmployee(emp); setView("me"); }}
        />
      )}
      {view === "editor" && effectiveAdmin && (
        <StepEditor
          activities={activities}
          steps={steps}
          modules={modules}
          onChanged={() => { reloadSteps(); reloadModules(); }}
        />
      )}
    </div>
  );
}
