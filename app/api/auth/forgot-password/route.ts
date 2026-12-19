import { NextRequest, NextResponse } from "next/server";
import { chapterAuthClient } from "@/lib/auth/chapter-auth";
import { forgotPasswordSchema } from "@/lib/auth/login";

export async function POST(request: NextRequest) {
  function reply(body: object, status: number) {
    return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ message: "Send the form as JSON." }, 415);
  }
  const result = forgotPasswordSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) return reply({ message: "Enter a valid email address." }, 400);

  try {
    const client = chapterAuthClient();
    if (client) {
      const { error } = await client.auth.resetPasswordForEmail(result.data.email);
      if (!error || error.code === "user_not_found") return reply({ ok: true }, 200);
      if (error.status === 429) return reply({ message: "Too many attempts. Try again later." }, 429);
    }
  } catch {
    // Provider failures share a generic response.
  }
  return reply({ message: "Password recovery is unavailable right now. Please try again later." }, 503);
}
