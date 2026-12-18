import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Compass, GraduationCap, BookOpen, LayoutGrid } from "lucide-react";
import HandbookSearch from "../features/welcome/components/HandbookSearch";
import type { CrewSession } from "../shared/auth";

type Tile = { key: string; title: string; sub: string; icon: React.ReactNode; onClick: () => void };

/** CREW-forsiden i TeamBattle-stil (som app.eventday.dk): sort, neon-orange, runde lysende knapper. */
export default function Home({ session }: { session: CrewSession }) {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const firstName = (session.employee?.navn || session.name || "").split(" ")[0];

  const tiles: Tile[] = [
    { key: "velkommen", title: "VELKOMMEN", sub: "Din instruktør-rejse", icon: <Compass strokeWidth={1.5} />, onClick: () => navigate("/velkommen") },
    { key: "learn", title: "LEARN", sub: "Træning · 12 aktiviteter", icon: <GraduationCap strokeWidth={1.5} />, onClick: () => navigate("/learn") },
    { key: "haandbog", title: "HÅNDBOG", sub: "Spørg håndbogen", icon: <BookOpen strokeWidth={1.5} />, onClick: () => setSearchOpen(true) },
    // Genvej til MY — samme SSO-cookie (.eventday.dk), så man lander logget ind.
    { key: "my", title: "MY", sub: "my.eventday.dk", icon: <LayoutGrid strokeWidth={1.5} />, onClick: () => { window.location.href = "https://my.eventday.dk"; } },
  ];

  return (
    <div className="min-h-screen pb-28 flex flex-col">
      <header className="pt-12 sm:pt-16 pb-8 text-center px-5">
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.35em] text-ed-mute">
          <span className="text-white">TEAM</span><span className="text-battle-orange">BATTLE</span> · EVENTDAY
        </p>
        <h1 className="mt-3 text-6xl sm:text-7xl font-extrabold tracking-tight text-battle-orange drop-shadow-[0_0_18px_rgba(255,102,0,0.55)]">
          CREW
        </h1>
        <div className="mx-auto mt-4 h-[3px] w-20 rounded-full bg-battle-orange shadow-neon" />
        <p className="mt-6 text-sm sm:text-base font-semibold uppercase tracking-[0.2em] text-gray-300">
          {firstName ? <>Hej <span className="text-white">{firstName}</span></> : "Velkommen"}
        </p>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-8 sm:gap-10 justify-items-center">
          {tiles.map((t, i) => (
            <button
              key={t.key}
              onClick={t.onClick}
              className="group flex flex-col items-center gap-3 sm:gap-4 outline-none touch-manipulation select-none crew-rise"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <span className="relative flex items-center justify-center rounded-full border-2 border-battle-orange/70 bg-battle-grey/40 backdrop-blur-sm shadow-neon transition-all duration-200 group-hover:border-battle-orange group-hover:shadow-neon-hover group-hover:-translate-y-1 group-hover:scale-105 group-active:scale-95 w-28 h-28 sm:w-36 sm:h-36 [&_svg]:w-11 [&_svg]:h-11 sm:[&_svg]:w-14 sm:[&_svg]:h-14 text-white">
                <span className="absolute inset-0 rounded-full bg-battle-orange opacity-10 blur-lg transition-opacity group-hover:opacity-25" />
                <span className="relative drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]">{t.icon}</span>
              </span>
              <span className="text-center">
                <span className="block text-xs sm:text-lg font-extrabold uppercase tracking-wider text-battle-orange drop-shadow-[0_0_5px_rgba(255,102,0,0.7)]">
                  {t.title}
                </span>
                <span className="block mt-0.5 text-[10px] sm:text-sm text-gray-500">{t.sub}</span>
              </span>
            </button>
          ))}
        </div>
      </main>

      {searchOpen && (
        <div className="crew-welcome-scope">
          <HandbookSearch onClose={() => setSearchOpen(false)} />
        </div>
      )}
    </div>
  );
}
