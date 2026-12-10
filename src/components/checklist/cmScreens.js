/**
 * Checklist mode — SKÆRM → FIL for WELCOME. WELCOME har ingen router
 * (App.jsx er en tilstandsmaskine), og en admin er altid i fasen «app» =
 * tidslinjen. Overlays melder sig selv med `data-screen="<nøgle>"` på deres
 * yderste element, så et fund i fx trin-editoren peger på den rigtige fil.
 * Ny skærm/overlay = én række her (+ `data-screen` på overlayets rod).
 */
export const WELCOME_SCREENS = [
  { path: 'journey', label: 'Tidslinjen (instruktør-rejsen)', file: 'src/pages/Journey.jsx' },
  { path: 'admin-drawer', label: 'Instruktør-styring (admin-skuffen)', file: 'src/components/AdminDrawer.jsx' },
  { path: 'step-editor', label: 'Rediger trin', file: 'src/components/StepEditor.jsx' },
  { path: 'step-button', label: 'Trin-knap (popup)', file: 'src/components/StepButtons.jsx' },
  { path: 'activity', label: 'Aktivitet (popup)', file: 'src/components/ActivityModal.jsx' },
  { path: 'handbook-search', label: 'Spørg håndbogen (søgning)', file: 'src/components/HandbookSearch.jsx' },
  { path: 'learn', label: 'LEARN (træningsmodul)', file: 'src/components/LearnModal.jsx' },
]

/** En admin ser kun fasen «app» — tidslinjen er grundskærmen. */
export const welcomeRouteKey = () => 'journey'
