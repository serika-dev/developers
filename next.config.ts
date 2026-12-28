import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Addresses from before the docs moved out from behind the sign-in.
  async redirects() {
    return [
      { source: "/docs", destination: "/docs/quickstart", permanent: false },
      { source: "/dashboard/docs", destination: "/docs/quickstart", permanent: true },
      { source: "/dashboard/examples", destination: "/docs/quickstart", permanent: true },
      { source: "/dashboard/profile", destination: "/dashboard", permanent: true },
    ];
  },
};

export default nextConfig;
