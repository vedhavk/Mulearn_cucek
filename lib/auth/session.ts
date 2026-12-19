import { z } from "zod";

export type SessionUser = { muid: string; role: "student" | "admin" } | { email: string; role: "student" | "admin" } | { role: "guest" };
export const sessionCookie = "cucek_session";
export const loginRequiredPath = "/login?required=1";
export const sessionOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 8 * 60 * 60 } as const;

const identitySchema = z.union([
  z.object({ temporarySignup: z.literal(true) }),
  z.object({ chapterEmail: z.string().email().max(254) }),
  z.object({ muid: z.string().min(1).max(128) }),
]);
const payloadSchema = z.intersection(identitySchema, z.object({ expires: z.number().int() }));
const encoder = new TextEncoder();

export function isAdmin(user: SessionUser | null): boolean {
  return user?.role === "admin";
}

export function sessionConfigured() {
  return (process.env.CHAPTER_SESSION_SECRET?.length ?? 0) >= 32;
}

function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decode(value: string) {
  return Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (character) => character.charCodeAt(0));
}

async function signingKey() {
  const secret = process.env.CHAPTER_SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function createSession(identity: z.infer<typeof identitySchema>) {
  const key = await signingKey();
  if (!key) throw new Error("Chapter session signing is not configured.");
  const expires = Math.floor(Date.now() / 1000) + sessionOptions.maxAge;
  const payload = encode(encoder.encode(JSON.stringify({ ...identity, expires })));
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return payload + "." + encode(new Uint8Array(signature));
}

export async function readSession(value?: string): Promise<SessionUser | null> {
  if (!value || value.length > 2048) return null;
  const [payload, signature, extra] = value.split(".");
  if (!payload || !signature || extra !== undefined) return null;
  try {
    const key = await signingKey();
    if (!key || !await crypto.subtle.verify("HMAC", key, decode(signature), encoder.encode(payload))) return null;
    const parsed = payloadSchema.safeParse(JSON.parse(new TextDecoder().decode(decode(payload))));
    if (!parsed.success || parsed.data.expires <= Math.floor(Date.now() / 1000)) return null;
    if ("temporarySignup" in parsed.data) return { role: "guest" };
    if ("chapterEmail" in parsed.data) return { email: parsed.data.chapterEmail, role: "student" };
    const { muid } = parsed.data;
    const adminMuids = (process.env.CHAPTER_ADMIN_MUIDS ?? "").split(",").map((entry) => entry.trim().toLowerCase());
    return { muid, role: adminMuids.includes(muid.toLowerCase()) ? "admin" : "student" };
  } catch {
    return null;
  }
}
