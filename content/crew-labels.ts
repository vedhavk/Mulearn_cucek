export const crewLabels: Readonly<Record<string, string>> = {
  "Campus Lead": "Captain",
  Enablers: "Boat Stewards",
  "IG Leads": "Stroke Leaders",
  Design: "Boat Designers",
  Media: "Shore Crew",
};

export function crewLabel(group: string) {
  return Object.hasOwn(crewLabels, group) ? crewLabels[group] : group;
}
