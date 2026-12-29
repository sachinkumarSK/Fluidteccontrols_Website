import Image from "next/image";
import { clientInitials, clientLogo, type Client } from "@/lib/clients-data";
import { cn } from "@/lib/utils";

/**
 * One client card: the logo on a white panel with the company name below.
 * Clients without a logo yet show their initials in the same spot.
 */
export function ClientTile({ client, className }: { client: Client; className?: string }) {
  const logo = clientLogo(client.slug);
  return (
    <div
      className={cn(
        "flex h-full flex-col items-center gap-3 rounded-xl border bg-card p-3 text-center shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md hover:shadow-foreground/5",
        className,
      )}
    >
      <div className="flex h-24 w-full items-center justify-center rounded-lg bg-white px-4 py-3">
        {logo ? (
          <span className="relative h-full w-full">
            <Image src={logo} alt="" fill sizes="200px" className="object-contain" />
          </span>
        ) : (
          <span
            aria-hidden
            className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold tracking-wide text-primary-text"
          >
            {clientInitials(client.name)}
          </span>
        )}
      </div>
      <span className="px-1 pb-1 text-sm leading-snug font-medium text-foreground">{client.name}</span>
    </div>
  );
}
