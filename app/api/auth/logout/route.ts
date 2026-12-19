import { NextRequest, NextResponse } from "next/server";
import { sessionCookie, sessionOptions } from "@/lib/auth/session";
import { isStudentCookie, studentAuthClient } from "@/lib/auth/student-auth";
import { configured } from "@/lib/supabase/config";
import { serverClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (request.headers.get("content-type") !== "application/json") {
    return NextResponse.json({ message: "Send the request as JSON." }, { status: 415 });
  }
  if (configured && request.cookies.getAll().some(({ name }) => /^sb-.*-auth-token(?:\.\d+)?$/.test(name))) {
    const supabase = await serverClient();
    await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  }
  if (request.cookies.getAll().some(({ name }) => isStudentCookie(name))) {
    await studentAuthClient().then((client) => client?.auth.signOut({ scope: "local" })).catch(() => undefined);
  }
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  response.cookies.set(sessionCookie, "", { ...sessionOptions, maxAge: 0 });
  for (const { name } of request.cookies.getAll()) {
    if (isStudentCookie(name) || /^sb-.*-auth-token(?:-code-verifier)?(?:\.\d+)?$/.test(name)) {
      response.cookies.set(name, "", { path: "/", maxAge: 0 });
    }
  }
  return response;
}
