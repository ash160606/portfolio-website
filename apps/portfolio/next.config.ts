import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@portfolio/ui", "@portfolio/content", "@portfolio/tokens"],
  devIndicators: false,
};

export default nextConfig;
