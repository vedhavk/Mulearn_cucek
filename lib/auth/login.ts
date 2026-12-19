import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email address.").max(254, "Email address is too long.").email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(1024, "Password is too long."),
});
