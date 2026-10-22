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

async function fetchEmployees(): Promise<Employee[]> {
  const { data } = await supabase
    .from("employees")
    .select("id, navn, is_admin, status, role, color, location")
    .order("navn");
  return (data as Employee[]) || [];
}

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setEmployees(await fetchEmployees());
    setLoading(false);
  }, []);

  // Første hentning: loading starter allerede som true, så vi sætter kun state når svaret er kommet.
  useEffect(() => {
    fetchEmployees().then((rows) => {
      setEmployees(rows);
      setLoading(false);
    });
  }, []);

  return { employees, loading, reload };
}

async function fetchSteps(): Promise<LearnStep[]> {
  const { data } = await supabase
    .from("learn_activity_steps")
    .select("*")
    .order("activity_id")
    .order("step_order");
  return (data as LearnStep[]) || [];
}

export function useSteps() {
  const [steps, setSteps] = useState<LearnStep[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setSteps(await fetchSteps());
    setLoading(false);
  }, []);

  // Første hentning: loading starter allerede som true, så vi sætter kun state når svaret er kommet.
  useEffect(() => {
    fetchSteps().then((rows) => {
      setSteps(rows);
      setLoading(false);
    });
  }, []);

  return { steps, loading, reload };
}

async function fetchModules(): Promise<LearnModule[]> {
  const { data } = await supabase
    .from("learn_step_modules")
    .select("*")
    .order("step_id")
    .order("module_order");
  return (data as LearnModule[]) || [];
}

export function useModules() {
  const [modules, setModules] = useState<LearnModule[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setModules(await fetchModules());
    setLoading(false);
  }, []);

  // Første hentning: loading starter allerede som true, så vi sætter kun state når svaret er kommet.
  useEffect(() => {
    fetchModules().then((rows) => {
      setModules(rows);
      setLoading(false);
    });
  }, []);

  return { modules, loading, reload };
}

async function fetchProgress(): Promise<LearnProgress[]> {
  const { data } = await supabase
    .from("learn_progress")
    .select("*");
  return (data as LearnProgress[]) || [];
}

export function useProgress() {
  const [progress, setProgress] = useState<LearnProgress[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setProgress(await fetchProgress());
    setLoading(false);
  }, []);

  // Første hentning: loading starter allerede som true, så vi sætter kun state når svaret er kommet.
  useEffect(() => {
    fetchProgress().then((rows) => {
      setProgress(rows);
      setLoading(false);
    });
  }, []);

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
