export type Activity = {
  id: string;
  name: string;
  color: string | null;
};

export type Employee = {
  id: string;
  navn: string;
  is_admin: boolean | null;
  status: string | null;
  role: string | null;
  color: string | null;
  location: string | null;
};

export type LearnStep = {
  id: string;
  activity_id: string;
  step_order: number;
  title: string;
  description: string | null;
  icon: string | null;
};

export type ModuleKind = "link" | "podcast" | "video" | "pdf" | "quiz" | "other";

export type LearnModule = {
  id: string;
  step_id: string;
  kind: ModuleKind;
  title: string;
  url: string | null;
  note: string | null;
  module_order: number;
};

export type LearnProgress = {
  id: string;
  employee_id: string;
  step_id: string;
  completed_at: string;
  completed_by: string | null;
  note: string | null;
};

export type Session = {
  employee: Employee;
  isAdmin: boolean;
  loggedInAt: number;
};

// The 12 official activity IDs in display order (filters out Diverse + TeamWorld)
export const ACTIVITY_ORDER: string[] = [
  "A1",  // TeamChallenge
  "A2",  // TeamLazer
  "A3",  // TeamRobin
  "A4",  // TeamBox
  "A5",  // TeamConnect
  "A6",  // TeamPlay
  "A7",  // TeamTaste
  "A8",  // TeamSegway
  "A9",  // TeamControl
  "A10", // TeamConstruct
  "A11", // TeamAction
  "A12", // TeamRace
];
