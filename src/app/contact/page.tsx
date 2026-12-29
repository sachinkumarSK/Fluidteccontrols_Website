import { Fragment } from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { BusinessJsonLd } from "@/components/business-json-ld";
import { ContactForm } from "@/components/contact-form";
import { ContactMap } from "@/components/contact-map";
import { EMAIL_HREF, PHONE_HREF } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Fluidteccontrols for hydraulic cylinder, power pack, press, SPM and quick die change system enquiries.",
  alternates: { canonical: "/contact" },
};

type ContactLink = { text: string; href: string };

// A line is plain text, or one or more tappable numbers/addresses.
const contactDetails: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  lines: (string | ContactLink[])[];
}[] = [
  {
    icon: MapPin,
    title: "Factory & Head Office",
    lines: ["No SP 49 A, 8th Street,", "3rd Main Road,","Ambattur Industrial Estate,", "Chennai – 600058."],

  },
  {
    icon: Phone,
    title: "Phone",
    lines: [
      [
        { text: "+91 9841727799", href: PHONE_HREF },
        { text: "7397733347", href: "tel:+917397733347" },
      ],
      [
        { text: "+044 – 26250854", href: "tel:+914426250854" },
        { text: "48553352", href: "tel:+914448553352" },
      ],
    ],

  },
  {
    icon: Mail,
    title: "Email",
    lines: [[{ text: "fluidteccontrols@gmail.com", href: EMAIL_HREF }]],
  },
  {
    icon: Clock,
    title: "Working hours",
    lines: ["Mon – Sat: 9:00 AM – 6:30 PM", "Sunday: Closed"],
  },
];

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <BusinessJsonLd />
      <div className="max-w-2xl">
        <Badge variant="outline">Contact</Badge>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Tell us what you&apos;re building.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Share a drawing, a duty cycle, or just describe the process — our
          engineering team typically responds with a configuration and quote
          within 48 hours.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex min-w-0 flex-col rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          <ContactForm />
        </div>

        <div className="min-w-0 space-y-8">
          <ContactMap />
          <div className="grid gap-6 sm:grid-cols-2">
            {contactDetails.map((detail) => (
              <div key={detail.title} className="rounded-xl border bg-card p-5 shadow-sm">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <detail.icon className="size-4.5" strokeWidth={1.5} />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-foreground">
                  {detail.title}
                </h3>
                <div className="mt-1 space-y-0.5">
                  {detail.lines.map((line) => (
                    <p
                      key={typeof line === "string" ? line : line[0].href}
                      className="text-sm text-muted-foreground"
                    >
                      {typeof line === "string"
                        ? line
                        : line.map((link, i) => (
                            <Fragment key={link.href}>
                              {i > 0 && " / "}
                              <a
                                href={link.href}
                                className="inline-block whitespace-nowrap transition-colors hover:text-primary-text max-lg:py-2"
                              >
                                {link.text}
                              </a>
                            </Fragment>
                          ))}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
