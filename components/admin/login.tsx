"use client";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { buttonVariants } from "@/components/ui/button";

export function AdminLogin({ configured, status }: { configured: boolean; status?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(status === "unauthorised" ? "Not authorised" :
    status === "signin-error" ? "Google sign-in failed. Please try again." :
    status === "unavailable" ? "Admin access could not be verified. Please try again." : "");
  return <div className="max-w-md space-y-4 rounded-panel border border-line bg-white p-5">
    <p>Sign in with the Google account on the chapter’s admin list.</p>
    {!configured && <p className="text-danger">Set the Supabase URL and publishable key to enable admin sign-in.</p>}
    {error && <p role="alert" className="text-danger">{error}</p>}
    <button type="button" className={buttonVariants()} disabled={!configured || busy} onClick={async () => {
      setBusy(true);
      setError("");
      try {
        const { error } = await browserClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/admin" } });
        if (error) throw error;
      } catch { setError("Google sign-in could not start. Please try again."); setBusy(false); }
    }}>{busy ? "Opening Google…" : "Sign in with Google"}</button>
  </div>;
}
