
import { clients } from "@/lib/clients-data";
import { getGalleryVideos } from "@/lib/gallery-data";
import { resolveImageGallery } from "@/lib/image-source";
import {
  getCategory,
  getVariant,
  productCategories,
  type ProductCategory,
  type ProductVariant,
} from "@/lib/products-data";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { TERMS_LAST_UPDATED, termsSections } from "@/lib/terms-content";

/**
 * Plain-Markdown versions of the site's pages for AI agents.
 *
 * Served at /md/... and, through the rewrites in next.config.js, at the
 * normal page URLs when a request asks for `Accept: text/markdown`. Also used
 * for /llms.txt and the answers of the MCP tools. Everything comes from the
 * same product catalog and page text as the HTML pages.
 *
 * When you change wording on the home, about, contact, clients or gallery
 * page, update the matching text below so agents read the same thing.
 */

const url = (path: string) => `${SITE_URL}${path}`;
const link = (text: string, path: string) => `[${text}](${url(path)})`;
const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

const CONTACT_MD = `## Contact

- **Factory & head office:** No SP 49 A, 8th Street, 3rd Main Road, Ambattur Industrial Estate, Chennai – 600058, Tamil Nadu, India
- **Phone:** +91 98417 27799 / +91 73977 33347; landline 044 2625 0854 / 044 4855 3352
- **Email:** fluidteccontrols@gmail.com
- **Working hours:** Monday – Saturday, 9:00 AM – 6:30 PM IST; Sunday closed
- **Quotations:** send a drawing, duty cycle or process description through the ${link("contact page", "/contact")}. The engineering team typically replies with a configuration and quote within 48 hours. Prices are quoted per enquiry and are not published on the website.`;

function categoryUrl(category: ProductCategory) {
  return `/products/${category.slug}`;
}

function variantUrl(category: ProductCategory, variant: ProductVariant) {
  return `/products/${category.slug}/${variant.slug}`;
}

function specTable(variant: ProductVariant) {
  if (variant.specs.length === 0) return "";
  const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
  return [
    "| Specification | Value |",
    "| --- | --- |",
    ...variant.specs.map((spec) => `| ${cell(spec.label)} | ${cell(spec.value)} |`),
  ].join("\n");
}

function photoLinks(basePath: string, alt: string) {
  return resolveImageGallery(basePath)
    .map((src, i) => `![${alt}${i > 0 ? ` (photo ${i + 1})` : ""}](${url(encodeURI(src))})`)
    .join("\n");
}

function homeMarkdown() {
  return `# ${SITE_NAME} — Hydraulic Cylinders, Power Packs, Presses & SPM

> Fluidteccontrols designs and builds hydraulic cylinders, power packs, presses, special purpose machines and quick die change systems — sized to your duty cycle and built for continuous production.

Hydraulic equipment manufacturer in Ambattur Industrial Estate, Chennai, India, building since 2002 and supplying manufacturers across India. Machining, honing, chrome plating, assembly and testing all happen in-house.

## Product lines

${productCategories
  .map(
    (category) =>
      `- ${link(category.name, categoryUrl(category))} — ${category.tagline} Products: ${category.variants
        .map((variant) => link(variant.name, variantUrl(category, variant)))
        .join(", ")}`,
  )
  .join("\n")}

## Why Fluidteccontrols

- **In-house manufacturing:** machining, honing, chrome plating and assembly under one roof, so tolerances are held from raw bar to finished unit.
- **Engineering-led design:** every quote starts with your duty cycle and drawing, not a nearest-fit catalog part number.
- **Tested & certified:** pressure, leak and load testing on every unit, with test certificates shipped alongside the machine.
- **Built for continuous duty:** components sized for 24/7 production environments, not intermittent bench use.

## Industries served

${list([
  "Automotive",
  "Sheet Metal & Fabrication",
  "Steel & Foundry",
  "Material Handling",
  "Agriculture Machinery",
  "Plastics & Rubber",
  "Railways",
  "General Engineering",
])}

## How it works

1. **Share your requirement:** send a drawing, duty cycle, or describe the process — no formal spec required to start the conversation.
2. **Engineering & quote:** our team sizes the cylinder, pump or frame against your numbers and returns a configuration and quote, typically within 48 hours.
3. **Build, test, deliver:** machined, assembled and pressure-tested in-house, with a test certificate shipped alongside every unit.

## More

- ${link("About us", "/about")} · ${link("Clients", "/clients")} · ${link("Gallery", "/gallery")} · ${link("Terms of use", "/terms")}

${CONTACT_MD}
`;
}

function productsMarkdown() {
  return `# Products

Six product lines covering the hydraulic circuit end to end — from the cylinder, the power pack that drives it and the manifold block that controls it, to the press frame, the special purpose station, and the die-change system around it. Everything is designed, built and tested in-house by ${SITE_NAME}, Chennai.

${productCategories
  .map(
    (category) => `## ${link(category.name, categoryUrl(category))}

${category.description}

${category.variants
  .map((variant) => `- ${link(variant.name, variantUrl(category, variant))} — ${variant.tagline}`)
  .join("\n")}`,
  )
  .join("\n\n")}

Not sure which product line fits your process? Describe the job — the load, the cycle, the environment — through the ${link("contact page", "/contact")} and our engineers will point you to the right configuration.
`;
}

function categoryMarkdown(category: ProductCategory) {
  return `# ${category.name}

${category.tagline}

${category.description}

Breadcrumb: ${link("Products", "/products")} › ${category.name}

## Overview

${category.overview.join("\n\n")}

## Capabilities

${list(category.capabilities)}

## Industries

${list(category.industries)}

## Products

${category.variants
  .map(
    (variant) => `### ${link(variant.name, variantUrl(category, variant))}

${variant.tagline}

${variant.description}

${list(variant.specs.slice(0, 6).map((spec) => `${spec.label}: ${spec.value}`))}`,
  )
  .join("\n\n")}

Prices are quoted per enquiry — ${link("request a quotation", "/contact")}.
`;
}

function variantMarkdown(category: ProductCategory, variant: ProductVariant) {
  const others = category.variants.filter((v) => v.slug !== variant.slug);
  const photos = photoLinks(`images/products/${category.slug}/${variant.slug}`, variant.name);
  return `# ${variant.name}

${variant.tagline}

Breadcrumb: ${link("Products", "/products")} › ${link(category.name, categoryUrl(category))} › ${variant.name}

${variant.description}
${photos ? `\n${photos}\n` : ""}
## Key features

${list(variant.highlights)}

## Applications

${list(variant.applications)}

## Specifications

${specTable(variant)}

Specifications are typical values; final specifications are confirmed in the quotation. Manufactured by ${SITE_NAME}, Chennai, India. Prices are quoted per enquiry — ${link("request a quotation", "/contact")}.
${
  others.length
    ? `\n## Other ${category.shortName.toLowerCase()}\n\n${list(others.map((v) => `${link(v.name, variantUrl(category, v))} — ${v.tagline}`))}\n`
    : ""
}`;
}

function aboutMarkdown() {
  return `# About ${SITE_NAME}

## Hydraulic systems, engineered and built in-house.

Fluidteccontrols manufactures hydraulic cylinders, power packs, presses, special purpose machines and quick die change systems for industrial customers who run their equipment continuously, not occasionally. We hold tolerances because we control the process end to end — machining, honing, chrome plating, assembly and testing all happen on our own floor.

## Mission

To engineer hydraulic equipment that is sized correctly the first time — matched to the actual load, pressure and duty cycle of the application, and built to run continuously without premature failure.

## Vision

To be the engineering partner manufacturers call before they finalise a machine design — not just a component supplier called after the design is already locked.

## How we got here

- **2002 — Founded:** started as a hydraulic cylinder job shop, building tie-rod and welded-body cylinders for local machine builders.
- **2005 — Growth:** added power packs & press manufacturing — complete hydraulic power packs and H-frame / C-frame press construction.
- **2010 — Automation:** special purpose machines & quick die change systems for automotive and press-shop customers.
- **2017 — Expansion:** improved infrastructure; customer base grew from Tamil Nadu to pan-India, with on-time delivery and on-site installation.
- **Today:** full in-house hydraulic manufacturing — machining, honing, chrome plating, assembly and testing under a single roof.

## Infrastructure

- **CNC machining:** in-house turning, boring and honing for tubes, rods and end caps to precise bore tolerances.
- **Hard chrome plating:** rod plating and grinding lines controlled for finish and hardness to match seal specifications.
- **Assembly & fitting:** dedicated assembly bays for cylinders, power packs, presses and SPM stations.
- **Testing lab:** pressure, leak and load testing rigs used on every unit before dispatch.
- **Design & engineering:** in-house design team working from customer drawings, duty cycles and circuit schematics.
- **Assembly floor:** dedicated bays for press erection, SPM build-up and pre-dispatch trial runs.

## Certifications & documentation

${list(["CE Marking (on request)", "Third-Party Load Test Certification", "Material Test Certificates (MTC)"])}

${CONTACT_MD}
`;
}

function contactMarkdown() {
  return `# Contact ${SITE_NAME}

Tell us what you're building. Share a drawing, a duty cycle, or just describe the process — our engineering team typically responds with a configuration and quote within 48 hours.

${CONTACT_MD}

The enquiry form on ${url("/contact")} asks for: full name, company, email, phone, product of interest (${productCategories
    .map((c) => c.name)
    .join(", ")}, or other) and requirement details (load, pressure, cycle time, drawing reference).

Map: https://www.google.com/maps/search/?api=1&query=13.0989747,80.1627976
`;
}

function clientsMarkdown() {
  return `# Our clients

Trusted by leading manufacturers across India. From automotive majors to forging, foundry and fastener plants, these companies run ${SITE_NAME} cylinders, power packs, presses and special purpose machines on their shop floors.

- ${Math.floor(clients.length / 10) * 10}+ manufacturers served
- Building hydraulics since 2002
- Pan-India customer base

## Companies we supply

${list(clients.map((client) => client.name))}
`;
}

async function galleryMarkdown() {
  let videos: Awaited<ReturnType<typeof getGalleryVideos>> = [];
  try {
    videos = await getGalleryVideos();
  } catch {
    // The video store being unreachable shouldn't break the Markdown page.
  }
  return `# Gallery — see the machines at work

Short walkthroughs and on-floor footage of our cylinders, power packs, presses and special purpose machines.

${
  videos.length
    ? videos
        .map(
          (video) =>
            `- **${video.title}**${video.description ? ` — ${video.description}` : ""} (${video.videoUrl})`,
        )
        .join("\n")
    : "Videos are being added; see the gallery page for the latest."
}
`;
}

function termsMarkdown() {
  return `# Terms of use

Last updated: ${TERMS_LAST_UPDATED}

${termsSections
  .map((section) => `## ${section.heading}\n\n${section.paragraphs.join("\n\n")}`)
  .join("\n\n")}
`;
}

/**
 * The Markdown for a page path ("" for the home page, "products/x/y" for a
 * product), or null when there is no such page.
 */
export async function pageMarkdown(path: string): Promise<string | null> {
  const segments = path.split("/").filter(Boolean);
  const [first, second, third] = segments;
  if (segments.length === 0) return homeMarkdown();
  if (segments.length === 1) {
    switch (first) {
      case "products":
        return productsMarkdown();
      case "about":
        return aboutMarkdown();
      case "contact":
        return contactMarkdown();
      case "clients":
        return clientsMarkdown();
      case "gallery":
        return galleryMarkdown();
      case "terms":
        return termsMarkdown();
      default:
        return null;
    }
  }
  if (first !== "products" || segments.length > 3) return null;
  if (segments.length === 2) {
    const category = getCategory(second);
    return category ? categoryMarkdown(category) : null;
  }
  const result = getVariant(second, third);
  return result ? variantMarkdown(result.category, result.variant) : null;
}

/** /llms.txt — a map of the site for language models (https://llmstxt.org). */
export function llmsTxt() {
  return `# ${SITE_NAME}

> ${SITE_NAME} (Fluidtec Controls) is a hydraulic equipment manufacturer in Ambattur Industrial Estate, Chennai, India, founded in 2002. It designs, builds and tests hydraulic cylinders, hydraulic power packs, hydraulic presses, special purpose machines, quick die change systems and manifold blocks in-house, for automotive, sheet metal, steel, foundry, material handling, agriculture, plastics, railway and general engineering customers across India.

Most equipment is built to order: prices are quoted per enquiry, typically within 48 hours, and are not published on the website. Every page is also available as Markdown — request it with \`Accept: text/markdown\`, or add /md in front of the path (for example ${url("/md/products")}).

A read-only MCP server is available at ${url("/mcp")} (Streamable HTTP, JSON-RPC; server card at ${url("/.well-known/mcp/server-card.json")}) with tools to list categories, get product details and search the catalog.

## Pages

- ${link("Home", "/")}: overview, product lines, industries served
- ${link("Products", "/products")}: all six product lines
- ${link("About", "/about")}: history since 2002, infrastructure, certifications
- ${link("Clients", "/clients")}: manufacturers we supply
- ${link("Gallery", "/gallery")}: videos of machines at work
- ${link("Contact", "/contact")}: address, phone, email, hours and enquiry form
- ${link("Terms of use", "/terms")}

${productCategories
  .map(
    (category) => `## ${category.name}

${category.description}

${category.variants
  .map((variant) => `- ${link(variant.name, variantUrl(category, variant))}: ${variant.tagline}`)
  .join("\n")}`,
  )
  .join("\n\n")}

## Contact

- Email: fluidteccontrols@gmail.com
- Phone: +91 98417 27799
- Address: No SP 49 A, 8th Street, 3rd Main Road, Ambattur Industrial Estate, Chennai – 600058, Tamil Nadu, India
- Hours: Monday – Saturday, 9:00 AM – 6:30 PM IST

## Optional

- ${link("Sitemap", "/sitemap.xml")}
`;
}

/** Rough token count (about four characters per token) for x-markdown-tokens. */
export function estimateTokens(text: string) {
  return Math.ceil(text.length / 4);
}

// ---------------------------------------------------------------------------
// MCP tool answers (see agent-tools.ts for the tool list).
// ---------------------------------------------------------------------------

function categoriesMarkdown() {
  return `# ${SITE_NAME} product categories

${productCategories
  .map(
    (category) =>
      `## ${category.name} (slug: \`${category.slug}\`)

${category.tagline} ${url(categoryUrl(category))}

${category.variants
  .map((variant) => `- ${variant.name} (slug: \`${variant.slug}\`) — ${variant.tagline}`)
  .join("\n")}`,
  )
  .join("\n\n")}
`;
}

function searchMarkdown(query: string, limit: number) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return "Please give a search query.";

  const results: { score: number; category: ProductCategory; variant: ProductVariant }[] = [];
  for (const category of productCategories) {
    for (const variant of category.variants) {
      const title = `${variant.name} ${category.name}`.toLowerCase();
      const body = [
        variant.tagline,
        variant.description,
        ...variant.highlights,
        ...variant.applications,
        ...variant.specs.map((spec) => `${spec.label} ${spec.value}`),
      ]
        .join(" ")
        .toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (title.includes(term)) score += 3;
        if (body.includes(term)) score += 1;
      }
      if (score > 0) results.push({ score, category, variant });
    }
  }
  results.sort((a, b) => b.score - a.score);
  const top = results.slice(0, limit);
  if (top.length === 0) {
    return `No products matched "${query}". Use list_product_categories to browse the catalog, or contact fluidteccontrols@gmail.com — most equipment is built to order.`;
  }
  return `# Search results for "${query}"

${top
  .map(
    ({ category, variant }) =>
      `- **${variant.name}** (category \`${category.slug}\`, product \`${variant.slug}\`) — ${variant.tagline} ${url(
        variantUrl(category, variant),
      )}`,
  )
  .join("\n")}
`;
}

export class ToolInputError extends Error {}

function stringArg(args: Record<string, unknown>, key: string) {
  const value = args[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new ToolInputError(`"${key}" must be a non-empty string.`);
  }
  return value.trim();
}

/** Run one agent tool and return its Markdown answer. */
export async function runAgentTool(name: string, args: Record<string, unknown>): Promise<string> {
  switch (name) {
    case "list_product_categories":
      return categoriesMarkdown();
    case "get_product_category": {
      const slug = stringArg(args, "category");
      const category = getCategory(slug);
      if (!category) {
        throw new ToolInputError(
          `Unknown category "${slug}". Valid slugs: ${productCategories.map((c) => c.slug).join(", ")}.`,
        );
      }
      return categoryMarkdown(category);
    }
    case "get_product": {
      const categorySlug = stringArg(args, "category");
      const productSlug = stringArg(args, "product");
      const result = getVariant(categorySlug, productSlug);
      if (!result) {
        const category = getCategory(categorySlug);
        throw new ToolInputError(
          category
            ? `Unknown product "${productSlug}" in ${categorySlug}. Valid slugs: ${category.variants.map((v) => v.slug).join(", ")}.`
            : `Unknown category "${categorySlug}". Valid slugs: ${productCategories.map((c) => c.slug).join(", ")}.`,
        );
      }
      return variantMarkdown(result.category, result.variant);
    }
    case "search_products": {
      const query = stringArg(args, "query").slice(0, 200);
      const rawLimit = Number(args.limit ?? 8);
      const limit = Number.isFinite(rawLimit) ? Math.min(20, Math.max(1, Math.floor(rawLimit))) : 8;
      return searchMarkdown(query, limit);
    }
    case "get_company_info":
      return `# ${SITE_NAME}\n\nHydraulic equipment manufacturer, Chennai, India — founded 2002. ${url("/")}\n\n${CONTACT_MD}\n`;
    default:
      throw new ToolInputError(`Unknown tool "${name}".`);
  }
}
