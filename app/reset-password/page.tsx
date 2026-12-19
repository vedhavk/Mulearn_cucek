import Link from "next/link";
import { StudentPasswordForm } from "@/components/auth/student-form";
import { Container, SectionHeading } from "@/components/shared/layout";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Reset password | MuLearn CUCEK", robots: { index: false, follow: false } };

export default function ResetPasswordPage() {
  return <Container className="py-section">
    <Card className="mx-auto max-w-md p-6 sm:p-8">
      <SectionHeading level={1} title="Reset password" />
      <StudentPasswordForm mode="reset-password" />
      <Link href="/forgot-password" className="mt-4 inline-block text-sm font-semibold underline">Request a new reset link</Link>
    </Card>
  </Container>;
}
