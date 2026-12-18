import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { TopBar } from "./components/TopBar";
import { LearnCard } from "./components/LearnCard";
import { TrainingMatrix } from "./components/TrainingMatrix";
import { StepEditor } from "./components/StepEditor";
import Intro from "./components/Intro";
import { useActivities, useEmployees, useModules, useProgress, useSteps } from "./hooks/useLearn";
import { hasSupabase } from "./lib/supabase";
import type { Employee, Session } from "./lib/types";
import type { CrewSession } from "../../shared/auth";
import { SSO_TTL_MS } from "../../shared/sso";

export type View = "me" | "matrix" | "editor";

const VIEW_PATH: Record<View, string> = { me: "/learn", matrix: "/learn/matrix", editor: "/learn/kursusflow" };
const viewFromPath = (p: string): View =>
  p.startsWith("/learn/matrix") ? "matrix" : p.startsWith("/learn/kursusflow") ? "editor" : "me";

type Props = { crew: CrewSession; onLogout: () => void };

/** LEARN-sektionen (tidl. learn.eventday.dk). Login ligger i CREW-skallen. */
export default function LearnSection({ crew, onLogout }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const view = viewFromPath(location.pathname);
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const [previewAsCrew, setPreviewAsCrew] = useState(false);

  // LEARN's session bygges af CREW-sessionen. Admin = employees.is_admin (som før).
  const session: Session | null = crew.employee
    ? { employee: crew.employee, isAdmin: !!crew.employee.is_admin, loggedInAt: crew.expiresAt - SSO_TTL_MS, ssoToken: crew.token }
    : null;

  // Data hentes først efter login (RLS kræver SSO-token) og hentes igen ved brugerskift.
  const authKey = session?.employee.id ?? null;
  const { activities } = useActivities(authKey);
  const { employees, reload: reloadEmployees } = useEmployees(authKey);
  const { steps, reload: reloadSteps } = useSteps(authKey);
  const { modules, reload: reloadModules } = useModules(authKey);
  const { progress, reload: reloadProgress } = useProgress(authKey);

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 pb-28">
        <div className="ed-card max-w-md p-8 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight mb-2">LEARN</h1>
          <p className="text-ed-mute text-sm">
            {hasSupabase
              ? `Vi kunne ikke finde "${crew.name}" i medarbejderlisten, så LEARN-kortet kan ikke vises. Kontakt en admin.`
              : "LEARN kræver forbindelse til databasen og er ikke tilgængelig i demo-tilstand."}
          </p>
        </div>
      </div>
    );
  }

  // Effective session is what the rest of the UI sees — admin powers stripped while previewing
  const effectiveSession: Session = { ...session, isAdmin: previewAsCrew ? false : session.isAdmin };
  const effectiveAdmin = effectiveSession.isAdmin;

  // Ikke-admin (eller preview som crew) må kun se "me"
  if (!effectiveAdmin && view !== "me") return <Navigate to="/learn" replace />;

  const changeView = (v: View) => {
    if (v !== "me") setViewingEmployee(null);
    navigate(VIEW_PATH[v]);
  };

  const togglePreview = () => {
    if (!previewAsCrew) setViewingEmployee(null);
    setPreviewAsCrew(!previewAsCrew);
  };

  const targetEmployee: Employee = viewingEmployee || effectiveSession.employee;

  return (
    <div className="min-h-screen pb-24">
      <Intro />
      <TopBar
        session={effectiveSession}
        realIsAdmin={!!session.isAdmin}
        previewAsCrew={previewAsCrew}
        onTogglePreview={togglePreview}
        view={view}
        onChangeView={changeView}
        onLogout={onLogout}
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
          onPickEmployee={(emp) => { setViewingEmployee(emp); navigate("/learn"); }}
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
