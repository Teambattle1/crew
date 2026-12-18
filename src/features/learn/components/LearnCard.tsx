import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Headphones, Video, FileText, Link2, Plus, Minus, Trash2, Save, X, Check, Upload, Loader2, ArrowLeft, Eye, ShieldCheck, Monitor } from "lucide-react";
import type { Activity, Employee, LearnModule, LearnProgress, LearnStep, ModuleKind, RequirementKind, Session } from "../lib/types";
import { REQUIREMENT_KINDS, describeRequirement } from "../lib/types";
import { ActivityIcon } from "../lib/activityIcons";
import { StepIcon } from "./StepIcon";
import { STEP_ICON_KEYS } from "../lib/stepIcons";
import { supabase } from "../lib/supabase";
import { toggleProgress } from "../hooks/useLearn";

const DEFAULT_SLOTS = 3; // start with STEP 1-3 visible; admin can +/- from there

type Props = {
  session: Session;
  targetEmployee: Employee;
  isViewingOther: boolean;
  onBackToOwn: () => void;
  activities: Activity[];
  steps: LearnStep[];
  modules: LearnModule[];
  progress: LearnProgress[];
  onChanged: () => void;
};

export function LearnCard({ session, targetEmployee, isViewingOther, onBackToOwn, activities, steps, modules, progress, onChanged }: Props) {
  const targetProgress = useMemo(
    () => new Set(progress.filter((p) => p.employee_id === targetEmployee.id).map((p) => p.step_id)),
    [progress, targetEmployee.id],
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
        {isViewingOther ? (
          <>
            <button
              onClick={onBackToOwn}
              className="ed-btn-ghost text-xs px-3 py-1.5 mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>TILBAGE TIL MIT KORT</span>
            </button>
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-4 h-4 text-ed-orange" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-ed-orange">VISER LEARN-KORT FOR</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight uppercase">{targetEmployee.navn}</h2>
            <p className="text-ed-mute text-sm mt-0.5">
              Klik et STEP for at markere bestået / ikke-bestået, eller redigere step-indhold.
            </p>
          </>
        ) : (
          <>
            <p className="text-[11px] font-bold uppercase tracking-wider text-ed-mute">MIT LEARN-KORT</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight uppercase leading-tight">
              {session.employee.navn}
            </h2>
            <p className="text-ed-mute text-sm mt-1">
              {session.isAdmin
                ? "Klik på et STEP for at oprette eller redigere kursusflowet. Brug + / − til at tilføje eller fjerne tomme step-pladser."
                : "Klik på et STEP for at se modulerne. Orange = bestået."}
            </p>
          </>
        )}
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
                myProgress={targetProgress}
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
                  targetEmployee={targetEmployee}
                  activity={act}
                  slot={openCard!.slot}
                  step={list[openCard!.slot] || null}
                  modules={modules}
                  done={!!list[openCard!.slot] && targetProgress.has(list[openCard!.slot].id)}
                  onClose={() => setOpenCard(null)}
                  onChanged={onChanged}
                  onCreatedNewStep={() => {
                    // After admin fills an empty slot, reclaim that "+ extra slot"
                    // so we don't keep stacking trailing empties on every save.
                    setExtraSlots((s) => {
                      const cur = s[act.id] || 0;
                      return cur > 0 ? { ...s, [act.id]: cur - 1 } : s;
                    });
                  }}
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
                  "relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex flex-col items-center justify-center gap-0.5 font-bold uppercase tracking-wider transition border shrink-0 leading-none",
                  isDone
                    ? "bg-ed-orange text-white border-ed-orange shadow-md"
                    : hasContent
                      ? "bg-ed-navy-2 text-white border-ed-orange/60 hover:border-ed-orange"
                      : "bg-ed-ink text-ed-mute border-ed-line hover:border-white/40 hover:text-white",
                  isActive ? "ring-2 ring-ed-orange ring-offset-2 ring-offset-ed-ink" : "",
                ].join(" ")}
              >
                <span className="text-[10px]">STEP {i + 1}</span>
                <StepIcon name={step?.icon} className="w-4 h-4" />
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
  session, targetEmployee, activity, slot, step, modules, done, onClose, onChanged, onCreatedNewStep,
}: {
  session: Session;
  targetEmployee: Employee;
  activity: Activity;
  slot: number;
  step: LearnStep | null;
  modules: LearnModule[];
  done: boolean;
  onClose: () => void;
  onChanged: () => void;
  onCreatedNewStep: () => void;
}) {
  if (session.isAdmin) {
    return (
      <AdminActionCard
        session={session}
        targetEmployee={targetEmployee}
        activity={activity}
        slot={slot}
        step={step}
        modules={modules}
        done={done}
        onClose={onClose}
        onChanged={onChanged}
        onCreatedNewStep={onCreatedNewStep}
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

      {step && (() => {
        const req = describeRequirement(step.requirement_kind, step.requirement_value, step.requirement_text);
        if (!req) return null;
        return (
          <div className="mb-4 p-3 rounded-xl bg-ed-orange/10 border border-ed-orange/40 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-ed-orange shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-ed-orange">FOR AT GENNEMFØRE</p>
              <p className="font-bold mt-0.5">{req}</p>
            </div>
          </div>
        );
      })()}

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
  session, targetEmployee, activity, slot, step, modules, done, onClose, onChanged, onCreatedNewStep,
}: {
  session: Session;
  targetEmployee: Employee;
  activity: Activity;
  slot: number;
  step: LearnStep | null;
  modules: LearnModule[];
  done: boolean;
  onClose: () => void;
  onChanged: () => void;
  onCreatedNewStep: () => void;
}) {
  const [title, setTitle] = useState(step?.title || "");
  const [description, setDescription] = useState(step?.description || "");
  const [icon, setIcon] = useState(step?.icon || "check");
  const [reqKind, setReqKind] = useState<RequirementKind | "">(step?.requirement_kind || "");
  const [reqValue, setReqValue] = useState<string>(step?.requirement_value != null ? String(step.requirement_value) : "");
  const [reqText, setReqText] = useState<string>(step?.requirement_text || "");
  const [stepModules, setStepModules] = useState<LearnModule[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- formularen nulstilles bevidst til det gemte step, hver gang step/moduler genindlæses efter en gemning; en omskrivning (key/remount) ville også nulstille saving m.m.
    setTitle(step?.title || "");
    setDescription(step?.description || "");
    setIcon(step?.icon || "check");
    setReqKind(step?.requirement_kind || "");
    setReqValue(step?.requirement_value != null ? String(step.requirement_value) : "");
    setReqText(step?.requirement_text || "");
    setStepModules(step ? modules.filter((m) => m.step_id === step.id) : []);
  }, [step, modules]);

  async function save() {
    if (!title.trim()) return;
    setSaving(true);
    const reqKindClean = reqKind || null;
    const reqValueClean = reqValue.trim() ? Number(reqValue) : null;
    const reqTextClean = reqText.trim() || null;
    let stepId = step?.id;
    let createdNew = false;
    if (step) {
      await supabase.from("learn_activity_steps").update({
        title: title.trim(),
        description: description.trim() || null,
        icon,
        requirement_kind: reqKindClean,
        requirement_value: Number.isFinite(reqValueClean as number) ? reqValueClean : null,
        requirement_text: reqTextClean,
      }).eq("id", step.id);
    } else {
      // Compute next step_order = max(existing) + 1, so new steps always
      // append uniquely. (Previously we used `slot` which collided when
      // existing step_orders had gaps, leaving the new step invisible.)
      const { data: maxRow } = await supabase
        .from("learn_activity_steps")
        .select("step_order")
        .eq("activity_id", activity.id)
        .order("step_order", { ascending: false })
        .limit(1)
        .maybeSingle();
      const nextOrder =
        maxRow && typeof maxRow.step_order === "number" ? maxRow.step_order + 1 : 0;

      const { data } = await supabase.from("learn_activity_steps").insert({
        activity_id: activity.id,
        step_order: nextOrder,
        title: title.trim(),
        description: description.trim() || null,
        icon,
        requirement_kind: reqKindClean,
        requirement_value: Number.isFinite(reqValueClean as number) ? reqValueClean : null,
        requirement_text: reqTextClean,
      }).select("id").single();
      stepId = (data as { id: string } | null)?.id;
      createdNew = !!stepId;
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
    if (createdNew) onCreatedNewStep();
    onChanged();
  }

  async function remove() {
    if (!step) return;
    if (!confirm(`Slet step "${step.title}"? Alle moduler og fremskridt på dette step slettes også.`)) return;
    await supabase.from("learn_activity_steps").delete().eq("id", step.id);
    onChanged();
    onClose();
  }

  async function toggleDone() {
    if (!step) return;
    await toggleProgress(targetEmployee.id, step.id, !done, session.employee.id);
    onChanged();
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
          <p className="text-xs text-ed-mute mt-0.5 uppercase tracking-wider">
            For: {targetEmployee.navn}
          </p>
        </div>
        <button onClick={onClose} className="ed-btn-ghost p-2"><X className="w-4 h-4" /></button>
      </div>

      {step && (
        <div className="mb-4 p-3 rounded-xl bg-ed-navy-2/60 border border-ed-line flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${done ? "bg-ed-orange border-ed-orange" : "bg-ed-ink border-ed-line"}`}>
            <Check className={`w-4 h-4 ${done ? "text-white" : "text-ed-mute"}`} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-ed-mute uppercase tracking-wider">Status for {targetEmployee.navn}</p>
            <p className="font-bold uppercase">{done ? "BESTÅET" : "IKKE BESTÅET"}</p>
          </div>
          <button
            onClick={toggleDone}
            className={done ? "ed-btn-ghost" : "ed-btn-orange"}
          >
            {done ? "FJERN BESTÅET" : "MARKÉR BESTÅET"}
          </button>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="ed-label block mb-1">Titel</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="ed-input placeholder:uppercase"
            placeholder={`FX "LÆS AKTIVITETSGUIDE"`}
            autoFocus
          />
        </div>
        <div>
          <label className="ed-label block mb-1">Beskrivelse</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="ed-input resize-y placeholder:uppercase"
            placeholder="HVAD SKAL INSTRUKTØREN GØRE/FORSTÅ?"
          />
        </div>
        <RequirementEditor
          kind={reqKind}
          value={reqValue}
          text={reqText}
          onChangeKind={setReqKind}
          onChangeValue={setReqValue}
          onChangeText={setReqText}
        />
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
          {stepModules.length === 0 && <p className="text-xs text-ed-mute uppercase tracking-wider">Ingen moduler endnu — link, podcast, video eller PDF</p>}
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

function RequirementEditor({
  kind, value, text, onChangeKind, onChangeValue, onChangeText,
}: {
  kind: RequirementKind | "";
  value: string;
  text: string;
  onChangeKind: (k: RequirementKind | "") => void;
  onChangeValue: (v: string) => void;
  onChangeText: (t: string) => void;
}) {
  const def = REQUIREMENT_KINDS.find((k) => k.value === kind);
  const preview = describeRequirement(
    (kind || null) as RequirementKind | null,
    value.trim() ? Number(value) : null,
    text,
  );
  return (
    <div className="rounded-xl border border-ed-orange/30 bg-ed-orange/5 p-3 sm:p-4 space-y-3">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-ed-orange" />
        <h4 className="ed-label text-ed-orange">For at gennemføre dette step</h4>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-2">
        <select
          value={kind}
          onChange={(e) => onChangeKind(e.target.value as RequirementKind | "")}
          className="ed-input uppercase"
        >
          <option value="">— INTET KRAV —</option>
          {REQUIREMENT_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
        </select>
        {def?.needsValue && (
          <input
            type="number"
            min={0}
            value={value}
            onChange={(e) => onChangeValue(e.target.value)}
            className="ed-input"
            placeholder={def.unitLabel || "VÆRDI"}
          />
        )}
      </div>
      {def?.needsValue && def.unitLabel && (
        <p className="text-[10px] text-ed-mute uppercase tracking-wider">Enhed: {def.unitLabel}</p>
      )}
      <div>
        <label className="text-[10px] text-ed-mute uppercase tracking-wider font-bold block mb-1">
          Eller skriv din egen formulering (overrider auto-teksten)
        </label>
        <input
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
          className="ed-input placeholder:uppercase"
          placeholder='FX "LYT EPISODE 3 OG NOTÉR DINE 3 KEY TAKEAWAYS"'
        />
      </div>
      {preview && (
        <div className="text-xs bg-ed-navy-2/60 border border-ed-line rounded-lg px-3 py-2">
          <span className="text-ed-mute uppercase tracking-wider font-bold mr-2">CREW SER:</span>
          <span className="font-bold">{preview}</span>
        </div>
      )}
    </div>
  );
}

function ModuleRow({ m }: { m: LearnModule }) {
  const [showPdf, setShowPdf] = useState(false);
  const isPdf = m.kind === "pdf" && !!m.url;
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
      {isPdf ? (
        <span className="text-[10px] font-bold uppercase tracking-wider text-ed-orange shrink-0">ÅBN</span>
      ) : (
        m.url && <ExternalLink className="w-4 h-4 text-ed-mute shrink-0" />
      )}
    </div>
  );
  // PDF: vis embedded i et pop-up på desktop; på mobil tvinger pop-up'en
  // brugeren over på en computer i stedet for at rendere en ulæselig inline-PDF.
  if (isPdf) {
    return (
      <li>
        <button type="button" onClick={() => setShowPdf(true)} className="w-full text-left">
          {inner}
        </button>
        {showPdf && <PdfViewerModal url={m.url!} title={m.title} onClose={() => setShowPdf(false)} />}
      </li>
    );
  }
  if (m.url) return <li><a href={m.url} target="_blank" rel="noreferrer">{inner}</a></li>;
  return <li>{inner}</li>;
}

// True på telefon-brede viewports — PDF'er embeddes på desktop, men ikke her.
function useIsMobile() {
  const query = "(max-width: 767px)";
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isMobile;
}

function PdfViewerModal({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const isMobile = useIsMobile();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (isMobile) {
    return (
      <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-6" onClick={onClose}>
        <div className="ed-card w-full max-w-sm p-6 text-center" onClick={(e) => e.stopPropagation()}>
          <div className="w-14 h-14 rounded-2xl bg-ed-orange/20 border border-ed-orange/40 flex items-center justify-center mx-auto mb-4">
            <Monitor className="w-7 h-7 text-ed-orange" />
          </div>
          <h3 className="text-lg font-extrabold mb-2">Åbn på computer</h3>
          <p className="text-sm text-ed-mute mb-5">
            «{title}» skal læses på en computer. Log ind på LEARN fra en desktop for at åbne PDF'en.
          </p>
          <button onClick={onClose} className="ed-btn-orange w-full justify-center">Forstået</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-0 sm:p-6" onClick={onClose}>
      <div className="ed-card w-full max-w-5xl h-[92vh] flex flex-col p-3 sm:p-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 mb-3 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-5 h-5 text-ed-orange shrink-0" />
            <h3 className="font-extrabold truncate">{title}</h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a href={url} target="_blank" rel="noreferrer" className="ed-btn-ghost text-sm">
              <ExternalLink className="w-4 h-4" /> Ny fane
            </a>
            <button onClick={onClose} className="ed-btn-ghost p-2"><X className="w-4 h-4" /></button>
          </div>
        </div>
        <iframe
          src={url}
          title={title}
          className="w-full flex-1 rounded-lg border border-ed-line bg-white"
        />
      </div>
    </div>
  );
}

const ACCEPT_BY_KIND: Record<ModuleKind, string> = {
  link: "",
  podcast: "audio/mpeg,audio/mp4,audio/x-m4a,audio/m4a,audio/wav,.mp3,.m4a,.wav",
  video: "video/mp4,video/quicktime,.mp4,.mov",
  pdf: "application/pdf,.pdf",
  quiz: "",
  other: "",
};

function fileNameFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/");
    return decodeURIComponent(parts[parts.length - 1] || "");
  } catch {
    return null;
  }
}

function ModuleEditor({ m, onChange, onRemove }: { m: LearnModule; onChange: (m: LearnModule) => void; onRemove: () => void }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const accept = ACCEPT_BY_KIND[m.kind];
  const canUpload = !!accept;
  const uploadedName = m.url ? fileNameFromUrl(m.url) : null;

  async function handleFile(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_");
      const path = `${m.kind}/${Date.now()}_${safe}`;
      const { error } = await supabase.storage.from("learn-modules").upload(path, file, {
        contentType: file.type || undefined,
        upsert: false,
      });
      if (error) throw error;
      const { data } = supabase.storage.from("learn-modules").getPublicUrl(path);
      const next: LearnModule = { ...m, url: data.publicUrl };
      if (!next.title.trim()) next.title = file.name.replace(/\.[^.]+$/, "");
      onChange(next);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload fejlede");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="bg-ed-navy-2/50 border border-ed-line rounded-xl p-3 space-y-2">
      <div className="flex gap-2">
        <select
          value={m.kind}
          onChange={(e) => onChange({ ...m, kind: e.target.value as ModuleKind })}
          className="ed-input w-32 py-1.5 uppercase"
        >
          <option value="link">LINK</option>
          <option value="podcast">PODCAST</option>
          <option value="video">VIDEO</option>
          <option value="pdf">PDF</option>
          <option value="quiz">QUIZ</option>
          <option value="other">ANDET</option>
        </select>
        <input
          value={m.title}
          onChange={(e) => onChange({ ...m, title: e.target.value })}
          className="ed-input py-1.5 placeholder:uppercase"
          placeholder="TITEL"
        />
        <button onClick={onRemove} className="ed-btn-ghost p-2 hover:bg-red-500/20" title="FJERN"><Trash2 className="w-4 h-4" /></button>
      </div>

      {canUpload && (
        <label className={`flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer rounded-lg border border-dashed border-ed-line bg-ed-navy-2/40 hover:border-ed-orange/60 px-3 py-2 transition ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
          {uploading ? <Loader2 className="w-4 h-4 animate-spin text-ed-orange" /> : <Upload className="w-4 h-4 text-ed-orange" />}
          <span className="font-semibold">
            {uploading ? "UPLOADER…" : uploadedName ? "UDSKIFT FIL" : `UPLOAD ${m.kind.toUpperCase()}`}
          </span>
          <span className="text-ed-mute font-normal normal-case truncate max-w-[260px]">
            {uploadedName ? uploadedName : "MP3 / M4A / MP4 / PDF — op til 100 MB"}
          </span>
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = "";
            }}
          />
        </label>
      )}
      {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}

      <div className="flex gap-2">
        <Link2 className="w-4 h-4 text-ed-mute mt-2.5 shrink-0" />
        <input
          value={m.url || ""}
          onChange={(e) => onChange({ ...m, url: e.target.value })}
          className="ed-input py-1.5 placeholder:uppercase"
          placeholder="URL (HTTPS://…)"
        />
      </div>
      <input
        value={m.note || ""}
        onChange={(e) => onChange({ ...m, note: e.target.value })}
        className="ed-input py-1.5 placeholder:uppercase"
        placeholder="NOTE (VALGFRI)"
      />
    </div>
  );
}

