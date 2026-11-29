/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Enables src/instrumentation.ts (server-side Sentry init) on Next 14.
  experimental: { instrumentationHook: true },
};

export default nextConfig;
