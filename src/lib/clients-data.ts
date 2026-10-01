import clientList from "@/content/clients.json";
import { resolveImage } from "@/lib/image-source";

export type Client = { name: string; slug: string };

/**
 * Companies shown on the Clients page and the homepage strip, in display
 * order. Edit src/content/clients.json to add, remove or rename a client.
 */
export const clients: Client[] = clientList;

/**
 * The client's logo, if one has been dropped into
 * public/images/clients/<slug>.(jpg|jpeg|png|webp|avif); otherwise null and
 * the tile shows the company's initials. Server-only: it checks the disk.
 */
export function clientLogo(slug: string): string | null {
  return resolveImage(`images/clients/${slug}`);
}

/** Clients that have a logo first (in list order), then the rest. Server-only. */
export function clientsWithLogosFirst(list: Client[] = clients): Client[] {
  const withLogo = list.filter((client) => clientLogo(client.slug));
  return [...withLogo, ...list.filter((client) => !withLogo.includes(client))];
}

/** Clients that have a logo, for the homepage strip. Server-only. */
export function clientsWithLogos(list: Client[] = clients): Client[] {
  return list.filter((client) => clientLogo(client.slug));
}

const SKIP_WORDS = new Set(["&", "and", "the", "of"]);

/** Two or three letters for the badge shown when there's no logo, e.g. "WI", "USK", "SS". */
export function clientInitials(name: string): string {
  const words = name
    .replace(/[()]/g, " ")
    .split(/[\s-]+/)
    .filter((word) => word && !SKIP_WORDS.has(word.toLowerCase()));
  const first = words[0] ?? "";
  const firstLetters = first.replace(/[^A-Za-z]/g, "");
  // Names that already start with an abbreviation: "USK Hydraulics", "S.S. Industries", "BS&B Safety".
  if (first === first.toUpperCase() && firstLetters.length >= 2 && firstLetters.length <= 3) {
    return firstLetters;
  }
  return words
    .slice(0, 2)
    .map((word) => word.replace(/[^A-Za-z]/g, "").charAt(0).toUpperCase())
    .join("");
}
