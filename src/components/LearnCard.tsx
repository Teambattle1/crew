import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Headphones, Video, FileText, Link2, Plus, Minus, Trash2, Save, X, Check } from "lucide-react";
import type { Activity, LearnModule, LearnProgress, LearnStep, ModuleKind, Session } from "../lib/types";
import { ActivityIcon } from "../lib/activityIcons";
import { StepIcon, STEP_ICON_KEYS } from "./StepIcon";
import { supabase } from "../lib/supabase";

const DEFAULT_SLOTS = 3; // start with STEP 1-3 visible; admin can +/- from there

type Props = {
  session: Session;
  activities: Activity[];
  steps: LearnStep[];
  modules: LearnModule[];
  progress: LearnProgress[];
  onChanged: () => void;
};

export function LearnCard({ session, activities, steps, modules, progress, onChanged }: Props) {
  const myProgress = useMemo(
    () => new Set(progress.filter((p) => p.employee_id === session.employee.id).map((p) => p.step_id)),
    [progress, session.employee.id],
  );

  const stepsByActivity = useMemo(() => {
    const map: Record<string, LearnStep[]> = {};
    for (const s of steps)
      (map[s.activity_id] = map[s.activity_id] || []).push(s);
    Object.values(map).forEach((arr) => arr.sort((a, b) => a.step_order - b.step_order));
    return map;
  }, [steps]);

  const [openCard, setOpenCard] = useState<{ activityId: string; slot: number } | null>(null);
  const [extraSlots, setExtraSlots] = useState<Record<string, number>>({});

  function slotCountFor(activityId: string, stepCount: number) {
    const minSlots = Math.max(DEFAULT_SLOTS, stepCount);
    return minSlots + (extraSlots[activityId] || 0);
  }

  function addSlot(activityId: string) {
    setExtraSlots((s) => ({ ...s, [activityId]: (s[activityId] || 0) + 1 }));
  }

  function removeSlot(activityId: string, stepCount: number) {
    const total = slotCountFor(activityId, stepCount);
    if (total <= DEFAULT_SLOTS) return;
    if (total <= stepCount) return; // last slot has a real step — admin must delete it inside the card first
    if (openCard?.activityId === activityId && openCard.slot === total - 1) setOpenCard(null);
    setExtraSlots((s) => ({ ...s, [activityId]: Math.max(0, (s[activityId] || 0) - 1) }));
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold tracking-tight">Mit LEARN-kort</h2>
        <p className="text-ed-mute text-sm mt-0.5">
          {session.isAdmin
            ? "Klik på et STEP for at oprette eller redigere kursusflowet. Brug + / − til at tilføje eller fjerne tomme step-pladser."
            : "Klik på et STEP for at se modulerne. Orange = bestået."}
        </p>
      </div>

      <ul className="divide-y divide-ed-line">
        {activities.map((act) => {
          const list = stepsByActivity[act.id] || [];
          const isOpen = openCard?.activityId === act.id;
          const slots = slotCountFor(act.id, list.length);
          const canRemove = slots > Math.max(DEFAULT_SLOTS, list.length);
          return (
            <li key={act.id} className="py-3">
              <ActivityRow
                activity={act}
                steps={list}
                slots={slots}
                myProgress={myProgress}
                openSlot={isOpen ? openCard!.slot : null}
                isAdmin={session.isAdmin}
                canRemove={canRemove}
                onClickSlot={(slot) => {
                  if (isOpen && openCard!.slot === slot) setOpenCard(null);
                  else setOpenCard({ activityId: act.id, slot });
                }}
                onAddSlot={() => addSlot(act.id)}
                onRemoveSlot={() => removeSlot(act.id, list.length)}
              />
              {isOpen && (
                <ActionCard
                  session={session}
                  activity={act}
                  slot={openCard!.slot}
                  step={list[openCard!.slot] || null}
                  modules={modules}
                  done={!!list[openCard!.slot] && myProgress.has(list[openCard!.slot].id)}
                  onClose={() => setOpenCard(null)}
                  onChanged={onChanged}
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ActivityName({ name }: { name: string }) {
  const m = /^Team(.+)$/i.exec(name);
  if (!m) return <span className="text-white">{name}</span>;
  return (
    <>
      <span className="text-white">TEAM</span>
      <span className="text-ed-orange">{m[1].toUpperCase()}</span>
    </>
  );
}

function ActivityRow({
  activity, steps, slots, myProgress, openSlot, isAdmin, canRemove, onClickSlot, onAddSlot, onRemoveSlot,
}: {
  activity: Activity;
  steps: LearnStep[];
  slots: number;
  myProgress: Set<string>;
  openSlot: number | null;
  isAdmin: boolean;
  canRemove: boolean;
  onClickSlot: (slot: number) => void;
  onAddSlot: () => void;
  onRemoveSlot: () => void;
}) {
  return (
    <div className="flex items-center gap-4 sm:gap-6">
      <div className="w-10 sm:w-12 flex justify-start shrink-0">
        <ActivityIcon activityId={activity.id} className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
      </div>

      <div className="w-32 sm:w-40 shrink-0">
        <h3 className="font-bold leading-tight uppercase tracking-wide">
          <ActivityName name={activity.name} />
        </h3>
        <p className="text-xs text-ed-mute mt-0.5">{steps.length} {steps.length === 1 ? "step" : "steps"}</p>
      </div>

      <div className="relative flex-1 h-12 flex items-center">
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-ed-line" aria-hidden />
        <div className="relative flex items-center gap-2 sm:gap-3 w-full px-1 overflow-x-auto">
          {Array.from({ length: slots }).map((_, i) => {
            const step = steps[i];
            const isDone = step ? myProgress.has(step.id) : false;
            const isActive = openSlot === i;
            const hasContent = !!step;
            return (
              <button
                key={i}
                onClick={() => onClickSlot(i)}
                title={step?.title || `Step ${i + 1}`}
                className={[
                  "relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex flex-col items-center justify-center font-bold text-[10px] uppercase tracking-wider transition border shrink-0",
                  isDone
                    ? "bg-ed-orange text-white border-ed-orange shadow-md"
                    : hasContent
                      ? "bg-ed-navy-2 text-white border-ed-orange/60 hover:border-ed-orange"
                      : "bg-ed-ink text-ed-mute border-ed-line hover:border-white/40 hover:text-white",
                  isActive ? "ring-2 ring-ed-orange ring-offset-2 ring-offset-ed-ink" : "",
                ].join(" ")}
              >
                <span>STEP</span>
                <span className="text-base leading-none">{i + 1}</span>
                {isDone && <Check className="w-3 h-3 absolute -top-1 -right-1 bg-ed-orange rounded-full p-0.5" />}
              </button>
            );
          })}
          {isAdmin && (
            <div className="flex items-center gap-1.5 ml-auto shrink-0">
              <button
                onClick={onRemoveSlot}
                disabled={!canRemove}
                title={canRemove ? "Fjern sidste tomme step-plads" : "Slet step inden i det først"}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-ed-ink border border-ed-line text-ed-mute hover:text-white hover:border-white/40 transition disabled:opacity-30 disabled:hover:border-ed-line disabled:hover:text-ed-mute disabled:cursor-not-allowed"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                onClick={onAddSlot}
                title="Tilføj endnu et step"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-ed-ink border border-ed-orange text-ed-orange hover:bg-ed-orange hover:text-white transition"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ActionCard({
  session, activity, slot, step, modules, done, onClose, onChanged,
}: {
  session: Session;
  activity: Activity;
  slot: number;
  step: LearnStep | null;
  modules: LearnModule[];
  done: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  if (session.isAdmin) {
    return (
      <AdminActionCard
        activity={activity}
        slot={slot}
        step={step}
        modules={modules}
        onClose={onClose}
        onChanged={onChanged}
      />
    );
  }
  return (
    <InstructorActionCard
      activity={activity}
      slot={slot}
      step={step}
      modules={modules}
      done={done}
      onClose={onClose}
    />
  );
}

function InstructorActionCard({
  activity, slot, step, modules, done, onClose,
}: {
  activity: Activity;
  slot: number;
  step: LearnStep | null;
  modules: LearnModule[];
  done: boolean;
  onClose: () => void;
}) {
  const stepModules = step ? modules.filter((m) => m.step_id === step.id) : [];

  return (
    <div className="mt-3 ml-14 sm:ml-[88px] mr-2 ed-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider font-bold" style={{ color: activity.color || "#fff" }}>
            {activity.name} · STEP {slot + 1}
          </p>
          <h3 className="text-lg font-extrabold leading-tight">
            {step?.title || "Endnu ikke oprettet"}
          </h3>
          {step && (
            <span className={`inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${done ? "bg-ed-orange text-white" : "bg-ed-navy-2 text-ed-mute"}`}>
              {done ? "Bestået" : "Mangler"}
            </span>
          )}
        </div>
        <button onClick={onClose} className="ed-btn-ghost p-2"><X className="w-4 h-4" /></button>
      </div>

      {!step && <p className="text-sm text-ed-mute">Admin har endnu ikke oprettet dette step.</p>}

      {step?.description && <p className="text-sm text-white/80 whitespace-pre-wrap mb-4">{step.description}</p>}

      {step && (
        <>
          <h4 className="ed-label mb-2">Læringsmoduler</h4>
          {stepModules.length === 0 ? (
            <p className="text-sm text-ed-mute">Ingen moduler tilkoblet.</p>
          ) : (
            <ul className="space-y-2">{stepModules.map((m) => <ModuleRow key={m.id} m={m} />)}</ul>
          )}
        </>
      )}
    </div>
  );
}

function AdminActionCard({
  activity, slot, step, modules, onClose, onChanged,
}: {
  activity: Activity;
  slot: number;
  step: LearnStep | null;
  modules: LearnModule[];
  onClose: () => void;
  onChanged: () => void;
}) {
  const [title, setTitle] = useState(step?.title || "");
  const [description, setDescription] = useState(step?.description || "");
  const [icon, setIcon] = useState(step?.icon || "check");
  const [stepModules, setStepModules] = useState<LearnModule[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(step?.title || "");
    setDescription(step?.description || "");
    setIcon(step?.icon || "check");
    setStepModules(step ? modules.filter((m) => m.step_id === step.id) : []);
  }, [step, modules]);

  async function save() {
    if (!title.trim()) return;
    setSaving(true);
    let stepId = step?.id;
    if (step) {
      await supabase.from("learn_activity_steps").update({
        title: title.trim(), description: description.trim() || null, icon,
      }).eq("id", step.id);
    } else {
      const { data } = await supabase.from("learn_activity_steps").insert({
        activity_id: activity.id,
        step_order: slot,
        title: title.trim(),
        description: description.trim() || null,
        icon,
      }).select("id").single();
      stepId = (data as { id: string } | null)?.id;
    }
    if (stepId) {
      await supabase.from("learn_step_modules").delete().eq("step_id", stepId);
      if (stepModules.length) {
        await supabase.from("learn_step_modules").insert(
          stepModules.map((m, i) => ({
            step_id: stepId,
            kind: m.kind,
            title: m.title,
            url: m.url || null,
            note: m.note || null,
            module_order: i,
          })),
        );
      }
    }
    setSaving(false);
    onChanged();
  }

  async function remove() {
    if (!step) return;
    if (!confirm(`Slet step "${step.title}"? Alle moduler og fremskridt på dette step slettes også.`)) return;
    await supabase.from("learn_activity_steps").delete().eq("id", step.id);
    onChanged();
    onClose();
  }

  return (
    <div className="mt-3 ml-14 sm:ml-[88px] mr-2 ed-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-[10px] uppercase tracking-wider font-bold" style={{ color: activity.color || "#fff" }}>
            {activity.name} · STEP {slot + 1}
          </p>
          <h3 className="text-lg font-extrabold leading-tight">
            {step ? "Rediger step" : "Opret step"}
          </h3>
        </div>
        <button onClick={onClose} className="ed-btn-ghost p-2"><X className="w-4 h-4" /></button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="ed-label block mb-1">Titel</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="ed-input"
            placeholder={`Fx "Læs aktivitetsguide"`}
            autoFocus
          />
        </div>
        <div>
          <label className="ed-label block mb-1">Beskrivelse</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="ed-input resize-y"
            placeholder="Hvad skal instruktøren gøre/forstå?"
          />
        </div>
        <div>
          <label className="ed-label block mb-2">Step-ikon</label>
          <div className="flex flex-wrap gap-2">
            {STEP_ICON_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setIcon(k)}
                className={`w-9 h-9 rounded-lg flex items-center justify-center transition ${icon === k ? "bg-ed-orange text-white" : "bg-ed-navy-2 border border-ed-line hover:border-ed-orange/60"}`}
                title={k}
              >
                <StepIcon name={k} className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-ed-line pt-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="ed-label">Læringsmoduler</h4>
            <button
              type="button"
              onClick={() => setStepModules([
                ...stepModules,
                { id: `tmp_${Date.now()}`, step_id: "", kind: "link", title: "", url: "", note: "", module_order: stepModules.length },
              ])}
              className="ed-btn-ghost text-xs px-2 py-1"
            >
              <Plus className="w-3 h-3" /> Tilføj
            </button>
          </div>
          {stepModules.length === 0 && <p className="text-xs text-ed-mute">Ingen moduler endnu — fx links, podcasts, videoer eller PDF.</p>}
          <div className="space-y-2">
            {stepModules.map((m, i) => (
              <ModuleEditor
                key={m.id || i}
                m={m}
                onChange={(next) => setStepModules(stepModules.map((x, j) => j === i ? next : x))}
                onRemove={() => setStepModules(stepModules.filter((_, j) => j !== i))}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-ed-line">
          <div>
            {step && (
              <button onClick={remove} className="ed-btn-ghost text-red-400 hover:bg-red-500/20 hover:border-red-500/40 text-sm">
                <Trash2 className="w-4 h-4" /> Slet step
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="ed-btn-ghost">Annullér</button>
            <button onClick={save} disabled={!title.trim() || saving} className="ed-btn-orange disabled:opacity-50">
              <Save className="w-4 h-4" />
              <span>{saving ? "Gemmer…" : step ? "Gem ændringer" : "Opret step"}</span>
            </button>
          </div>
        </div>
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

function ModuleEditor({ m, onChange, onRemove }: { m: LearnModule; onChange: (m: LearnModule) => void; onRemove: () => void }) {
  return (
    <div className="bg-ed-navy-2/50 border border-ed-line rounded-xl p-3 space-y-2">
      <div className="flex gap-2">
        <select
          value={m.kind}
          onChange={(e) => onChange({ ...m, kind: e.target.value as ModuleKind })}
          className="ed-input w-32 py-1.5"
        >
          <option value="link">Link</option>
          <option value="podcast">Podcast</option>
          <option value="video">Video</option>
          <option value="pdf">PDF</option>
          <option value="quiz">Quiz</option>
          <option value="other">Andet</option>
        </select>
        <input value={m.title} onChange={(e) => onChange({ ...m, title: e.target.value })} className="ed-input py-1.5" placeholder="Titel" />
        <button onClick={onRemove} className="ed-btn-ghost p-2 hover:bg-red-500/20" title="Fjern"><Trash2 className="w-4 h-4" /></button>
      </div>
      <div className="flex gap-2">
        <Link2 className="w-4 h-4 text-ed-mute mt-2.5 shrink-0" />
        <input value={m.url || ""} onChange={(e) => onChange({ ...m, url: e.target.value })} className="ed-input py-1.5" placeholder="URL (https://…)" />
      </div>
      <input value={m.note || ""} onChange={(e) => onChange({ ...m, note: e.target.value })} className="ed-input py-1.5" placeholder="Note (valgfri)" />
    </div>
  );
}

