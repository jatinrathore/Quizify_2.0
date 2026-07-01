import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["bcrypt"],
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
