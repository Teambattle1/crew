import { useState } from "react";
import { Link } from "react-router-dom";
import { Compass, GraduationCap, BookOpen, ArrowRight } from "lucide-react";
import HandbookSearch from "../features/welcome/components/HandbookSearch";
import type { CrewSession } from "../shared/auth";

/** CREW-forsiden: én indgang til onboarding, træning og personalehåndbogen. */
export default function Home({ session }: { session: CrewSession }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const firstName = (session.employee?.navn || session.name || "").split(" ")[0];

  return (
    <div className="min-h-screen pb-28">
      <header className="max-w-3xl mx-auto px-5 pt-10 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-ed-orange flex items-center justify-center font-extrabold text-lg">C</div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight leading-none">
              CREW<span className="text-ed-orange">.</span>
            </h1>
            <p className="text-ed-mute text-sm">Eventday · TeamBattle</p>
          </div>
        </div>
        <p className="mt-6 text-lg">
          Hej{firstName ? ` ${firstName}` : ""} — her finder du alt til dig som crew.
        </p>
      </header>

      <main className="max-w-3xl mx-auto px-5 grid gap-4">
        <Tile
          to="/velkommen"
          icon={<Compass className="w-6 h-6 text-white" />}
          title="Velkommen"
          text="Din instruktør-rejse: fra ny ansat til klar instruktør, ét trin ad gangen."
        />
        <Tile
          to="/learn"
          icon={<GraduationCap className="w-6 h-6 text-white" />}
          title="LEARN"
          text="Dit træningskort for de 12 TEAMBATTLE-aktiviteter — moduler, krav og fremgang."
        />
        <button onClick={() => setSearchOpen(true)} className="ed-card p-5 flex items-center gap-4 text-left hover:border-ed-orange/60 transition">
          <span className="w-12 h-12 rounded-2xl bg-ed-navy-3 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6 text-white" />
          </span>
          <span className="flex-1">
            <span className="block font-extrabold text-lg">Spørg håndbogen</span>
            <span className="block text-ed-mute text-sm">Søg i personalehåndbogen: løn, kørsel, regler og meget mere.</span>
          </span>
          <ArrowRight className="w-5 h-5 text-ed-mute" />
        </button>
      </main>

      {searchOpen && (
        <div className="crew-welcome-scope">
          <HandbookSearch onClose={() => setSearchOpen(false)} />
        </div>
      )}
    </div>
  );
}

function Tile({ to, icon, title, text }: { to: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link to={to} className="ed-card p-5 flex items-center gap-4 hover:border-ed-orange/60 transition">
      <span className="w-12 h-12 rounded-2xl bg-ed-orange flex items-center justify-center shrink-0">{icon}</span>
      <span className="flex-1">
        <span className="block font-extrabold text-lg">{title}</span>
        <span className="block text-ed-mute text-sm">{text}</span>
      </span>
      <ArrowRight className="w-5 h-5 text-ed-mute" />
    </Link>
  );
}
