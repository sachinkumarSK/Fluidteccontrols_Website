import { businessJsonLd } from "@/lib/site";

/**
 * Tells Google the business's address, phone and opening hours, which helps
 * local searches show the listing. Invisible on the page. "<" is escaped so
 * the data can never close the script tag early.
 */
export function BusinessJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(businessJsonLd).replace(/</g, "\\u003c"),
      }}
    />
  );
}
