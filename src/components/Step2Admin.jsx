import React, { useState, useEffect } from "react";
import { X, Upload, Loader2, Check } from "lucide-react";
import { C } from "../theme";
import { fetchButtons, saveButtons, compressImage } from "../lib/step2buttons";

// Admin-editor for de 6 trin-2-knapper: titel + billede-upload + beskrivelse pr. knap.
// Gemmes via welcome-buttons-save (kun admins — valideret server-side på SSO-token).
export default function Step2Admin({ onClose }) {
  const [buttons, setButtons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetchButtons().then((b) => { setButtons(b); setLoading(false); });
  }, []);

  const update = (id, patch) => setButtons((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  const onUpload = async (id, file) => {
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      update(id, { image: dataUrl });
    } catch {
      setMsg("Kunne ikke læse billedet");
    }
  };

  const save = async () => {
    setSaving(true);
    setMsg("");
    const res = await saveButtons(buttons);
    setSaving(false);
    if (res.ok) setMsg("Gemt ✓");
    else if (res.error === "not-logged-in") setMsg("Log ind som admin først");
    else if (res.error === "no-db") setMsg("Kører i demo uden database");
    else setMsg("Kunne ikke gemme");
  };

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(22,32,28,.55)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: 20, overflowY: "auto" }}
    >
      <div onClick={(e) => e.stopPropagation()} className="we-rise" style={{ width: "min(560px, 96vw)", background: C.cream2, borderRadius: 20, padding: "24px 22px", margin: "16px 0", boxShadow: "0 40px 90px -30px rgba(0,0,0,.5)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <h3 className="font-display" style={{ margin: 0, fontSize: 20, fontWeight: 600, color: C.ink }}>Trin 2 — rediger knapper</h3>
          <button onClick={onClose} aria-label="Luk" style={{ background: "transparent", border: "none", cursor: "pointer", color: "#8a8273" }}><X size={20} /></button>
        </div>
        <p style={{ fontSize: 13, color: "#7c766a", margin: "0 0 14px" }}>Op til 6 runde knapper. Tomme vises ikke. Upload billede, giv titel og en beskrivelse til pop-up'en.</p>

        {loading ? (
          <p style={{ color: "#7c766a" }}>Henter…</p>
        ) : (
          buttons.map((b) => (
            <div key={b.id} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: `1px solid ${C.line}` }}>
              <label style={{ width: 62, height: 62, borderRadius: "50%", background: b.image ? "transparent" : C.ember, display: "grid", placeItems: "center", overflow: "hidden", cursor: "pointer", flexShrink: 0, border: `1px solid ${C.line}` }}>
                {b.image ? <img src={b.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Upload size={20} color={C.cream2} />}
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => onUpload(b.id, e.target.files?.[0])} />
              </label>
              <div style={{ flex: 1 }}>
                <input
                  value={b.title}
                  onChange={(e) => update(b.id, { title: e.target.value })}
                  placeholder={`Titel ${b.id}`}
                  style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: 8, border: `1px solid ${C.line}`, background: C.paper, marginBottom: 6, fontSize: 14 }}
                />
                <textarea
                  value={b.body}
                  onChange={(e) => update(b.id, { body: e.target.value })}
                  placeholder="Beskrivelse (vises i pop-up)"
                  rows={2}
                  style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: 8, border: `1px solid ${C.line}`, background: C.paper, resize: "vertical", fontSize: 13.5, fontFamily: "inherit" }}
                />
              </div>
            </div>
          ))
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18 }}>
          <button
            onClick={save}
            disabled={saving || loading}
            style={{ background: C.sageDeep, color: C.cream2, border: "none", padding: "11px 18px", borderRadius: 11, fontWeight: 600, cursor: saving ? "default" : "pointer", display: "inline-flex", alignItems: "center", gap: 8, opacity: saving ? 0.7 : 1 }}
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Gem ændringer
          </button>
          {msg && <span style={{ fontSize: 13, fontWeight: 600, color: msg.includes("✓") ? C.sageDeep : "#b4452a" }}>{msg}</span>}
        </div>
      </div>
    </div>
  );
}
