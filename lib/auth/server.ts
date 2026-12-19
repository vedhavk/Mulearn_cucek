import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { loginRequiredPath, readSession, sessionCookie } from "./session";

import { getStaffAdmin } from "@/lib/data/admin";
import type { SessionUser } from "./session";

export const getSession = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  if (store.getAll().some(({ name }) => /^sb-.*-auth-token(?:\.\d+)?$/.test(name))) {
    const admin = await getStaffAdmin();
    if (admin) return { email: admin.email, role: "admin" };
  }
  return readSession(store.get(sessionCookie)?.value);
});

export async function requireSession() {
  if (!await getSession()) redirect(loginRequiredPath);
}
