import { z } from "zod";
import { webUrl } from "@/lib/utils";

export const eventFormSchema = z.object({
  title: z.string().trim().min(1, "Enter an event name.").max(200, "Use 200 characters or fewer."),
  date: z.string().date("Enter a valid date.").refine((date) => date >= "0001-01-01", "Enter a valid date."),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a valid time."),
  venueType: z.enum(["online", "offline"], { errorMap: () => ({ message: "Choose Online or Offline." }) }),
  location: z.string().trim().max(2048, "Use 2048 characters or fewer."),
}).superRefine(({ venueType, location }, context) => {
  if (venueType === "online" && !webUrl(location)) {
    context.addIssue({ code: "custom", path: ["location"], message: "Enter a valid HTTP or HTTPS meeting link." });
  }
  if (venueType === "offline" && !location) {
    context.addIssue({ code: "custom", path: ["location"], message: "Enter a place." });
  }
});

export type EventFields = z.infer<typeof eventFormSchema>;

export function eventLocalInput(value?: string) {
  if (!value) return "";
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  const parts = Object.fromEntries(formatter.formatToParts(new Date(value)).map(({ type, value }) => [type, value]));
  return parts.year.padStart(4, "0") + "-" + parts.month + "-" + parts.day + "T" + parts.hour + ":" + parts.minute;
}
