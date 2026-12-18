import type { NextConfig } from "next";

/**
 * The browser talks to the API through this app's own origin (/api/v1/*), and Next.js
 * forwards those requests to the Express server. Session cookies are therefore
 * first-party on the client domain, which keeps them working in browsers that block
 * third-party cookies and lets proxy.ts see the session on page reloads.
 *
 * API_PROXY_TARGET is server-side only (not exposed to the browser); it is read at build
 * time, so set it in the hosting platform's build environment.
 */
const apiProxyTarget = (process.env.API_PROXY_TARGET ?? "http://localhost:5000").replace(
  /\/+$/,
  "",
);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiProxyTarget}/api/v1/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
