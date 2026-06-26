import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
  // The homepage is the static cinematic site under public/index.html
  // (Three.js + Leaflet + vanilla ESM). Serve it at the root path while the
  // React app keeps owning /app and the API routes.
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/index.html" }],
    }
  },
}

export default nextConfig
