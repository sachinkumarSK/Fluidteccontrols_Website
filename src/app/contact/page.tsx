import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/smart-image";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Fluidteccontrols for hydraulic cylinder, power pack, press, SPM and quick die change system enquiries.",
};

const contactDetails = [
  {
    icon: MapPin,
    title: "Factory & Head Office",
    lines: ["No SP 49 A, 8th Street,", "3rd Main Road, Ambattur Industrial Estate,","Chennai – 600058."],

  },
  {
    icon: Phone,
    title: "Phone",
    lines: ["+91 9841727799", "+044 – 26250854 / 48553352"],

  },
  {
    icon: Mail,
    title: "Email",
    lines: ["fluidteccontrols@gmail.com"],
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
        <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          <ContactForm />
        </div>

        <div className="space-y-8">
          <SmartImage
            src="images/contact-map"
            alt="Map to the Fluidteccontrols factory"
            ratio="wide"
            label="Factory location map"
          />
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
                    <p key={line} className="text-sm text-muted-foreground">
                      {line}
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
