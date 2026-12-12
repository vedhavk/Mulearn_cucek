import type { NextConfig } from "next";
import { gamesEnabled } from "./lib/journey/flag";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const media = url ? new URL("/storage/v1/object/public/media/**", url) : null;
const config: NextConfig = {
  images: { remotePatterns: media ? [media] : [] },
  async redirects() {
    return gamesEnabled ? [] : [{ source: "/play/:path*", destination: "/", permanent: false }];
  },
  experimental: { cpus: 2 },
};
export default config;
