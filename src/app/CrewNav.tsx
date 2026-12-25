import { NavLink } from "react-router-dom";
import { Home, Compass, GraduationCap, LogOut } from "lucide-react";
import type { CrewSession } from "../shared/auth";

/** Fast bundmenu på tværs af hele CREW — TeamBattle-stil (sort, neon-orange). */
export default function CrewNav({ session, onLogout }: { session: CrewSession; onLogout: () => void }) {
  return (
    <nav
      aria-label="CREW-menu"
      className="fixed bottom-0 inset-x-0 z-30 bg-battle-black/95 backdrop-blur border-t border-battle-orange/30 shadow-[0_-6px_24px_rgba(255,102,0,0.12)]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="max-w-3xl mx-auto flex items-stretch">
        <Tab to="/" end icon={<Home className="w-5 h-5" strokeWidth={1.75} />} label="Hjem" />
        <Tab to="/velkommen" icon={<Compass className="w-5 h-5" strokeWidth={1.75} />} label="Velkommen" />
        <Tab to="/learn" icon={<GraduationCap className="w-5 h-5" strokeWidth={1.75} />} label="Learn" />
        <button
          data-logout-all
          onClick={onLogout}
          title={`Log ud (${session.name})`}
          className="flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-bold uppercase tracking-wider text-gray-500 hover:text-white transition"
        >
          <LogOut className="w-5 h-5" strokeWidth={1.75} />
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
        `flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-bold uppercase tracking-wider transition ${
          isActive
            ? "text-battle-orange drop-shadow-[0_0_6px_rgba(255,102,0,0.8)]"
            : "text-gray-500 hover:text-white"
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}
