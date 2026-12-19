"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast, Toaster } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { eventFormSchema, type EventFields } from "@/lib/events";

export function EventEditor({ event }: { event?: EventFields & { id: string } }) {
  const [open, setOpen] = useState(false);
  return <>
    <Toaster richColors position="bottom-center" />
    <button type="button" className={buttonVariants({ variant: event ? "secondary" : "primary" })}
      aria-label={event ? "Edit " + event.title : undefined} onClick={() => setOpen(true)}>
      {event ? "Edit" : "Create Event"}
    </button>
    {open && <EventDialog event={event} onClose={() => setOpen(false)} />}
  </>;
}

function EventDialog({ event, onClose }: { event?: EventFields & { id: string }; onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const baseId = useId();
  const [error, setError] = useState("");
  const { register, resetField, watch, handleSubmit, formState: { errors, isSubmitting } } = useForm<EventFields>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: event ?? { title: "", date: "", time: "", location: "" },
  });
  const venueType = watch("venueType");
  const venueControl = register("venueType");

  useEffect(() => { dialog.current?.showModal(); }, []);

  function field(name: keyof EventFields) {
    return {
      id: baseId + "-" + name,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? baseId + "-" + name + "-error" : undefined,
      required: true,
    };
  }

  function errorText(name: keyof EventFields) {
    const message = errors[name]?.message;
    return message && <p id={baseId + "-" + name + "-error"} className="mt-1 text-sm text-danger">{message}</p>;
  }

  return <dialog ref={dialog} onClose={onClose} onCancel={(event) => { if (isSubmitting) event.preventDefault(); }}
    aria-labelledby={baseId + "-heading"} className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-panel border border-line bg-white p-6 text-ink backdrop:bg-black/50">
    <h2 id={baseId + "-heading"} className="mb-5 text-2xl font-extrabold">{event ? "Edit event" : "Create event"}</h2>
    <form noValidate className="space-y-4" onSubmit={handleSubmit(async (values) => {
      setError("");
      try {
        const response = await fetch(event ? "/api/events/" + event.id : "/api/events", {
          method: event ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        const result = await response.json();
        if (!response.ok) { setError(result.message); return; }
        toast.success(result.message);
        router.refresh();
        dialog.current?.close();
      } catch {
        setError("Could not save the event. Please try again.");
      }
    })}>
      <fieldset disabled={isSubmitting} className="space-y-4">
        {([{ name: "title", label: "Event Name", type: "text" }, { name: "date", label: "Date", type: "date" },
          { name: "time", label: "Time (IST)", type: "time" }] as const).map(({ name, label, type }) => <div key={name}>
          <label className="mb-1 block font-semibold" htmlFor={field(name).id}>{label}</label>
          <input type={type} {...field(name)} {...register(name)} />
          {errorText(name)}
        </div>)}
        <div>
          <label className="mb-1 block font-semibold" htmlFor={field("venueType").id}>Event mode</label>
          <select defaultValue={event?.venueType ?? ""} {...field("venueType")} {...venueControl} onChange={(event) => {
            void venueControl.onChange(event);
            resetField("location", { defaultValue: "" });
          }}>
            <option value="" disabled hidden>Choose an event mode</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
          </select>
          {errorText("venueType")}
        </div>
        {venueType && <div>
          <label className="mb-1 block font-semibold" htmlFor={field("location").id}>{venueType === "online" ? "Meeting link" : "Venue"}</label>
          <input type={venueType === "online" ? "url" : "text"} {...field("location")} {...register("location")} />
          {errorText("location")}
        </div>}
      </fieldset>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={buttonVariants()} disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save event"}</button>
        <button type="button" className={buttonVariants({ variant: "secondary" })} disabled={isSubmitting}
          onClick={() => dialog.current?.close()}>Cancel</button>
      </div>
    </form>
  </dialog>;
}
