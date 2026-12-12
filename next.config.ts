import type { NextConfig } from "next";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const media = url ? new URL("/storage/v1/object/public/media/**", url) : null;
const config: NextConfig = {
  images: { remotePatterns: media ? [media] : [] },
  experimental: { cpus: 2 },
};
export default config;
