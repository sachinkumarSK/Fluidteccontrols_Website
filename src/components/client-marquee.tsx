import { ClientTile } from "@/components/client-tile";
import type { Client } from "@/lib/clients-data";

/**
 * A slow, continuously scrolling row of client tiles (pauses on hover).
 * The list is rendered twice so the loop is seamless; the copy is hidden
 * from screen readers. With reduced motion turned on it simply stays still.
 */
export function ClientMarquee({ clients }: { clients: Client[] }) {
  const row = (copy: boolean) => (
    <ul className="flex shrink-0 gap-3 pr-3" aria-hidden={copy || undefined}>
      {clients.map((client) => (
        <li key={client.slug} className="w-48 shrink-0">
          <ClientTile client={client} />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      {/* About 3.5s per client, so the scroll speed stays the same however many logos there are. */}
      <div className="client-marquee flex w-max" style={{ animationDuration: `${clients.length * 3.5}s` }}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
