import Link from "next/link";
import { StudentPasswordForm } from "@/components/auth/student-form";
import { Container, SectionHeading } from "@/components/shared/layout";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Forgot password | MuLearn CUCEK", robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return <Container className="py-section">
    <Card className="mx-auto max-w-md p-6 sm:p-8">
      <SectionHeading level={1} title="Forgot password" description="Enter the email for your CUCEK account." />
      <StudentPasswordForm mode="forgot-password" />
      <Link href="/login" className="mt-4 inline-block text-sm font-semibold underline">Back to log in</Link>
    </Card>
  </Container>;
}
