import { Houseboat } from "./boats";
import { LearningBoat } from "./learning-boat";
import { kuttanad } from "@/content/kuttanad";

function Palm({ x, y, scale }: { x: number; y: number; scale: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><g className="palm-sway">
    <path d="M-10 4Q-5-49 15-111l8 2Q8-47 7 4Z" fill="#663625" />
    <path d="M-6-10 7-15m-10-11 14-6m-9-11 14-6m-9-12 14-7m-8-12 13-6" fill="none" stroke="#DB8954" strokeWidth="2" opacity=".7" />
    <path d="M20-107Q-19-147-66-104q48-15 86-3m0 0q-55-14-75 33 34-24 75-33m0 0q-12-48-58-52 35 21 58 52m0 0q11-53 62-45-29 9-62 45m0 0q61-26 87 19-37-21-87-19m0 0q42 4 56 48-25-25-56-48" fill="#103C24" />
    <path d="M21-108q-19-37-47-45m47 45q23-28 51-36m-51 36q42-23 77 9m-77-9q-42-16-75 3" fill="none" stroke="#81983E" strokeWidth="1.6" />
    <circle cx="20" cy="-104" r="6" fill="#C65B2D" /><circle cx="28" cy="-104" r="4" fill="#ED831E" />
  </g></g>;
}

export function Backwaters({ interactive }: { interactive: boolean }) {
  return <div className={"backwater-scene" + (interactive ? "" : " scene-still")}
    data-scene={interactive ? "" : undefined}>
    <svg viewBox="0 0 1200 560" preserveAspectRatio="none" className="block size-full" role="img" aria-label="Students sharing books and a laptop in a traditional boat on the Kuttanad backwaters at sunset." focusable="false">
      <defs>
        <linearGradient id="sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#ED831E" /><stop offset=".95" stopColor="#F9D82F" /></linearGradient>
        <linearGradient id="water" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#34783E" /><stop offset="1" stopColor="#103C24" /></linearGradient>
        <pattern id="field-stitch" width="23" height="15" patternUnits="userSpaceOnUse">
          <path d="m9 12 2-7m0 7 4-6m-5 6-4-3" stroke="#F9D82F" strokeWidth="1.1" opacity=".55" fill="none" />
        </pattern>
        <pattern id="woven-edge" width="24" height="18" patternUnits="userSpaceOnUse"><path d="m0 9 12-8 12 8-12 8Z" fill="none" stroke="#F9D82F" strokeWidth="1.5" /><circle cx="12" cy="9" r="2" fill="#ED831E" /></pattern>
        <pattern id="scene-grain" width="29" height="23" patternUnits="userSpaceOnUse"><path d="M2 4h1m9 10h1m12-5h1m-5 12h1M5 18h1" stroke="#F8F6EF" strokeWidth="1.2" opacity=".24" strokeLinecap="round" /></pattern>
      </defs>
      <rect width="1200" height="560" fill="url(#sky)" />
      <g className="parallax-sky">
        <circle cx="875" cy="142" r="94" fill="none" stroke="#F8F6EF" strokeWidth="2" opacity=".65" />
        <circle cx="875" cy="142" r="86" fill="#FFE670" />
        <path transform="scale(2 1)" d="M-15 205Q46 171 102 197q49 3 84 24 47-18 113 14 83-34 156-14 91-29 162 17v74H-15Z" fill="#B67845" />
        <g transform="translate(630 76)" fill="none" stroke="#472F29" strokeWidth="2.7" strokeLinecap="round">
          <g className="hero-birds"><path d="M0 44q9-9 17 0m0 0q9-9 18 0m17-22q9-8 17 0m0 0q9-8 17 0m31 4q7-7 14 0m0 0q7-7 14 0" /></g>
        </g>
        <path transform="translate(600 34)" d="M31 63h93m-65 12h85m363 51h58m-44 11h43M27 103h35" stroke="#F8F6EF" strokeWidth="2" opacity=".55" strokeLinecap="round" />
      </g>
      <g className="parallax-fields"><g transform="scale(2 1)">
        <path d="M-20 251q128-69 319 6 93 13 326-19v106H-20Z" fill="#376139" />
        <path d="M-20 277q100-60 226-23l93 24q143-2 325-19v98H-20Z" fill="#749348" />
        <path d="M-20 279q100-59 226-23l93 24q143-2 325-19v95H-20Z" fill="url(#field-stitch)" />
        <path d="M-12 280q144-32 258 6 118 21 370-17M-13 301q141-31 254 5 121 20 370-17M-13 321q130-29 234 4" fill="none" stroke="#E4C866" strokeWidth="3" />
        <path d="M184 313v-32m-8 1 8-7 9 8m-15 7 6-3 6 3" stroke="#603923" strokeWidth="2" fill="none" />
        </g>
        <Palm x={560} y={291} scale={1.45} /><Palm x={642} y={277} scale={.8} />
        <Palm x={1102} y={276} scale={.93} /><Palm x={1160} y={286} scale={1.2} />
      </g>
      <path d="M-20 333q128-21 292-4 142 24 302 7 158-15 305-4 144 10 341-8v250H-20Z" fill="url(#water)" />
      <path d="M779 341q105-9 232 2l-91 34h-68Z" fill="#F5CA69" opacity=".18" />
      <path d="M818 357q40-4 103 0m-68 11q23-3 51 0" stroke="#F5CA69" strokeWidth="2" fill="none" opacity=".5" strokeLinecap="round" />
      <path d="M50 391q65-14 117-2m80 40q45-8 87-2m80-59q45-8 86-3m17 111q65-11 125 1m430-58q37-7 76 0m-484 104q41-7 65 0"
        fill="none" stroke="#D0D79A" strokeWidth="2" opacity=".54" strokeLinecap="round" />
      <path d="M-5 474q83 2 197 86H0Zm1205-19q-58 20-92 105h92Z" fill="#233C34" />
      <path d="M1159 509q-16-22-26-6 1 8 26 6m9-15q-12-21-23-10 2 7 23 10" fill="#ECA434" />
      <g transform="translate(876 331) scale(.66)"><g className="houseboat-drift"><g data-houseboat-art className="houseboat-bob"><Houseboat /></g></g></g>
      <g className="hero-ripples" fill="none" stroke="#E9D7A0" strokeWidth="2.3" strokeLinecap="round" opacity=".7">
        <path d="M752 521q84 18 179 11m57-2q110-9 162-25m-368 36q75 11 139 5m46-1q60-4 106-14" />
      </g>
      <g className="hero-learning-boat"><LearningBoat /></g>
      <g data-ripple-position className="pointer-ripple"><ellipse data-ripple-shape rx="24" ry="6" fill="none" stroke="#fdf0c8" strokeWidth="1.5" /></g>
      <rect width="1200" height="560" fill="url(#scene-grain)" pointerEvents="none" />
      <path d="M0 544h1200v16H0Z" fill="#103C24" /><path d="M0 545h1200v14H0Z" fill="url(#woven-edge)" opacity=".82" />
    </svg>
    {interactive && <button className="houseboat-trigger absolute left-[72.5%] top-[58%] h-[8%] w-[10%] rounded-xl focus-visible:outline-white"
      type="button" data-houseboat aria-label={kuttanad.houseboat} />}
  </div>;
}
