import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

/**
 * /robots.txt: lets search engines and AI crawlers read everything and points
 * them at the sitemap. Cloudflare's managed robots.txt adds its own rules
 * above these when the site is proxied through Cloudflare.
 *
 * Content-Signal (https://contentsignals.org) says how the content may be
 * used after crawling: search = search results, ai-input = answers that AI
 * assistants give from the page (e.g. live lookups), ai-train = training AI
 * models. All three are allowed so AI assistants can find and recommend the
 * company; change a value to "no" to opt out of that use.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      other: { "Content-Signal": "search=yes, ai-input=yes, ai-train=yes" },
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
