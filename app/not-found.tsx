import { Container, MoreLink, SectionHeading } from "@/components/shared/layout";
export default function NotFound() { return <Container className="py-section"><SectionHeading level={1} title="Page not found" description="The page may have moved or the link may be incorrect." /><MoreLink href="/">Return home</MoreLink></Container>; }
