import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The API lives on a separate host (Render), so no rewrites are needed;
  // the browser talks to NEXT_PUBLIC_API_URL directly.
};

export default nextConfig;
