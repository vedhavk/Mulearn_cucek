import { ChapterEmail } from "@/components/shared/footer";
import { SocialLinks } from "@/components/shared/cards";
import { ContactForm } from "@/components/shared/contact-form";
import { Container, SectionHeading } from "@/components/shared/layout";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import { requireSession } from "@/lib/auth/server";
export function generateMetadata() { return pageMetadata("Contact", "Get in touch with the MuLearn CUCEK chapter.", "/contact"); }
export default async function ContactPage() {
  await requireSession();
  const maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(site.address);
  return <Container className="py-section"><SectionHeading title="Contact" level={1} description="Ask us about the chapter, events or getting involved." />
    <div className="grid gap-9 md:grid-cols-[1fr_1.35fr]">
      <div className="space-y-6">
        <section><h2 className="mb-2 text-xl font-bold">Email</h2><ChapterEmail /></section>
        <section><h2 className="mb-2 text-xl font-bold">Socials</h2>{Object.keys(site.socials).length ? <SocialLinks socials={site.socials} owner={site.name} /> : <p>TODO: add chapter social links</p>}</section>
        <section><h2 className="mb-2 text-xl font-bold">College location</h2><address className="mb-2 not-italic">{site.address}</address><a className="text-brand underline" href={maps} target="_blank" rel="noopener">Open in Google Maps</a></section>
      </div>
      <section className="rounded-panel border border-line bg-white p-5 sm:p-7"><h2 className="mb-4 text-xl font-bold">Send a message</h2><ContactForm /></section>
    </div>
  </Container>;
}
