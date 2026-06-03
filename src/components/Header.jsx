import React from "react";
import { ShieldCheck } from "lucide-react";
import { C } from "../theme";

export default function Header({ doneCount, total, onAdmin }) {
  const pct = Math.round((doneCount / total) * 100);
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 20, background: "rgba(244,238,226,.82)", backdropFilter: "blur(12px)", borderBottom: `1px solid ${C.line}` }}>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "14px 20px", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: 11, background: C.ink, display: "grid", placeItems: "center", flexShrink: 0 }}>
          <span className="font-display" style={{ color: C.ember, fontWeight: 700, fontSize: 19 }}>T</span>
        </div>
        <div style={{ flex: 1 }}>
          <div className="font-display" style={{ fontWeight: 600, fontSize: 15.5, lineHeight: 1 }}>Din instruktør-rejse</div>
          <div style={{ fontSize: 11.5, color: "#8a8273" }}>{doneCount} af {total} trin gennemført</div>
        </div>
        <div style={{ width: 130, height: 8, borderRadius: 99, background: C.line, overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${C.sage}, ${C.ember})`, borderRadius: 99, transition: "width .5s cubic-bezier(.2,.7,.2,1)" }} />
        </div>
        <button onClick={onAdmin} title="Admin" style={{ marginLeft: 4, width: 38, height: 38, borderRadius: 11, border: `1.5px solid ${C.line}`, background: C.paper, display: "grid", placeItems: "center", cursor: "pointer", color: C.sageDeep }}>
          <ShieldCheck size={18} />
        </button>
      </div>
    </header>
  );
}
