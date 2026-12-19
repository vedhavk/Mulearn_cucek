import { NextRequest, NextResponse } from "next/server";
import { studentProfileSchema } from "@/lib/auth/login";
import { getSession } from "@/lib/auth/server";
import { studentAuthClient } from "@/lib/auth/student-auth";

function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

async function profileAccount() {
  const session = await getSession();
  if (session?.role !== "student" || !("email" in session)) return null;
  const client = await studentAuthClient();
  if (!client) throw new Error("Student project is unavailable");
  const { data: { user }, error } = await client.auth.getUser();
  if (error && error.status && error.status >= 500) throw error;
  if (!user?.email_confirmed_at || user.email !== session.email) return null;
  return { client, user };
}

const fields = "name,branch,semester";

export async function GET() {
  try {
    const account = await profileAccount();
    if (!account) return reply({ message: "Log out and sign in to your CUCEK account to manage your profile." }, 401);
    const { client, user } = account;
    const { data, error } = await client.from("student_profiles").select(fields).eq("user_id", user.id).maybeSingle();
    if (error) throw error;
    return reply({ profile: { ...(data ?? { name: "", branch: "", semester: "" }), email: user.email } });
  } catch {
    return reply({ message: "Could not load your profile. Please try again later." }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ message: "Send the profile as JSON." }, 415);
  }
  const result = studentProfileSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) return reply({ message: result.error.issues[0].message }, 400);

  try {
    const account = await profileAccount();
    if (!account) return reply({ message: "Log out and sign in to your CUCEK account to save changes." }, 401);
    const { client, user } = account;
    const { data, error } = await client.from("student_profiles")
      .upsert({ ...result.data, user_id: user.id }).select(fields).single();
    if (error) throw error;
    return reply({ profile: { ...data, email: user.email } });
  } catch {
    return reply({ message: "Could not save your profile. Please try again later." }, 503);
  }
}
