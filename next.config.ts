import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The board is text and hairlines; nothing here needs the image pipeline.
  images: { unoptimized: true },
};

export default nextConfig;
