"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactSchema, type ContactFields } from "@/lib/contact";
import { buttonVariants } from "@/components/ui/button";

export function ContactForm() {
  const [status, setStatus] = useState<{ message: string; error: boolean }>();
  const { register, reset, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactFields>({
    resolver: zodResolver(contactSchema), defaultValues: { website: "" },
  });
  return <form noValidate className="space-y-4" onSubmit={handleSubmit(async (values) => {
    setStatus(undefined);
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const result = await response.json();
      setStatus({ message: result.message, error: !response.ok });
      if (response.ok) reset();
    } catch { setStatus({ message: "Could not send your message. Please try again.", error: true }); }
  })}>
    {([{ name: "name", label: "Name", type: "text" }, { name: "email", label: "Email", type: "email" }, { name: "message", label: "Message" }] as const).map((field) => {
      const error = errors[field.name]?.message;
      const control = { id: "contact-" + field.name, "aria-invalid": Boolean(error), "aria-describedby": error ? field.name + "-error" : undefined, ...register(field.name) };
      return <div key={field.name}>
        <label className="mb-1 block font-semibold" htmlFor={control.id}>{field.label}</label>
        {field.name === "message" ? <textarea rows={5} required {...control} /> : <input required type={field.type} autoComplete={field.name} {...control} />}
        {error && <p id={field.name + "-error"} className="mt-1 text-sm text-danger">{error}</p>}
      </div>;
    })}
    <div hidden aria-hidden="true"><label htmlFor="contact-website">Leave this field blank</label><input id="contact-website" autoComplete="off" tabIndex={-1} {...register("website")} /></div>
    <button type="submit" className={buttonVariants()} disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send message"}</button>
    {status && <p role={status.error ? "alert" : "status"} className={status.error ? "text-danger" : "text-brand"}>{status.message}</p>}
  </form>;
}
