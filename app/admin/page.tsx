import { AdminWorkspace } from "@/components/admin/workspace";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/server";
import { isAdmin } from "@/lib/auth/session";
import { Container, SectionHeading } from "@/components/shared/layout";
import { getAdminWorkspace } from "@/lib/data/admin";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata() {
  return { ...pageMetadata("Chapter admin", "Manage MuLearn CUCEK chapter content.", "/admin"), robots: { index: false, follow: false } };
}
export const dynamic = "force-dynamic";
export default async function AdminPage() {
  if (!isAdmin(await getSession())) redirect("/admin/login");
  const workspace = await getAdminWorkspace();
  return <Container className="py-section"><SectionHeading level={1} title="Chapter admin" />
    <Link href="/events" className="mb-6 inline-block font-semibold text-brand underline">Manage chapter events</Link>
    {workspace && <AdminWorkspace {...workspace} />}
  </Container>;
}
