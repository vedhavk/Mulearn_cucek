import { gamesEnabled } from "@/lib/journey/flag";
import { kuttanad } from "@/content/kuttanad";
import { Container, SectionHeading } from "@/components/shared/layout";
import { pageMetadata } from "@/lib/seo";
export function generateMetadata() { return pageMetadata("Privacy", "How the MuLearn CUCEK site handles information.", "/privacy"); }
export default function PrivacyPage() {
  return <Container className="py-section"><SectionHeading title="Privacy" level={1} />
    <div className="max-w-prose space-y-6 text-muted">
      <section><h2 className="text-xl font-bold text-ink">Contact messages</h2><p>When you send the contact form, we use your name, email and message to respond. The form also uses a network identifier briefly to limit spam. TODO: confirm the chapter inbox retention period.</p></section>
      <section><h2 className="text-xl font-bold text-ink">Photos and team details</h2><p>The chapter asks for consent before publishing event photos and personal team details. Contact the chapter to request a correction or removal.</p></section>
      <section><h2 className="text-xl font-bold text-ink">Analytics and onboarding</h2><p>We use Vercel Analytics to understand site visits. The official MuLearn platform handles onboarding under its own policies.</p></section>
      {gamesEnabled && <section><h2 className="text-xl font-bold text-ink">{kuttanad.privacyTitle}</h2><p>{kuttanad.privacyText}</p></section>}
      <section><h2 className="text-xl font-bold text-ink">Privacy enquiries</h2><p>TODO: add the college privacy contact and confirm this policy before publishing.</p></section>
    </div>
  </Container>;
}
