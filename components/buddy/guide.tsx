"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import { buddy, buddyContext } from "@/content/buddy";
import { JoinButton } from "@/components/shared/layout";
import { BuddyMascot } from "./mascot";

export function BuddyGuide() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(true);
  const guidance = buddyContext(path);

  if (path === "/admin" || path.startsWith("/admin/")) return null;

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return <aside className="buddy-dock" aria-label={buddy.name}>
    {!open && hint && path === "/home" && <div className="buddy-tip">
      <p>{buddy.welcome}</p>
      <button type="button" onClick={() => { setHint(false); trigger.current?.focus({ preventScroll: true }); }}
        aria-label="Dismiss Buddy welcome" className="buddy-tip-close"><X size={14} aria-hidden="true" /></button>
    </div>}
    <button ref={trigger} type="button" aria-label={buddy.open} aria-haspopup="dialog" aria-controls="mulearn-buddy"
      aria-expanded={open} className="buddy-launch" onClick={() => {
        dialog.current?.showModal();
        setHint(false);
        setOpen(true);
      }}>
      <BuddyMascot className="size-full" />
    </button>
    <dialog ref={dialog} onClose={close} id="mulearn-buddy" aria-labelledby="buddy-heading" aria-describedby="buddy-guidance" className="buddy-dialog">
      <div className="buddy-panel-top">
        <BuddyMascot className="size-20 shrink-0" />
        <div className="min-w-0"><p className="text-sm font-bold text-kuttanad-forest">{buddy.name}</p>
          <h2 id="buddy-heading" className="text-xl font-black">{buddy.title}</h2></div>
        <button type="button" aria-label={buddy.close} onClick={() => dialog.current?.close()} className="ml-auto grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white">
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <p id="buddy-guidance" className="buddy-message">{guidance.text}</p>
      <div className="grid gap-1">
        <Link href={guidance.route} className="buddy-link" onClick={() => dialog.current?.close()}>{guidance.label}<ArrowUpRight size={16} aria-hidden="true" /></Link>
        {guidance.route !== "/events" && <Link href="/events" className="buddy-link" onClick={() => dialog.current?.close()}>{buddy.events}<ArrowUpRight size={16} aria-hidden="true" /></Link>}
        {guidance.route !== "/contact" && <Link href="/contact" className="buddy-link" onClick={() => dialog.current?.close()}>{buddy.contact}<ArrowUpRight size={16} aria-hidden="true" /></Link>}
      </div>
      <div className="mt-4"><JoinButton /></div>
    </dialog>
  </aside>;
}
