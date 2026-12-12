"use client";
import { useState } from "react";
import { Toaster, toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { browserClient } from "@/lib/supabase/browser";
import type { Admin, ChapterEvent, EventPhoto, TeamMember } from "@/lib/data/types";
import { AdminEvents } from "./events";
import { AdminPeople, AdminTeam } from "./people";
export function AdminWorkspace({ admin, events, photos, members, admins }: {
  admin: Admin; events: ChapterEvent[]; photos: EventPhoto[]; members: TeamMember[]; admins: Admin[];
}) {
  const [view, setView] = useState("Events");
  const [signingOut, setSigningOut] = useState(false);
  const sections = ["Events", "Team members", ...(admin.role === "super_admin" ? ["Admin members"] : [])];
  return <div className="space-y-6">
    <Toaster richColors position="bottom-center" />
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-muted">Signed in as {admin.name} · {admin.role === "super_admin" ? "Super admin" : "Editor"}</p>
      <button type="button" className={buttonVariants({ variant: "secondary" })} disabled={signingOut} onClick={async () => {
        setSigningOut(true);
        try {
          const { error } = await browserClient().auth.signOut({ scope: "local" });
          if (error) throw error;
          window.location.assign("/admin");
        } catch { toast.error("Could not sign out. Try again."); setSigningOut(false); }
      }}>{signingOut ? "Signing out…" : "Sign out"}</button>
    </div>
    <nav aria-label="Admin sections" className="flex flex-wrap gap-2">
      {sections.map((section) => <button key={section} type="button" className={buttonVariants({ variant: view === section ? "primary" : "secondary" })}
        aria-pressed={section === view} onClick={() => setView(section)}>{section}</button>)}
    </nav>
    {view === "Events" && <AdminEvents events={events} photos={photos} />}
    {view === "Team members" && <AdminTeam members={members} />}
    {view === "Admin members" && admin.role === "super_admin" && <AdminPeople admins={admins} self={admin.email} />}
  </div>;
}
