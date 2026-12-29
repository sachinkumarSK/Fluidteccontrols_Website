/**
 * The site's public address and the business details search engines read.
 * fluidteccontrols.in redirects here, so every canonical link, sitemap
 * entry and share-preview URL points at this one address.
 */
export const SITE_URL = "https://fluidteccontrols.com";
export const SITE_NAME = "Fluidteccontrols";

/** What tapping the main phone number or the email address opens. */
export const PHONE_HREF = "tel:+919841727799";
export const EMAIL_HREF = "mailto:fluidteccontrols@gmail.com";

/**
 * schema.org LocalBusiness data for Google (address, phone, hours, map pin).
 * Keep it in step with the contact page, the footer and contact-map.tsx.
 */
export const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE_URL}/#business`,
  name: SITE_NAME,
  alternateName: "Fluidtec Controls",
  description:
    "Manufacturer of hydraulic cylinders, hydraulic power packs, hydraulic presses, special purpose machines, quick die change systems and manifold blocks in Ambattur, Chennai.",
  url: SITE_URL,
  logo: `${SITE_URL}/images/fluidteccontrols_logo.png`,
  image: `${SITE_URL}/images/about-facility.jpg`,
  telephone: "+91 98417 27799",
  email: "fluidteccontrols@gmail.com",
  foundingDate: "2002",
  address: {
    "@type": "PostalAddress",
    streetAddress: "No SP 49 A, 8th Street, 3rd Main Road, Ambattur Industrial Estate",
    addressLocality: "Chennai",
    addressRegion: "Tamil Nadu",
    postalCode: "600058",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 13.0989747,
    longitude: 80.1627976,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "18:30",
    },
  ],
  areaServed: "IN",
  // Other places the same business is listed, so search engines and AI
  // assistants can tell they are all one company. Add more profile URLs here
  // (Google Business Profile, LinkedIn, Justdial, ...) as they are created.
  sameAs: ["https://www.indiamart.com/fluidtec-controls/"],
};

/** schema.org WebSite data for the home page. */
export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: "Fluidtec Controls",
  url: SITE_URL,
  inLanguage: "en-IN",
  publisher: { "@id": `${SITE_URL}/#business` },
};
