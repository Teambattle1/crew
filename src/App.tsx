import { useEffect, useState } from "react";
import { Login } from "./components/Login";
import { TopBar } from "./components/TopBar";
import { LearnCard } from "./components/LearnCard";
import { TrainingMatrix } from "./components/TrainingMatrix";
import { StepEditor } from "./components/StepEditor";
import { clearSession, loadSession } from "./lib/session";
import { useActivities, useEmployees, useModules, useProgress, useSteps } from "./hooks/useLearn";
import type { Employee, Session } from "./lib/types";

type View = "me" | "matrix" | "editor";

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession());
  const [view, setView] = useState<View>("me");
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);

  const { activities } = useActivities();
  const { employees, reload: reloadEmployees } = useEmployees();
  const { steps, reload: reloadSteps } = useSteps();
  const { modules, reload: reloadModules } = useModules();
  const { progress, reload: reloadProgress } = useProgress();

  useEffect(() => {
    if (session && !session.isAdmin && view !== "me") setView("me");
  }, [session, view]);

  // When leaving "me" view, reset back to own LEARN card
  useEffect(() => {
    if (view !== "me") setViewingEmployee(null);
  }, [view]);

  if (!session) return <Login onLoggedIn={setSession} />;

  const targetEmployee: Employee = viewingEmployee || session.employee;

  return (
    <div className="min-h-screen">
      <TopBar
        session={session}
        view={view}
        onChangeView={setView}
        onLogout={() => { clearSession(); setSession(null); }}
      />
      {view === "me" && (
        <LearnCard
          session={session}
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
      {view === "matrix" && session.isAdmin && (
        <TrainingMatrix
          session={session}
          activities={activities}
          employees={employees}
          steps={steps}
          progress={progress}
          onProgressChanged={() => { reloadProgress(); reloadEmployees(); }}
          onPickEmployee={(emp) => { setViewingEmployee(emp); setView("me"); }}
        />
      )}
      {view === "editor" && session.isAdmin && (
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
