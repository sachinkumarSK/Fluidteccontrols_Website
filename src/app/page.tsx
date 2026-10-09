import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Award,
  Cuboid,
  Factory,
  Gauge,
  MoveVertical,
  RefreshCw,
  Settings2,
  ShieldCheck,
  SquareStack,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BusinessJsonLd } from "@/components/business-json-ld";
import { SectionHeading } from "@/components/section-heading";
import { SmartImage } from "@/components/smart-image";
import { StatsStrip } from "@/components/stats-strip";
import { CategoryCard } from "@/components/category-card";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import { ProductScrollShowcase } from "@/components/product-scroll-showcase";
import { ClientMarquee } from "@/components/client-marquee";
import { clients, clientsWithLogos } from "@/lib/clients-data";
import { productCategories } from "@/lib/products-data";
import { resolveImage } from "@/lib/image-source";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// The four categories that read as standalone "machines" — Quick Die
// Change Systems is deliberately left out, it's more of an accessory
// system than a machine in its own right.
const showcaseCategories = productCategories.slice(0, 4);

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "hydraulic-cylinders": MoveVertical,
  "hydraulic-power-packs": Gauge,
  "hydraulic-presses": SquareStack,
  "special-purpose-machines": Settings2,
  "quick-die-change-systems": RefreshCw,
  "manifold-blocks": Cuboid,
};

// The homepage headline: what each letter of FTC stands for.
const ftcLines = [
  { letter: "F", phrase: "Formulating Design into Automation" },
  { letter: "T", phrase: "Trusted in Quality for 20 Years" },
  { letter: "C", phrase: "Creativity Means Functionality" },
];

const capabilities = [
  {
    icon: Factory,
    title: "In-house manufacturing",
    description:
      "Machining, honing, chrome plating and assembly under one roof, so tolerances are held from raw bar to finished unit.",
  },
  {
    icon: Wrench,
    title: "Engineering-led design",
    description:
      "Every quote starts with your duty cycle and drawing, not a nearest-fit catalog part number.",
  },
  {
    icon: ShieldCheck,
    title: "Tested & certified",
    description:
      "Pressure, leak and load testing on every unit, with test certificates shipped alongside the machine.",
  },
  {
    icon: Award,
    title: "Built for continuous duty",
    description:
      "Components sized for 24/7 production environments, not intermittent bench use.",
  },
];

const industries = [
  "Automotive",
  "Sheet Metal & Fabrication",
  "Steel & Foundry",
  "Material Handling",
  "Agriculture Machinery",
  "Plastics & Rubber",
  "Railways",
  "General Engineering",
];

const process = [
  {
    step: "01",
    title: "Share your requirement",
    description:
      "Send a drawing, duty cycle, or describe the process — no formal spec required to start the conversation.",
  },
  {
    step: "02",
    title: "Engineering & quote",
    description:
      "Our team sizes the cylinder, pump or frame against your numbers and returns a configuration and quote, typically within 48 hours.",
  },
  {
    step: "03",
    title: "Build, test, deliver",
    description:
      "Machined, assembled and pressure-tested in-house, with a test certificate shipped alongside every unit.",
  },
];

export default function Home() {
  const showcases = showcaseCategories.map((category, i) => {
    const variant = category.variants[0];
    return {
      key: category.slug,
      imageSrc: resolveImage(`images/showcases/${category.slug}`),
      imageAlt: variant.name,
      eyebrow: `Featured — ${category.shortName}`,
      title: variant.name,
      description: variant.description,
      specs: variant.specs.slice(0, 6),
      href: `/products/${category.slug}/${variant.slug}`,
      direction: (i % 2 === 0 ? "left" : "right") as "left" | "right",
      priority: i === 0,
    };
  });

  return (
    <>
      <BusinessJsonLd />

      {/* Hero */}
      {/* Fills the screen below the 65px header (h-16 + border) so the next section only shows on scroll. */}
      <section className="relative flex min-h-[calc(100svh-4rem-1px)] flex-col justify-center overflow-hidden bg-brand-navy">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50 [background:radial-gradient(50%_50%_at_80%_0%,var(--brand-accent)_0%,transparent_60%)]"
        />
        <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-28 lg:px-8">
          <Reveal>
            <Badge className="border-brand-navy-border bg-white/5 text-brand-accent" variant="outline">
              Hydraulic Systems Manufacturer
            </Badge>
            {/* FTC acrostic: each initial of FluidTecControls starts a line. The
                big letters are decorative; screen readers hear the phrases. */}
            <h1 className="mt-6 space-y-1 sm:space-y-2">
              {ftcLines.map(({ letter, phrase }) => (
                <span key={letter} className="flex items-center gap-4 sm:gap-6">
                  <span
                    aria-hidden
                    className="text-gradient-red w-[0.78em] shrink-0 text-6xl leading-none font-black sm:text-7xl lg:text-8xl"
                  >
                    {letter}
                  </span>
                  <span className="text-gradient-red-soft text-[1.35rem] leading-tight font-extrabold tracking-tight sm:text-3xl lg:text-[2.1rem] lg:whitespace-nowrap">
                    {phrase}
                  </span>
                </span>
              ))}
            </h1>
            <p className="mt-6 flex items-center gap-3 text-sm font-bold tracking-[0.22em] text-brand-navy-foreground/80 uppercase">
              <span className="h-0.5 w-10 rounded-full bg-linear-to-r from-[#7d070c] via-[#f2281e] to-[#ffd9cf]" />
              <span>
                <span className="text-gradient-red">FTC</span> — FluidTecControls
              </span>
            </p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-brand-navy-muted text-pretty">
              Fluidteccontrols designs and builds hydraulic cylinders, power
              packs, presses, special purpose machines and quick die change
              systems — sized to your duty cycle and built for continuous
              production.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" nativeButton={false} render={<Link href="/products" />} className="gap-2">
                Explore Products
                <ArrowRight className="size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                nativeButton={false}
                render={<Link href="/contact" />}
                className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Request a Quote
              </Button>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-brand-navy-muted">
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-brand-accent" />
                Quality &amp; safety assured
              </span>
              <span className="flex items-center gap-2">
                <Factory className="size-4 text-brand-accent" />
                Built &amp; tested in-house
              </span>
            </div>
          </Reveal>
          {/*
          <Reveal delay={120} className="relative lg:justify-self-end">
            <SmartImage
              src="images/hero"
              alt="Fluidteccontrols hydraulic equipment"
              tone="dark"
              ratio="square"
              icon={Gauge}
              label="Hero product photograph"
            />
            */}

            {/*
            <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-xl border border-brand-navy-border bg-brand-navy-soft/95 p-3.5 shadow-xl backdrop-blur sm:flex">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-accent/15 text-brand-accent">
                <Gauge className="size-4.5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">350 bar</p>
                <p className="text-xs text-brand-navy-muted">Max system pressure built</p>
              </div>
            </div>
          </Reveal>*/}
        </div>
      </section>

      {/* Full-screen scroll showcases — one per machine type, alternating sides */}
      {showcases.map((showcase, i) => (
        <ProductScrollShowcase
          key={showcase.key}
          imageSrc={showcase.imageSrc}
          imageAlt={showcase.imageAlt}
          eyebrow={showcase.eyebrow}
          title={showcase.title}
          description={showcase.description}
          specs={showcase.specs}
          href={showcase.href}
          direction={showcase.direction}
          priority={showcase.priority}
          ctaLabel="View full specifications"
          className={i > 0 ? "border-t" : undefined}
        />
      ))}

      <StatsStrip />

      {/* Clients */}
      <section className="border-b py-14">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our clients"
            title="Trusted by leading manufacturers"
          />
          <Link
            href="/clients"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary"
          >
            View all clients
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-8">
          <ClientMarquee clients={clientsWithLogos().length >= 8 ? clientsWithLogos() : clients.slice(0, 16)} />
        </div>
      </section>

      {/* Product categories */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="What we build"
          title="Six product lines, one engineering team"
          description="From a single cylinder to a fully automated press line, every product is engineered against your drawing and duty cycle."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {productCategories.map((category, i) => (
            <Reveal key={category.slug} delay={i * 60}>
              <CategoryCard
                category={category}
                icon={categoryIcons[category.slug] ?? Settings2}
                index={i}
              />
            </Reveal>
          ))}
          <Reveal delay={productCategories.length * 60}>
            <Link
              href="/products"
              className="group flex h-full flex-col items-start justify-center gap-3 rounded-2xl border border-dashed p-6 transition-colors hover:border-primary hover:bg-primary/5"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="text-base font-semibold text-foreground">
                View the full product catalog
              </span>
              <span className="text-sm text-muted-foreground">
                Compare every variant and specification side by side.
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Capabilities */}
      <section className="relative overflow-hidden border-y bg-muted/40 py-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Why Fluidteccontrols"
            title="Built by engineers who also run the shop floor"
            description="We hold tolerances because we control every step, from raw material to the test certificate that ships with your machine."
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((item, i) => (
              <Reveal key={item.title} delay={i * 60}>
                <div className="group h-full rounded-2xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-foreground/5">
                  <span
                    className={cn(
                      "flex size-11 items-center justify-center rounded-xl transition-colors",
                      i % 2 === 0
                        ? "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                        : "bg-steel-accent-soft text-steel-accent group-hover:bg-steel-accent group-hover:text-steel-accent-foreground",
                    )}
                  >
                    <item.icon className="size-5" strokeWidth={1.5} />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How we work"
          title="From drawing to dispatch"
          align="center"
          className="mx-auto"
        />
        <div className="relative mt-12 grid gap-8 sm:grid-cols-3">
          <div
            aria-hidden
            className="absolute top-5 right-[16.6%] left-[16.6%] hidden h-px bg-border sm:block"
          />
          {process.map((item, i) => (
            <Reveal key={item.step} delay={i * 100} className="relative pl-14 sm:pl-0 sm:text-center">
              <span className="relative z-10 flex size-10 items-center justify-center rounded-full border-4 border-background bg-primary/10 text-sm font-semibold text-primary sm:mx-auto sm:mb-4">
                {item.step}
              </span>
              <h3 className="text-base font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:mx-auto sm:max-w-xs">
                {item.description}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Industries */}
      <section className="relative overflow-hidden border-y bg-muted/40 py-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Industries served"
            title="Deployed across heavy and precision manufacturing"
            align="center"
            className="mx-auto"
          />
          <Reveal className="mt-8 flex flex-wrap justify-center gap-3">
            {industries.map((industry) => (
              <Badge
                key={industry}
                variant="secondary"
                className="px-4 py-2 text-sm font-normal transition-colors hover:bg-primary/10 hover:text-primary"
              >
                {industry}
              </Badge>
            ))}
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
