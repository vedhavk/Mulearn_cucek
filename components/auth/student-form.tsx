"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { buttonVariants } from "@/components/ui/button";
import { forgotPasswordSchema, loginSchema, resetPasswordSchema, signUpSchema } from "@/lib/auth/login";

const email = { name: "email", label: "Email ID", type: "email", autoComplete: "username", maxLength: 254 } as const;
const loginFields = [email, {
  name: "password", label: "Password", type: "password", autoComplete: "current-password", maxLength: 1024,
}] as const;
const newPassword = { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 8, maxLength: 72 } as const;
const signupFields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", maxLength: 120 },
  email,
  { name: "branch", label: "Branch", type: "text", maxLength: 100 },
  { name: "semester", label: "Semester", type: "text", maxLength: 100 },
  newPassword,
] as const;
type FieldErrors = Partial<Record<(typeof signupFields)[number]["name"], string[]>>;
const forms = {
  login: { schema: loginSchema, fields: loginFields },
  signup: { schema: signUpSchema, fields: signupFields },
  "forgot-password": { schema: forgotPasswordSchema, fields: [email] },
  "reset-password": { schema: resetPasswordSchema, fields: [newPassword] },
};

export function StudentLoginForm({ chapterLoginAvailable }: { chapterLoginAvailable: boolean }) {
  const [provider, setProvider] = useState<"chapter" | "mulearn">(chapterLoginAvailable ? "chapter" : "mulearn");
  return <>
    <StudentForm key={provider} mode="login" provider={provider}
      label={chapterLoginAvailable && provider === "mulearn" ? "Log in to μLearn" : "Log in"} />
    {chapterLoginAvailable && provider === "chapter" && <Link href="/forgot-password" className="mt-3 block text-sm font-semibold underline">Forgot password?</Link>}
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

export function StudentPasswordForm({ mode }: { mode: "forgot-password" | "reset-password" }) {
  return <StudentForm mode={mode} label={mode === "forgot-password" ? "Send reset link" : "Update password"} />;
}

function StudentForm({ mode, provider, label }: {
  mode: keyof typeof forms;
  provider?: "chapter" | "mulearn";
  label: string;
}) {
  const id = useId();
  const pending = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [suggestSignup, setSuggestSignup] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const { schema, fields } = forms[mode];

  useEffect(() => () => pending.current?.abort(), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;

    const input = Object.fromEntries(new FormData(event.currentTarget));
    if (mode === "reset-password") {
      const tokenHash = new URLSearchParams(window.location.hash.slice(1)).get("token_hash");
      if (!tokenHash) {
        setError("Open the link in your password reset email or request a new link.");
        return;
      }
      input.tokenHash = tokenHash;
    }
    const values = schema.safeParse(input);
    setError("");
    setNotice("");
    setSuggestSignup(false);
    if (!values.success) {
      setFieldErrors(values.error.flatten().fieldErrors);
      return;
    }
    setFieldErrors({});

    const controller = new AbortController();
    const fallback = "Could not complete your request. Please try again.";
    pending.current = controller;
    setBusy(true);
    let navigating = false;
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "login" ? { ...values.data, provider } : values.data),
        signal: controller.signal,
      });
      const result = await response.json();
      if (response.ok && result.ok === true) {
        if (mode === "login" || mode === "reset-password") {
          window.location.assign(mode === "login" ? "/home" : "/login?reset=success");
          navigating = true;
        } else {
          setNotice(mode === "signup"
            ? "Check your email to verify your account. If you can't find it, check your Spam or Junk folder and mark it as 'Not spam'."
            : "If a CUCEK account exists for that email, a reset link will be sent.");
        }
      } else {
        setError(typeof result.message === "string" ? result.message : fallback);
        setSuggestSignup(mode === "login" && response.status === 401);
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
      {notice && <p role="status" className="text-sm">{notice}</p>}
      {error && <p role="alert" className="text-sm text-danger">
        {error}{suggestSignup && <> <Link href="/signin" className="font-semibold underline">Go to sign-up</Link></>}
      </p>}
      <button type="submit" className={buttonVariants({ className: "w-full" })} disabled={busy}>
        {busy ? "Please wait…" : label}
      </button>
    </form>
  );
}
