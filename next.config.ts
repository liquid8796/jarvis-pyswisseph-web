import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sweph-wasm is loaded natively by Node at runtime (it reads its own .wasm
  // from disk); keep it out of the webpack bundle and make sure Vercel's file
  // tracer ships the wasm binary with the /api/chart function.
  serverExternalPackages: ["sweph-wasm"],
  outputFileTracingIncludes: {
    "/api/chart": ["./node_modules/sweph-wasm/dist/wasm/swisseph.wasm"],
  },
};

export default nextConfig;
