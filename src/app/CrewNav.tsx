import { NavLink } from "react-router-dom";
import { Home, Compass, GraduationCap, LogOut } from "lucide-react";
import type { CrewSession } from "../shared/auth";

/** Fast bundmenu på tværs af hele CREW — én tilgang til alt crew-indhold. */
export default function CrewNav({ session, onLogout }: { session: CrewSession; onLogout: () => void }) {
  return (
    <nav
      aria-label="CREW-menu"
      className="fixed bottom-0 inset-x-0 z-30 bg-ed-ink/95 backdrop-blur border-t border-ed-line"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="max-w-3xl mx-auto flex items-stretch">
        <Tab to="/" end icon={<Home className="w-5 h-5" />} label="Hjem" />
        <Tab to="/velkommen" icon={<Compass className="w-5 h-5" />} label="Velkommen" />
        <Tab to="/learn" icon={<GraduationCap className="w-5 h-5" />} label="LEARN" />
        <button
          onClick={onLogout}
          title={`Log ud (${session.name})`}
          className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ed-mute hover:text-white"
        >
          <LogOut className="w-5 h-5" />
          Log ud
        </button>
      </div>
    </nav>
  );
}

function Tab({ to, end, icon, label }: { to: string; end?: boolean; icon: React.ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold uppercase tracking-wider transition ${
          isActive ? "text-ed-orange" : "text-ed-mute hover:text-white"
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}
