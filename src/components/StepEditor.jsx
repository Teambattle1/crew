import React, { useState, useEffect } from "react";
import { X, Upload, Loader2, Check } from "lucide-react";
import { C } from "../theme";
import { fetchStepButtons, saveStep, compressImage } from "../lib/stepContent";

const lbl = { display: "block", fontSize: 12.5, fontWeight: 600, color: "#7c766a", margin: "10px 0 4px" };
const inp = { width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: 8, border: `1px solid ${C.line}`, background: C.paper, fontSize: 14 };

// Admin-editor for ÉT trin: titel + undertitel + brødtekst + op til 6 knapper.
// Gemmes via welcome-step-save (kun admins — valideret server-side på SSO-token).
export default function StepEditor({ step, onClose, onSaved }) {
  const [title, setTitle] = useState(step.title || "");
  const [sub, setSub] = useState(step.sub || "");
  const [bodyText, setBodyText] = useState((step.body || []).join("\n\n"));
  const [buttons, setButtons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetchStepButtons(step.id).then((b) => { setButtons(b); setLoading(false); });
  }, [step.id]);

  const updateBtn = (position, patch) => setButtons((prev) => prev.map((b) => (b.position === position ? { ...b, ...patch } : b)));

  const onUpload = async (position, file) => {
    if (!file) return;
    try { updateBtn(position, { image: await compressImage(file) }); } catch { setMsg("Kunne ikke læse billedet"); }
  };

  const save = async () => {
    setSaving(true);
    setMsg("");
    const content = { title, sub, body: bodyText.split(/\n\n+/).map((p) => p.trim()).filter(Boolean) };
    const res = await saveStep(step.id, content, buttons);
    setSaving(false);
    if (res.ok) { setMsg("Gemt ✓"); if (onSaved) onSaved(); }
    else if (res.error === "not-logged-in") setMsg("Log ind som admin først");
    else if (res.error === "no-db") setMsg("Kører i demo uden database");
    else setMsg("Kunne ikke gemme");
  };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(22,32,28,.55)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: 20, overflowY: "auto" }}>
      <div onClick={(e) => e.stopPropagation()} className="we-rise" style={{ width: "min(580px, 96vw)", background: C.cream2, borderRadius: 20, padding: "24px 22px", margin: "16px 0", boxShadow: "0 40px 90px -30px rgba(0,0,0,.5)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 className="font-display" style={{ margin: 0, fontSize: 20, fontWeight: 600, color: C.ink }}>Rediger trin</h3>
          <button onClick={onClose} aria-label="Luk" style={{ background: "transparent", border: "none", cursor: "pointer", color: "#8a8273" }}><X size={20} /></button>
        </div>

        <label style={lbl}>Titel</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} style={inp} />
        <label style={lbl}>Undertitel</label>
        <input value={sub} onChange={(e) => setSub(e.target.value)} style={inp} />
        <label style={lbl}>Brødtekst (tom linje = nyt afsnit)</label>
        <textarea value={bodyText} onChange={(e) => setBodyText(e.target.value)} rows={5} style={{ ...inp, resize: "vertical", fontFamily: "inherit", lineHeight: 1.5 }} />

        <p style={{ fontWeight: 700, fontSize: 13.5, color: C.ink, margin: "16px 0 4px" }}>Knapper (op til 6 — tomme vises ikke)</p>
        {loading ? (
          <p style={{ color: "#7c766a" }}>Henter…</p>
        ) : (
          buttons.map((b) => (
            <div key={b.position} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: `1px solid ${C.line}` }}>
              <label style={{ width: 56, height: 56, borderRadius: "50%", background: b.image ? "transparent" : C.ember, display: "grid", placeItems: "center", overflow: "hidden", cursor: "pointer", flexShrink: 0, border: `1px solid ${C.line}` }}>
                {b.image ? <img src={b.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Upload size={18} color={C.cream2} />}
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => onUpload(b.position, e.target.files?.[0])} />
              </label>
              <div style={{ flex: 1 }}>
                <input value={b.title} onChange={(e) => updateBtn(b.position, { title: e.target.value })} placeholder={`Knap ${b.position} titel`} style={{ ...inp, marginBottom: 6 }} />
                <textarea value={b.body} onChange={(e) => updateBtn(b.position, { body: e.target.value })} placeholder="Beskrivelse" rows={2} style={{ ...inp, resize: "vertical", fontFamily: "inherit", fontSize: 13 }} />
              </div>
            </div>
          ))
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 18 }}>
          <button onClick={save} disabled={saving || loading} style={{ background: C.sageDeep, color: C.cream2, border: "none", padding: "11px 18px", borderRadius: 11, fontWeight: 600, cursor: saving ? "default" : "pointer", display: "inline-flex", alignItems: "center", gap: 8, opacity: saving ? 0.7 : 1 }}>
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Gem trin
          </button>
          {msg && <span style={{ fontSize: 13, fontWeight: 600, color: msg.includes("✓") ? C.sageDeep : "#b4452a" }}>{msg}</span>}
        </div>
      </div>
    </div>
  );
}
