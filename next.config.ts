import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          // Only frame-ancestors: a full CSP could break the app.
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        ],
      },
    ]
  },
  images: {
    // Vercel image-optimization quota is exhausted (/_next/image returns 402),
    // so serve images directly. Same fix as the public website.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'mongolec.s3.us-west-004.backblazeb2.com',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: '*.backblazeb2.com',
      },
    ],
  },
};

export default nextConfig;
