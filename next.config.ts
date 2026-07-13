import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the Next.js dev tools floating indicator button.
  devIndicators: false,
  // Self-contained server bundle (.next/standalone) for the prod Docker image.
  output: "standalone",
};

export default nextConfig;
