import { createBrowserClient } from "@supabase/ssr";
import { publishableKey, supabaseUrl } from "./config";
export function browserClient() {
  if (!supabaseUrl || !publishableKey) throw new Error("Set the Supabase URL and publishable key first.");
  return createBrowserClient(supabaseUrl, publishableKey);
}
