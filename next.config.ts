import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // situs statis, siap untuk Cloudflare
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
