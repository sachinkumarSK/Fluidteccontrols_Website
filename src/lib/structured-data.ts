import { resolveImageGallery } from "@/lib/image-source";
import type { ProductCategory, ProductVariant } from "@/lib/products-data";
import { productCategories } from "@/lib/products-data";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * schema.org data for the home and product pages, so search engines and AI
 * assistants can read the catalog as structured facts. Prices are left out on
 * purpose: equipment is built to order and quoted per enquiry.
 */

const business = { "@id": `${SITE_URL}/#business` };

function photos(basePath: string) {
  return resolveImageGallery(basePath).map((src) => `${SITE_URL}${encodeURI(src)}`);
}

function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

/** Home page: the product lines as an ItemList. */
export function productLinesJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${SITE_NAME} product lines`,
    itemListElement: productCategories.map((category, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: category.name,
      url: `${SITE_URL}/products/${category.slug}`,
    })),
  };
}

/** Category page: breadcrumb plus the products in the category. */
export function categoryJsonLd(category: ProductCategory) {
  const path = `/products/${category.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbs([
        { name: "Products", path: "/products" },
        { name: category.name, path },
      ]),
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}${path}`,
        url: `${SITE_URL}${path}`,
        name: category.name,
        description: category.description,
        publisher: business,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: category.variants.map((variant, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: variant.name,
            url: `${SITE_URL}${path}/${variant.slug}`,
          })),
        },
      },
    ],
  };
}

/** Product page: breadcrumb plus the product with its specifications. */
export function productJsonLd(category: ProductCategory, variant: ProductVariant) {
  const path = `/products/${category.slug}/${variant.slug}`;
  const images = photos(`images/products/${category.slug}/${variant.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbs([
        { name: "Products", path: "/products" },
        { name: category.name, path: `/products/${category.slug}` },
        { name: variant.name, path },
      ]),
      {
        "@type": "Product",
        "@id": `${SITE_URL}${path}#product`,
        url: `${SITE_URL}${path}`,
        name: variant.name,
        description: variant.description,
        category: category.name,
        ...(images.length ? { image: images } : {}),
        brand: { "@type": "Brand", name: SITE_NAME },
        manufacturer: business,
        additionalProperty: variant.specs.map((spec) => ({
          "@type": "PropertyValue",
          name: spec.label,
          value: spec.value,
        })),
      },
    ],
  };
}
