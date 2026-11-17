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

export type RequirementKind =
  | "listen_minutes"
  | "watch_minutes"
  | "quiz_score"
  | "read_pages"
  | "time_spent"
  | "acknowledge"
  | "custom";

export type LearnStep = {
  id: string;
  activity_id: string;
  step_order: number;
  title: string;
  description: string | null;
  icon: string | null;
  requirement_kind: RequirementKind | null;
  requirement_value: number | null;
  requirement_text: string | null;
};

export const REQUIREMENT_KINDS: { value: RequirementKind; label: string; unitLabel: string; needsValue: boolean }[] = [
  { value: "listen_minutes", label: "LYT (PODCAST)", unitLabel: "MIN.", needsValue: true },
  { value: "watch_minutes",  label: "SE (VIDEO)",    unitLabel: "MIN.", needsValue: true },
  { value: "quiz_score",     label: "QUIZ",          unitLabel: "RIGTIGE SVAR (UD AF 10)", needsValue: true },
  { value: "read_pages",     label: "LÆS (PDF/TEKST)", unitLabel: "SIDER", needsValue: true },
  { value: "time_spent",     label: "TID PÅ MODUL",  unitLabel: "MIN.", needsValue: true },
  { value: "acknowledge",    label: "BEKRÆFTELSE",   unitLabel: "",     needsValue: false },
  { value: "custom",         label: "ANDET (FRI TEKST)", unitLabel: "", needsValue: false },
];

export function describeRequirement(
  kind: RequirementKind | null,
  value: number | null,
  text: string | null,
): string | null {
  if (text && text.trim()) return text.trim();
  if (!kind) return null;
  switch (kind) {
    case "listen_minutes": return value ? `Lyt mindst ${value} minutter af podcasten` : "Lyt podcasten færdig";
    case "watch_minutes":  return value ? `Se mindst ${value} minutter af videoen`   : "Se videoen færdig";
    case "quiz_score":     return value ? `Svar minimum ${value} ud af 10 spørgsmål rigtigt` : "Bestå quizzen";
    case "read_pages":     return value ? `Læs mindst ${value} sider`                 : "Læs hele modulet";
    case "time_spent":     return value ? `Brug minimum ${value} minutter på modulet` : "Brug tid på modulet";
    case "acknowledge":    return "Bekræft at modulet er gennemgået";
    case "custom":         return null; // text-only — if no text, show nothing
  }
}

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
  ssoToken?: string; // signed SSO token — sent as x-eventday-sso on DB calls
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
