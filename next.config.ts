import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  images: {
    // AVIF first (smallest), fallback to WebP — served to supported browsers automatically
    formats: ["image/avif", "image/webp"],
    // Viewport breakpoints: mobile → tablet → desktop → large desktop
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    // Component-level fixed sizes (thumbnails, avatars, icons)
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Cache optimized images for 1 year — re-optimized only when src URL changes
    minimumCacheTTL: 31536000,
    // Only allow images from known Supabase project hostnames.
    // Wildcard "**" was removed to prevent external URLs from consuming
    // Vercel Image Optimization quota (could be exploited or accidentally abused).
    remotePatterns: [
      {
        // Supabase storage CDN (public bucket URLs)
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        // Supabase custom domain (if configured)
        protocol: "https",
        hostname: "*.supabase.in",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async redirects() {
    return [
      {
        source: "/robot.txt",
        destination: "/robots.txt",
        permanent: true,
      },
      {
        source: "/baby-sitter",
        destination: "/layanan/baby-sitter",
        permanent: true,
      },
      {
        source: "/perawat-lansia",
        destination: "/layanan/perawat-lansia",
        permanent: true,
      },
      {
        source: "/perawat%20lansia",
        destination: "/layanan/perawat-lansia",
        permanent: true,
      },
      {
        source: "/art",
        destination: "/layanan/art",
        permanent: true,
      },
      {
        source: "/prt",
        destination: "/layanan/art",
        permanent: true,
      },
      {
        source: "/asisten-rumah-tangga",
        destination: "/layanan/art",
        permanent: true,
      },
      {
        source: "/pekerja-rumah-tangga",
        destination: "/layanan/art",
        permanent: true,
      }
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
