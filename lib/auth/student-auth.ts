import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { chapterAuthOptions } from "./chapter-auth";
import { sessionOptions } from "./session";

export const studentCookieName = "cucek_student_auth";
export const isStudentCookie = (name: string) => /^cucek_student_auth(?:-code-verifier)?(?:\.\d+)?$/.test(name);

export async function studentAuthClient() {
  const config = chapterAuthOptions();
  if (!config) return null;
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { ...sessionOptions, name: studentCookieName },
    cookies: {
      getAll: () => store.getAll().filter(({ name }) => isStudentCookie(name)),
      setAll: (entries) => {
        for (const { name, value, options } of entries) {
          store.set(name, value, { ...options, maxAge: options.maxAge === 0 ? 0 : sessionOptions.maxAge });
        }
      },
    },
  });
}
