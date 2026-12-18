// CREW's indgang til Checklist mode (fra teambattle-workspace/checklist-kit).
// Kun admin får laget. Ret ALDRIG i de kopierede cm*-filer her — ret i kittet og
// kopiér videre, så alle apps følger med.
import { useLocation } from "react-router-dom";
import ChecklistMode from "./ChecklistMode";
import { CREW_SCREENS, crewRouteKey } from "./cmScreens";
import { supabase } from "../supabase";
import { getSsoToken } from "../sso";
import { isAnyAdmin, type CrewSession } from "../auth";
import { version } from "../../../package.json";

export default function CrewChecklist({ session }: { session: CrewSession | null }) {
  const { pathname } = useLocation();
  const routeKey = () => (session ? crewRouteKey(pathname) : "login");
  return (
    <ChecklistMode
      app="crew"
      appName="CREW"
      version={version}
      isAdmin={isAnyAdmin(session)}
      supabase={supabase}
      screens={CREW_SCREENS}
      routeKey={routeKey}
      ssoToken={getSsoToken}
      getContext={() => ({ user: session?.name || undefined, role: session?.role, employeeId: session?.employeeId })}
    />
  );
}
