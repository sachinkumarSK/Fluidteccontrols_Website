import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gauge } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SectionHeading } from "@/components/section-heading";
import { SmartImage } from "@/components/smart-image";
import { VariantCard } from "@/components/variant-card";
import { VariantFilter } from "@/components/variant-filter";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import { ProductModelViewer } from "@/components/product-model-viewer";
import { resolveImage } from "@/lib/image-source";
import { CATEGORY_MODELS } from "@/lib/product-models";
import { getCategory, productCategories } from "@/lib/products-data";
import { JsonLd } from "@/components/business-json-ld";
import { quoteHref } from "@/lib/quote-link";
import { categoryJsonLd } from "@/lib/structured-data";

type Params = { category: string };

// Short lists are quick to scan, so they don't get a search box.
const MIN_VARIANTS_FOR_FILTER = 6;

export function generateStaticParams() {
  return productCategories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  // "Hydraulic Presses" -> "Hydraulic Press Manufacturer in Chennai": the
  // words people type into Google, in the title Google shows.
  const singular = category.name.replace(/(ss)es$|s$/, "$1");
  return {
    title: `${singular} Manufacturer in Chennai`,
    description: `${category.description} Designed, built and tested in-house in Ambattur, Chennai.`,
    alternates: { canonical: `/products/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  // The line's 3D model (if it has one) and the catalog product it was modelled on.
  const model3d = CATEGORY_MODELS[category.slug];
  const reference = model3d && category.variants.find((v) => v.slug === model3d.variantSlug);
  const photo = (
    <SmartImage
      src={`images/categories/${category.slug}`}
      alt={category.name}
      ratio="video"
      icon={Gauge}
      label={category.name}
    />
  );

  return (
    <>
      <JsonLd data={categoryJsonLd(category)} />
      <section className="relative overflow-hidden border-b bg-muted/40">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href="/products" />}>Products</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{category.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {category.name}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                {category.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {category.industries.slice(0, 4).map((industry) => (
                  <Badge key={industry} variant="secondary" className="font-normal">
                    {industry}
                  </Badge>
                ))}
              </div>
            </div>
            {model3d ? (
              <ProductModelViewer
                model={model3d.model}
                label={`3D model of ${reference?.name ?? category.name}`}
                photo={
                  resolveImage(`images/categories/${category.slug}`) ? (
                    <SmartImage
                      src={`images/categories/${category.slug}`}
                      alt={category.name}
                      ratio="video"
                      label={category.name}
                      className="h-full rounded-none border-0"
                    />
                  ) : undefined
                }
                reference={
                  reference
                    ? { name: reference.name, href: `/products/${category.slug}/${reference.slug}` }
                    : undefined
                }
              />
            ) : (
              photo
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Overview</h2>
            <div className="mt-4 space-y-4">
              {category.overview.map((paragraph, i) => (
                <p key={i} className="text-sm leading-relaxed text-muted-foreground">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Capabilities</h2>
            <ul className="mt-4 space-y-2.5">
              {category.capabilities.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t bg-muted/40 py-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Variants"
            title={`${category.name} we manufacture`}
            description="Each variant is available across the bore, tonnage or capacity range shown — open a variant for the full specification sheet."
          />
          {category.variants.length >= MIN_VARIANTS_FOR_FILTER ? (
            <VariantFilter
              label={`Search ${category.name.toLowerCase()}`}
              items={category.variants.map((variant) => ({
                key: variant.slug,
                searchText: [
                  variant.name,
                  variant.tagline,
                  ...variant.applications,
                  ...variant.specs.map((spec) => `${spec.label} ${spec.value}`),
                ].join(" "),
                card: (
                  <Reveal>
                    <VariantCard categorySlug={category.slug} variant={variant} />
                  </Reveal>
                ),
              }))}
            />
          ) : (
            <div className="mt-10 grid gap-4 sm:gap-6 lg:grid-cols-2">
              {category.variants.map((variant, i) => (
                <Reveal key={variant.slug} delay={i * 60}>
                  <VariantCard categorySlug={category.slug} variant={variant} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <CtaBand quoteHref={quoteHref(category.slug)} />
    </>
  );
}
