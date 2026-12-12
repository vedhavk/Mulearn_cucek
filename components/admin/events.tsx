"use client";
import { useState } from "react";
import { z } from "zod";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/layout";
import type { ChapterEvent, EventPhoto } from "@/lib/data/types";
import { DeleteButton, Field, MediaField, readText, RecordForm, saveRecord, TextField } from "./controls";

const timeZone: Intl.DateTimeFormatOptions = { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
function localInput(value?: string) {
  if (!value) return "";
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", timeZone).formatToParts(new Date(value)).map((part) => [part.type, part.value]));
  return parts.year + "-" + parts.month + "-" + parts.day + "T" + parts.hour + ":" + parts.minute;
}
function istDate(value: string) {
  return new Date(value + (value.length === 16 ? ":00" : "") + "+05:30").toISOString();
}
const eventSchema = z.object({
  title: z.string().min(1), slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  venue: z.string().min(1), description: z.string().min(1),
  registration_url: z.string().url().regex(/^https?:\/\//i).or(z.literal("")),
});
function EventForm({ event, onDone }: { event?: ChapterEvent; onDone: () => void }) {
  const [schedule, setSchedule] = useState(() => (event?.schedule ?? []).map((row, index) => ({ ...row, key: String(index) })));
  const [speakers, setSpeakers] = useState(() => (event?.speakers ?? []).map((row, index) => ({ ...row, key: String(index) })));
  return <RecordForm onDone={onDone} onSave={async (form, upload) => {
    const parsed = eventSchema.safeParse(Object.fromEntries(["title", "slug", "venue", "description", "registration_url"].map((name) => [name, readText(form, name)])));
    if (!parsed.success) throw new Error("Check the event details, slug and registration URL.");
    const starts_at = istDate(readText(form, "starts_at"));
    const ends_at = istDate(readText(form, "ends_at"));
    if (ends_at <= starts_at) throw new Error("The end time must be after the start time.");
    const scheduleRows = schedule.map(({ key }) => ({ time: readText(form, key + "-time"), title: readText(form, key + "-activity") }));
    const speakerRows = speakers.map(({ key }) => ({ name: readText(form, key + "-speaker"), role: readText(form, key + "-role") }));
    if (scheduleRows.some(({ time, title }) => !time || !title) || speakerRows.some(({ name, role }) => !name || !role)) {
      throw new Error("Complete each schedule and speaker row or remove it.");
    }
    const speakerData = [];
    for (const [index, row] of speakerRows.entries()) {
      const speaker = speakers[index];
      const path = await upload(form, speaker.key + "-portrait", speaker.photo_path);
      speakerData.push({ ...row, ...(path ? { photo_path: path } : {}) });
    }
    await saveRecord("events", {
      ...parsed.data, registration_url: parsed.data.registration_url || null, starts_at, ends_at,
      schedule: scheduleRows, speakers: speakerData, cover_path: await upload(form, "cover", event?.cover_path),
      is_published: readText(form, "status") === "published",
    }, event?.id);
  }}>
    <h3 className="text-xl font-bold">{event ? "Edit event" : "Create event"}</h3>
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField label="Title" name="title" value={event?.title} />
      <TextField label="Slug (lowercase words separated by hyphens)" name="slug" value={event?.slug} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
      <TextField label="Venue" name="venue" value={event?.venue} />
      <TextField label="Registration URL" name="registration_url" type="url" value={event?.registration_url} required={false} />
      <TextField label="Starts at (IST)" name="starts_at" type="datetime-local" value={localInput(event?.starts_at)} />
      <TextField label="Ends at (IST)" name="ends_at" type="datetime-local" value={localInput(event?.ends_at)} />
    </div>
    <Field label="Description"><textarea name="description" rows={5} required defaultValue={event?.description} /></Field>
    <Field label="Publication status"><select name="status" defaultValue={event?.is_published ? "published" : "draft"}>
      <option value="draft">Draft</option><option value="published">Published</option>
    </select></Field>
    <MediaField name="cover" label="Cover image" path={event?.cover_path} />
    <div className="space-y-3">
      <h4 className="font-bold">Schedule</h4>
      {schedule.map((row, index) => <div className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-2" key={row.key}>
        <TextField label="Time (IST)" name={row.key + "-time"} value={row.time} />
        <TextField label="Activity" name={row.key + "-activity"} value={row.title} />
        <button type="button" className="justify-self-start text-sm text-danger underline" onClick={() => setSchedule(schedule.filter(({ key }) => key !== row.key))}>Remove schedule item {index + 1}</button>
      </div>)}
      <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={() => setSchedule([...schedule, { key: crypto.randomUUID(), time: "", title: "" }])}>Add schedule item</button>
    </div>
    <div className="space-y-3">
      <h4 className="font-bold">Speakers</h4>
      {speakers.map((row, index) => <div className="space-y-3 rounded-xl border border-line p-3" key={row.key}>
        <div className="grid gap-3 sm:grid-cols-2"><TextField label="Speaker name" name={row.key + "-speaker"} value={row.name} /><TextField label="Speaker role" name={row.key + "-role"} value={row.role} /></div>
        <MediaField label="Speaker photo" name={row.key + "-portrait"} path={row.photo_path} />
        <button type="button" className="text-sm text-danger underline" onClick={() => setSpeakers(speakers.filter(({ key }) => key !== row.key))}>Remove speaker {index + 1}</button>
      </div>)}
      <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={() => setSpeakers([...speakers, { key: crypto.randomUUID(), name: "", role: "" }])}>Add speaker</button>
    </div>
  </RecordForm>;
}
function Photos({ event, photos }: { event: ChapterEvent; photos: EventPhoto[] }) {
  const [editing, setEditing] = useState<string>("");
  const [revision, reset] = useState(0);
  const photo = photos.find(({ id }) => id === editing);
  const nextOrder = Math.max(0, ...photos.map(({ sort_order }) => sort_order)) + 10;
  const done = () => { setEditing(""); reset((value) => value + 1); };
  return <section className="space-y-4">
    <h3 className="text-xl font-bold">Event photos</h3>
    <p className="text-sm text-muted">Set sort order to change the gallery sequence. Lower numbers appear first.</p>
    {photos.length ? <ul className="space-y-2">{photos.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white p-3">
      <span className="break-all">{item.sort_order} · {item.alt_text}</span>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={buttonVariants({ variant: "secondary" })} aria-label={"Edit " + item.alt_text} onClick={() => setEditing(item.id)}>Edit</button>
        <DeleteButton table="event_photos" id={item.id} name={item.alt_text} onDone={() => { if (editing === item.id) done(); }} />
      </div>
    </li>)}</ul> : <EmptyState title="No photos for this event yet" />}
    <RecordForm key={editing + revision} onDone={done} label={photo ? "Save photo" : "Add photo"} onSave={async (form, upload) => {
      const alt_text = readText(form, "alt_text");
      if (!alt_text) throw new Error("Enter descriptive alt text.");
      const path = await upload(form, "photo", photo?.path);
      if (!path) throw new Error("Choose a photo to upload.");
      await saveRecord("event_photos", { event_id: event.id, path, alt_text, sort_order: Number(readText(form, "sort_order")) }, photo?.id);
    }}>
      <h4 className="font-bold">{photo ? "Edit photo" : "Add photo"}</h4>
      <TextField name="alt_text" label="Alt text" value={photo?.alt_text} />
      <TextField name="sort_order" label="Sort order" type="number" value={photo?.sort_order ?? nextOrder} />
      <MediaField name="photo" label="Event photo" path={photo?.path} required />
      {photo && <button className={buttonVariants({ variant: "secondary", className: "mr-2" })} type="button" onClick={done}>Cancel edit</button>}
    </RecordForm>
  </section>;
}
export function AdminEvents({ events, photos }: { events: ChapterEvent[]; photos: EventPhoto[] }) {
  const [editing, setEditing] = useState("");
  const [revision, reset] = useState(0);
  const event = events.find(({ id }) => id === editing);
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-extrabold">Events</h2>
      <button className={buttonVariants({ variant: "secondary" })} type="button" onClick={() => { setEditing(""); reset((value) => value + 1); }}>New event</button>
    </div>
    {events.length ? <ul className="space-y-2">{events.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white p-3">
      <span className="break-all font-semibold">{item.title} <span className="text-sm font-normal text-muted">· {item.is_published ? "Published" : "Draft"}</span></span>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={buttonVariants({ variant: "secondary" })} onClick={() => setEditing(item.id)} aria-label={"Edit " + item.title}>Edit</button>
        <DeleteButton table="events" id={item.id} name={item.title} onDone={() => { if (editing === item.id) setEditing(""); }} />
      </div>
    </li>)}</ul> : <EmptyState title="No events yet" />}
    <EventForm key={editing + revision} event={event} onDone={() => { setEditing(""); reset((value) => value + 1); }} />
    {event && <Photos key={event.id} event={event} photos={photos.filter(({ event_id }) => event_id === event.id)} />}
  </section>;
}
