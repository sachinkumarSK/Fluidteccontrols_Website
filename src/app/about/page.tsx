import type { Metadata } from "next";
import {
  Building2,
  Cog,
  Factory,
  FlaskConical,
  Ruler,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/section-heading";
import { SmartImage } from "@/components/smart-image";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Fluidteccontrols is a hydraulic systems manufacturer building cylinders, power packs, presses, SPMs and quick die change systems in-house.",
  alternates: { canonical: "/about" },
};

const milestones = [
  { year: "2002 Founded", title: "Started as a hydraulic cylinder job shop", description: "Began building tie-rod and welded-body cylinders for local machine builders." },
  { year: "2005 Growth", title: "Added power packs & press manufacturing", description: "Expanded into complete hydraulic power packs and H-frame / C-frame press construction." },

  { year: "2010 Automation", title: "Special purpose machines & QDC systems", description: "Extended into engineered SPMs and quick die change systems for automotive and press-shop customers." },
  { year: "2017 Expansion Era", title: "Improved Infrastructure", description: "Enhanced the company's customer from tamilnadu to pan india region with on time delivery and Onsite installation" },
  { year: "2026 Today", title: "Full in-house hydraulic manufacturing", description: "Machining, honing, chrome plating, assembly and testing under a single roof." },
];

const infrastructure = [
  { icon: Factory, title: "CNC Machining", description: "In-house turning, boring and honing for tubes, rods and end caps to precise bore tolerances." },
  { icon: Sparkles, title: "Hard Chrome Plating", description: "Rod plating and grinding lines controlled for finish and hardness to match seal specifications." },
  { icon: Cog, title: "Assembly & Fitting", description: "Dedicated assembly bays for cylinders, power packs, presses and SPM stations." },
  { icon: FlaskConical, title: "Testing Lab", description: "Pressure, leak and load testing rigs used on every unit before dispatch." },
  { icon: Ruler, title: "Design & Engineering", description: "In-house design team working from customer drawings, duty cycles and circuit schematics." },
  { icon: Building2, title: "Assembly Floor", description: "Dedicated bays for press erection, SPM build-up and pre-dispatch trial runs." },
];

const certifications = ["CE Marking (on request)", "Third-Party Load Test Certification", "Material Test Certificates (MTC)"];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b bg-muted/40">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <Badge variant="outline">About Fluidteccontrols</Badge>
              <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Hydraulic systems, engineered and built in-house.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
                Fluidteccontrols manufactures hydraulic cylinders, power packs,
                presses, special purpose machines and quick die change systems
                for industrial customers who run their equipment continuously,
                not occasionally. We hold tolerances because we control the
                process end to end — machining, honing, chrome plating,
                assembly and testing all happen on our own floor.
              </p>
            </div>
            <SmartImage
              src="images/about-facility"
              alt="Fluidteccontrols manufacturing facility"
              ratio="video"
              icon={Factory}
              label="Manufacturing facility"
            />
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal className="rounded-2xl border bg-card p-8 shadow-sm">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Target className="size-5" strokeWidth={1.5} />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              To engineer hydraulic equipment that is sized correctly the
              first time — matched to the actual load, pressure and duty
              cycle of the application, and built to run continuously without
              premature failure.
            </p>
          </Reveal>
          <Reveal delay={80} className="rounded-2xl border bg-card p-8 shadow-sm">
            <span className="flex size-11 items-center justify-center rounded-xl bg-steel-accent-soft text-steel-accent">
              <ShieldCheck className="size-5" strokeWidth={1.5} />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-foreground">Our Vision</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              To be the engineering partner manufacturers call before they
              finalise a machine design — not just a component supplier
              called after the design is already locked.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Milestones */}
      <section className="relative overflow-hidden border-y bg-muted/40 py-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Our journey" title="How we got here" />
          <div className="mt-10 space-y-8 border-l pl-8">
            {milestones.map((milestone, i) => (
              <Reveal key={milestone.title} delay={i * 80} className="relative">
                <span className="absolute -left-9.25 top-1 size-2.5 rounded-full bg-primary ring-4 ring-muted/30" />
                <span className="text-xs font-semibold uppercase tracking-wide text-primary-text">
                  {milestone.year}
                </span>
                <h3 className="mt-1 text-base font-semibold text-foreground">
                  {milestone.title}
                </h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  {milestone.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Infrastructure */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Infrastructure"
          title="Everything under one roof"
          description="Keeping machining, plating, assembly and testing in-house is what lets us hold tolerance and turn quotes around fast."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {infrastructure.map((item, i) => (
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
                <h3 className="mt-4 text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Certifications */}
      <section className="relative overflow-hidden border-t bg-muted/40 py-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Quality" title="Certifications & testing" align="center" className="mx-auto" />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {certifications.map((cert) => (
              <Badge key={cert} variant="secondary" className="px-4 py-2 text-sm font-normal">
                {cert}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
