import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Edit3, X, ChevronUp, ChevronDown, Link2, Save } from "lucide-react";
import type { Activity, LearnModule, LearnStep, ModuleKind } from "../lib/types";
import { supabase } from "../lib/supabase";
import { StepIcon } from "./StepIcon";
import { STEP_ICON_KEYS } from "../lib/stepIcons";

type Props = {
  activities: Activity[];
  steps: LearnStep[];
  modules: LearnModule[];
  onChanged: () => void;
};

export function StepEditor({ activities, steps, modules, onChanged }: Props) {
  const [activeId, setActiveId] = useState<string>(activities[0]?.id || "");

  // Aktiviteterne hentes asynkront: vælg den første, så snart de er kommet (justeres under render).
  if (!activeId && activities[0]) setActiveId(activities[0].id);

  const activity = activities.find((a) => a.id === activeId);
  const activitySteps = useMemo(
    () => steps.filter((s) => s.activity_id === activeId).sort((a, b) => a.step_order - b.step_order),
    [steps, activeId],
  );

  const [editing, setEditing] = useState<LearnStep | null>(null);
  const [creating, setCreating] = useState(false);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
      <aside className="ed-card p-3 h-fit lg:sticky lg:top-20">
        <h3 className="ed-label px-2 mb-2">Aktiviteter</h3>
        <ul className="space-y-1">
          {activities.map((a) => {
            const count = steps.filter((s) => s.activity_id === a.id).length;
            const active = a.id === activeId;
            return (
              <li key={a.id}>
                <button
                  onClick={() => setActiveId(a.id)}
                  className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left transition ${active ? "bg-ed-orange text-white" : "hover:bg-ed-navy-2"}`}
                >
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ background: a.color || "#243558" }} />
                  <span className="font-semibold text-sm flex-1 truncate">{a.name}</span>
                  <span className={`text-xs ${active ? "text-white/80" : "text-ed-mute"}`}>{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <main className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              {activity?.name || "—"} <span className="text-ed-mute font-medium text-base">· kursusflow</span>
            </h2>
            <p className="text-ed-mute text-sm mt-0.5">Definér de steps en instruktør skal igennem for at blive cleared til denne aktivitet.</p>
          </div>
          <button onClick={() => setCreating(true)} className="ed-btn-orange shrink-0">
            <Plus className="w-4 h-4" />
            <span>Nyt step</span>
          </button>
        </div>

        {activitySteps.length === 0 ? (
          <div className="ed-card p-8 text-center text-ed-mute">
            Ingen steps endnu. Klik <span className="text-ed-orange font-bold">+ Nyt step</span> for at oprette det første.
          </div>
        ) : (
          <div className="space-y-2">
            {activitySteps.map((s, i) => (
              <StepRow
                key={s.id}
                step={s}
                index={i}
                total={activitySteps.length}
                modules={modules.filter((m) => m.step_id === s.id)}
                onEdit={() => setEditing(s)}
                onDelete={async () => {
                  if (!confirm(`Slet step "${s.title}"? Alle moduler og fremskridt på dette step slettes også.`)) return;
                  await supabase.from("learn_activity_steps").delete().eq("id", s.id);
                  onChanged();
                }}
                onMove={async (dir) => {
                  const j = i + dir;
                  if (j < 0 || j >= activitySteps.length) return;
                  const other = activitySteps[j];
                  await supabase.from("learn_activity_steps").update({ step_order: other.step_order }).eq("id", s.id);
                  await supabase.from("learn_activity_steps").update({ step_order: s.step_order }).eq("id", other.id);
                  onChanged();
                }}
              />
            ))}
          </div>
        )}

        {(creating || editing) && activity && (
          <StepFormModal
            activity={activity}
            step={editing}
            existingCount={activitySteps.length}
            onClose={() => { setCreating(false); setEditing(null); }}
            onSaved={() => { setCreating(false); setEditing(null); onChanged(); }}
          />
        )}
      </main>
    </div>
  );
}

function StepRow({
  step, index, total, modules, onEdit, onDelete, onMove,
}: {
  step: LearnStep;
  index: number;
  total: number;
  modules: LearnModule[];
  onEdit: () => void;
  onDelete: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  return (
    <div className="ed-card p-4 flex items-start gap-4">
      <div className="flex flex-col items-center gap-1">
        <button onClick={() => onMove(-1)} disabled={index === 0} className="ed-btn-ghost p-1 disabled:opacity-30"><ChevronUp className="w-4 h-4" /></button>
        <span className="text-xs text-ed-mute font-bold">{step.step_order || index + 1}</span>
        <button onClick={() => onMove(1)} disabled={index === total - 1} className="ed-btn-ghost p-1 disabled:opacity-30"><ChevronDown className="w-4 h-4" /></button>
      </div>
      <div className="w-10 h-10 rounded-xl bg-ed-orange/20 border border-ed-orange/40 flex items-center justify-center text-white shrink-0">
        <StepIcon name={step.icon} className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-bold">{step.title}</h4>
        {step.description && <p className="text-sm text-white/70 mt-0.5 whitespace-pre-wrap">{step.description}</p>}
        <p className="text-xs text-ed-mute mt-2">{modules.length} {modules.length === 1 ? "modul" : "moduler"}</p>
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        <button onClick={onEdit} className="ed-btn-ghost p-2" title="Rediger"><Edit3 className="w-4 h-4" /></button>
        <button onClick={onDelete} className="ed-btn-ghost p-2 hover:bg-red-500/20 hover:border-red-500/40" title="Slet"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

function StepFormModal({
  activity, step, onClose, onSaved,
}: { activity: Activity; step: LearnStep | null; existingCount: number; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(step?.title || "");
  const [description, setDescription] = useState(step?.description || "");
  const [icon, setIcon] = useState(step?.icon || "check");
  const [stepModules, setStepModules] = useState<LearnModule[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Nyt step: stepModules starter som [] — intet at hente.
    if (!step) return;
    (async () => {
      const { data } = await supabase
        .from("learn_step_modules")
        .select("*")
        .eq("step_id", step.id)
        .order("module_order");
      setStepModules((data as LearnModule[]) || []);
    })();
  }, [step]);

  async function save() {
    if (!title.trim()) return;
    setSaving(true);
    let stepId = step?.id;
    if (step) {
      await supabase.from("learn_activity_steps").update({
        title: title.trim(), description: description.trim() || null, icon,
      }).eq("id", step.id);
    } else {
      // Append uniquely at the end: max(step_order)+1.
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
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-6" onClick={onClose}>
      <div className="ed-card w-full max-w-2xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <p className="text-xs uppercase tracking-wider font-bold" style={{ color: activity.color || "#fff" }}>{activity.name}</p>
            <h3 className="text-xl font-extrabold leading-tight">{step ? "Rediger step" : "Nyt step"}</h3>
          </div>
          <button onClick={onClose} className="ed-btn-ghost p-2"><X className="w-4 h-4" /></button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="ed-label block mb-1">Titel</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="ed-input" placeholder="fx Læs aktivitetsguide" />
          </div>
          <div>
            <label className="ed-label block mb-1">Beskrivelse</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="ed-input resize-y" placeholder="Hvad skal instruktøren gøre/forstå i dette step?" />
          </div>
          <div>
            <label className="ed-label block mb-2">Ikon</label>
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
                onClick={() => setStepModules([...stepModules, { id: `tmp_${Date.now()}`, step_id: "", kind: "link", title: "", url: "", note: "", module_order: stepModules.length }])}
                className="ed-btn-ghost text-xs px-2 py-1"
              >
                <Plus className="w-3 h-3" /> Tilføj
              </button>
            </div>
            {stepModules.length === 0 && <p className="text-xs text-ed-mute">Ingen moduler. Tilføj links, podcasts, videoer, PDF'er.</p>}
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

          <div className="flex justify-end gap-2 pt-2 border-t border-ed-line">
            <button onClick={onClose} className="ed-btn-ghost">Annullér</button>
            <button onClick={save} disabled={!title.trim() || saving} className="ed-btn-orange disabled:opacity-50">
              <Save className="w-4 h-4" />
              <span>{saving ? "Gemmer…" : "Gem"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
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
