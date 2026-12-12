import { SectionHeading } from "@/components/shared/layout";
import { checkpoints } from "@/content/journey";
import { kuttanad } from "@/content/kuttanad";
import { CourseMotion } from "./entry";
import { SnakeHull } from "./boats";

const paths = {
  wide: { viewBox: "0 0 1000 150", route: "M62 86C178 4 252 11 345 68S492 139 567 73 741 0 823 54s85 50 120 33", dots: [[62, 86], [340, 65], [624, 34], [943, 87]] },
  narrow: { viewBox: "0 0 90 520", route: "M33 42Q72 92 43 145T42 245 49 339 43 440l-9 39", dots: [[33, 42], [44, 177], [51, 315], [34, 479]] },
};

export function Course() {
  return <section id="backwater-course">
    <SectionHeading title={kuttanad.course} description={kuttanad.courseIntro} />
    <div className="river-course relative">
      {Object.entries(paths).map(([key, { viewBox, route, dots }]) => <svg key={key} viewBox={viewBox} preserveAspectRatio={key === "narrow" ? "none" : "xMidYMid meet"}
        className={key === "wide" ? "hidden w-full sm:block" : "absolute inset-y-0 left-0 h-full w-16 sm:hidden"} aria-hidden="true">
        <path data-river-path d={route} fill="none" stroke="#a8d2bd" strokeWidth={key === "wide" ? 38 : 37} strokeLinecap="round" />
        <path d={route} fill="none" stroke="#fcf4d6" strokeWidth="2" strokeDasharray="3 10" strokeLinecap="round" />
        {dots.map(([x, y]) => <circle key={x + "-" + y} cx={x} cy={y} r="8" fill="#69472d" stroke="#f7db9c" strokeWidth="2" />)}
        <g data-river-marker transform={`translate(${dots[0][0]} ${dots[0][1]})`} className="color-boat">
          {key === "wide" ? <g transform="translate(-29 -16) scale(.42)"><SnakeHull /></g> :
            <g transform="rotate(90) translate(-25 -11) scale(.36)"><SnakeHull /></g>}
        </g>
      </svg>)}
      <ol className="grid gap-4 pl-20 sm:grid-cols-2 sm:pl-0 lg:grid-cols-4">
        {checkpoints.map(({ title, text }, index) => <li key={title} data-checkpoint className="rounded-panel border border-line bg-white p-4">
          <span className="mb-2 grid size-8 place-items-center rounded-full bg-kuttanad-sunset font-extrabold text-ink">{index + 1}</span>
          <h3 className="font-extrabold">{title}</h3><p className="mt-1 text-sm text-muted">{text}</p>
        </li>)}
      </ol>
    </div>
    <CourseMotion />
  </section>;
}
