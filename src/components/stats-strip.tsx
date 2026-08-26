import { Award, Clock3, Gauge, Wrench } from "lucide-react";

const stats = [
  { icon: Wrench, value: "20+", label: "Years engineering hydraulics" },
  { icon: Award, value: "1,200+", label: "Machines commissioned" },
  { icon: Gauge, value: "350 bar", label: "Max system pressure built" },
  { icon: Clock3, value: "48 hr", label: "Typical quote turnaround" },
];

export function StatsStrip() {
  return (
    <section className="border-y bg-muted/40">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 px-4 py-10 sm:px-6 md:grid-cols-4 md:gap-y-0 lg:px-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-start gap-3 px-2 md:border-l md:first:border-l-0 md:px-6 md:first:pl-0"
          >
            <stat.icon className="mt-0.5 hidden size-5 shrink-0 text-primary sm:block" strokeWidth={1.5} />
            <div>
              <p className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
