import { NextRequest, NextResponse } from "next/server";
import { chapterAuthClient } from "@/lib/auth/chapter-auth";
import { signUpSchema } from "@/lib/auth/login";

export async function POST(request: NextRequest) {
  function reply(body: object, status: number) {
    return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
  }

  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ message: "Send the form as JSON." }, 415);
  }
  const result = signUpSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) return reply({ message: result.error.issues[0].message }, 400);

  try {
    const client = chapterAuthClient();
    if (client) {
      const { email, password, name, branch, semester } = result.data;
      const { data, error } = await client.auth.signUp({
        email, password, options: { data: { profile_source: "cucek_signup", name, branch, semester } },
      });
      // Give existing addresses and new registrations the same public response.
      if (error?.code === "user_already_exists" || error?.code === "email_exists" || (!error && data.user && !data.session)) {
        return reply({ ok: true }, 200);
      }
      if (error?.status === 429) return reply({ message: "Too many attempts. Try again later." }, 429);
      if (error?.code === "weak_password" || error?.code === "email_address_invalid") {
        return reply({ message: "Check your email address and use a stronger password." }, 400);
      }
    }
  } catch {
    // Provider failures share a generic response.
  }
  return reply({ message: "Registration is unavailable right now. Please try again later." }, 503);
}
