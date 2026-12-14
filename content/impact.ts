export const impactLabels = {
  members: "Chapter members",
  events: "Events hosted",
  interestGroups: "Active interest groups",
  karma: "Total karma",
  rank: "Campus rank",
  learners: "Active learners",
} as const;

export type ImpactKey = keyof typeof impactLabels;
export type ImpactMetric = { key: ImpactKey; value: number | null; note: string };
type Snapshot = { value: number; note: string };

// Add verified dashboard totals here when live figures are unavailable.
// Include the source and date or reporting window in every snapshot note.
export const impactFallback: Partial<Record<Exclude<ImpactKey, "events">, Snapshot>> = {
  members: { value: 212, note: "μLearn Campus Dashboard, 13 Dec 2026" },
  interestGroups: { value: 8, note: "Active IG chapters · 13 Dec 2026" },
  karma: { value: 39417, note: "μLearn Campus Dashboard, 13 Dec 2026" },
  rank: { value: 89, note: "Global rank · 13 Dec 2026" },
  learners: { value: 50, note: "Active members · 13 Dec 2026" },
};

// Only use groups with an archive post confirming that the chapter hosted the event.
// Each group counts once, including when it has an invitation, recap and follow-up.
export const hostedEventPosts = [
  ["instagram-6ea35d09e46fe2e813a64f68"], // Introduction to Cybersecurity
  ["instagram-2b644dace6223c72e503ba2c"], // Smart Weather Station
  ["instagram-da2c07509cb356ec0489f8ec"], // Python to Model
  ["instagram-1c20f06dd61b2b49608ae752"], // DSA Series: Arrays
  ["instagram-ac6a907ca010103d95cfa25f"], // DSA and Placement Talk, a separate session
  ["instagram-935dbe05c3c733dc13a2d221", "instagram-051e30fbbb41ded134c77cce"], // Musical tribute and reel
  ["build-with-ai-zero-to-one", "instagram-0ed61f98cccbb38a40ef9e31", "instagram-677fd26c50ddb96a5e119112"],
  ["instagram-6f0ef7af4fcfe6d8c4d6e3e4", "instagram-26c9f503e0c710ccc7004d0c", "instagram-91937f455dd62a01ddcdd5b3"],
] as const;
