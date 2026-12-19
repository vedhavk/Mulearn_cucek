import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/supabase/config";
import { sessionConfigured } from "./session";

const chapterUrl = process.env.CHAPTER_AUTH_SUPABASE_URL;
const chapterKey = process.env.CHAPTER_AUTH_SUPABASE_PUBLISHABLE_KEY;

export const chapterAuthConfigured = Boolean(chapterUrl && chapterKey && sessionConfigured());

export function chapterAuthClient() {
  if (!chapterUrl || !chapterKey || !sessionConfigured()) return null;
  const origin = new URL(chapterUrl);
  const local = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(origin.hostname);
  if ((origin.protocol !== "https:" && !local) || (supabaseUrl && new URL(supabaseUrl).origin === origin.origin)) return null;

  return createClient(chapterUrl, chapterKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
