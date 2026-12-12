import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import { publishableKey, supabaseUrl } from "@/lib/supabase/config";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  function privateResponse(result: NextResponse) {
    result.headers.set("Cache-Control", "private, no-store");
    result.headers.set("X-Robots-Tag", "noindex, nofollow");
    return result;
  }
  const url = request.nextUrl.clone();
  const isLanding = url.pathname === "/admin";
  function landing(status?: string) {
    url.pathname = "/admin";
    url.search = status ? "?status=" + status : "";
    const redirect = NextResponse.redirect(url);
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return privateResponse(redirect);
  }
  if (!supabaseUrl || !publishableKey) return isLanding ? privateResponse(response) : landing();
  const supabase = createServerClient(supabaseUrl, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (entries) => {
        const existing = response.cookies.getAll();
        for (const { name, value } of entries) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const cookie of existing) response.cookies.set(cookie);
        for (const { name, value, options } of entries) response.cookies.set(name, value, options);
      },
    },
  });
  const code = url.searchParams.get("code");
  if (isLanding && url.searchParams.has("error")) return landing("signin-error");
  if (isLanding && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return landing("signin-error");
  }
  const { data: auth } = await supabase.auth.getClaims();
  const claims = auth?.claims;
  const email = typeof claims?.email === "string" ? claims.email.toLowerCase() : null;
  if (!email) return isLanding && !code ? privateResponse(response) : landing(code ? "signin-error" : undefined);
  const { data, error } = await supabase.from("admins").select("email").eq("email", email).maybeSingle();
  if (error) return landingOnError();
  if (!data) {
    await supabase.auth.signOut({ scope: "local" });
    return landing("unauthorised");
  }
  return code ? landing() : privateResponse(response);

  function landingOnError() {
    return isLanding && url.searchParams.get("status") === "unavailable" ? privateResponse(response) : landing("unavailable");
  }
}
export const config = { matcher: ["/admin/:path*"] };
