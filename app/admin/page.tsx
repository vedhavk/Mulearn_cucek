import { AdminWorkspace } from "@/components/admin/workspace";
import { AdminLogin } from "@/components/admin/login";
import { Container, SectionHeading } from "@/components/shared/layout";
import { getAdminWorkspace } from "@/lib/data/admin";
import { configured } from "@/lib/supabase/config";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return { ...pageMetadata("Chapter admin", "Manage MuLearn CUCEK chapter content.", "/admin"), robots: { index: false, follow: false } };
}
export const dynamic = "force-dynamic";
export default async function AdminPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const workspace = status === "unavailable" ? null : await getAdminWorkspace();
  return <Container className="py-section"><SectionHeading level={1} title="Chapter admin" />
    {workspace ? <AdminWorkspace {...workspace} /> : <AdminLogin configured={configured} status={status} />}
  </Container>;
}
