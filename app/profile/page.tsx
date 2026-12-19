import { redirect } from "next/navigation";
import { SnakeBoat } from "@/components/journey/boats";
import { ProfileActions, ProfileDetails } from "@/components/profile/profile-details";
import { Container } from "@/components/shared/layout";
import { Card } from "@/components/ui/card";
import { getSession } from "@/lib/auth/server";
import { loginRequiredPath } from "@/lib/auth/session";

export const metadata = { title: "Profile | MuLearn CUCEK", robots: { index: false, follow: false } };

export default async function ProfilePage() {
  const user = await getSession();
  if (!user) redirect(loginRequiredPath);
  const chapterAccount = user.role === "student" && "email" in user;

  return <Container className="space-y-6 py-section">
    <header className="chapter-cta flex items-center justify-between gap-4 rounded-panel px-6 py-8 text-paper sm:px-10">
      <h1 className="text-heading font-extrabold">My profile</h1>
      <SnakeBoat className="w-24 shrink-0 text-kuttanad-boat sm:w-36" />
    </header>
    <Card className="max-w-2xl space-y-6 p-6 sm:p-8">
      {chapterAccount ? <ProfileDetails email={user.email} /> : (
        "muid" in user
          ? <p className="break-words text-muted">μLearn ID <strong className="text-ink">{user.muid}</strong></p>
          : <p className="break-words text-muted">Registered email <strong className="text-ink">{user.email}</strong></p>
      )}
      <ProfileActions chapterAccount={chapterAccount} muLearnAccount={"muid" in user} />
    </Card>
  </Container>;
}
