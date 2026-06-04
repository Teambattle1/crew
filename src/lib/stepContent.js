import { supabase, hasSupabase } from "./supabase";
import { getSsoToken } from "./auth";
import { STEPS } from "../data/steps";

const SAVE_FN = "welcome-step-save";

// Hent alle trin (title/sub/body fra DB) + knapper pr. trin + aktivitets-pills,
// flettet over de statiske STEPS (som giver id-rækkefølge, ikoner, source, cta).
export async function loadSteps() {
  if (!hasSupabase) return STEPS.map((s) => ({ ...s, buttons: [] }));
  try {
    const [stepsRes, buttonsRes, actsRes] = await Promise.all([
      supabase.from("welcome_steps").select("id, title, sub, body, image"),
      supabase.from("welcome_step_buttons").select("step_id, position, title, image, body").order("position"),
      supabase.from("activities").select("id, name").neq("id", "DIVERSE"),
    ]);
    const dbSteps = stepsRes.data || [];
    const allButtons = buttonsRes.data || [];
    const acts = actsRes.data || [];

    const buttonsByStep = {};
    for (const b of allButtons) (buttonsByStep[b.step_id] ||= []).push(b);

    const actNames = acts
      .filter((a) => a.name && a.name !== "Diverse")
      .sort((a, b) => parseInt(a.id.replace(/\D/g, ""), 10) - parseInt(b.id.replace(/\D/g, ""), 10))
      .map((a) => a.name);

    return STEPS.map((s) => {
      const db = dbSteps.find((d) => d.id === s.id);
      return {
        ...s,
        title: db?.title || s.title,
        sub: db?.sub ?? s.sub,
        body: Array.isArray(db?.body) && db.body.length ? db.body : s.body,
        image: db?.image ?? null,
        pills: s.id === "aktiviteter" && actNames.length ? actNames : s.pills,
        buttons: (buttonsByStep[s.id] || []).filter((b) => b.title || b.image),
      };
    });
  } catch {
    return STEPS.map((s) => ({ ...s, buttons: [] }));
  }
}

// De 6 knap-pladser for ét trin (til editoren — inkl. tomme).
export async function fetchStepButtons(stepId) {
  const empty = Array.from({ length: 6 }, (_, i) => ({ position: i + 1, title: "", image: null, body: "" }));
  if (!hasSupabase) return empty;
  const { data } = await supabase
    .from("welcome_step_buttons")
    .select("position, title, image, body")
    .eq("step_id", stepId)
    .order("position");
  if (!data) return empty;
  return empty.map((e) => data.find((d) => d.position === e.position) || e);
}

// Gem ét trins indhold + knapper — kun admin (edge function validerer SSO-token).
export async function saveStep(stepId, content, buttons) {
  if (!hasSupabase) return { ok: false, error: "no-db" };
  const token = getSsoToken();
  if (!token) return { ok: false, error: "not-logged-in" };
  try {
    const { data, error } = await supabase.functions.invoke(SAVE_FN, { body: { token, stepId, content, buttons } });
    if (error) return { ok: false, error: "request-failed" };
    return data || { ok: false };
  } catch {
    return { ok: false, error: "request-failed" };
  }
}

// Komprimér et billede (File) til en lille data-URL (maks 400px, JPEG).
export function compressImage(file, max = 400) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
