import Image from "next/image";
import { SnakeBoat } from "@/components/journey/boats";
import { Card } from "@/components/ui/card";
import type { ExecomMember } from "@/lib/data/execom";

export function ExecomHeader({ title, level }: { title: string; level: 1 | 2 }) {
  const Heading = level === 1 ? "h1" : "h2";
  return <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-kuttanad-paddy/25 pb-4">
    <Heading className="text-heading font-extrabold text-kuttanad-forest">{title}</Heading>
    <SnakeBoat className="color-boat w-24 shrink-0 sm:w-32" />
  </header>;
}

export function ExecomGrid({ members }: { members: ExecomMember[] }) {
  return <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-4">
    {members.map(({ id, name, role, photoUrl }) => <li key={id}>
      <Card className="relative flex h-full flex-col items-start gap-3 overflow-hidden border-t-2 border-t-kuttanad-paddy bg-white p-5">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#d4ede1] to-transparent" />
        {photoUrl && <Image
          src={photoUrl}
          alt=""
          width={88}
          height={88}
          unoptimized
          referrerPolicy="no-referrer"
          className="relative size-[88px] rounded-2xl border-2 border-white object-cover shadow-sm"
        />}
        <div className="relative min-w-0">
          <h3 className="text-lg font-extrabold text-kuttanad-forest">{name}</h3>
          <p className="text-sm text-muted">{role}</p>
        </div>
      </Card>
    </li>)}
  </ul>;
}
