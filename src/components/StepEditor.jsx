import React, { useState, useEffect, useRef } from "react";
import { X, Upload, Loader2, Check, GripVertical, ImagePlus, Trash2, Plus, FolderPlus } from "lucide-react";
import { C } from "../theme";
import { fetchStepButtons, saveStep, compressImage } from "../lib/stepContent";

const lbl = { display: "block", fontSize: 12.5, fontWeight: 600, color: "#7c766a", margin: "10px 0 4px" };
const inp = { width: "100%", boxSizing: "border-box", padding: "8px 10px", borderRadius: 8, border: `1px solid ${C.line}`, background: C.paper, fontSize: 14 };
const MAX_BUTTONS = 40;

export default function StepEditor({ step, onClose, onSaved }) {
  const [title, setTitle] = useState(step.title || "");
  const [sub, setSub] = useState(step.sub || "");
  const [bodyText, setBodyText] = useState((step.body || []).join("\n\n"));
  const [stepImage, setStepImage] = useState(step.image || null);
  const [items, setItems] = useState([]); // mixed: buttons + section markers
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [dragOver, setDragOver] = useState(null);
  const dragFrom = useRef(null);
  const keyCounter = useRef(0);

  useEffect(() => {
    fetchStepButtons(step.id).then((rows) => {
      setItems(rows.map((r) => {
        if (r.body === "__section__") {
          return { _k: keyCounter.current++, _section: true, title: r.title || "" };
        }
        return { _k: keyCounter.current++, title: r.title || "", image: r.image || null, body: r.body || "" };
      }));
      setLoading(false);
    });
  }, [step.id]);

  const updateItem = (k, patch) => setItems((prev) => prev.map((b) => (b._k === k ? { ...b, ...patch } : b)));
  const removeItem = (k) => setItems((prev) => prev.filter((b) => b._k !== k));
  const buttonCount = () => items.filter((b) => !b._section).length;

  const addBtn = () => setItems((prev) => (buttonCount() >= MAX_BUTTONS ? prev : [...prev, { _k: keyCounter.current++, title: "", image: null, body: "" }]));
  const addSection = () => setItems((prev) => [...prev, { _k: keyCounter.current++, _section: true, title: "" }]);

  const onUploadBtn = async (k, file) => {
    if (!file) return;
    try { updateItem(k, { image: await compressImage(file) }); } catch { setMsg("Kunne ikke læse billedet"); }
  };
  const onUploadStep = async (file) => {
    if (!file) return;
    try { setStepImage(await compressImage(file, 900)); } catch { setMsg("Kunne ikke læse billedet"); }
  };

  const onDrop = (toIdx) => {
    const from = dragFrom.current;
    dragFrom.current = null;
    setDragOver(null);
    if (from === null || from === toIdx) return;
    setItems((prev) => { const next = [...prev]; const [m] = next.splice(from, 1); next.splice(toIdx, 0, m); return next; });
  };

  const save = async () => {
    setSaving(true);
    setMsg("");
    const content = { title, sub, body: bodyText.split(/\n\n+/).map((p) => p.trim()).filter(Boolean), image: stepImage };
    const payload = items.map((b) =>
      b._section
        ? { title: b.title, image: null, body: "__section__" }
        : { title: b.title, image: b.image, body: b.body }
    );
    const res = await saveStep(step.id, content, payload);
    setSaving(false);
    if (res.ok) { setMsg("Gemt ✓"); if (onSaved) onSaved(); }
    else if (res.error === "not-logged-in") setMsg("Log ind som admin først");
    else if (res.error === "no-db") setMsg("Kører i demo uden database");
    else setMsg("Kunne ikke gemme");
  };

  return (
    <div data-screen="step-editor" onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(22,32,28,.55)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: 20, overflowY: "auto" }}>
      <div onClick={(e) => e.stopPropagation()} className="we-rise" style={{ width: "min(580px, 96vw)", background: C.cream2, borderRadius: 20, padding: "24px 22px", margin: "16px 0", boxShadow: "0 40px 90px -30px rgba(0,0,0,.5)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 className="font-display" style={{ margin: 0, fontSize: 20, fontWeight: 600, color: C.ink }}>Rediger trin</h3>
          <button onClick={onClose} aria-label="Luk" style={{ background: "transparent", border: "none", cursor: "pointer", color: "#8a8273" }}><X size={20} /></button>
        </div>

        <label style={lbl}>Titel</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} style={inp} />
        <label style={lbl}>Undertitel</label>
        <input value={sub} onChange={(e) => setSub(e.target.value)} style={inp} />

        <label style={lbl}>Billede på trinet</label>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <label style={{ width: 96, height: 60, borderRadius: 10, background: stepImage ? "transparent" : C.ember, display: "grid", placeItems: "center", overflow: "hidden", cursor: "pointer", flexShrink: 0, border: `1px solid ${C.line}` }}>
            {stepImage ? <img src={stepImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <ImagePlus size={20} color={C.cream2} />}
            <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => onUploadStep(e.target.files?.[0])} />
          </label>
          {stepImage && (
            <button onClick={() => setStepImage(null)} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "none", color: "#b4452a", cursor: "pointer", fontSize: 13 }}>
              <Trash2 size={15} /> Fjern
            </button>
          )}
        </div>

        <label style={lbl}>Brødtekst (tom linje = nyt afsnit)</label>
        <textarea value={bodyText} onChange={(e) => setBodyText(e.target.value)} rows={5} style={{ ...inp, resize: "vertical", fontFamily: "inherit", lineHeight: 1.5 }} />

        <p style={{ fontWeight: 700, fontSize: 13.5, color: C.ink, margin: "16px 0 4px" }}>Knapper — træk for at ændre rækkefølge</p>
        {loading ? (
          <p style={{ color: "#7c766a" }}>Henter…</p>
        ) : (
          items.map((b, i) =>
            b._section ? (
              <div
                key={b._k}
                draggable
                onDragStart={() => { dragFrom.current = i; }}
                onDragOver={(e) => { e.preventDefault(); setDragOver(i); }}
                onDragLeave={() => setDragOver((d) => (d === i ? null : d))}
                onDrop={() => onDrop(i)}
                onDragEnd={() => { dragFrom.current = null; setDragOver(null); }}
                style={{ display: "flex", gap: 8, alignItems: "center", padding: "7px 8px 7px 6px", borderRadius: 10, background: dragOver === i ? "rgba(218,100,51,.15)" : "rgba(218,100,51,.07)", border: `1.5px solid rgba(218,100,51,.35)`, margin: "8px 0 2px" }}
              >
                <span title="Træk" style={{ cursor: "grab", color: C.ember, flexShrink: 0 }}><GripVertical size={17} /></span>
                <span style={{ fontSize: 10, fontWeight: 800, color: C.ember, letterSpacing: ".12em", flexShrink: 0, whiteSpace: "nowrap" }}>SEKTION</span>
                <input
                  value={b.title}
                  onChange={(e) => updateItem(b._k, { title: e.target.value })}
                  placeholder="Sektionsnavn"
                  style={{ flex: 1, boxSizing: "border-box", padding: "5px 10px", borderRadius: 7, border: `1px solid rgba(218,100,51,.3)`, background: "transparent", fontSize: 14, fontWeight: 700, color: C.ink, outline: "none" }}
                />
                <button onClick={() => removeItem(b._k)} title="Fjern sektion" style={{ background: "transparent", border: "none", cursor: "pointer", color: "#b4452a", padding: 4, flexShrink: 0 }}>
                  <Trash2 size={15} />
                </button>
              </div>
            ) : (
              <div
                key={b._k}
                draggable
                onDragStart={() => { dragFrom.current = i; }}
                onDragOver={(e) => { e.preventDefault(); setDragOver(i); }}
                onDragLeave={() => setDragOver((d) => (d === i ? null : d))}
                onDrop={() => onDrop(i)}
                onDragEnd={() => { dragFrom.current = null; setDragOver(null); }}
                style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 6px", borderRadius: 10, borderBottom: `1px solid ${C.line}`, background: dragOver === i ? "rgba(218,100,51,.10)" : "transparent" }}
              >
                <span title="Træk" style={{ cursor: "grab", color: "#b3ab98", paddingTop: 18, flexShrink: 0 }}><GripVertical size={18} /></span>
                <label style={{ width: 54, height: 54, borderRadius: "50%", background: b.image ? "transparent" : C.ember, display: "grid", placeItems: "center", overflow: "hidden", cursor: "pointer", flexShrink: 0, border: `1px solid ${C.line}` }}>
                  {b.image ? <img src={b.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Upload size={17} color={C.cream2} />}
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => onUploadBtn(b._k, e.target.files?.[0])} />
                </label>
                <div style={{ flex: 1 }}>
                  <input value={b.title} onChange={(e) => updateItem(b._k, { title: e.target.value })} placeholder="Knap titel" style={{ ...inp, marginBottom: 6 }} />
                  <textarea value={b.body} onChange={(e) => updateItem(b._k, { body: e.target.value })} placeholder="Beskrivelse" rows={2} style={{ ...inp, resize: "vertical", fontFamily: "inherit", fontSize: 13 }} />
                </div>
                <button onClick={() => removeItem(b._k)} title="Fjern knap" style={{ background: "transparent", border: "none", cursor: "pointer", color: "#b4452a", padding: 4, paddingTop: 16, flexShrink: 0 }}>
                  <Trash2 size={16} />
                </button>
              </div>
            )
          )
        )}

        {!loading && (
          <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
            {buttonCount() < MAX_BUTTONS && (
              <button onClick={addBtn} style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "transparent", border: `1.5px dashed ${C.ember}`, color: C.ember, padding: "9px 16px", borderRadius: 11, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
                <Plus size={16} /> Tilføj knap
              </button>
            )}
            <button onClick={addSection} style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "transparent", border: `1.5px dashed rgba(218,100,51,.5)`, color: C.ember, padding: "9px 16px", borderRadius: 11, fontWeight: 600, fontSize: 14, cursor: "pointer", opacity: 0.8 }}>
              <FolderPlus size={16} /> Opret sektion
            </button>
          </div>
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
