import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // GitHub Codespaces forwards ports through a proxy that rewrites the
      // Origin header to the forwarded *.app.github.dev domain while the
      // request's x-forwarded-host stays localhost, which trips Next's
      // Server Actions CSRF origin check. Allow both explicitly.
      allowedOrigins: ["**.app.github.dev", "localhost:3000"],
    },
  },
};

export default nextConfig;
