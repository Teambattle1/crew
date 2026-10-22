import React from "react";
import { ShieldCheck, X, Database, Pencil, ClipboardCheck } from "lucide-react";
import { C } from "../theme";

export default function AdminDrawer({ steps, unlocked, onToggle, onClose, onEditStep, onChecklist }) {
  return (
    <div data-screen="admin-drawer" onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 40, background: "rgba(22,32,28,.45)", backdropFilter: "blur(3px)", display: "flex", justifyContent: "flex-end" }}>
      <div onClick={(e) => e.stopPropagation()} className="we-rise" style={{ width: "min(380px, 92vw)", height: "100%", background: C.cream2, padding: "24px 22px", overflowY: "auto", boxShadow: "-20px 0 60px -20px rgba(0,0,0,.4)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <ShieldCheck size={20} color={C.sageDeep} />
            <h3 className="font-display" style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Instruktør-styring</h3>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#8a8273" }}><X size={20} /></button>
        </div>
        <p style={{ fontSize: 13.5, color: "#7c766a", marginTop: 4, marginBottom: 18 }}>Åbn løbende op for de afsnit, den nye instruktør skal bruge.</p>

        {steps.map((s, i) => (
          <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 0", borderBottom: `1px solid ${C.line}` }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.locked, width: 18 }}>{i + 1}</span>
            <span style={{ flex: 1, fontSize: 14.5, fontWeight: 500 }}>{s.title}</span>
            {onEditStep && (
              <button onClick={() => onEditStep(s)} title="Rediger trin" style={{ background: "transparent", border: "none", cursor: "pointer", color: C.sageDeep, padding: 4, display: "grid", placeItems: "center" }}>
                <Pencil size={16} />
              </button>
            )}
            <button onClick={() => onToggle(i)} style={{ width: 46, height: 26, borderRadius: 99, border: "none", cursor: "pointer", background: unlocked[i] ? C.sage : "#d2cab9", position: "relative", transition: "background .25s", flexShrink: 0 }}>
              <span style={{ position: "absolute", top: 3, left: unlocked[i] ? 23 : 3, width: 20, height: 20, borderRadius: "50%", background: C.cream2, transition: "left .25s", boxShadow: "0 1px 3px rgba(0,0,0,.3)" }} />
            </button>
          </div>
        ))}

        {/* Checklist mode — kun for admin-login (onChecklist sættes kun for admin) */}
        {onChecklist && (
          <button
            onClick={onChecklist}
            data-testid="cm-open"
            style={{ marginTop: 18, width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "13px 14px", borderRadius: 13, border: `1.5px solid ${C.line}`, background: C.paper, cursor: "pointer", fontSize: 14.5, fontWeight: 600, color: C.ink, textAlign: "left" }}
          >
            <ClipboardCheck size={18} color={C.sageDeep} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1 }}>Checklist mode</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: "#8a8273" }}>Peg på fejl</span>
          </button>
        )}

        <div style={{ marginTop: 18, padding: "13px 14px", borderRadius: 13, background: "rgba(110,144,121,.12)", fontSize: 12.5, color: C.sageDeep, display: "flex", gap: 8 }}>
          <Database size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>Blyanten redigerer trinnets indhold + knapper. Kontakten åbner/lukker trinnet for medarbejderen.</span>
        </div>
      </div>
    </div>
  );
}
