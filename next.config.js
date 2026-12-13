/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Never serve a cached copy of a board/dashboard when navigating around —
  // the client router cache was showing stale backgrounds and elements.
  experimental: { staleTimes: { dynamic: 0, static: 0 } },
};

module.exports = nextConfig;
