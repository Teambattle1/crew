import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, BookOpen, Mail } from "lucide-react";
import { C } from "../theme";
import { HANDBOOK_SOURCES } from "../data/handbookFaq";
import { searchHandbook, SUGGESTED_QUESTIONS } from "../lib/handbookSearch";

// Indgang på tidslinjen: ligner et søgefelt og åbner «Spørg håndbogen».
export function HandbookSearchBar({ onOpen }) {
  return (
    <button
      onClick={onOpen}
      data-testid="hb-open"
      style={{
        width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", marginBottom: 26,
        borderRadius: 16, border: `1.5px solid ${C.line}`, background: C.paper, cursor: "pointer", textAlign: "left",
        boxShadow: "0 10px 30px -22px rgba(22,32,28,.45)",
      }}
    >
      <span style={{ width: 34, height: 34, borderRadius: 10, background: C.ink, display: "grid", placeItems: "center", flexShrink: 0 }}>
        <Search size={17} color="#fff" />
      </span>
      <span style={{ flex: 1 }}>
        <span style={{ display: "block", fontWeight: 700, fontSize: 14.5, color: C.ink }}>Spørg håndbogen</span>
        <span style={{ display: "block", fontSize: 12.5, color: "#8a8273" }}>Fx «Jeg er syg» eller «Hvornår skal jeg være der?»</span>
      </span>
    </button>
  );
}

// Pop-up med søgefelt og svar-kort.
export default function HandbookSearch({ onClose }) {
  const [q, setQ] = useState("");
  const inputRef = useRef(null);
  const results = useMemo(() => searchHandbook(q), [q]);
  const searched = q.trim().length >= 2;

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      data-screen="handbook-search"
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(22,32,28,.55)", backdropFilter: "blur(4px)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "6vh 14px 14px" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="we-rise"
        style={{ width: "min(560px, 100%)", maxHeight: "86vh", display: "flex", flexDirection: "column", background: C.paper, borderRadius: 22, boxShadow: "0 40px 90px -30px rgba(0,0,0,.5)", overflow: "hidden" }}
      >
        {/* Søgefelt */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 16px 14px", borderBottom: `1px solid ${C.line}` }}>
          <Search size={20} color={C.sageDeep} style={{ flexShrink: 0 }} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Skriv dit spørgsmål…"
            data-testid="hb-input"
            style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 17, color: C.ink, fontFamily: "inherit", minWidth: 0 }}
          />
          <button onClick={onClose} aria-label="Luk" style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: C.cream, display: "grid", placeItems: "center", cursor: "pointer", flexShrink: 0 }}>
            <X size={18} color={C.ink} />
          </button>
        </div>

        <div style={{ overflowY: "auto", padding: 16 }}>
          {!searched && (
            <>
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "#8a8273", marginBottom: 10 }}>Prøv fx</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {SUGGESTED_QUESTIONS.map((s) => (
                  <button key={s} onClick={() => setQ(s)} style={{ padding: "8px 13px", borderRadius: 99, border: `1.5px solid ${C.line}`, background: C.cream2, fontSize: 13.5, color: C.ink, cursor: "pointer", fontFamily: "inherit" }}>
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}

          {searched && results.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }} data-testid="hb-results">
              {results.map((r, i) => {
                const src = HANDBOOK_SOURCES[r.src];
                return (
                  <div key={r.q} style={{ borderRadius: 16, background: i === 0 ? C.cream2 : "#fff", border: `1px solid ${C.line}`, borderLeft: `5px solid ${src.color}`, padding: "14px 16px" }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: C.ink, marginBottom: 6 }}>{r.q}</div>
                    <div style={{ fontSize: 14.5, lineHeight: 1.5, color: C.inkSoft }}>{r.a}</div>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 10, fontSize: 11.5, fontWeight: 700, color: src.color }}>
                      <BookOpen size={13} /> {src.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {searched && results.length === 0 && (
            <div style={{ textAlign: "center", padding: "18px 8px" }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: C.ink, marginBottom: 6 }}>Det kunne vi ikke finde</div>
              <div style={{ fontSize: 14, color: "#8a8273", lineHeight: 1.5, marginBottom: 14 }}>Prøv med andre ord – eller spørg os direkte.</div>
              <a href="mailto:maria@teambattle.dk" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 99, background: C.ink, color: "#fff", fontSize: 14, fontWeight: 600, textDecoration: "none" }}>
                <Mail size={15} /> Skriv til Maria
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
