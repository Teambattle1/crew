import React, { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { C } from "../theme";

export default function Intro({ onContinue }) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t = [
      setTimeout(() => setStage(1), 450),
      setTimeout(() => setStage(2), 1500),
      setTimeout(() => setStage(3), 2600),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  return (
    <div className="we-grain" style={{ position: "relative", minHeight: "100vh", background: `radial-gradient(120% 90% at 50% -10%, rgba(255,102,0,.18) 0%, #0a0a0a 55%)`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 28, right: 28, zIndex: 5 }}>
        <button onClick={onContinue} style={{ color: C.emberSoft, background: "transparent", border: "none", cursor: "pointer", fontSize: 14, letterSpacing: ".04em", opacity: 0.85 }}>Spring over →</button>
      </div>

      <div style={{ position: "absolute", width: 520, height: 520, borderRadius: "50%", border: `1px solid rgba(255,102,0,.18)`, opacity: stage >= 1 ? 1 : 0, transition: "opacity 1.2s" }} />
      <div style={{ position: "absolute", width: 720, height: 720, borderRadius: "50%", border: `1px solid rgba(34,197,94,.12)`, opacity: stage >= 1 ? 1 : 0, transition: "opacity 1.6s" }} />

      <div style={{ textAlign: "center", zIndex: 3, padding: 24 }}>
        <div style={{ overflow: "hidden", marginBottom: 6 }}>
          <div style={{ color: C.emberSoft, letterSpacing: ".42em", fontSize: 13, fontWeight: 600, textTransform: "uppercase", animation: stage >= 1 ? "weRise .8s both" : "none", opacity: stage >= 1 ? 1 : 0 }}>
            Velkommen som instruktør
          </div>
        </div>

        <h1 className="font-display" style={{ margin: "8px 0 0", lineHeight: 0.92, color: C.onAccent, fontWeight: 600, fontSize: "clamp(46px, 11vw, 104px)" }}>
          {["Team", "Battle"].map((w, i) => (
            <span key={w} style={{ display: "inline-block", color: i === 1 ? C.ember : C.onAccent, animation: stage >= 1 ? `weWord .9s ${0.15 + i * 0.18}s both` : "none", opacity: stage >= 1 ? 1 : 0 }}>{w}</span>
          ))}
        </h1>

        <p style={{ maxWidth: 440, margin: "26px auto 0", color: "rgba(255,255,255,.7)", fontSize: 17, lineHeight: 1.55, animation: stage >= 2 ? "weRise .8s both" : "none", opacity: stage >= 2 ? 1 : 0 }}>
          Din vej fra ny ansat til klar instruktør — ét trin ad gangen.
        </p>

        <button onClick={onContinue} style={{ marginTop: 38, display: "inline-flex", alignItems: "center", gap: 10, background: C.ember, color: C.onAccent, border: "none", padding: "16px 30px", borderRadius: 999, fontSize: 16, fontWeight: 600, cursor: "pointer", animation: stage >= 3 ? "weRise .7s both, weGlow 2.6s 1s infinite" : "none", opacity: stage >= 3 ? 1 : 0 }}>
          Log ind og kom i gang <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
