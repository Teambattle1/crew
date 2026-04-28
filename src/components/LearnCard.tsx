import { useMemo, useState } from "react";
import { ExternalLink, Headphones, Video, FileText, Link2, Lock, X } from "lucide-react";
import type { Activity, LearnModule, LearnProgress, LearnStep, Session } from "../lib/types";
import { StepIcon } from "./StepIcon";

type Props = {
  session: Session;
  activities: Activity[];
  steps: LearnStep[];
  modules: LearnModule[];
  progress: LearnProgress[];
};

export function LearnCard({ session, activities, steps, modules, progress }: Props) {
  const myProgress = useMemo(
    () => new Set(progress.filter((p) => p.employee_id === session.employee.id).map((p) => p.step_id)),
    [progress, session.employee.id],
  );

  const stepsByActivity = useMemo(() => {
    const map: Record<string, LearnStep[]> = {};
    for (const s of steps) (map[s.activity_id] = map[s.activity_id] || []).push(s);
    return map;
  }, [steps]);

  const [openStep, setOpenStep] = useState<{ step: LearnStep; activity: Activity } | null>(null);
  const stepModules = useMemo(
    () => (openStep ? modules.filter((m) => m.step_id === openStep.step.id) : []),
    [modules, openStep],
  );

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Mit LEARN-kort</h2>
          <p className="text-ed-mute text-sm mt-0.5">
            Dine 12 aktiviteter — udfyldte ikoner = bestået step. Aktiviteter du endnu ikke er trænet i er greyed out.
          </p>
        </div>
      </div>

      <div className="ed-card divide-y divide-ed-line">
        {activities.map((act) => {
          const list = stepsByActivity[act.id] || [];
          const total = list.length;
          const done = list.filter((s) => myProgress.has(s.id)).length;
          const cleared = total > 0 && done === total;
          const dim = total === 0 || done === 0;

          return (
            <div key={act.id} className={`flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3 ${dim ? "opacity-50" : ""}`}>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-xs shrink-0 border border-white/10"
                style={{ background: act.color || "#243558" }}
                title={act.name}
              >
                {act.name.replace("Team", "")}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <h3 className="font-bold truncate">{act.name}</h3>
                  {cleared && <span className="text-[10px] uppercase tracking-wider text-ed-orange font-bold">Cleared</span>}
                </div>
                <div className="text-xs text-ed-mute">
                  {total === 0 ? "Ingen steps oprettet endnu" : `${done}/${total} steps`}
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {total === 0 && <Lock className="w-4 h-4 text-ed-mute" />}
                {list.map((s) => {
                  const isDone = myProgress.has(s.id);
                  return (
                    <button
                      key={s.id}
                      onClick={() => setOpenStep({ step: s, activity: act })}
                      title={s.title}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 transition ${
                        isDone
                          ? "bg-ed-orange text-white shadow-md"
                          : "bg-transparent border border-ed-line text-ed-mute hover:bg-ed-navy-2"
                      }`}
                    >
                      <StepIcon name={s.icon} className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {openStep && (
        <StepDetailModal
          step={openStep.step}
          activity={openStep.activity}
          done={myProgress.has(openStep.step.id)}
          modules={stepModules}
          onClose={() => setOpenStep(null)}
        />
      )}
    </div>
  );
}

function StepDetailModal({
  step, activity, done, modules, onClose,
}: { step: LearnStep; activity: Activity; done: boolean; modules: LearnModule[]; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-6" onClick={onClose}>
      <div className="ed-card w-full max-w-lg p-5 sm:p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-xs uppercase tracking-wider font-bold" style={{ color: activity.color || "#fff" }}>{activity.name}</p>
            <h3 className="text-xl font-extrabold leading-tight">{step.title}</h3>
            <span className={`inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${done ? "bg-ed-orange text-white" : "bg-ed-navy-2 text-ed-mute"}`}>
              {done ? "Bestået" : "Mangler"}
            </span>
          </div>
          <button onClick={onClose} className="ed-btn-ghost p-2"><X className="w-4 h-4" /></button>
        </div>

        {step.description && <p className="text-sm text-white/80 whitespace-pre-wrap mb-4">{step.description}</p>}

        <h4 className="ed-label mb-2">Læringsmoduler</h4>
        {modules.length === 0 ? (
          <p className="text-sm text-ed-mute">Ingen moduler tilkoblet endnu.</p>
        ) : (
          <ul className="space-y-2">
            {modules.map((m) => <ModuleRow key={m.id} m={m} />)}
          </ul>
        )}
      </div>
    </div>
  );
}

function ModuleRow({ m }: { m: LearnModule }) {
  const Icon = m.kind === "video" ? Video : m.kind === "podcast" ? Headphones : m.kind === "pdf" ? FileText : Link2;
  const inner = (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-ed-navy-2 border border-ed-line hover:border-ed-orange transition">
      <div className="w-9 h-9 rounded-lg bg-ed-navy-3 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{m.title}</p>
        {m.note && <p className="text-xs text-ed-mute truncate">{m.note}</p>}
      </div>
      {m.url && <ExternalLink className="w-4 h-4 text-ed-mute shrink-0" />}
    </div>
  );
  if (m.url) return <li><a href={m.url} target="_blank" rel="noreferrer">{inner}</a></li>;
  return <li>{inner}</li>;
}
