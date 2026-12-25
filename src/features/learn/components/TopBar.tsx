import { LogOut, GraduationCap, LayoutGrid, BookOpen, Eye, EyeOff, ClipboardCheck } from "lucide-react";
import { openChecklistPanel } from "../../../shared/checklist/cmCore";
import type { Session } from "../lib/types";

import type { View } from "../LearnSection";

type Props = {
  session: Session;
  realIsAdmin: boolean;
  previewAsCrew: boolean;
  onTogglePreview: () => void;
  view: View;
  onChangeView: (v: View) => void;
  onLogout: () => void;
};

export function TopBar({ session, realIsAdmin, previewAsCrew, onTogglePreview, view, onChangeView, onLogout }: Props) {
  return (
    <header className="sticky top-0 z-30 bg-ed-ink/85 backdrop-blur border-b border-ed-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-ed-orange flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold tracking-tight text-lg leading-none">LEARN</h1>
            <p className="text-ed-mute text-xs truncate">{session.employee.navn}</p>
          </div>
        </div>

        <nav className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <NavButton active={view === "me"} onClick={() => onChangeView("me")} icon={<GraduationCap className="w-4 h-4" />} label="Mit LEARN" />
          {session.isAdmin && (
            <>
              <NavButton active={view === "matrix"} onClick={() => onChangeView("matrix")} icon={<LayoutGrid className="w-4 h-4" />} label="Matrix" />
              <NavButton active={view === "editor"} onClick={() => onChangeView("editor")} icon={<BookOpen className="w-4 h-4" />} label="Kursusflow" />
            </>
          )}
          {realIsAdmin && (
            <button
              onClick={onTogglePreview}
              title={previewAsCrew ? "Afslut crew-preview" : "Forhåndsvis appen som crew"}
              className={`ed-btn px-2 sm:px-3 py-2 text-sm ${previewAsCrew ? "bg-ed-orange text-white" : "bg-transparent border border-ed-line hover:bg-ed-navy-2"}`}
            >
              {previewAsCrew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="hidden sm:inline">{previewAsCrew ? "Afslut preview" : "Preview som crew"}</span>
            </button>
          )}
          {realIsAdmin && (
            <button
              onClick={openChecklistPanel}
              title="Checklist mode"
              aria-label="Checklist mode"
              data-testid="cm-open"
              className="ed-btn px-2 sm:px-3 py-2 text-sm bg-transparent border border-ed-line hover:bg-ed-navy-2"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span className="hidden lg:inline">Checklist mode</span>
            </button>
          )}
          <button data-logout-all onClick={onLogout} className="ed-btn-ghost px-2 sm:px-3 py-2 text-sm" title="Log ud">
            <LogOut className="w-4 h-4" />
          </button>
        </nav>
      </div>
    </header>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`ed-btn px-2 sm:px-3 py-2 text-sm ${active ? "bg-ed-orange text-white" : "bg-transparent border border-ed-line hover:bg-ed-navy-2"}`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
