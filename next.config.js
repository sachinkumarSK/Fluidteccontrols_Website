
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
};

module.exports = nextConfig;
