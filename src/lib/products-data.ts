import catalog from "@/content/products.json";

export type Spec = { label: string; value: string };

export type ProductVariant = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  applications: string[];
  specs: Spec[];
};

export type ProductCategory = {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  overview: string[];
  capabilities: string[];
  industries: string[];
  variants: ProductVariant[];
};

// The product catalog itself lives in src/content/products.json so the
// product editor app (admin/) can update it safely. Pages keep importing
// `productCategories` from here, exactly as before.
export const productCategories: ProductCategory[] = catalog;

export function getCategory(slug: string) {
  return productCategories.find((c) => c.slug === slug);
}

export function getVariant(categorySlug: string, variantSlug: string) {
  const category = getCategory(categorySlug);
  if (!category) return undefined;
  const variant = category.variants.find((v) => v.slug === variantSlug);
  if (!variant) return undefined;
  return { category, variant };
}

export function getAllVariantParams() {
  return productCategories.flatMap((category) =>
    category.variants.map((variant) => ({
      category: category.slug,
      slug: variant.slug,
    })),
  );
}
