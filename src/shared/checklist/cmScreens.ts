import type { CmScreenDef } from "./cmCore";

/**
 * Checklist mode — SKÆRM → FIL for CREW. Ruterne (react-router) er grundskærmene;
 * overlays melder sig selv med `data-screen="<nøgle>"` på deres rod-element.
 * Ny rute eller nyt overlay = én række her.
 */
export const CREW_SCREENS: CmScreenDef[] = [
  { path: "login", label: "Login", file: "src/features/welcome/pages/Login.jsx" },
  { path: "home", label: "CREW forside", file: "src/app/Home.tsx" },
  // Velkommen (tidl. WELCOME)
  { path: "journey", label: "Velkommen: tidslinjen (instruktør-rejsen)", file: "src/features/welcome/pages/Journey.jsx" },
  { path: "admin-drawer", label: "Velkommen: instruktør-styring (admin-skuffen)", file: "src/features/welcome/components/AdminDrawer.jsx" },
  { path: "step-editor", label: "Velkommen: rediger trin", file: "src/features/welcome/components/StepEditor.jsx" },
  { path: "step-button", label: "Velkommen: trin-knap (popup)", file: "src/features/welcome/components/StepButtons.jsx" },
  { path: "activity", label: "Velkommen: aktivitet (popup)", file: "src/features/welcome/components/ActivityModal.jsx" },
  { path: "handbook-search", label: "Spørg håndbogen (søgning)", file: "src/features/welcome/components/HandbookSearch.jsx" },
  // LEARN
  { path: "me", label: "LEARN: Mit LEARN", file: "src/features/learn/components/LearnCard.tsx" },
  { path: "matrix", label: "LEARN: Training matrix", file: "src/features/learn/components/TrainingMatrix.tsx" },
  { path: "editor", label: "LEARN: Kursusflow", file: "src/features/learn/components/StepEditor.tsx" },
];

/** Rute → skærmnøgle. */
export const crewRouteKey = (pathname: string): string => {
  if (pathname.startsWith("/velkommen")) return "journey";
  if (pathname.startsWith("/learn/matrix")) return "matrix";
  if (pathname.startsWith("/learn/kursusflow")) return "editor";
  if (pathname.startsWith("/learn")) return "me";
  return "home";
};
