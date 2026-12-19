import Link from "next/link";
import { redirect } from "next/navigation";
import { StudentSignupForm } from "@/components/auth/student-form";
import { Container, SectionHeading } from "@/components/shared/layout";
import { Card } from "@/components/ui/card";
import { getSession } from "@/lib/auth/server";

export const metadata = { title: "Sign up | MuLearn CUCEK", robots: { index: false, follow: false } };

export default async function SignInPage() {
  if (await getSession()) redirect("/home");

  return <Container className="py-section">
    <Card className="mx-auto max-w-md p-6 sm:p-8">
      <SectionHeading level={1} title="Sign up" description="Create your CUCEK account. You’ll verify your email before logging in." />
      <StudentSignupForm />
      <p className="mt-3 text-sm text-muted">Verify your email before logging in.</p>
      <p className="mt-4 text-sm">Already have an account? <Link href="/login" className="font-semibold underline underline-offset-2">Log in</Link></p>
    </Card>
  </Container>;
}
