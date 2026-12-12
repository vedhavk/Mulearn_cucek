import { Houseboat, SnakeHull } from "./boats";
import { kuttanad } from "@/content/kuttanad";

function Palm({ x, y, scale }: { x: number; y: number; scale: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><g className="palm-sway">
    <path d="M-9 3Q3-62 13-103l8 1Q8-55 5 0Z" fill="#744630" />
    <path d="M17-102Q-13-131-53-100q39-11 70 0m0 0q-47-9-69 27 32-19 69-27m0 0q-17-47-52-47 33 22 52 47m0 0q10-43 52-39-24 10-52 39m0 0q53-22 74 17-30-20-74-17m0 0q34 3 48 43-21-24-48-43" fill="#244f38" />
    <circle cx="16" cy="-100" r="5" fill="#744630" />
  </g></g>;
}
export function Backwaters() {
  return <div className="backwater-scene relative isolate aspect-[6/5] overflow-hidden rounded-panel bg-[#f8d8a4]" data-scene>
    <svg viewBox="0 0 600 500" className="block size-full" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#f8d8a4" /><stop offset="1" stopColor="#fff4cf" /></linearGradient>
        <linearGradient id="water" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#4d8f82" /><stop offset="1" stopColor="#215b61" /></linearGradient>
      </defs>
      <rect width="600" height="500" fill="url(#sky)" />
      <g className="parallax-sky">
        <circle cx="442" cy="132" r="71" fill="#f5ae61" />
        <path d="M-15 199Q46 171 102 197q49 3 84 24 47-18 113 14 83-34 156-14 91-29 162 17v74H-15Z" fill="#9aa274" />
        <path d="M264 142q9-9 17 0m0 0q9-9 18 0m-70-22q9-8 17 0m0 0q9-8 17 0" fill="none" stroke="#744630" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g className="parallax-fields">
        <path d="M-20 251q128-69 319 6 93 13 326-19v106H-20Z" fill="#586d43" />
        <path d="M-20 276q100-62 226-20l93 22q143-2 325-19v98H-20Z" fill="#a5ab5d" />
        <path d="M-12 284q144-32 258 6 118 21 370-17M-13 303q141-31 254 5 121 20 370-17M-13 320q130-29 234 4" fill="none" stroke="#d6cc7b" strokeWidth="3" />
        <Palm x={85} y={284} scale={1.18} /><Palm x={135} y={270} scale={0.84} /><Palm x={520} y={269} scale={0.66} /><Palm x={552} y={272} scale={0.81} />
      </g>
      <path d="M-20 333q128-14 212 3 99 19 208 3 92-14 223 1v174H-20Z" fill="url(#water)" />
      <path d="M-10 385q65-14 117-2m79 25q45-8 87-2m90-47q43-7 67-2m53 99q65-11 125 1m-490 1q41-7 65 0" fill="none" stroke="#a0c5ac" strokeWidth="2" opacity=".68" strokeLinecap="round" />
      <path d="M0 449q56 8 84 48H0Z" fill="#324e3a" /><path d="M600 449q-61 8-86 52h86Z" fill="#324e3a" />
      <g transform="translate(291 335) scale(1.15)"><g className="houseboat-drift"><g data-houseboat-art className="houseboat-bob"><Houseboat /></g></g></g>
      <g transform="translate(33 409) scale(1.33)"><g className="snake-glide color-boat"><SnakeHull /></g></g>
      <g data-ripple-position className="pointer-ripple"><ellipse data-ripple-shape rx="24" ry="6" fill="none" stroke="#fdf0c8" strokeWidth="1.5" /></g>
    </svg>
    <button className="houseboat-trigger absolute left-[47%] top-[66%] h-[14%] w-[35%] rounded-xl focus-visible:outline-white"
      type="button" data-houseboat aria-label={kuttanad.houseboat} />
  </div>;
}
