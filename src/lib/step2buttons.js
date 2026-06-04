import { supabase, hasSupabase } from "./supabase";
import { getSsoToken } from "./auth";

const SAVE_FN = "welcome-buttons-save";

function emptySet() {
  return Array.from({ length: 6 }, (_, i) => ({ id: i + 1, title: "", image: null, body: "" }));
}

// Hent de 6 knapper (public read). Returnerer altid 6 pladser (tomme udfyldes).
export async function fetchButtons() {
  if (!hasSupabase) return emptySet();
  const { data, error } = await supabase
    .from("welcome_step2_buttons")
    .select("id, title, image, body")
    .order("id");
  if (error || !data) return emptySet();
  return emptySet().map((e) => data.find((d) => d.id === e.id) || e);
}

// Gem knapper — kun admin (edge function validerer SSO-tokenet server-side).
export async function saveButtons(buttons) {
  if (!hasSupabase) return { ok: false, error: "no-db" };
  const token = getSsoToken();
  if (!token) return { ok: false, error: "not-logged-in" };
  try {
    const { data, error } = await supabase.functions.invoke(SAVE_FN, { body: { token, buttons } });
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
