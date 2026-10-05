import type { Metadata } from "next";
import { Building2, CalendarClock, MapPinned } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/section-heading";
import { ClientTile } from "@/components/client-tile";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import { clients, clientsWithLogosFirst } from "@/lib/clients-data";

export const metadata: Metadata = {
  title: "Our Clients",
  description:
    "Manufacturers across India that use Fluidteccontrols hydraulic cylinders, power packs, presses, special purpose machines and quick die change systems.",
  alternates: { canonical: "/clients" },
};

export default function ClientsPage() {
  const facts = [
    { icon: Building2, value: `${Math.floor(clients.length / 10) * 10}+`, label: "Manufacturers served" },
    { icon: CalendarClock, value: "Since 2002", label: "Building hydraulics" },
    { icon: MapPinned, value: "Pan-India", label: "Customer base" },
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b bg-muted/40">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div>
              <Badge variant="outline">Our Clients</Badge>
              <h1 className="mt-5 max-w-2xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Trusted by leading manufacturers across India
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                From automotive majors to forging, foundry and fastener plants,
                these companies run Fluidteccontrols cylinders, power packs,
                presses and special purpose machines on their shop floors.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {facts.map(({ icon: Icon, value, label }) => (
                <div key={label} className="rounded-xl border bg-card p-3 shadow-sm sm:p-4">
                  <Icon className="size-5 text-primary" strokeWidth={1.75} />
                  <p className="mt-3 text-sm font-semibold whitespace-nowrap text-foreground sm:text-xl">{value}</p>
                  <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Client list"
          title="Companies we supply"
          description="A selection of the manufacturers we build and service hydraulic equipment for."
        />
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {clientsWithLogosFirst().map((client, i) => (
            <li key={client.slug}>
              <Reveal delay={(i % 10) * 40} className="h-full">
                <ClientTile client={client} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand />
    </>
  );
}
