import type { CmScreenDef } from "./cmCore";

/**
 * Checklist mode — SKÆRM → FIL for LEARN. LEARN har ingen router: skærmen er
 * App.tsx' `view`-state (me / matrix / editor), som LearnChecklist giver som
 * `routeKey`. Ny visning i App.tsx = én række her.
 */
export const LEARN_SCREENS: CmScreenDef[] = [
  { path: "me", label: "Mit LEARN", file: "src/components/LearnCard.tsx" },
  { path: "matrix", label: "Training matrix", file: "src/components/TrainingMatrix.tsx" },
  { path: "editor", label: "Kursusflow", file: "src/components/StepEditor.tsx" },
  { path: "login", label: "Login", file: "src/components/Login.tsx" },
];
