import Image from "next/image";
import { BookOpen, BrainCircuit, CloudCog, CodeXml, Lightbulb, Network, Radio, ShieldCheck, Smartphone, UsersRound } from "lucide-react";
import { DuckIcon } from "@/components/journey/duck-icon";
import { EmptyState } from "@/components/shared/layout";
import { crewSnapshotDate } from "@/content/interest-groups";
import { getCampusCrews } from "@/lib/data/campus-crews";

const studio = [
  { domain: /dev\s*ops|cloud/, Icon: CloudCog, plumage: "#F9D82F", prop: "#172D60" },
  { domain: /entrepreneur|startup/, Icon: Lightbulb, plumage: "#F8F6EF", prop: "#34783E" },
  { domain: /cyber|security/, Icon: ShieldCheck, plumage: "#F9D82F", prop: "#103C24" },
  { domain: /mobile|android|ios/, Icon: Smartphone, plumage: "#F8F6EF", prop: "#456FF6" },
  { domain: /\bai\b|artificial intelligence/, Icon: BrainCircuit, plumage: "#F9D82F", prop: "#456FF6" },
  { domain: /\bdsa\b|data structure|algorithm/, Icon: Network, plumage: "#F8F6EF", prop: "#172D60" },
  { domain: /web|frontend/, Icon: CodeXml, plumage: "#F9D82F", prop: "#34783E" },
  { domain: /\biot\b|robot|internet of things/, Icon: Radio, plumage: "#F8F6EF", prop: "#103C24" },
];

function CrewDuck({ name }: { name: string }) {
  const { Icon, plumage, prop } = studio.find(({ domain }) => domain.test(name.toLowerCase()))
    ?? { Icon: BookOpen, plumage: "#F9D82F", prop: "#172D60" };
  return <DuckIcon className="w-44 max-w-full" plumage={plumage} accessory={
    <g transform="translate(53 18) rotate(-8 13 12)">
      <rect width="26" height="24" rx="5" fill={prop} stroke="#F8F6EF" strokeWidth="1.5" />
      <Icon x={5} y={4} width={16} height={16} color="#F8F6EF" strokeWidth={2} />
    </g>
  } />;
}

export function CrewsLoading() {
  return <div role="status">
    <span className="sr-only">Loading campus interest groups</span>
    <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((id) => <div key={id} className="h-52 rounded-panel border border-line bg-paper motion-safe:animate-pulse" />)}
    </div>
  </div>;
}

export async function CampusCrews() {
  const { groups, source } = await getCampusCrews();
  if (!groups.length) return <EmptyState title="No active campus crews yet" />;
  return <>
    {source !== "live" && <p className="mb-4 text-sm text-muted">
      {source === "error" && "Live updates are temporarily unavailable. "}
      Campus Dashboard snapshot · {crewSnapshotDate}
    </p>}
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map(({ name, description, memberCount, icon, lead, mentor }) => <li
        key={name}
        className="crew-card flex flex-col overflow-hidden rounded-panel border border-kuttanad-forest/20 bg-paper"
      >
        <div className="relative flex min-h-24 items-end justify-center border-b border-kuttanad-forest/20 bg-mu-yellow/30 px-3 pb-2">
          <CrewDuck name={name} />
          {icon && <Image src={icon} alt="" width={32} height={32} unoptimized className="absolute right-3 top-3 h-8 w-8 rounded-md object-contain" />}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="break-words text-lg font-extrabold text-kuttanad-forest">{name}</h3>
          {description && <p className="mt-2 break-words text-sm leading-relaxed text-ink">{description}</p>}
          {(lead || mentor) && <div className="mt-3 text-sm text-ink">
            {lead && <p>IG lead · {lead}</p>}{mentor && <p>Mentor · {mentor}</p>}
          </div>}
          {memberCount !== undefined && <div className="mt-auto pt-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-mu-blue/10 px-3 py-1 text-sm font-semibold text-kuttanad-forest">
              <UsersRound size={15} aria-hidden="true" />
              {memberCount.toLocaleString("en-IN")} campus {memberCount === 1 ? "member" : "members"}
            </span>
          </div>}
        </div>
      </li>)}
    </ul>
  </>;
}

