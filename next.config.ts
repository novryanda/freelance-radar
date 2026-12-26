import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: {},
  // Pastikan freelance.db ikut di-bundle function (Vercel serverless tracing).
  outputFileTracingIncludes: {
    "/**": ["./data/freelance.db"],
  },
};

export default nextConfig;
