import React, { useState } from "react";
import Header from "../components/Header";
import StepCard from "../components/StepCard";
import AdminDrawer from "../components/AdminDrawer";
import ActivityModal from "../components/ActivityModal";
import StepEditor from "../components/StepEditor";
import HandbookSearch, { HandbookSearchBar } from "../components/HandbookSearch";
import { C } from "../theme";
import { openChecklistPanel } from "../../../shared/checklist/cmCore";

// Tidslinjen. Binder Header + StepCard-liste + AdminDrawer sammen.
// Status pr. trin udledes af unlocked/done-arrays fra App.
export default function Journey({ steps, unlocked, done, onComplete, onToggleLock, onReload, isAdmin }) {
  const total = steps.length;
  const doneCount = done.filter(Boolean).length;

  // Aktuelt trin = første der er åbnet men ikke gennemført
  const currentIndex = steps.findIndex((_, i) => unlocked[i] && !done[i]);

  const [expanded, setExpanded] = useState(currentIndex >= 0 ? currentIndex : null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [activity, setActivity] = useState(null); // valgt aktivitet til popup (trin 5)
  const [editStep, setEditStep] = useState(null); // admin-editor: hvilket trin redigeres
  const [searchOpen, setSearchOpen] = useState(false); // «Spørg håndbogen»

  const statusOf = (i) => (done[i] ? "done" : unlocked[i] ? "open" : "locked");

  return (
    <div style={{ minHeight: "100vh", background: `radial-gradient(140% 80% at 50% -20%, ${C.cream2} 0%, ${C.cream} 55%)` }}>
      <Header doneCount={doneCount} total={total} onAdmin={() => setAdminOpen(true)} />

      <main style={{ maxWidth: 760, margin: "0 auto", padding: "28px 20px 90px" }}>
        <HandbookSearchBar onOpen={() => setSearchOpen(true)} />
        {steps.map((s, i) => (
          <StepCard
            key={s.id}
            step={s}
            index={i}
            last={i === total - 1}
            status={statusOf(i)}
            isCurrent={i === currentIndex}
            expanded={expanded === i}
            done={done[i]}
            onToggle={() => setExpanded(expanded === i ? null : i)}
            onComplete={() => onComplete(i)}
            onActivityClick={setActivity}
          />
        ))}
      </main>

      {adminOpen && (
        <AdminDrawer
          steps={steps}
          unlocked={unlocked}
          onToggle={onToggleLock}
          onClose={() => setAdminOpen(false)}
          onEditStep={(s) => { setAdminOpen(false); setEditStep(s); }}
          onChecklist={isAdmin ? () => { setAdminOpen(false); openChecklistPanel(); } : undefined}
        />
      )}

      {searchOpen && <HandbookSearch onClose={() => setSearchOpen(false)} />}
      {activity && <ActivityModal name={activity} onClose={() => setActivity(null)} />}
      {editStep && (
        <StepEditor
          step={editStep}
          onClose={() => setEditStep(null)}
          onSaved={() => { if (onReload) onReload(); }}
        />
      )}
    </div>
  );
}
