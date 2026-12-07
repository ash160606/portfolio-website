import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@portfolio/ui", "@portfolio/content", "@portfolio/tokens"],
  devIndicators: false,
  // The dev server blocks its own scripts for other hosts. Allow ngrok tunnels, for testing on a phone.
  allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok-free.dev", "*.ngrok.app"],
};

export default nextConfig;
