
// @ts-check

// Public base URL of the Cloudflare R2 bucket that serves gallery videos and
// thumbnails (see .env.example). Allowing it here lets next/image optimize
// thumbnails stored in the bucket; the URL form also rejects query strings.
const r2PublicUrl = process.env.R2_PUBLIC_URL?.replace(/\/*$/, "/");

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: r2PublicUrl ? [new URL("gallery/**", r2PublicUrl)] : [],
  },

  // admin.fluidteccontrols.com is parked on this Hostinger site only so the
  // address works; the product editor itself is a Cloudflare Worker on the
  // .in zone. The host can arrive in either header behind Hostinger's CDN.
  // Temporary (307), so browsers don't remember it if the editor ever moves.
  redirects: async () => [
    {
      source: "/:path*",
      has: [{ type: "host", value: "admin\\.fluidteccontrols\\.com" }],
      destination: "https://admin.fluidteccontrols.in/:path*",
      permanent: false,
    },
    {
      source: "/:path*",
      has: [{ type: "header", key: "x-forwarded-host", value: "admin\\.fluidteccontrols\\.com" }],
      destination: "https://admin.fluidteccontrols.in/:path*",
      permanent: false,
    },
  ],

  // Production builds always compile from scratch. Hostinger builds in the
  // same folder every time, and a webpack cache left behind by an interrupted
  // build can break every later build with errors like "X is not exported
  // from node_modules/...". The site is small, so the cache saves little.
  webpack: (config, { dev }) => {
    if (!dev) config.cache = false;
    return config;
  },

  // `npm run dev` uses Turbopack, which refuses to start when only a webpack
  // config exists. The webpack setting above only matters for production
  // builds (`next build --webpack`), so Turbopack needs no options of its own.
  turbopack: {},
};

module.exports = nextConfig;
