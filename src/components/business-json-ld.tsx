import { businessJsonLd } from "@/lib/site";

/**
 * Renders schema.org data as an invisible JSON-LD script tag. "<" is escaped
 * so the data can never close the script tag early.
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/**
 * Tells Google the business's address, phone and opening hours, which helps
 * local searches show the listing. Invisible on the page.
 */
export function BusinessJsonLd() {
  return <JsonLd data={businessJsonLd} />;
}
