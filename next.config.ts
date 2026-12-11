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
    agentUpgrade: "security",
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
      },
      {
        source: "/lowongan-kerja/Penyalur%20resmi",
        destination: "/lowongan-kerja/penyalur-resmi-prt-jakarta",
        permanent: true,
      },
      {
        source: "/lowongan-kerja/Lowongan-baby-sitter-terpercaya-di-jakarta",
        destination: "/lowongan-kerja/lowongan-baby-sitter-terpercaya-di-jakarta",
        permanent: true,
      },
      {
        source: "/pekerja/:kategori/nadia-oktaviani-8646",
        destination: "/pekerja/:kategori/siti-aisyah-8646",
        permanent: true,
      },
      {
        source: "/pekerja/:kategori/siti-saadah-7267",
        destination: "/pekerja/:kategori/suherni-7267",
        permanent: true,
      },
      {
        source: "/pekerja/:kategori/n0vita-lasrina-sitompul-4637",
        destination: "/pekerja/:kategori/novita-lasrina-sitompul-4637",
        permanent: true,
      },
      {
        source: "/logo.png",
        destination: "/logo-jm.webp",
        permanent: true,
      },
      {
        source: "/asisten%20rumah%20tangga.jpeg",
        destination: "/asisten-rumah-tangga.webp",
        permanent: true,
      },
      {
        source: "/baby%20sitter.jpeg",
        destination: "/baby-sitter.webp",
        permanent: true,
      },
      {
        source: "/perawat%20lansia.jpeg",
        destination: "/perawat-lansia.webp",
        permanent: true,
      },
      {
        source: "/Maps%20Placeholder.webp",
        destination: "/maps-placeholder.webp",
        permanent: true,
      },
    ];
  },
  async headers() {
    const isPreviewEnv =
      Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";

    const cspReportOnly = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://vercel.live",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https://*.supabase.co https://*.supabase.in https://maps.gstatic.com https://maps.googleapis.com https://vercel.live https://vercel.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "connect-src 'self' https://*.supabase.co https://*.supabase.in https://va.vercel-scripts.com https://vitals.vercel-insights.com https://vercel.live wss://ws-us3.pusher.com",
      "frame-src 'self' https://www.google.com https://maps.google.com https://vercel.live",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join("; ");

    const securityHeaders = [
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
      {
        key: "Content-Security-Policy-Report-Only",
        value: cspReportOnly,
      },
      ...(isPreviewEnv
        ? [
            {
              key: "X-Robots-Tag",
              value: "noindex, nofollow",
            },
          ]
        : []),
    ];

    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
