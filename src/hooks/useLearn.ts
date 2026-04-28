import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  ACTIVITY_ORDER,
  type Activity,
  type Employee,
  type LearnModule,
  type LearnProgress,
  type LearnStep,
} from "../lib/types";

export function useActivities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase
        .from("activities")
        .select("id, name, color")
        .in("id", ACTIVITY_ORDER);
      if (!mounted) return;
      const sorted = (data || []).slice().sort(
        (a, b) => ACTIVITY_ORDER.indexOf(a.id) - ACTIVITY_ORDER.indexOf(b.id),
      );
      setActivities(sorted as Activity[]);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return { activities, loading };
}

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("employees")
      .select("id, navn, is_admin, status, role, color, location")
      .order("navn");
    setEmployees((data as Employee[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { employees, loading, reload };
}

export function useSteps() {
  const [steps, setSteps] = useState<LearnStep[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("learn_activity_steps")
      .select("*")
      .order("activity_id")
      .order("step_order");
    setSteps((data as LearnStep[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { steps, loading, reload };
}

export function useModules() {
  const [modules, setModules] = useState<LearnModule[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("learn_step_modules")
      .select("*")
      .order("step_id")
      .order("module_order");
    setModules((data as LearnModule[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { modules, loading, reload };
}

export function useProgress() {
  const [progress, setProgress] = useState<LearnProgress[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("learn_progress")
      .select("*");
    setProgress((data as LearnProgress[]) || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { progress, loading, reload };
}

export async function toggleProgress(
  employeeId: string,
  stepId: string,
  done: boolean,
  byEmployeeId: string,
): Promise<void> {
  if (done) {
    await supabase.from("learn_progress").upsert(
      { employee_id: employeeId, step_id: stepId, completed_by: byEmployeeId, completed_at: new Date().toISOString() },
      { onConflict: "employee_id,step_id" },
    );
  } else {
    await supabase
      .from("learn_progress")
      .delete()
      .eq("employee_id", employeeId)
      .eq("step_id", stepId);
  }
}
