import { cache } from "react";
import { cookies } from "next/headers";
import { readSession, sessionCookie } from "./session";

export const getSession = cache(async () => readSession((await cookies()).get(sessionCookie)?.value));
