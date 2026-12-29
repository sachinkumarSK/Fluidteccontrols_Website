import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Gauge } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { SpecTable } from "@/components/spec-table";
import { VariantCard } from "@/components/variant-card";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import { getAllVariantParams, getVariant } from "@/lib/products-data";
import { JsonLd } from "@/components/business-json-ld";
import { quoteHref } from "@/lib/quote-link";
import { productJsonLd } from "@/lib/structured-data";

type Params = { category: string; slug: string };

export function generateStaticParams() {
  return getAllVariantParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const result = getVariant(category, slug);
  if (!result) return {};
  return {
    title: result.variant.name,
    description: result.variant.description,
    alternates: { canonical: `/products/${result.category.slug}/${result.variant.slug}` },
  };
}

export default async function VariantPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { category: categorySlug, slug } = await params;
  const result = getVariant(categorySlug, slug);
  if (!result) notFound();
  const { category, variant } = result;

  const otherVariants = category.variants.filter((v) => v.slug !== variant.slug);

  return (
    <>
      <JsonLd data={productJsonLd(category, variant)} />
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
                <BreadcrumbLink render={<Link href={`/products/${category.slug}`} />}>
                  {category.name}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{variant.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {variant.name}
              </h1>
              <p className="mt-3 text-lg text-muted-foreground">{variant.tagline}</p>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                {variant.description}
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" nativeButton={false} render={<Link href={quoteHref(category.slug, variant.slug)} />} className="gap-2">
                  Request a Quote
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={`/products/${category.slug}`} />}
                >
                  View all {category.shortName.toLowerCase()}
                </Button>
              </div>
            </div>
            <SmartImage
              src={`images/products/${category.slug}/${variant.slug}`}
              alt={variant.name}
              ratio="video"
              icon={Gauge}
              label={variant.name}
              priority
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-10">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Key features</h2>
              <ul className="mt-4 space-y-3">
                {variant.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">Typical applications</h2>
              <ul className="mt-4 space-y-2.5">
                {variant.applications.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-foreground">Specifications</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Standard range shown below — every unit is configured to your exact drawing on request.
            </p>
            <div className="mt-4">
              <SpecTable specs={variant.specs} />
            </div>
          </div>
        </div>
      </section>

      {otherVariants.length > 0 && (
        <section className="relative overflow-hidden border-t bg-muted/40 py-16">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow={category.shortName}
              title={`More ${category.name.toLowerCase()}`}
            />
            <div className="mt-10 grid gap-4 sm:gap-6 lg:grid-cols-2">
              {otherVariants.map((v, i) => (
                <Reveal key={v.slug} delay={i * 60}>
                  <VariantCard categorySlug={category.slug} variant={v} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand quoteHref={quoteHref(category.slug, variant.slug)} />
    </>
  );
}
