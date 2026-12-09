import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { TERMS_LAST_UPDATED, termsSections } from "@/lib/terms-content";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms of use for the Fluidteccontrols website: product information, enquiries and orders, intellectual property, liability and governing law.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <Badge variant="outline">Legal</Badge>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        Terms of use
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated: {TERMS_LAST_UPDATED}</p>

      <div className="mt-10 space-y-8">
        {termsSections.map((section) => (
          <div key={section.heading}>
            <h2 className="text-lg font-semibold text-foreground">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
