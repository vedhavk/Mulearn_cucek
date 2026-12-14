import type { ChapterEvent } from "@/lib/data/types";

const themes = [
  ["hackathon", /hack[ -]?athon|codefest|hack[- ]day/i, "#DCE5F4"],
  ["design", /ui[\s/–_-]*ux|\bui\b|\bux\b|figma|graphic design|design thinking/i, "#F5E2AB"],
  ["security", /cyber[\s-]*security|ethical hacking|capture the flag|\bctf\b|cyber[\s-]*defen[cs]e/i, "#D5E4CC"],
  ["ai", /\b(ai|ml|llm|genai)\b|artificial intelligence|machine learning|deep learning|robotics/i, "#DCE5F4"],
  ["dsa", /\bdsa\b|data structures?|algorithms?|competitive programming/i, "#F3E7B9"],
  ["web", /web[\s-]*(dev|design)|front[\s-]*end|back[\s-]*end|full[\s-]*stack|\breact\b|javascript/i, "#DCE5F4"],
  ["peer", /peer[\s-]*learning|learning[\s-]*circle|study[\s-]*(group|session)|book[\s-]*club/i, "#D5E4CC"],
] as const;

type Theme = (typeof themes)[number][0] | "community";
const navy = "#172D60";
const forest = "#103C24";
const yellow = "#F9D82F";
const ivory = "#F8F6EF";
const blue = "#456FF6";

function Student({ x, y, scale = 1, shirt, skin = "#BD7952", bun = false }: {
  x: number; y: number; scale?: number; shirt: string; skin?: string; bun?: boolean;
}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <g className="race-banner-character" stroke={navy} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-43 52Q-44 24-20 16L20 15Q44 25 43 53Z" fill={shirt} />
      <path d="M-10 9v14q10 12 20-1V9" fill={skin} />
      {bun && <path d="M-20-35q-18-28 2-28 20-2 19 21" fill={navy} />}
      <path d="M-27-19q-8-9-11-1-4 10 11 15M28-19q9-7 11 2 1 8-11 12" fill={skin} />
      <path d="M-28-25q1-29 30-27 30 1 29 31Q29 16 3 17-27 16-28-25Z" fill={skin} />
      <path d="M-28-13q-11-24 5-34 7-14 25-10 27-4 31 23l-1 14q-12-3-20-17-15 15-39 15Z" fill={navy} />
      <path d="M-13-13v2m23-2v2m-18 9q8 8 16 0" fill="none" />
      <path d="M-25 42l-12-4m61 4 12-4" stroke={ivory} strokeWidth="4" />
    </g>
  </g>;
}

function Laptop({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="m-42-19 73 0 10 40h-76zM-35 21h88l-8 8h-87z" fill={navy} />
    <path d="m-10-6-8 7 9 7m16-14 9 7-8 7" fill="none" stroke={ivory} strokeWidth="2.5" />
  </g>;
}

function StudyProp({ theme }: { theme: Theme }) {
  switch (theme) {
    case "web": return <Laptop x={0} y={0} />;
    case "hackathon": return <><Laptop x={-57} y={5} scale={0.75} /><Laptop x={46} y={5} scale={0.78} /></>;
    case "community":
    case "peer": return <g>
      <path d="M0-15q-20-12-44-6l4 39q24-4 40 8 20-14 40-8l4-39Q19-27 0-15Z" fill={ivory} />
      <path d="M0-15v39m-30-36q13 0 22 6m-21 3q10 0 21 6m18-9q11-5 22-6M10 3q10-5 21-6" fill="none" />
    </g>;
    case "design": return <g>
      <path d="M-45 9q-6-26 26-33 28-3 40 16 11 19-15 23-13-3-14 8-13 17-37-14Z" fill={ivory} />
      <circle cx="-30" cy="-4" r="4" fill={blue} /><circle cx="-17" cy="-13" r="4" fill={forest} /><circle cx="-1" cy="-12" r="4" fill={yellow} />
      <path d="m20 23 26-48 5 3-24 50Z" fill={yellow} /><path d="M45-24q-3-13 13-15 0 15-7 17Z" fill={blue} />
    </g>;
    case "security": return <g>
      <path d="M0-34q14 10 33 10v22q-2 18-33 32-30-14-33-32v-22Q-14-24 0-34Z" fill={forest} />
      <path d="m-14-1 10 10 19-20" fill="none" stroke={yellow} strokeWidth="6" />
    </g>;
    case "ai": return <g transform="translate(10 -6)">
      <path d="M0-18v-14m-30 47-10 6m70-6 10 6" fill="none" /><circle cy="-34" r="5" fill={yellow} />
      <rect x="-30" y="-19" width="60" height="42" rx="13" fill={ivory} />
      <rect x="-21" y="-11" width="42" height="25" rx="8" fill={blue} />
      <path d="M-10-1v3m20-3v3m-14 5q4 4 8 0" fill="none" stroke={ivory} />
    </g>;
    case "dsa": return <g>
      <path d="M-43-15h17q-4-10 4-12 10-1 8 12H4v13q-11-4-12 5-1 10 12 7v14h-47Z" fill={yellow} />
      <path d="M20-21h15q-3-10 5-11 9 0 7 11h14v16q-10-3-11 5-1 8 11 6v13H21V4q9 1 9-6-1-8-10-5Z" fill={blue} />
    </g>;
  }
}

export function RaceBanner({ event }: { event: ChapterEvent }) {
  const match = [event.title, event.slug.replace(/-/g, " "), event.description]
    .map((text) => themes.find(([, pattern]) => pattern.test(text))).find(Boolean);
  const theme = match?.[0] ?? "community";
  return <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"
    data-event-illustration={theme} className="absolute inset-0 h-full w-full">
    <path d="M0 0h320v180H0Z" fill={match?.[2] ?? "#D5E4CC"} />
    <circle cx="253" cy="51" r="28" fill={yellow} opacity=".72" />
    <path d="M0 126Q51 84 105 115t85 3q79-42 130-11v73H0Z" fill="#A9BF90" />
    <path d="M0 144q50-17 92 1 67 23 127-4 61-24 101-4v43H0Z" fill="#A8BFE9" />
    <path d="M8 158q19-6 35 0m233-4q20-5 34 0M7 169q42-5 78 0m147 1q31-7 61-2" fill="none" stroke={ivory} strokeWidth="2" strokeLinecap="round" />
    <path d="M26 127q9-41 5-70m-2 73q1-44 23-68M33 63Q11 44 1 60q17 0 32 3m0 0q15-25 37-10-21 1-37 10m0 0q19-1 30 15-21-11-30-15m0 0Q13 66 9 82q12-13 24-19M286 147q5-21 17-30m-17 30q-2-20 6-34m-6 34q-6-14-13-18" fill="none" stroke={forest} strokeWidth="3" strokeLinecap="round" opacity=".8" />
    {theme === "community" ? <>
      <Student x={101} y={100} scale={0.78} shirt={forest} bun />
      <Student x={216} y={100} scale={0.78} shirt={blue} skin="#DF9B68" />
      <Student x={156} y={104} scale={0.94} shirt={yellow} skin="#9F6046" />
    </> : theme === "hackathon" ? <>
      <Student x={111} y={99} scale={0.9} shirt={forest} skin="#DF9B68" bun />
      <Student x={206} y={99} scale={0.9} shirt={blue} />
    </> : <Student x={153} y={96} shirt={theme === "security" || theme === "peer" ? blue : forest}
      skin={theme === "design" || theme === "ai" ? "#DF9B68" : "#BD7952"} bun={theme === "design" || theme === "peer" || theme === "web"} />}
    <g transform="translate(162 137)" stroke={navy} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <g className="race-banner-character"><StudyProp theme={theme} /></g>
    </g>
    {(theme === "peer" || theme === "community" || theme === "web") && <g transform="translate(250 143)">
      <path d="M-15 8q3 13 18 9 10-2 11-11l-9 4Q-4 4-15 8Z" fill={ivory} />
      <circle cx="8" cy="5" r="7" fill={ivory} />
      <path d="m14 4 7 3-7 2" fill={yellow} /><circle cx="10" cy="3" r="1.2" fill={navy} />
      <path d="M-17 19q9 4 18 1m4 1q9 1 15-2" fill="none" stroke={ivory} strokeLinecap="round" />
    </g>}
  </svg>;
}
