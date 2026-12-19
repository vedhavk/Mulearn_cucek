import { redirect } from "next/navigation";
import { Container, SectionHeading } from "@/components/shared/layout";
import { Card } from "@/components/ui/card";
import { getSession } from "@/lib/auth/server";
import { LoginForm } from "./login-form";

export const metadata = { title: "Log in | MuLearn CUCEK", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getSession()) redirect("/home");
  return <Container className="py-section">
    <Card className="mx-auto max-w-md p-6 sm:p-8">
      <SectionHeading level={1} title="Log in" />
      <LoginForm />
    </Card>
  </Container>;
}
