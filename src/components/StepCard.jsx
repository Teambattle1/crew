import React from "react";
import { Lock, Check, ChevronDown, Database, ExternalLink } from "lucide-react";
import { C } from "../theme";
import { ICONS } from "../data/steps";
import { ACTIVITY_CONTENT } from "../data/activityContent";
import StepButtons from "./StepButtons";

export default function StepCard({ step, index, last, status, isCurrent, expanded, onToggle, onComplete, done, onActivityClick }) {
  const Icon = ICONS[step.id] || Database;
  const nodeBg = status === "done" ? C.sage : status === "open" ? C.ember : "#D9D2C4";

  return (
    <div style={{ display: "flex", gap: 18, position: "relative" }}>
      {/* spine + node */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 44, flexShrink: 0 }}>
        <div style={{ width: 44, height: 44, borderRadius: 14, background: nodeBg, color: status === "locked" ? C.locked : C.cream2, display: "grid", placeItems: "center", boxShadow: isCurrent ? `0 0 0 5px rgba(218,100,51,.16)` : "none", transition: "all .3s", flexShrink: 0 }}>
          {status === "done" ? <Check size={21} /> : status === "locked" ? <Lock size={18} /> : <Icon size={20} />}
        </div>
        {!last && (
          <div style={{ width: 3, flex: 1, minHeight: expanded ? 18 : 26, background: done ? C.sage : C.line, borderRadius: 9, margin: "6px 0", transition: "background .4s" }} />
        )}
      </div>

      {/* card */}
      <div style={{ flex: 1, paddingBottom: 18 }}>
        <button
          onClick={() => status !== "locked" && onToggle()}
          className="we-card-hover"
          style={{
            width: "100%", textAlign: "left", cursor: status === "locked" ? "default" : "pointer",
            background: status === "locked" ? "rgba(255,254,250,.55)" : C.paper,
            border: `1.5px solid ${isCurrent ? "rgba(218,100,51,.4)" : C.line}`,
            borderRadius: 18, padding: "16px 18px",
            boxShadow: status === "locked" ? "none" : "0 10px 30px -22px rgba(22,32,28,.5)",
            opacity: status === "locked" ? 0.62 : 1,
          }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: status === "done" ? C.sageDeep : status === "open" ? C.ember : C.locked, letterSpacing: ".08em" }}>TRIN {index + 1}</span>
                {isCurrent && <span style={{ fontSize: 10.5, fontWeight: 700, background: C.ember, color: C.cream2, padding: "2px 9px", borderRadius: 99 }}>I GANG</span>}
                {status === "done" && <span style={{ fontSize: 10.5, fontWeight: 700, background: "rgba(110,144,121,.16)", color: C.sageDeep, padding: "2px 9px", borderRadius: 99 }}>GENNEMFØRT</span>}
                {status === "locked" && <span style={{ fontSize: 10.5, fontWeight: 700, color: C.locked }}>LÅST AF ADMIN</span>}
              </div>
              <h3 className="font-display" style={{ margin: "6px 0 2px", fontSize: 20, fontWeight: 600, color: status === "locked" ? "#9a9a8e" : C.ink }}>{step.title}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: "#8a8273" }}>{step.sub}</p>
            </div>
            {status !== "locked" && (
              <ChevronDown size={20} color="#9a927f" style={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform .3s", flexShrink: 0 }} />
            )}
          </div>

          {expanded && (
            <div className="we-rise" style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.line}` }}>
              {step.image && (
                <div style={{ margin: "0 0 14px", borderRadius: 14, overflow: "hidden" }}>
                  <img src={step.image} alt={step.title} style={{ width: "100%", display: "block", maxHeight: 220, objectFit: "cover" }} />
                </div>
              )}
              {step.body.map((p, k) => (
                <p key={k} style={{ margin: "0 0 10px", fontSize: 15, lineHeight: 1.6, color: "#4f4a3e" }}>{p}</p>
              ))}
              {step.buttons?.length > 0 && <StepButtons buttons={step.buttons} />}
              {step.pills && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0 4px" }}>
                  {step.pills.map((p) => {
                    const act = step.id === "aktiviteter" ? ACTIVITY_CONTENT[p] : null;
                    const base = { fontSize: 13, fontWeight: 600, padding: "7px 13px", borderRadius: 99, background: C.cream, border: `1px solid ${C.line}`, color: C.sageDeep };
                    // Aktiviteter er klikbare og får en farvet prik (aktivitetens brand-farve)
                    if (act && onActivityClick) {
                      return (
                        <span
                          key={p}
                          onClick={(e) => { e.stopPropagation(); onActivityClick(p); }}
                          style={{ ...base, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 7 }}
                        >
                          <span style={{ width: 9, height: 9, borderRadius: "50%", background: act.color, border: "1px solid rgba(0,0,0,.12)", flexShrink: 0 }} />
                          {p}
                        </span>
                      );
                    }
                    return <span key={p} style={base}>{p}</span>;
                  })}
                </div>
              )}
              {step.cta && (
                <a
                  href={step.cta.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 14, background: C.sageDeep, color: C.cream2, padding: "11px 17px", borderRadius: 12, fontSize: 14.5, fontWeight: 600, textDecoration: "none" }}
                >
                  <ExternalLink size={16} /> {step.cta.label}
                </a>
              )}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, color: C.locked }}>
                  <Database size={12} /> {step.source}
                </span>
                {status === "open" && (
                  <span onClick={(e) => { e.stopPropagation(); onComplete(); }} style={{ display: "inline-flex", alignItems: "center", gap: 7, background: C.sageDeep, color: C.cream2, padding: "10px 16px", borderRadius: 11, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                    <Check size={16} /> Marker som gennemført
                  </span>
                )}
              </div>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
