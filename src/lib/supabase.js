import { createClient } from "@supabase/supabase-js";
import { fetchWithSso } from "./sso";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Hvis env mangler, kører appen på statisk indhold (se data/steps.js)
export const hasSupabase = Boolean(url && key && !key.includes("din-anon-key"));

// REST-kald får SSO-tokenet med (x-eventday-sso), så de låste MAIN-tabeller svarer
export const supabase = hasSupabase ? createClient(url, key, { global: { fetch: fetchWithSso } }) : null;
