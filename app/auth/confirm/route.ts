import { NextRequest, NextResponse } from "next/server";
import { studentAuthClient } from "@/lib/auth/student-auth";
import { createSession, sessionCookie, sessionOptions } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };

  try {
    const client = await studentAuthClient();
    if (tokenHash && client) {
      const { data, error } = await client.auth.verifyOtp({ token_hash: tokenHash, type: "signup" });
      if (!error && data.session && data.user?.email && data.user.email_confirmed_at) {
        const response = new NextResponse(null, { status: 303, headers: { ...headers, Location: "/home" } });
        response.cookies.set(sessionCookie, await createSession({ chapterEmail: data.user.email }), sessionOptions);
        return response;
      }
    }
  } catch {
    // Return to the form with a recoverable error when the provider is unavailable.
  }
  return new NextResponse(null, { status: 303, headers: { ...headers, Location: "/login?signup=confirmation-failed" } });
}
