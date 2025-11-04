/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone", // ✅ ensures proper output for Vercel
  trailingSlash: false, // ✅ cleaner URLs (no / at end)
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
