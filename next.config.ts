import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Native ONNX runtime + ichkil must stay external (never bundled by Turbopack).
  serverExternalPackages: [
    "ichkil",
    "onnxruntime-node",
    "onnxruntime-common",
  ],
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
