export function BuddyMascot({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 108 108" aria-hidden="true" focusable="false">
    <g className="buddy-float">
      <path d="M31 82c-12 4-15 9-13 12 3 4 14 1 24-4m24-8c12 4 15 9 13 12-3 4-14 1-24-4" fill="#172D60" />
      <g className="buddy-wave">
        <path d="M72 69c12-1 17-7 18-19" stroke="#172D60" strokeWidth="12" strokeLinecap="round" />
        <path d="M72 69c12-1 17-7 18-19" stroke="#456FF6" strokeWidth="7" strokeLinecap="round" />
        <path d="M87 51c-4-4-3-9 0-9 1 0 2 2 3 4l2-7c2-3 5-1 4 2l-1 9c-1 5-5 6-8 1Z" fill="#456FF6" stroke="#172D60" strokeWidth="2" />
      </g>
      <path d="M27 61C8 64 8 78 21 78l10-4" stroke="#172D60" strokeWidth="3" fill="#456FF6" strokeLinecap="round" />
      <path d="M49 33C30 33 17 48 20 67c2 17 12 26 31 26 20 0 30-10 31-26 2-19-13-34-33-34Z" fill="#456FF6" stroke="#172D60" strokeWidth="3" />
      <path d="M28 69c6 18 33 20 46 4-6 13-15 17-23 17-13 0-20-7-23-21Z" fill="#284AAE" />
      <path d="M34 71c10 10 26 10 37 0l-7 13-10 2-4-6-8 4Z" fill="#ED831E" stroke="#172D60" strokeWidth="1.7" />
      <path d="m54 85 7 10 3-11" fill="#F9D82F" stroke="#172D60" strokeWidth="1.7" />
      <g className="buddy-eyes" fill="#172D60">
        <ellipse cx="40" cy="59" rx="3.4" ry="4.8" /><ellipse cx="61" cy="59" rx="3.4" ry="4.8" />
        <circle cx="39" cy="57.6" r="1" fill="#F8F6EF" /><circle cx="60" cy="57.6" r="1" fill="#F8F6EF" />
      </g>
      <path d="M45 68q6 6 12 0" stroke="#172D60" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M28 63h5m34 0h5" stroke="#F9D82F" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M13 43Q29 23 47 12q4-3 8 0l32 29c7 8-21 13-38 13-21 0-42-4-36-11Z" fill="#F9D82F" stroke="#172D60" strokeWidth="3" />
      <path d="M13 43q33 9 74-2c7 8-21 13-38 13-21 0-42-4-36-11Z" fill="#C65B2D" stroke="#172D60" strokeWidth="2" />
      <path d="M25 44 49 14 34 46m13 1 4-31 7 30m11-2L54 17l23 25M24 37q21 4 49-2M34 29q15 1 29-2M42 21h14" stroke="#98501F" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M49 11q1-5 6-4" stroke="#103C24" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  </svg>;
}
