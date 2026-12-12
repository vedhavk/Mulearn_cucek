import { journey } from "@/content/journey";
import { site } from "@/content/site";

export function PointsNote() {
  return <p className="text-xs font-medium leading-relaxed text-muted">{journey.disclaimerPrefix}{" "}
    <a href={site.onboardingUrl} className="text-brand underline">app.mulearn.org</a>
  </p>;
}
