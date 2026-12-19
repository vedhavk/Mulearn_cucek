"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { buttonVariants } from "@/components/ui/button";

type Profile = { name: string; email: string; branch: string; semester: string };
const fields = [
  { key: "name", label: "Name", maxLength: 120 },
  { key: "branch", label: "Branch", maxLength: 100 },
  { key: "semester", label: "Semester", maxLength: 100 },
] as const;

export function ProfileDetails({ email }: { email: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/profile", { signal: controller.signal, cache: "no-store" });
        const data = await response.json();
        if (!controller.signal.aborted) {
          if (response.ok) setProfile(data.profile);
          else setError(data.message);
        }
      } catch {
        if (!controller.signal.aborted) setError("Could not load your profile. Please try again later.");
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
      });
      const data = await response.json();
      if (response.ok) {
        setProfile(data.profile);
        setSaved(true);
      } else setError(data.message);
    } catch {
      setError("Could not save your profile. Please try again later.");
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={save} className="space-y-5">
    <div>
      <label htmlFor="profile-email" className="mb-1 block font-semibold">Registered email</label>
      <input id="profile-email" type="email" value={profile?.email ?? email} readOnly className="bg-paper text-muted" />
    </div>
    {profile && <>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(({ key, label, maxLength }) => <div key={key} className={key === "name" ? "sm:col-span-2" : undefined}>
          <label htmlFor={`profile-${key}`} className="mb-1 block font-semibold">{label}</label>
          <input id={`profile-${key}`} name={key} value={profile[key]} required maxLength={maxLength} readOnly={saving}
            onChange={(event) => {
              setProfile({ ...profile, [key]: event.currentTarget.value });
              setSaved(false);
            }} />
        </div>)}
      </div>
      <button type="submit" className={buttonVariants()} disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
    </>}
    {!profile && !error && <p role="status" className="text-sm text-muted">Loading profile…</p>}
    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    {saved && <p role="status" className="text-sm text-kuttanad-forest">Profile saved.</p>}
  </form>;
}

export function ProfileActions({ chapterAccount, muLearnAccount }: { chapterAccount: boolean; muLearnAccount: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" } });
      if (!response.ok) throw new Error("Logout failed");
      window.location.replace("/login");
    } catch {
      setError("Could not log out. Please try again.");
      setBusy(false);
    }
  }

  const button = buttonVariants({ variant: "secondary" });
  return <div className="flex flex-wrap gap-3">
    {chapterAccount && <Link href="/forgot-password" className={button}>Reset password</Link>}
    {muLearnAccount && <a href="https://app.mulearn.org/" className={button}>Manage μLearn account</a>}
    <button type="button" className={button} onClick={logout} disabled={busy}>{busy ? "Logging out…" : "Logout"}</button>
    {error && <p role="alert" className="w-full text-sm text-danger">{error}</p>}
  </div>;
}
