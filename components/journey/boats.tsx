export function SnakeHull() {
  return <>
    <path d="M4 26c22 6 43 7 100 4 11-.6 20-3 32-14-4 13-13 20-23 23H25C15 38 8 34 4 26Z" fill="currentColor" />
    <path d="M12 31c38 5 74 5 108 1" fill="none" stroke="#f6c474" strokeWidth="2" />
    {[31, 50, 69, 88, 107].map((x) => <circle key={x} cx={x} cy="24" r="3" fill="#542a20" />)}
  </>;
}
export function SnakeBoat({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 140 48" aria-hidden="true" className={className}>
    <SnakeHull />
    {[33, 52, 71, 90, 109].map((x) => <path key={x} className="boat-oar" d={`M${x} 28l-10 16m0 0-3 2`} fill="none" stroke="#5d3828" strokeWidth="2.5" strokeLinecap="round" />)}
  </svg>;
}
export function Houseboat() {
  return <>
    <path d="M4 42q12 7 32 7h107q15-2 20-12-21 5-36 5Z" fill="#663829" />
    <path d="M19 39V28c0-13 13-18 25-18h77c13 0 22 9 23 20v9Z" fill="#d98c51" stroke="#653829" strokeWidth="3" />
    <path d="M13 28C19 12 28 5 43 5h78q20 0 29 22l-10 1q-7-15-20-15H42q-12 0-19 15Z" fill="#f6c474" />
    {[31, 56, 81, 106].map((x) => <rect key={x} x={x} y="24" width="14" height="11" rx="2" fill="#3e4c48" />)}
    <path d="M18 43h125M141 33l14-1" stroke="#ffe0a0" strokeWidth="2" strokeLinecap="round" />
  </>;
}
