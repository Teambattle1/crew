import React from "react";
import { X, ExternalLink } from "lucide-react";
import { C } from "../theme";
import { ACTIVITY_CONTENT } from "../data/activityContent";

// Pop-up der vises ved klik på en aktivitet under trin 5.
// Billede + intro hentet fra teambattle.dk, accent-farve fra activities-tabellen.
export default function ActivityModal({ name, onClose }) {
  const act = ACTIVITY_CONTENT[name];
  if (!act) return null;
  const headH = act.image ? 200 : 96;

  return (
    <div
      data-screen="activity"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        background: "rgba(22,32,28,.55)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="we-rise"
        style={{
          width: "min(460px, 94vw)",
          maxHeight: "88vh",
          overflowY: "auto",
          background: C.paper,
          borderRadius: 22,
          boxShadow: "0 40px 90px -30px rgba(0,0,0,.5)",
        }}
      >
        {/* Billede / farvet header */}
        <div style={{ position: "relative", height: headH, background: act.color, borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: "hidden" }}>
          {act.image && (
            <img
              src={act.image}
              alt={name}
              onError={(e) => { e.currentTarget.style.display = "none"; }}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          )}
          <button
            onClick={onClose}
            aria-label="Luk"
            style={{ position: "absolute", top: 12, right: 12, width: 34, height: 34, borderRadius: "50%", border: "none", background: "rgba(0,0,0,.45)", display: "grid", placeItems: "center", cursor: "pointer" }}
          >
            <X size={18} color="#fff" />
          </button>
        </div>

        {/* Tekst */}
        <div style={{ padding: "18px 22px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <span style={{ width: 13, height: 13, borderRadius: "50%", background: act.color, border: "1px solid rgba(0,0,0,.12)", flexShrink: 0 }} />
            <h3 className="font-display" style={{ margin: 0, fontSize: 23, fontWeight: 600, color: C.ink }}>{name}</h3>
          </div>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#4f4a3e" }}>{act.intro}</p>
          {act.url && (
            <a
              href={act.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 7, color: C.ember, fontWeight: 600, fontSize: 14, textDecoration: "none" }}
            >
              Læs mere på teambattle.dk <ExternalLink size={15} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
