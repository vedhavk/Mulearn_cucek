import { z } from "zod";
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(100, "Use 100 characters or fewer."),
  email: z.string().trim().max(254).email("Enter a valid email address."),
  message: z.string().trim().min(10, "Enter at least 10 characters.").max(3000, "Use 3,000 characters or fewer."),
  website: z.string().max(400).optional(),
});
export type ContactFields = z.input<typeof contactSchema>;
