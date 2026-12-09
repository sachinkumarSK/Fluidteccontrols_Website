import type { MetadataRoute } from "next";

import { resolveImageGallery } from "@/lib/image-source";
import { lastModified } from "@/lib/last-modified";
import { productCategories } from "@/lib/products-data";
import { SITE_URL } from "@/lib/site";

/** Absolute URLs of a slot's photos, so Google Images can find them too. */
function photos(basePath: string): string[] {
  return resolveImageGallery(basePath).map((src) => `${SITE_URL}${encodeURI(src)}`);
}

const CATALOG = "src/content/products.json";
const CLIENTS = "src/content/clients.json";

/**
 * /sitemap.xml: every page on the site, built from the product catalog so new
 * products appear after the next deploy without editing this file. Each
 * page's lastmod is the last git commit that touched its page file, content
 * or photos (see last-modified.ts).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: lastModified("src/app/page.tsx", CATALOG, CLIENTS, "public/images/showcases"),
      priority: 1,
    },
    {
      url: `${SITE_URL}/products`,
      lastModified: lastModified("src/app/products/page.tsx", CATALOG, "public/images/categories"),
      priority: 0.9,
    },
    { url: `${SITE_URL}/contact`, lastModified: lastModified("src/app/contact/page.tsx"), priority: 0.8 },
    {
      url: `${SITE_URL}/about`,
      lastModified: lastModified("src/app/about/page.tsx", "public/images/about-facility"),
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/clients`,
      lastModified: lastModified("src/app/clients/page.tsx", CLIENTS, "public/images/clients"),
      priority: 0.6,
    },
    { url: `${SITE_URL}/gallery`, lastModified: lastModified("src/app/gallery/page.tsx"), priority: 0.6 },
    {
      url: `${SITE_URL}/terms`,
      lastModified: lastModified("src/app/terms/page.tsx", "src/lib/terms-content.ts"),
      priority: 0.3,
    },
  ];

  for (const category of productCategories) {
    pages.push({
      url: `${SITE_URL}/products/${category.slug}`,
      lastModified: lastModified(
        CATALOG,
        "src/app/products/[category]/page.tsx",
        `public/images/categories/${category.slug}`,
      ),
      priority: 0.8,
      images: photos(`images/categories/${category.slug}`),
    });
    for (const variant of category.variants) {
      pages.push({
        url: `${SITE_URL}/products/${category.slug}/${variant.slug}`,
        lastModified: lastModified(
          CATALOG,
          "src/app/products/[category]/[slug]/page.tsx",
          `public/images/products/${category.slug}/${variant.slug}`,
        ),
        priority: 0.7,
        images: photos(`images/products/${category.slug}/${variant.slug}`),
      });
    }
  }

  return pages;
}
