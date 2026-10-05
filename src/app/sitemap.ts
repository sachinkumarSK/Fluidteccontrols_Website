import type { MetadataRoute } from "next";

import { resolveImageGallery } from "@/lib/image-source";
import { productCategories } from "@/lib/products-data";
import { SITE_URL } from "@/lib/site";

/** Absolute URLs of a slot's photos, so Google Images can find them too. */
function photos(basePath: string): string[] {
  return resolveImageGallery(basePath).map((src) => `${SITE_URL}${encodeURI(src)}`);
}

/**
 * /sitemap.xml: every page on the site, built from the product catalog so new
 * products appear after the next deploy without editing this file.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/products`, priority: 0.9 },
    { url: `${SITE_URL}/contact`, priority: 0.8 },
    { url: `${SITE_URL}/about`, priority: 0.6 },
    { url: `${SITE_URL}/clients`, priority: 0.6 },
    { url: `${SITE_URL}/gallery`, priority: 0.6 },
  ];

  for (const category of productCategories) {
    pages.push({
      url: `${SITE_URL}/products/${category.slug}`,
      priority: 0.8,
      images: photos(`images/categories/${category.slug}`),
    });
    for (const variant of category.variants) {
      pages.push({
        url: `${SITE_URL}/products/${category.slug}/${variant.slug}`,
        priority: 0.7,
        images: photos(`images/products/${category.slug}/${variant.slug}`),
      });
    }
  }

  return pages;
}
