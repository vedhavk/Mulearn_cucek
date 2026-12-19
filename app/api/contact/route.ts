import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/server";
import { contactSchema } from "@/lib/contact";

const windowMs = 10 * 60 * 1000;
const attempts = new Map<string, { count: number; expires: number }>();
function reply(message: string, status = 200, headers?: HeadersInit) {
  return NextResponse.json({ message }, { status, headers });
}
export async function POST(request: NextRequest) {
  const user = await getSession();
  if (!user || user.role === "guest") return reply("Log in with a verified account to contact the chapter.", 401);

  const now = Date.now();
  for (const [address, entry] of attempts) if (entry.expires <= now) attempts.delete(address);
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || "local";
  const entry = attempts.get(ip) ?? { count: 0, expires: now + windowMs };
  if (entry.count >= 5 || (!attempts.has(ip) && attempts.size >= 5000)) {
    return reply("Too many attempts. Please try again later.", 429, { "Retry-After": String(Math.ceil((entry.expires - now) / 1000)) });
  }
  entry.count++;
  attempts.set(ip, entry);

  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return reply("Send the form as JSON.", 415);
  const reader = request.body?.getReader();
  if (!reader) return reply("Invalid form data.", 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16384) { await reader.cancel(); return reply("The message is too large.", 413); }
      chunks.push(value);
    }
  } catch { return reply("Invalid form data.", 400); }
  let body: unknown;
  try { body = JSON.parse(await new Blob(chunks.map((chunk) => new Uint8Array(chunk))).text()); }
  catch { return reply("Invalid form data.", 400); }
  const honeypot = typeof body === "object" && body !== null && "website" in body ? body.website : "";
  if (honeypot) return reply("Thanks. Your message was sent.");
  const result = contactSchema.safeParse(body);
  if (!result.success) return reply("Check your name, email and message and try again.", 400);

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return reply("The contact form is not configured yet. Please use the chapter email when available.", 503);
  }
  const { name, email, message } = result.data;
  try {
    const sent = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from: CONTACT_FROM_EMAIL, to: [CONTACT_TO_EMAIL], reply_to: email, subject: "MuLearn CUCEK website enquiry", text: "Name: " + name + "\nEmail: " + email + "\n\n" + message }),
      signal: AbortSignal.timeout(8000),
    });
    if (!sent.ok) return reply("Could not send your message right now. Please try again later.", 502);
  } catch { return reply("Could not send your message right now. Please try again later.", 502); }
  return reply("Thanks. Your message was sent.");
}
