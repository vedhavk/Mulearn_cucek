import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { publishableKey, supabaseUrl } from "./config";
export async function serverClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl!, publishableKey!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (entries) => {
        try { for (const { name, value, options } of entries) store.set(name, value, options); }
        catch { /* Server Components receive refreshed cookies from middleware. */ }
      },
    },
  });
}
