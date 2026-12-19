"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { buttonVariants } from "@/components/ui/button";
import { loginSchema } from "@/lib/auth/login";

const fields = [
  { name: "email", label: "Email", type: "email", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
] as const;

export function LoginForm() {
  const [error, setError] = useState("");
  const [redirecting, setRedirecting] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });
  const busy = isSubmitting || redirecting;
  return <form noValidate className="space-y-4" onSubmit={handleSubmit(async (values) => {
    setError("");
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      if (!response.ok) {
        const result = await response.json();
        setError(result.message);
        return;
      }
      setRedirecting(true);
      window.location.replace("/home");
    } catch {
      setError("Could not log in. Please try again.");
    }
  })}>
    {fields.map(({ name, label, type, autoComplete }) => {
      const message = errors[name]?.message;
      return <div key={name}>
        <label className="mb-1 block font-semibold" htmlFor={name}>{label}</label>
        <input id={name} type={type} autoComplete={autoComplete} required readOnly={busy}
          aria-invalid={Boolean(message)} aria-describedby={message ? name + "-error" : undefined} {...register(name)} />
        {message && <p id={name + "-error"} className="mt-1 text-sm text-danger">{message}</p>}
      </div>;
    })}
    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    <div className="flex flex-wrap gap-3">
      <button type="submit" className={buttonVariants()} disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      <a href="https://app.mulearn.org/register" className={buttonVariants({ variant: "secondary" })}>Sign up</a>
    </div>
  </form>;
}
