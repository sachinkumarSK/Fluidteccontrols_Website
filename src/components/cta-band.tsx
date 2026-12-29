import Link from "next/link";
import { ArrowRight, Phone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PHONE_HREF } from "@/lib/site";

export function CtaBand({
  title = "Have a spec sheet or a problem to solve?",
  description = "Send us your drawing, duty cycle or a description of the process — our engineering team will get back with a configuration and a quote.",
  quoteHref = "/contact",
}: {
  title?: string;
  description?: string;
  /** Where "Request a Quote" goes; product pages pass a link that pre-selects the product. */
  quoteHref?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-brand-navy py-16 sm:py-20">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(60%_60%_at_15%_20%,var(--brand-accent)_0%,transparent_60%)]"
      />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 text-center sm:px-6 lg:px-8">
        <span className="flex items-center gap-2 rounded-full border border-brand-navy-border bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-accent">
          <ShieldCheck className="size-3.5" />
          Trusted by leading manufacturers
        </span>
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl text-balance">
          {title}
        </h2>
        <p className="max-w-2xl text-base leading-relaxed text-brand-navy-muted text-pretty">
          {description}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href={quoteHref} />}
            className="gap-2"
          >
            Request a Quote
            <ArrowRight className="size-4" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<a href={PHONE_HREF} />}
            className="gap-2 border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            <Phone className="size-4" />
            +91 9841727799
          </Button>
        </div>
      </div>
    </section>
  );
}
