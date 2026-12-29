"use client";

import { useState } from "react";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type FilterItem = {
  key: string;
  /** Everything the visitor can search this card by. */
  searchText: string;
  /** The card itself, rendered on the server. */
  card: React.ReactNode;
};

/** Lower case, with hyphens as spaces, so "tie rod" finds "Tie-Rod". */
const normalise = (text: string) => text.toLowerCase().replace(/[-\s]+/g, " ").trim();

/**
 * A grid of product cards with a search box above it that narrows the list
 * as the visitor types. Every card stays in the page (just hidden), so search
 * engines and visitors without JavaScript still get the full list.
 */
export function VariantFilter({ items, label }: { items: FilterItem[]; label: string }) {
  const [query, setQuery] = useState("");
  const words = normalise(query).split(" ").filter(Boolean);
  const matches = new Set(
    items
      .filter((item) => {
        const text = normalise(item.searchText);
        return words.every((word) => text.includes(word));
      })
      .map((item) => item.key),
  );

  return (
    <>
      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <div className="relative w-full sm:max-w-sm">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={label}
            placeholder="Search by name, size or use"
            className="bg-card pl-9 lg:h-10"
          />
        </div>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          Showing {matches.size} of {items.length}
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:gap-6 lg:grid-cols-2">
        {items.map((item) => (
          <div key={item.key} hidden={!matches.has(item.key)}>
            {item.card}
          </div>
        ))}
      </div>

      {matches.size === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">Nothing here matches “{query.trim()}”.</p>
          <Button variant="outline" onClick={() => setQuery("")}>
            Show all
          </Button>
        </div>
      )}
    </>
  );
}
