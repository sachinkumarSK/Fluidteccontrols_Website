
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

  // Tells AI agents (RFC 8288 Link header) where the machine-readable
  // versions of the site are: the llms.txt site map, the Markdown copy of the
  // home page and the MCP server card.
  async headers() {
    return [
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value: [
              '</llms.txt>; rel="describedby"; type="text/plain"',
              '</md>; rel="alternate"; type="text/markdown"',
              '</.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"',
            ].join(", "),
          },
        ],
      },
    ];
  },

  // www.fluidteccontrols.com served a full second copy of the site, which
  // Google Search Console reports as duplicate pages. Send it to the one real
  // address instead (fluidteccontrols.in already redirects at Hostinger).
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.fluidteccontrols.com" }],
        destination: "https://fluidteccontrols.com/:path*",
        permanent: true,
      },
    ];
  },

  // AI agents that ask for Markdown (`Accept: text/markdown`) get the
  // Markdown copy of the page they requested (src/app/md). Browsers never
  // send that header, so they keep getting the normal HTML pages.
  async rewrites() {
    /** @type {{ type: "header", key: string, value: string }[]} */
    const wantsMarkdown = [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }];
    return {
      beforeFiles: [
        { source: "/", has: wantsMarkdown, destination: "/md" },
        {
          source: "/:page(products|about|contact|clients|gallery|terms)",
          has: wantsMarkdown,
          destination: "/md/:page",
        },
        { source: "/products/:category", has: wantsMarkdown, destination: "/md/products/:category" },
        {
          source: "/products/:category/:slug",
          has: wantsMarkdown,
          destination: "/md/products/:category/:slug",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

module.exports = nextConfig;
