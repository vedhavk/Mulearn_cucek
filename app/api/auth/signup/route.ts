import { NextRequest, NextResponse } from "next/server";
import { signUpSchema } from "@/lib/auth/login";
import { createSession, sessionCookie, sessionOptions } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  function reply(message: string, status: number) {
    return NextResponse.json({ message }, { status, headers: { "Cache-Control": "private, no-store" } });
  }

  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply("Send the form as JSON.", 415);
  }
  const values = signUpSchema.safeParse(await request.json().catch(() => null));
  if (!values.success) return reply(values.error.issues[0].message, 400);

  try {
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
    response.cookies.set(sessionCookie, await createSession({ temporarySignup: true }), sessionOptions);
    return response;
  } catch {
    return reply("Temporary access could not be started. Please try again later.", 503);
  }
}
