import type { NextConfig } from "next";

// Read at BUILD time, so changing the Supabase project needs a rebuild, not just an env change.
const supabaseOrigin = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
  : '';

const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com;
    style-src 'self' 'unsafe-inline';
    img-src 'self' blob: data: https://images.unsplash.com https://www.google-analytics.com https://*.cdninstagram.com https://*.fbcdn.net ${supabaseOrigin};
    media-src 'self' https://*.cdninstagram.com https://*.fbcdn.net;
    font-src 'self' data:;
    connect-src 'self' https://www.google-analytics.com https://script.google.com https://script.googleusercontent.com ${supabaseOrigin};
    frame-src https://www.google.com https://maps.google.com;
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
    require-trusted-types-for 'script';
`.replace(/\s{2,}/g, ' ').trim();

const nextConfig: NextConfig = {
  // Hides the "X-Powered-By: Next.js" header; browser source maps are already off by default and stay off.
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      // Instagram feed images; Meta serves them from these CDNs under signed, expiring URLs.
      { protocol: "https", hostname: "**.cdninstagram.com", pathname: "/**" },
      { protocol: "https", hostname: "**.fbcdn.net", pathname: "/**" },
      // Product photography uploaded through admin; without this next/image refuses to load it.
      ...(supabaseOrigin
        ? [
            {
              protocol: "https" as const,
              hostname: new URL(supabaseOrigin).hostname,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
