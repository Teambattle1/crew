import React, { useState } from "react";
import { ArrowRight, Coffee, X } from "lucide-react";
import { C } from "../theme";

// Forside i TeamBattle-stil + rekrutterings-pop-up. Vises efter intro-animationen,
// før login. "Næste" fører videre til login (onContinue).
export default function Landing({ onContinue }) {
  const [showPopup, setShowPopup] = useState(true);

  return (
    <div
      className="we-grain"
      style={{
        position: "relative",
        minHeight: "100vh",
        background: `radial-gradient(120% 90% at 50% -10%, ${C.cream2} 0%, ${C.cream} 58%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        padding: 24,
      }}
    >
      {/* dekorative ringe — samme rolige brand-rytme som intro'en */}
      <div style={{ position: "absolute", width: 560, height: 560, borderRadius: "50%", border: `1px solid rgba(218,100,51,.14)` }} />
      <div style={{ position: "absolute", width: 800, height: 800, borderRadius: "50%", border: `1px solid rgba(110,144,121,.10)` }} />

      {/* forside-hero (ses bag pop-up'en og når den lukkes) */}
      <div className="we-rise" style={{ textAlign: "center", zIndex: 2, maxWidth: 520, padding: 24 }}>
        <div style={{ width: 64, height: 64, borderRadius: 18, background: C.ink, display: "grid", placeItems: "center", margin: "0 auto 22px" }}>
          <span className="font-display" style={{ color: C.ember, fontWeight: 700, fontSize: 32 }}>T</span>
        </div>

        <div style={{ color: C.ember, letterSpacing: ".34em", fontSize: 12.5, fontWeight: 700, textTransform: "uppercase" }}>
          Vil du arbejde hos os?
        </div>

        <h1 className="font-display" style={{ margin: "12px 0 0", lineHeight: 0.95, fontWeight: 600, fontSize: "clamp(40px, 9vw, 76px)" }}>
          <span style={{ color: C.ink }}>Team</span>
          <span style={{ color: C.ember }}>Battle</span>
        </h1>

        <p style={{ maxWidth: 400, margin: "20px auto 0", color: "#6b6457", fontSize: 16.5, lineHeight: 1.55 }}>
          Find ud af om vi er det rette match — på ca. 10 minutter.
        </p>

        {/* dekorativ orange linje */}
        <div style={{ width: 90, height: 3, background: C.ember, borderRadius: 99, margin: "26px auto 0", opacity: 0.85 }} />

        <button
          onClick={onContinue}
          className="we-card-hover"
          style={{ marginTop: 30, display: "inline-flex", alignItems: "center", gap: 10, background: C.ember, color: C.cream2, border: "none", padding: "15px 28px", borderRadius: 999, fontSize: 16, fontWeight: 600, cursor: "pointer" }}
        >
          Næste <ArrowRight size={18} color="#fff" />
        </button>
      </div>

      {/* rekrutterings-pop-up */}
      {showPopup && (
        <div
          onClick={() => setShowPopup(false)}
          style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(22,32,28,.55)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="we-rise"
            style={{ position: "relative", width: "min(460px, 94vw)", background: C.paper, borderRadius: 24, padding: "34px 30px 30px", textAlign: "center", boxShadow: "0 40px 90px -30px rgba(0,0,0,.5)" }}
          >
            <button
              onClick={() => setShowPopup(false)}
              aria-label="Luk"
              style={{ position: "absolute", top: 14, right: 14, width: 34, height: 34, borderRadius: "50%", border: "none", background: C.cream, display: "grid", placeItems: "center", cursor: "pointer", color: "#8a8273" }}
            >
              <X size={18} />
            </button>

            <div style={{ width: 60, height: 60, borderRadius: "50%", background: C.ember, display: "grid", placeItems: "center", margin: "0 auto 18px", boxShadow: "0 12px 28px -8px rgba(218,100,51,.7)" }}>
              <Coffee size={28} color="#fff" strokeWidth={1.9} />
            </div>

            <h2 className="font-display" style={{ margin: "0 0 12px", fontSize: 26, fontWeight: 600, color: C.ink, lineHeight: 1.15 }}>
              Vil du gerne arbejde hos TeamBattle?
            </h2>

            <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.65, color: "#4f4a3e" }}>
              Så har vi lavet et lille site der afklarer om vi er rette match — det tager ca. 10 minutter at gå igennem,
              så find en god kop kaffe, sæt dig ned ved computeren, og når du er klar så tryk næste.
            </p>
            <p style={{ margin: "12px 0 0", fontSize: 15.5, fontWeight: 600, color: C.sageDeep }}>God fornøjelse!</p>

            <button
              onClick={onContinue}
              className="we-card-hover"
              style={{ marginTop: 24, width: "100%", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10, background: C.ember, color: C.cream2, border: "none", padding: "15px 24px", borderRadius: 14, fontSize: 16, fontWeight: 600, cursor: "pointer" }}
            >
              Næste <ArrowRight size={18} color="#fff" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
