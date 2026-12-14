import type { ReactNode } from "react";

export function DuckIcon({ className, accessory, plumage = "#F9D82F" }: {
  className?: string;
  accessory?: ReactNode;
  plumage?: string;
}) {
  return (
    <svg viewBox="0 0 140 48" aria-hidden="true" focusable="false" className={className}>
      <path d="M28 42q10 3 20 0m8 3q12 3 24 0m10-2q11 3 22 0" fill="none" stroke="#456FF6" strokeWidth="2" strokeLinecap="round" />
      <g className="crew-duck">
        <path d="M34 22q10 3 17 1l15-2q10-2 16 2l17-6 3 9q-4 13-19 14H56q-14 0-22-18Z" fill={plumage} />
        <path d="M34 22q10 3 17 1l-5 9q-7-3-12-10Z" fill="#34783E" />
        <path d="M58 29q14-5 25 0-5 9-15 8-7 0-10-8Z" fill="#34783E" />
        <path d="m100 15 14 3q3 1 0 4l-14 2Z" fill="#C65B2D" />
        <circle cx="91" cy="16" r="13" fill={plumage} />
        <circle cx="95" cy="13.5" r="2" fill="#172D60" />
        <path d="M90 20h4" fill="none" stroke="#C65B2D" strokeWidth="2" strokeLinecap="round" />
        {accessory}
      </g>
    </svg>
  );
}
