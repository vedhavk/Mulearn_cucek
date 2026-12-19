import { NextRequest, NextResponse } from "next/server";
import { chapterAuthClient } from "@/lib/auth/chapter-auth";
import { resetPasswordSchema } from "@/lib/auth/login";
import { sessionCookie, sessionOptions } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  function reply(body: object, status: number) {
    return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
  }

  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ message: "Send the form as JSON." }, 415);
  }
  const result = resetPasswordSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) return reply({ message: result.error.issues[0].message }, 400);

  try {
    const client = chapterAuthClient();
    if (client) {
      const { tokenHash, password } = result.data;
      const { data, error: verificationError } = await client.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
      if (verificationError?.status === 429) return reply({ message: "Too many attempts. Try again later." }, 429);
      if (verificationError?.status && verificationError.status >= 500) throw verificationError;
      if (verificationError || !data.session) {
        return reply({ message: "This reset link is invalid or expired. Request a new link." }, 400);
      }
      const { error } = await client.auth.updateUser({ password });
      if (error?.code === "weak_password" || error?.code === "same_password") {
        return reply({ message: "Choose a stronger, different password and request a new reset link." }, 400);
      }
      if (!error) {
        await client.auth.signOut({ scope: "global" }).catch(() => undefined);
        const response = reply({ ok: true }, 200);
        response.cookies.set(sessionCookie, "", { ...sessionOptions, maxAge: 0 });
        return response;
      }
    }
  } catch {
    // Provider failures share a generic response.
  }
  return reply({ message: "Could not change your password. Try requesting a new reset link." }, 503);
}
