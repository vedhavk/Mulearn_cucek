"use client";
import "./globals.css";
export default function GlobalError({ reset }: { reset: () => void }) {
  return <html lang="en"><body className="p-8"><h1 className="text-3xl font-bold">Something went wrong</h1>
    <button className="mt-4 rounded-lg bg-brand px-4 py-3 text-white" onClick={reset}>Try again</button>
  </body></html>;
}
