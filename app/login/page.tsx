import Link from "next/link";
import { redirect } from "next/navigation";
import { StudentLoginForm } from "@/components/auth/student-form";
import { Container, SectionHeading } from "@/components/shared/layout";
import { Card } from "@/components/ui/card";
import { getSession } from "@/lib/auth/server";
import { chapterAuthConfigured } from "@/lib/auth/chapter-auth";

export const metadata = { title: "Log in | MuLearn CUCEK", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ signup?: string; required?: string; reset?: string }> }) {
  const session = await getSession();
  if (session) redirect("/home");
  const { signup, required, reset } = await searchParams;
  return <Container className="py-section">
    <Card className="mx-auto max-w-md p-6 sm:p-8">
      <SectionHeading level={1} title="Log in" />
      {required === "1" && <p className="mb-3 text-sm text-muted">Log in or sign up to view chapter pages.</p>}
      {signup === "confirmation-failed" && <p role="alert" className="mb-3 text-sm text-danger">
        This confirmation link could not be used. Try logging in if you already confirmed your email.
      </p>}
      {reset === "success" && <p role="status" className="mb-3 text-sm">Password updated. Log in with your new password.</p>}
      <StudentLoginForm chapterLoginAvailable={chapterAuthConfigured} />
      <p className="mt-4 text-sm">New student? <Link href="/signin" className="font-semibold underline underline-offset-2">Sign up</Link></p>
    </Card>
  </Container>;
}
