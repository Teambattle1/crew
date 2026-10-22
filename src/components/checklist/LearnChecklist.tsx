// LEARN's indgang til Checklist mode (fra teambattle-workspace/checklist-kit).
// Kun en admin-session får laget. Ret ALDRIG i de kopierede cm*-filer her —
// ret i kittet og kopiér videre, så alle apps følger med.
import ChecklistMode from "./ChecklistMode";
import { LEARN_SCREENS } from "./cmScreens";
import { supabase } from "../../lib/supabase";
import { version } from "../../../package.json";
import type { Session } from "../../lib/types";

type Props = {
  /** Den RIGTIGE session (ikke effectiveSession) — så laget også virker i «Preview som crew». */
  session: Session | null;
  /** App.tsx' view-state; LEARN har ingen router, så det er skærmnøglen. */
  view: string;
};

export default function LearnChecklist({ session, view }: Props) {
  const routeKey = () => (session ? view : "login");
  return (
    <ChecklistMode
      app="learn"
      appName="LEARN"
      version={version}
      isAdmin={!!session?.isAdmin}
      supabase={supabase}
      screens={LEARN_SCREENS}
      routeKey={routeKey}
      getContext={() => ({ user: session?.employee.navn, employeeId: session?.employee.id })}
    />
  );
}
