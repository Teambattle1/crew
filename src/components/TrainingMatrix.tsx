import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Activity, Employee, LearnProgress, LearnStep, Session } from "../lib/types";
import { toggleProgress } from "../hooks/useLearn";
import { StepIcon } from "./StepIcon";

type Props = {
  session: Session;
  activities: Activity[];
  employees: Employee[];
  steps: LearnStep[];
  progress: LearnProgress[];
  onProgressChanged: () => void;
  onPickEmployee?: (emp: Employee) => void;
};

export function TrainingMatrix({ session, activities, employees, steps, progress, onProgressChanged, onPickEmployee }: Props) {
  const [filter, setFilter] = useState("");
  const [activityFilter, setActivityFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<"all" | "Øst" | "Vest">("all");
  const [sortBy, setSortBy] = useState<"navn" | "location">("navn");

  const stepsByActivity = useMemo(() => {
    const map: Record<string, LearnStep[]> = {};
    for (const s of steps) (map[s.activity_id] = map[s.activity_id] || []).push(s);
    return map;
  }, [steps]);

  const progressKey = useMemo(() => {
    const map = new Map<string, LearnProgress>();
    for (const p of progress) map.set(`${p.employee_id}|${p.step_id}`, p);
    return map;
  }, [progress]);

  const activeEmployees = useMemo(() => {
    const list = employees.filter(
      (e) =>
        !e.is_admin && // skjul Maria Lund + Thomas Sunke (admins)
        e.status !== "inaktiv" &&
        e.navn?.toLowerCase().includes(filter.toLowerCase()) &&
        (locationFilter === "all" || e.location === locationFilter),
    );
    if (sortBy === "location") {
      list.sort((a, b) => {
        const la = a.location || "Z";
        const lb = b.location || "Z";
        if (la !== lb) return la.localeCompare(lb, "da");
        return (a.navn || "").localeCompare(b.navn || "", "da");
      });
    } else {
      list.sort((a, b) => (a.navn || "").localeCompare(b.navn || "", "da"));
    }
    return list;
  }, [employees, filter, locationFilter, sortBy]);

  const visibleActivities = useMemo(
    () => (activityFilter === "all" ? activities : activities.filter((a) => a.id === activityFilter)),
    [activities, activityFilter],
  );

  async function onCellClick(employeeId: string, stepId: string) {
    const has = progressKey.has(`${employeeId}|${stepId}`);
    await toggleProgress(employeeId, stepId, !has, session.employee.id);
    onProgressChanged();
  }

  return (
    <div className="max-w-[1600px] mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-end gap-3 justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Training Matrix</h2>
          <p className="text-ed-mute text-sm mt-0.5">
            Klik på et ikon for at toggle bestået/ikke-bestået. Tomme felter = ingen steps oprettet endnu.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ed-mute" />
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="SØG INSTRUKTØR…"
              className="ed-input pl-9 w-56 placeholder:uppercase"
            />
          </div>
          <div className="inline-flex rounded-xl border border-ed-line overflow-hidden text-xs uppercase tracking-wider font-bold">
            {(["all","Øst","Vest"] as const).map((loc) => (
              <button
                key={loc}
                onClick={() => setLocationFilter(loc)}
                className={`px-3 py-2.5 transition ${locationFilter === loc ? "bg-ed-orange text-white" : "bg-ed-navy-2 text-ed-mute hover:text-white"}`}
              >
                {loc === "all" ? "ALLE" : loc.toUpperCase()}
              </button>
            ))}
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "navn" | "location")}
            className="ed-input w-40 uppercase"
            title="Sorter efter"
          >
            <option value="navn">SORTER: NAVN</option>
            <option value="location">SORTER: LOKATION</option>
          </select>
          <select
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value)}
            className="ed-input w-48 uppercase"
          >
            <option value="all">ALLE AKTIVITETER</option>
            {activities.map((a) => <option key={a.id} value={a.id}>{a.name.toUpperCase()}</option>)}
          </select>
        </div>
      </div>

      <div className="ed-card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-ed-navy-2/60">
              <th className="text-left sticky left-0 bg-ed-navy-2/95 backdrop-blur z-10 px-4 py-3 font-semibold border-b border-ed-line min-w-[180px]">Instruktør</th>
              {visibleActivities.map((a) => {
                const list = stepsByActivity[a.id] || [];
                return (
                  <th key={a.id} colSpan={Math.max(list.length, 1)} className="border-b border-ed-line border-l border-l-ed-line px-2 py-2">
                    <div className="flex items-center gap-2 justify-center">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: a.color || "#243558" }} />
                      <span className="font-semibold text-xs">{a.name}</span>
                    </div>
                  </th>
                );
              })}
            </tr>
            <tr className="bg-ed-navy/60">
              <th className="sticky left-0 bg-ed-navy/95 backdrop-blur z-10 px-4 py-2 border-b border-ed-line"></th>
              {visibleActivities.flatMap((a) => {
                const list = stepsByActivity[a.id] || [];
                if (list.length === 0) {
                  return [<th key={`${a.id}-empty`} className="text-[10px] text-ed-mute font-medium px-2 py-2 border-b border-ed-line border-l border-l-ed-line">—</th>];
                }
                return list.map((s, i) => (
                  <th key={s.id} className={`text-[10px] text-ed-mute font-medium px-2 py-2 border-b border-ed-line ${i === 0 ? "border-l border-l-ed-line" : ""}`} title={s.title}>
                    {s.step_order || i + 1}
                  </th>
                ));
              })}
            </tr>
          </thead>
          <tbody>
            {activeEmployees.map((emp) => (
              <tr key={emp.id} className="hover:bg-ed-navy-2/40">
                <td className="sticky left-0 bg-ed-ink/95 backdrop-blur z-10 px-4 py-2 border-b border-ed-line font-semibold">
                  <button
                    onClick={() => onPickEmployee?.(emp)}
                    className="flex items-center gap-2 w-full text-left hover:text-ed-orange transition disabled:cursor-default"
                    disabled={!onPickEmployee}
                    title={onPickEmployee ? `Åbn LEARN-kort for ${emp.navn}` : undefined}
                  >
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: emp.color || "#7e8aad" }} />
                    <span className="truncate max-w-[160px]">{emp.navn}</span>
                    {emp.location && (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-ed-navy-3 text-ed-mute">
                        {emp.location}
                      </span>
                    )}
                  </button>
                </td>
                {visibleActivities.flatMap((a) => {
                  const list = stepsByActivity[a.id] || [];
                  if (list.length === 0) {
                    return [<td key={`${emp.id}-${a.id}-empty`} className="border-b border-ed-line border-l border-l-ed-line text-center text-ed-mute">—</td>];
                  }
                  return list.map((s, i) => {
                    const done = progressKey.has(`${emp.id}|${s.id}`);
                    return (
                      <td key={s.id} className={`border-b border-ed-line text-center ${i === 0 ? "border-l border-l-ed-line" : ""} px-1 py-1.5`}>
                        <button
                          onClick={() => onCellClick(emp.id, s.id)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto transition ${
                            done ? "bg-ed-orange text-white" : "bg-transparent border border-ed-line text-ed-mute hover:bg-ed-navy-2"
                          }`}
                          title={`${s.title}${done ? " ✓" : ""}`}
                        >
                          <StepIcon name={s.icon} className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    );
                  });
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
