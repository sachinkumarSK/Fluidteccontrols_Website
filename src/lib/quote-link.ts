import { getCategory, getVariant } from "@/lib/products-data";

/**
 * Links to the contact form with a product already chosen, e.g.
 * /contact?product=hydraulic-cylinders/tie-rod-cylinders. The form reads it
 * back with resolveProductChoice().
 */
export function quoteHref(categorySlug?: string, variantSlug?: string): string {
  if (!categorySlug) return "/contact";
  return `/contact?product=${categorySlug}${variantSlug ? `/${variantSlug}` : ""}`;
}

/** The quote link for whichever page the visitor is on (used by the site header). */
export function quoteHrefForPath(pathname: string): string {
  const [, section, categorySlug, variantSlug] = pathname.split("/");
  if (section !== "products" || !getCategory(categorySlug)) return "/contact";
  return quoteHref(categorySlug, getVariant(categorySlug, variantSlug) ? variantSlug : undefined);
}

export type ProductChoice = { value: string; label: string };

/** Turns "category" or "category/product" into a form choice; undefined if it isn't in the catalog. */
export function resolveProductChoice(value: string | null): ProductChoice | undefined {
  if (!value) return undefined;
  const [categorySlug, variantSlug] = value.split("/");
  const category = getCategory(categorySlug);
  if (!category) return undefined;
  const variant = variantSlug ? getVariant(categorySlug, variantSlug)?.variant : undefined;
  return variant
    ? { value: `${category.slug}/${variant.slug}`, label: variant.name }
    : { value: category.slug, label: category.name };
}
