import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { gamesEnabled } from "./lib/journey/flag";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const media = url ? new URL("/storage/v1/object/public/media/**", url) : null;
const config: NextConfig = {
  images: { remotePatterns: media ? [media] : [] },
  async redirects() {
    return [
      { source: "/welcome", destination: "/", permanent: true },
      ...(gamesEnabled ? [] : [{ source: "/play/:path*", destination: "/home", permanent: false }]),
    ];
  },
  experimental: { cpus: 2 },
};
export default function nextConfig(phase: string): NextConfig {
  return phase === PHASE_DEVELOPMENT_SERVER ? { ...config, distDir: ".next-dev" } : config;
}
