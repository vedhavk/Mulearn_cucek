import { gamesEnabled } from "@/lib/journey/flag";
import { JourneyRuntime } from "@/components/journey/entry";
import { BuddyGuide } from "@/components/buddy/guide";
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Navbar } from "@/components/shared/nav";
import { Footer } from "@/components/shared/footer";
import { siteUrl } from "@/content/site";
import { getSession } from "@/lib/auth/server";
import "./globals.css";
import "./journey.css";
import "./identity.css";

export const metadata: Metadata = { metadataBase: new URL(siteUrl) };
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getSession();
  return <html lang="en"><body>
    <a href="#content" className="sr-only z-50 rounded-lg bg-white px-4 py-3 focus:not-sr-only focus:absolute focus:left-3 focus:top-3">Skip to content</a>
    <Navbar signedIn={Boolean(user)} admin={user?.role === "admin"} />
    <main id="content" tabIndex={-1}>{children}</main>
    <Footer />
    <Analytics />
    <BuddyGuide />
    {gamesEnabled && <JourneyRuntime />}
  </body></html>;
}
