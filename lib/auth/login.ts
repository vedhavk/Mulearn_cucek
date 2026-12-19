import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email address.").max(254, "Email address is too long.").email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password.").max(1024, "Password is too long."),
});

export const newPasswordSchema = z.string().min(8, "Use at least 8 characters for your password.").max(72)
  .refine((password) => new TextEncoder().encode(password).length <= 72, "Your password is too long.");

export const forgotPasswordSchema = loginSchema.pick({ email: true });
export const resetPasswordSchema = z.object({
  tokenHash: z.string().min(1).max(512),
  password: newPasswordSchema,
});

export const studentProfileSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120),
  branch: z.string().trim().min(1, "Enter your branch.").max(100),
  semester: z.string({ required_error: "Enter your semester." }).trim()
    .min(1, "Enter your semester.").max(100, "Semester is too long."),
});

export const signUpSchema = loginSchema.extend({
  ...studentProfileSchema.shape,
  password: newPasswordSchema,
});
