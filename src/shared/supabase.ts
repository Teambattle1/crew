import { createClient } from "@supabase/supabase-js";
import { fetchWithSso } from "./sso";

// Én Supabase-klient for hele CREW: MAIN / CrewControlCenter (ilbjytyukicbssqftmma).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** false = statisk demo-tilstand (ingen/placeholder-key). Velkommen-rejsen kører så
 *  på src/features/welcome/data/steps.js; LEARN kræver databasen og viser en besked. */
export const hasSupabase = Boolean(
  url && key && !key.includes("din-anon-key") && !key.includes("your-anon"),
);

if (!hasSupabase) {
  console.warn("[CREW] Ingen VITE_SUPABASE_ANON_KEY — kører i statisk demo-tilstand.");
}

// Klienten oprettes altid (med en ufarlig placeholder uden key), så kode der kalder
// den aldrig crasher på null. Kald i demo-tilstand fejler bare stille.
export const supabase = createClient(
  hasSupabase ? url! : "https://placeholder.supabase.co",
  hasSupabase ? key! : "placeholder-anon-key",
  {
    auth: { persistSession: false },
    // REST-kald får SSO-tokenet med (x-eventday-sso), så de låste MAIN-tabeller svarer
    global: { fetch: fetchWithSso },
  },
);
