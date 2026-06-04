import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { C } from "../theme";
import { fetchButtons } from "../lib/step2buttons";

// 6 runde orange knapper på trin 2. Klik → pop-up med billede + titel + tekst.
// Indholdet redigeres af admin (se Step2Admin) og gemmes i welcome_step2_buttons.
export default function Step2Buttons() {
  const [buttons, setButtons] = useState([]);
  const [active, setActive] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchButtons().then((b) => { if (alive) setButtons(b); });
    return () => { alive = false; };
  }, []);

  const filled = buttons.filter((b) => b.title || b.image);
  if (!filled.length) return null;

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, margin: "18px 0 2px", justifyContent: "center" }}>
        {filled.map((b) => (
          <span
            key={b.id}
            role="button"
            tabIndex={0}
            onClick={(e) => { e.stopPropagation(); setActive(b); }}
            className="we-card-hover"
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, cursor: "pointer", width: 96 }}
          >
            <span style={{ width: 74, height: 74, borderRadius: "50%", background: C.ember, display: "grid", placeItems: "center", overflow: "hidden", boxShadow: "0 8px 22px -8px rgba(218,100,51,.65)", flexShrink: 0 }}>
              {b.image
                ? <img src={b.image} alt={b.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <span className="font-display" style={{ color: C.cream2, fontWeight: 700, fontSize: 26 }}>{(b.title || "?").charAt(0).toUpperCase()}</span>}
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: C.ink, textAlign: "center", lineHeight: 1.2 }}>{b.title}</span>
          </span>
        ))}
      </div>

      {active && (
        <div
          onClick={() => setActive(null)}
          style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(22,32,28,.55)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
        >
          <div onClick={(e) => e.stopPropagation()} className="we-rise" style={{ width: "min(460px, 94vw)", maxHeight: "88vh", overflowY: "auto", background: C.paper, borderRadius: 22, boxShadow: "0 40px 90px -30px rgba(0,0,0,.5)" }}>
            <div style={{ position: "relative", height: active.image ? 200 : 70, background: C.ember, borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: "hidden" }}>
              {active.image && <img src={active.image} alt={active.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
              <button onClick={() => setActive(null)} aria-label="Luk" style={{ position: "absolute", top: 12, right: 12, width: 34, height: 34, borderRadius: "50%", border: "none", background: "rgba(0,0,0,.45)", display: "grid", placeItems: "center", cursor: "pointer" }}>
                <X size={18} color="#fff" />
              </button>
            </div>
            <div style={{ padding: "18px 22px 24px" }}>
              <h3 className="font-display" style={{ margin: "0 0 10px", fontSize: 23, fontWeight: 600, color: C.ink }}>{active.title}</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#4f4a3e", whiteSpace: "pre-wrap" }}>{active.body}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
