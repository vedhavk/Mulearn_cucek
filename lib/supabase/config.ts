export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const configured = Boolean(supabaseUrl && publishableKey);
export const useMock = !configured || process.env.NEXT_PUBLIC_USE_MOCK === "true";
export function mediaUrl(path?: string | null) {
  if (!path) return null;
  if (path.startsWith("/sample/")) return path;
  return supabaseUrl ? supabaseUrl.replace(/\/$/, "") + "/storage/v1/object/public/media/" + path.split("/").map(encodeURIComponent).join("/") : null;
}
