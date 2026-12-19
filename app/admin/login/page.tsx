import { AdminLogin } from "@/components/admin/login";
import { Container, SectionHeading } from "@/components/shared/layout";
import { configured } from "@/lib/supabase/config";

export default async function StaffLoginPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <Container className="py-section"><SectionHeading level={1} title="Staff sign-in" />
    <AdminLogin configured={configured} status={(await searchParams).status} />
  </Container>;
}
