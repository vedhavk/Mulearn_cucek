"use client";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState } from "react";

export function Gallery({ photos }: { photos: { id: string; src: string; alt: string }[] }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = photos[index];
  function move(step: number) { setIndex((active) => (active + step + photos.length) % photos.length); }
  return <>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{photos.map((photo, position) => <button key={photo.id} type="button"
      className="relative aspect-video overflow-hidden rounded-xl bg-lavender" aria-label={"Enlarge photo: " + photo.alt}
      onClick={(event) => { trigger.current = event.currentTarget; setIndex(position); dialog.current?.showModal(); }}>
      <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 45vw, 340px" className="object-cover" />
    </button>)}</div>
    <dialog ref={dialog} aria-label="Event photo viewer" className="max-h-[90dvh] w-[min(95vw,900px)] max-w-none rounded-panel bg-white p-4 text-ink backdrop:bg-ink/80"
      onClose={() => trigger.current?.focus()} onKeyDown={(event) => {
        if (photos.length < 2) return;
        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
      }}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p role="status">Photo {index + 1} of {photos.length}</p>
        <button type="button" aria-label="Close photo viewer" className="grid size-11 place-items-center rounded-pill border border-line" onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
      </div>
      {current && <figure><div className="relative h-[50dvh] bg-paper"><Image src={current.src} alt={current.alt} fill sizes="(max-width: 950px) 90vw, 870px" className="object-contain" /></div>
        <figcaption className="mt-2 text-muted">{current.alt}</figcaption></figure>}
      {photos.length > 1 && <div className="mt-3 flex justify-between">
        <button type="button" aria-label="Previous photo" className="grid size-11 place-items-center rounded-pill border border-line" onClick={() => move(-1)}><ChevronLeft aria-hidden="true" /></button>
        <button type="button" aria-label="Next photo" className="grid size-11 place-items-center rounded-pill border border-line" onClick={() => move(1)}><ChevronRight aria-hidden="true" /></button>
      </div>}
    </dialog>
  </>;
}
