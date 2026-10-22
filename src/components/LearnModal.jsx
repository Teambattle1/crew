import React from "react";
import { X } from "lucide-react";
import { C } from "../theme";

// Fuldskærms-overlay der indlejrer learn.eventday.dk, når instruktøren markerer sig klar.
// Viser brugerens træningsmodul direkte i WELCOME (iframe).
export default function LearnModal({ user, onClose }) {
  // TODO: hvis learn.eventday.dk understøtter en bruger-parameter, så send user.employeeId
  // med (fx `?employee=${user?.employeeId}`), så brugerens adgang vises direkte.
  const src = "https://learn.eventday.dk/";

  return (
    <div data-screen="learn" style={{ position: "fixed", inset: 0, zIndex: 60, background: C.ink, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 18px", background: C.ink, borderBottom: "1px solid rgba(255,255,255,.12)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span className="font-display" style={{ color: C.cream2, fontWeight: 600, fontSize: 16 }}>Dit træningsmodul</span>
          <span style={{ color: C.emberSoft, fontSize: 12.5 }}>learn.eventday.dk</span>
        </div>
        <button
          onClick={onClose}
          style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "rgba(255,255,255,.1)", color: C.cream2, border: "none", padding: "8px 14px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600 }}
        >
          <X size={16} color="#fff" /> Luk
        </button>
      </div>
      <iframe
        src={src}
        title="Træningsmodul — learn.eventday.dk"
        style={{ flex: 1, width: "100%", border: "none", background: "#fff" }}
        allow="fullscreen"
      />
    </div>
  );
}
