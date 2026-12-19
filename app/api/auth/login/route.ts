import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { loginSchema } from "@/lib/auth/login";
import { studentAuthClient } from "@/lib/auth/student-auth";
import { createSession, sessionCookie, sessionOptions } from "@/lib/auth/session";

const tokenResponse = z.object({ hasError: z.literal(false), response: z.object({ accessToken: z.string().min(1) }) });
const profileResponse = z.object({ hasError: z.literal(false), response: z.object({ muid: z.string().min(1).max(128) }) });
const requestSchema = loginSchema.extend({ provider: z.enum(["chapter", "mulearn"]).default("mulearn") });

async function authenticateEmail({ email, password }: z.infer<typeof loginSchema>) {
  const configuredOrigin = process.env.MULEARN_API_BASE_URL;
  if (!configuredOrigin) return null;
  const origin = new URL(configuredOrigin);
  const local = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(origin.hostname);
  if (origin.protocol !== "https:" && !(local && origin.protocol === "http:")) throw new Error("MuLearn API requires HTTPS.");

  const login = await fetch(new URL("/api/v1/auth/user-authentication/", origin), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ emailOrMuid: email, password }),
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if ([400, 401, 403, 404].includes(login.status)) return null;
  if (!login.ok) throw new Error("MuLearn login is unavailable.");
  const loginBody: unknown = await login.json();
  if (typeof loginBody === "object" && loginBody !== null && "hasError" in loginBody && loginBody.hasError === true) return null;
  const { response: { accessToken } } = tokenResponse.parse(loginBody);
  const profile = await fetch(new URL("/api/v1/dashboard/user/info/", origin), {
    headers: { Authorization: "Bearer " + accessToken, Accept: "application/json" },
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000),
  });
  if (!profile.ok) throw new Error("MuLearn profile is unavailable.");
  const { response: identity } = profileResponse.parse(await profile.json());
  return identity;
}

export async function POST(request: NextRequest) {
  function invalidCredentials() {
    return NextResponse.json({ message: "We couldn't verify those login details. Check your email and password, or sign up." }, { status: 401 });
  }

  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return NextResponse.json({ message: "Send the form as JSON." }, { status: 415 });
  }
  const values = requestSchema.safeParse(await request.json().catch(() => null));
  if (!values.success) {
    return NextResponse.json({ message: values.error.issues[0]?.message ?? "Enter a valid email and password." }, { status: 400 });
  }
  try {
    const { email, password, provider } = values.data;
    let identity;
    if (provider === "chapter") {
      const client = await studentAuthClient();
      if (!client) return NextResponse.json({ message: "CUCEK login is temporarily unavailable." }, { status: 503 });
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error?.code === "email_not_confirmed") {
        return NextResponse.json({ message: "Confirm your email before logging in." }, { status: 403 });
      }
      if (error && error.code !== "invalid_credentials") throw error;
      const verifiedEmail = data.user?.email_confirmed_at ? data.user.email : undefined;
      identity = verifiedEmail && data.session ? { chapterEmail: verifiedEmail } : null;
    } else {
      identity = await authenticateEmail({ email, password });
    }
    if (!identity) return invalidCredentials();
    const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
    response.cookies.set(sessionCookie, await createSession(identity), sessionOptions);
    return response;
  } catch {
    return NextResponse.json({ message: "We couldn't verify your account right now. Please try again later." }, { status: 503 });
  }
}
