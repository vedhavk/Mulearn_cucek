"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { buttonVariants } from "@/components/ui/button";
import { loginSchema, signUpSchema } from "@/lib/auth/login";

const email = { name: "email", label: "Email ID", type: "email", autoComplete: "username", maxLength: 254 } as const;
const loginFields = [email, {
  name: "password", label: "Password", type: "password", autoComplete: "current-password", maxLength: 1024,
}] as const;
const signupFields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", maxLength: 120 },
  email,
  { name: "branch", label: "Branch", type: "text", maxLength: 100 },
  { name: "semester", label: "Semester", type: "text", maxLength: 100 },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 8, maxLength: 72 },
] as const;
type FieldErrors = Partial<Record<(typeof signupFields)[number]["name"], string[]>>;

export function StudentLoginForm({ chapterLoginAvailable }: { chapterLoginAvailable: boolean }) {
  const [provider, setProvider] = useState<"chapter" | "mulearn">(chapterLoginAvailable ? "chapter" : "mulearn");
  return <>
    <StudentForm key={provider} mode="login" provider={provider}
      label={chapterLoginAvailable && provider === "mulearn" ? "Log in to μLearn" : "Log in"} />
    {chapterLoginAvailable && (
      <button type="button" className="mt-3 text-sm font-semibold underline underline-offset-2"
        onClick={() => setProvider(provider === "chapter" ? "mulearn" : "chapter")}>
        {provider === "chapter" ? "Use a μLearn account" : "Use a CUCEK account"}
      </button>
    )}
  </>;
}

export function StudentSignupForm() {
  return <StudentForm mode="signup" label="Sign up" />;
}

function StudentForm({ mode, provider, label }: {
  mode: "login" | "signup";
  provider?: "chapter" | "mulearn";
  label: string;
}) {
  const id = useId();
  const pending = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [suggestSignup, setSuggestSignup] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const signingUp = mode === "signup";

  useEffect(() => () => pending.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;

    const schema = signingUp ? signUpSchema : loginSchema;
    const values = schema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setError("");
    setSuggestSignup(false);
    if (!values.success) {
      setFieldErrors(values.error.flatten().fieldErrors);
      return;
    }
    setFieldErrors({});

    const controller = new AbortController();
    const fallback = signingUp ? "Could not sign up. Please try again." : "Could not log in. Please try again.";
    pending.current = controller;
    setBusy(true);
    let navigating = false;
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signingUp ? values.data : { ...values.data, provider }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (response.ok && result.ok === true) {
        window.location.assign("/home");
        navigating = true;
      } else {
        setError(typeof result.message === "string" ? result.message : fallback);
        setSuggestSignup(!signingUp && (response.status === 401 || response.status === 503));
      }
    } catch {
      if (!controller.signal.aborted) setError(fallback);
    } finally {
      if (!navigating && !controller.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  const fields = signingUp ? signupFields : loginFields;
  return (
    <form method="post" noValidate className="space-y-3" onSubmit={submit}>
      {fields.map(({ name, label, ...input }) => {
        const message = fieldErrors[name]?.[0];
        const fieldId = `${id}-${name}`;
        return <div key={name}>
          <label className="mb-1 block font-semibold" htmlFor={fieldId}>{label}</label>
          <input {...input} id={fieldId} name={name} required readOnly={busy}
            aria-invalid={Boolean(message)} aria-describedby={message ? `${fieldId}-error` : undefined} />
          {message && <p id={`${fieldId}-error`} role="alert" className="mt-1 text-sm text-danger">{message}</p>}
        </div>;
      })}
      {error && <p role="alert" className="text-sm text-danger">
        {error}{suggestSignup && <> <Link href="/signin" className="font-semibold underline">Go to sign-up</Link></>}
      </p>}
      <button type="submit" className={buttonVariants({ className: "w-full" })} disabled={busy}>
        {busy ? (signingUp ? "Signing up…" : "Logging in…") : label}
      </button>
    </form>
  );
}
