import { gamesEnabled } from "@/lib/journey/flag";
import { journey } from "./journey";
export const site = {
  name: "MuLearn CUCEK",
  tagline: "Learn together. Build together.",
  description: "A student community for peer learning at Cochin University College of Engineering Kuttanad.",
  onboardingUrl: "https://app.mulearn.org",
  foundationUrl: "https://mulearn.org",
  address: "Cochin University College of Engineering Kuttanad, Kerala",
  email: "", // TODO: add chapter email
  socials: {}, // TODO: add verified chapter social links
  nav: [
    { href: "/home", label: "Home" }, { href: "/about", label: "About" },
    { href: "/events", label: "Events" }, { href: "/team", label: "Team" },
    { href: "/contact", label: "Contact" },
    ...(gamesEnabled ? [{ href: "/play", label: journey.play }] : []),
  ],
};
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000");
