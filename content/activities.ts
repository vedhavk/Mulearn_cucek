export type StoryMedia =
  | { kind: "image"; src: string; alt: string; width?: number; height?: number }
  | { kind: "video"; src: string; alt?: string; poster?: string };

export type ActivityStory = {
  slug: string;
  heading: string;
  title: string;
  date: string;
  endDate?: string;
  venue?: string;
  dateLabel?: string;
  media?: readonly StoryMedia[];
  description: string;
  photos: readonly { src: string; alt: string }[];
  achievements?: readonly string[];
  sources?: readonly { label: string; href: string }[];
};

// Add entries here once the chapter has confirmed the details and cleared the photos for publishing.
// A curated entry with the same slug as a published event supplies its complete story.
export const verifiedActivities: readonly ActivityStory[] = [
  {
    slug: "build-with-ai-zero-to-one",
    heading: "Build with AI",
    title: "Build with AI: Vibe Coding from Zero to One",
    date: "2026-04-16",
    venue: "Google Meet",
    description: "The μLearn CUCEK AI Interest Group hosted a hands-on workshop with Harigovind M G. Students explored prompt engineering and AI-assisted development using Google AI Studio, Google Antigravity and Google Cloud.",
    photos: [],
    achievements: ["Participants built and deployed prototypes including Pomodoro timers and live weather dashboards."],
    sources: [
      { label: "Workshop recap from the AI Interest Group lead", href: "https://in.linkedin.com/in/ravisankar-cs" },
      { label: "Workshop announcement shared by the speaker", href: "https://in.linkedin.com/in/harigovind-m-g-881a8b20a" },
    ],
  },
  {
    slug: "mutate-2026",
    heading: "Mutate ’26",
    title: "Mutate 2026 Campus Meet",
    date: "2026-03-07",
    endDate: "2026-03-08",
    venue: "Ospyn Technologies, Technopark Phase 4, Thiruvananthapuram",
    description: "Members of μLearn CUCEK joined learners from other campuses for two days of technology sessions, peer discussions and networking at the μLearn Campus Meet.",
    photos: [{
      src: "https://mulearn.org/_next/image?q=75&url=%2Fassets%2Fgallery%2Fmutate2026%2F1.webp&w=1200",
      alt: "Participants at Mutate 2026, photographed for the μLearn Foundation gallery",
    }],
    sources: [
      { label: "μLearn Foundation event gallery", href: "https://mulearn.org/gallery/mutate2026" },
      { label: "CUCEK Campus Lead’s recap", href: "https://in.linkedin.com/in/vedhavk" },
    ],
  },
];
