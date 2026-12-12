"use client";
import Image from "next/image";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { browserClient } from "@/lib/supabase/browser";
import { mediaUrl } from "@/lib/supabase/config";
import { buttonVariants } from "@/components/ui/button";

type Table = "events" | "event_photos" | "team_members" | "admins";
export const mediaMime = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
export function readText(form: FormData, key: string) { return String(form.get(key) ?? "").trim(); }
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0"><span className="mb-1 block text-sm font-semibold">{label}</span>{children}</label>;
}
export function TextField({ name, label, value, required = true, type = "text", min, max, pattern }: {
  name: string; label: string; value?: string | number | null; required?: boolean; type?: string; min?: number; max?: number; pattern?: string;
}) {
  return <Field label={label}><input name={name} type={type} defaultValue={value ?? ""} required={required} min={min} max={max} pattern={pattern} /></Field>;
}
function fileError(file: File) {
  if (!Object.hasOwn(mediaMime, file.type)) return "Choose a JPEG, PNG or WebP image.";
  if (!file.size || file.size > 1048576) return "Choose an image between 1 byte and 1 MB.";
  return "";
}
export function MediaField({ name, label, path, required = false }: { name: string; label: string; path?: string | null; required?: boolean }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const current = preview || mediaUrl(path);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  return <div className="space-y-2">
    <Field label={label + " (JPEG, PNG or WebP, up to 1 MB)"}>
      <input name={name} type="file" required={required && !path} accept={Object.keys(mediaMime).join(",")}
        aria-invalid={Boolean(error)} onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          const issue = file ? fileError(file) : "";
          event.currentTarget.setCustomValidity(issue);
          setError(issue);
          setPreview(file && !issue ? URL.createObjectURL(file) : "");
        }} />
    </Field>
    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    {current && <div className="relative h-24 w-36 overflow-hidden rounded-lg bg-lavender">
      <Image src={current} alt={label + " preview"} fill sizes="144px" unoptimized={Boolean(preview)} className="object-contain" />
    </div>}
    {path && !required && <label className="flex items-center gap-2 text-sm"><input className="size-4" type="checkbox" name={name + "_remove"} /> Remove current image</label>}
  </div>;
}

type Upload = (form: FormData, field: string, current?: string | null) => Promise<string | null>;
export function RecordForm({ children, label = "Save", onSave, onDone }: {
  children: ReactNode; label?: string; onSave: (form: FormData, upload: Upload) => Promise<void>; onDone: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const created: string[] = [];
    const upload: Upload = async (values, field, current) => {
      const file = values.get(field);
      if (!(file instanceof File) || !file.name) return values.has(field + "_remove") ? null : current ?? null;
      const issue = fileError(file);
      if (issue) throw new Error(issue);
      const extension = mediaMime[file.type as keyof typeof mediaMime];
      const path = "uploads/" + crypto.randomUUID() + "." + extension;
      const { error } = await browserClient().storage.from("media").upload(path, file, { contentType: file.type });
      if (error) throw error;
      created.push(path);
      return path;
    };
    setBusy(true);
    try {
      await onSave(form, upload);
      toast.success("Changes saved.");
      onDone();
      router.refresh();
    } catch (error) {
      // On an ambiguous network failure the record may have saved. Retain uploaded files.
      const message = errorMessage(error);
      if (created.length && error && typeof error === "object" && "code" in error && typeof error.code === "string" && /^[0-9A-Z]{5}$/.test(error.code)) {
        try { await browserClient().storage.from("media").remove(created); } catch { /* Unused files can be reviewed in Storage. */ }
      }
      toast.error(message);
    } finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="rounded-panel border border-line bg-white p-4 sm:p-6">
    <fieldset disabled={busy} className="min-w-0 space-y-4">
      {children}
      <button className={buttonVariants()} type="submit">{busy ? "Saving…" : label}</button>
    </fieldset>
  </form>;
}

function errorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") return error.message;
  return "Something went wrong. Please try again.";
}
export async function saveRecord(table: Table, values: Record<string, unknown>, key?: string) {
  const field = table === "admins" ? "email" : "id";
  const query = browserClient().from(table);
  const result = key ? await query.update(values).eq(field, key).select(field).single() : await query.insert(values).select(field).single();
  if (result.error) throw result.error;
}
export function DeleteButton({ table, id, name, onDone }: { table: Table; id: string; name: string; onDone: () => void }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return <button type="button" disabled={busy} className={buttonVariants({ variant: "danger" })} aria-label={"Delete " + name} onClick={async () => {
    if (!window.confirm("Delete " + name + "? This cannot be undone.")) return;
    setBusy(true);
    try {
      const field = table === "admins" ? "email" : "id";
      const { error } = await browserClient().from(table).delete().eq(field, id).select(field).single();
      if (error) throw error;
      toast.success("Deleted.");
      onDone();
      router.refresh();
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setBusy(false); }
  }}>{busy ? "Deleting…" : "Delete"}</button>;
}
export function RecordPicker<T>({ records, value, onChange, label, getKey, getLabel }: {
  records: T[]; value: string; onChange: (id: string) => void; label: string; getKey: (record: T) => string; getLabel: (record: T) => string;
}) {
  return <Field label={label}><select value={value} onChange={(event) => onChange(event.target.value)}>
    <option value="">Create new</option>{records.map((record) => <option key={getKey(record)} value={getKey(record)}>{getLabel(record)}</option>)}
  </select></Field>;
}
