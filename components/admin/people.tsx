"use client";
import { useState } from "react";
import { z } from "zod";
import { roleGroups, type Admin, type Socials, type TeamMember } from "@/lib/data/types";
import { webUrl } from "@/lib/utils";
import { DeleteButton, Field, MediaField, readText, RecordForm, RecordPicker, saveRecord, TextField } from "./controls";

const socials = ["instagram", "linkedin", "github", "x", "website"] as const;
export function AdminTeam({ members }: { members: TeamMember[] }) {
  const [editing, setEditing] = useState("");
  const [revision, reset] = useState(0);
  const member = members.find(({ id }) => id === editing);
  function done() { setEditing(""); reset((value) => value + 1); }
  return <section className="space-y-4">
    <h2 className="text-2xl font-extrabold">Team members</h2>
    <RecordPicker records={members} value={editing} onChange={setEditing} label="Choose a team member" getKey={(row) => row.id} getLabel={(row) => row.name} />
    {member && <DeleteButton table="team_members" id={member.id} name={member.name} onDone={done} />}
    <RecordForm key={editing + revision} onDone={done} onSave={async (form, upload) => {
      const name = readText(form, "name"), role = readText(form, "role"), role_group = readText(form, "role_group");
      if (!name || !role || !role_group) throw new Error("Enter the member’s name, role and role group.");
      const links: Socials = {};
      for (const social of socials) {
        const value = readText(form, social);
        if (!value) continue;
        const url = webUrl(value);
        if (!url) throw new Error("Enter an HTTP or HTTPS URL for " + social + ".");
        links[social] = url;
      }
      await saveRecord("team_members", {
        name, role, role_group, sort_order: Number(readText(form, "sort_order")), socials: links,
        photo_path: await upload(form, "portrait", member?.photo_path),
      }, member?.id);
    }}>
      <h3 className="text-xl font-bold">{member ? "Edit team member" : "Add team member"}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="name" label="Name" value={member?.name} />
        <TextField name="role" label="Role" value={member?.role} />
        <Field label="Role group"><input name="role_group" list="role-groups" defaultValue={member?.role_group} required />
          <datalist id="role-groups">{roleGroups.map((group) => <option key={group} value={group} />)}</datalist>
        </Field>
        <TextField name="sort_order" label="Sort order" type="number" value={member?.sort_order ?? 0} />
      </div>
      <MediaField name="portrait" label="Team photo" path={member?.photo_path} />
      <div className="grid gap-4 sm:grid-cols-2">{socials.map((name) => <TextField key={name} name={name} label={name === "x" ? "X URL" : name[0].toUpperCase() + name.slice(1) + " URL"} type="url" required={false} value={member?.socials[name]} />)}</div>
    </RecordForm>
  </section>;
}
export function AdminPeople({ admins, self }: { admins: Admin[]; self: string }) {
  const [editing, setEditing] = useState("");
  const [revision, reset] = useState(0);
  const person = admins.find(({ email }) => email === editing);
  const ownRecord = person?.email === self;
  function done() { setEditing(""); reset((value) => value + 1); }
  return <section className="space-y-4">
    <h2 className="text-2xl font-extrabold">Admin members</h2>
    <RecordPicker records={admins} value={editing} onChange={setEditing} label="Choose an admin member" getKey={(row) => row.email} getLabel={(row) => row.name + " (" + row.email + ")"} />
    {person && !ownRecord && <DeleteButton table="admins" id={person.email} name={person.name} onDone={done} />}
    <RecordForm key={editing + revision} onDone={done} onSave={async (form) => {
      const email = ownRecord ? self : readText(form, "email").toLowerCase();
      const name = readText(form, "name");
      if (!name || !z.string().email().safeParse(email).success) throw new Error("Enter a name and a valid Google account email.");
      await saveRecord("admins", { email, name, role: ownRecord ? "super_admin" : readText(form, "role") }, person?.email);
    }}>
      <h3 className="text-xl font-bold">{person ? "Edit admin member" : "Add admin member"}</h3>
      {ownRecord ? <p className="text-sm text-muted">{self} · Super admin</p> : <>
        <TextField name="email" label="Google account email" type="email" value={person?.email} />
        <Field label="Role"><select name="role" defaultValue={person?.role ?? "editor"}><option value="editor">Editor</option><option value="super_admin">Super admin</option></select></Field>
      </>}
      <TextField name="name" label="Name" value={person?.name} />
    </RecordForm>
  </section>;
}
