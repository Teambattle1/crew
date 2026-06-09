import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  X, Check, UserCog, ClipboardList, GraduationCap, Shirt,
  Wallet, ClipboardCheck, ArrowRight, Info,
} from "lucide-react";
import { C } from "../theme";

// Vælg et ikon ud fra knappens titel. Admin kan omdøbe knapper frit, så vi matcher
// på nøgleord — og falder tilbage til et neutralt Info-ikon (aldrig et bogstav).
function iconFor(title = "") {
  const t = title.toLowerCase();
  if (/(rolle|inst\w*kt)/.test(t)) return UserCog;        // INSTRUKTØR ROLLE (også stavet "instuktør")
  if (/opgave/.test(t)) return ClipboardList;             // OPGAVER
  if (/(oplæring|træning|kursus|undervis)/.test(t)) return GraduationCap; // OPLÆRING
  if (/(påklædning|beklædning|tøj|uniform)/.test(t)) return Shirt;        // PÅKLÆDNING
  if (/(afregning|løn|betaling|honorar)/.test(t)) return Wallet;          // AFREGNING
  if (/krav/.test(t)) return ClipboardCheck;              // KRAV
  if (/(next|næste|videre)/.test(t)) return ArrowRight;   // NEXT
  return Info;
}

// Runde orange knapper for et trin. Klik → pop-up med billede + titel + tekst.
// Knapper uden billede viser et hvidt ikon (ikke et bogstav). Læste sektioner får et grønt OK-badge.
// Knapperne kommer fra welcome_step_buttons via loadSteps (sendt som prop).
// Pop-up'en renderes via portal til <body>, så luk-knappen ikke nestes i StepCards kort-<button>.
export default function StepButtons({ buttons = [] }) {
  const [active, setActive] = useState(null);
  const [read, setRead] = useState(() => new Set()); // index på læste sektioner (pr. session)
  const filled = buttons.filter((b) => b.title || b.image);
  if (!filled.length) return null;

  // Åbn en sektion = markér den som læst
  const open = (b, i) => {
    setActive(b);
    setRead((prev) => { const next = new Set(prev); next.add(i); return next; });
  };

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, margin: "18px 0 2px", justifyContent: "center" }}>
        {filled.map((b, i) => {
          const Icon = iconFor(b.title);
          const isRead = read.has(i);
          return (
            <span
              key={i}
              role="button"
              tabIndex={0}
              onClick={(e) => { e.stopPropagation(); open(b, i); }}
              className="we-card-hover"
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 9, cursor: "pointer", width: 124 }}
            >
              {/* relativ wrapper uden overflow, så OK-badget ikke klippes af cirklen */}
              <span style={{ position: "relative", width: 104, height: 104, flexShrink: 0 }}>
                <span style={{ width: 104, height: 104, borderRadius: "50%", background: C.ember, display: "grid", placeItems: "center", overflow: "hidden", boxShadow: "0 10px 26px -8px rgba(218,100,51,.7)" }}>
                  {b.image
                    ? <img src={b.image} alt={b.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <Icon size={44} color="#fff" strokeWidth={1.75} />}
                </span>
                {/* Grønt OK-badge når sektionen er læst */}
                {isRead && (
                  <span style={{ position: "absolute", right: 0, bottom: 0, width: 32, height: 32, borderRadius: "50%", background: C.sage, border: `3px solid ${C.cream2}`, display: "grid", placeItems: "center", boxShadow: "0 2px 6px rgba(0,0,0,.28)" }}>
                    <Check size={16} color="#fff" strokeWidth={3} />
                  </span>
                )}
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: isRead ? C.sageDeep : C.ink, textAlign: "center", lineHeight: 1.2 }}>{b.title}</span>
            </span>
          );
        })}
      </div>

      {active && createPortal(
        <div onClick={() => setActive(null)} style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(22,32,28,.55)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} className="we-rise" style={{ width: "min(460px, 94vw)", maxHeight: "88vh", overflowY: "auto", background: C.paper, borderRadius: 22, boxShadow: "0 40px 90px -30px rgba(0,0,0,.5)" }}>
            <div style={{ position: "relative", height: active.image ? 200 : 70, background: C.ember, borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: "hidden", display: "grid", placeItems: "center" }}>
              {active.image
                ? <img src={active.image} alt={active.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : (() => { const Icon = iconFor(active.title); return <Icon size={34} color="#fff" strokeWidth={1.75} />; })()}
              <button onClick={() => setActive(null)} aria-label="Luk" style={{ position: "absolute", top: 12, right: 12, width: 34, height: 34, borderRadius: "50%", border: "none", background: "rgba(0,0,0,.45)", display: "grid", placeItems: "center", cursor: "pointer" }}>
                <X size={18} color="#fff" />
              </button>
            </div>
            <div style={{ padding: "18px 22px 24px" }}>
              <h3 className="font-display" style={{ margin: "0 0 10px", fontSize: 23, fontWeight: 600, color: C.ink }}>{active.title}</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#4f4a3e", whiteSpace: "pre-wrap" }}>{active.body}</p>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
