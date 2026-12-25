import React, { useState, useRef } from "react";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { C } from "../theme";
import { hasSupabase } from "../../../shared/supabase";
import { loginWithCode } from "../../../shared/auth";

const CODE_LENGTH = 6;
// Medarbejderkoder er 6 cifre; gamle koder er 4 tegn. Rene tal på 4 kan være starten på 6, så de sendes med knappen.
const AUTO_SEND = /^(\d{6}|(?=.*[A-Z]).{4})$/;
const CAN_SEND = /^(.{4}|\d{6})$/;

// Login-kort. Verificerer den personlige kode mod ed-sso (samme brugerdb som app.eventday.dk)
// og udsteder en SSO-session. Uden database-key kører det i demo-tilstand.
export default function Login({ onLogin }) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  async function submit(value) {
    if (loading) return;
    setLoading(true);
    setError("");
    const res = await loginWithCode(value);
    if (res.ok) {
      onLogin(res.session);
    } else {
      setError(res.error || "Ukendt kode — prøv igen");
      setCode("");
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }

  function handleChange(e) {
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH);
    setCode(val);
    setError("");
    if (AUTO_SEND.test(val)) submit(val);
  }

  return (
    <div
      className="we-grain"
      style={{
        position: "relative",
        minHeight: "100vh",
        background: `radial-gradient(120% 90% at 50% -10%, ${C.cream2} 0%, ${C.cream} 60%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        className="we-rise"
        style={{
          width: "min(420px, 94vw)",
          background: C.paper,
          border: `1.5px solid ${C.line}`,
          borderRadius: 22,
          padding: "32px 28px",
          boxShadow: "0 30px 70px -40px rgba(0,0,0,.6)",
          position: "relative",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
          <div style={{ width: 44, height: 44, borderRadius: 13, background: C.tile, display: "grid", placeItems: "center", flexShrink: 0 }}>
            <span className="font-display" style={{ color: C.ember, fontWeight: 700, fontSize: 22 }}>T</span>
          </div>
          <div>
            <h1 className="font-display" style={{ margin: 0, fontSize: 24, fontWeight: 600, color: C.ink, lineHeight: 1 }}>Log ind</h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#9a9a9a" }}>Med din eventday-kode</p>
          </div>
        </div>

        <label htmlFor="welcome-code" style={{ display: "block", fontSize: 13, color: "#9a9a9a", marginBottom: 8 }}>Din personlige kode</label>
        <div style={{ position: "relative" }}>
          <input
            id="welcome-code"
            ref={inputRef}
            autoFocus
            inputMode="text"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={CODE_LENGTH}
            value={code}
            onChange={handleChange}
            disabled={loading}
            placeholder="••••••"
            style={{
              width: "100%",
              boxSizing: "border-box",
              borderRadius: 12,
              border: `1.5px solid ${C.line}`,
              background: C.cream2,
              padding: "16px",
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: "0.5em",
              textAlign: "center",
              textTransform: "uppercase",
              color: C.ink,
              outline: "none",
            }}
          />
          {loading && (
            <span style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", color: C.ember }}>
              <Loader2 size={20} className="animate-spin" />
            </span>
          )}
        </div>
        {error && <p style={{ margin: "12px 0 0", fontSize: 13, color: "#ff5a4f" }}>{error}</p>}

        <button
          type="button"
          onClick={() => CAN_SEND.test(code) && submit(code)}
          disabled={loading || !CAN_SEND.test(code)}
          className="we-card-hover"
          style={{
            marginTop: 18,
            width: "100%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 9,
            background: C.ember,
            color: C.onAccent,
            border: "none",
            padding: "15px 20px",
            borderRadius: 13,
            fontSize: 16,
            fontWeight: 600,
            cursor: loading || !CAN_SEND.test(code) ? "default" : "pointer",
            opacity: loading || !CAN_SEND.test(code) ? 0.55 : 1,
          }}
        >
          <ArrowRight size={18} />
          <span>Log ind og kom i gang</span>
        </button>
        <button type="button" data-new-code style={{ marginTop: 6, width: "100%", minHeight: 44, background: "none", border: "none", color: C.ink, fontSize: 14, textDecoration: "underline", cursor: "pointer" }}>
          Glemt eller skift kode?
        </button>

        {!hasSupabase && (
          <div style={{ marginTop: 18, display: "flex", gap: 8, alignItems: "flex-start", padding: "11px 13px", borderRadius: 12, background: "rgba(255,102,0,.10)", color: C.sageDeep, fontSize: 12.5 }}>
            <ShieldCheck size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>Demo-tilstand uden database — indtast en hvilken som helst 4-tegns kode for at se rejsen.</span>
          </div>
        )}
      </div>
    </div>
  );
}
