"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { productCategories } from "@/lib/products-data";
import { resolveProductChoice, type ProductChoice } from "@/lib/quote-link";

export const OTHER_PRODUCT: ProductChoice = { value: "other", label: "Other / Not sure" };

type FieldProps = {
  /** What the visitor picked; null until they touch the field. */
  choice: string | null;
  onChoice: (value: string) => void;
};

/**
 * "Product of interest". Starts on the product named in the page address
 * (?product=..., see quote-link.ts) until the visitor picks something else.
 */
export function ProductInterestField(props: FieldProps) {
  // Only this field waits for the address, so the rest of the form is still
  // part of the prerendered page.
  return (
    <Suspense fallback={<ProductSelect {...props} />}>
      <ProductSelectFromUrl {...props} />
    </Suspense>
  );
}

function ProductSelectFromUrl(props: FieldProps) {
  const linked = resolveProductChoice(useSearchParams().get("product"));
  return <ProductSelect {...props} linked={linked} />;
}

function ProductSelect({ choice, onChoice, linked }: FieldProps & { linked?: ProductChoice }) {
  const items: ProductChoice[] = [
    // A single product isn't in the usual list of product lines, so add it on top.
    ...(linked?.value.includes("/") ? [linked] : []),
    ...productCategories.map((category) => ({ value: category.slug, label: category.name })),
    OTHER_PRODUCT,
  ];

  return (
    <div className="space-y-1.5">
      <Label htmlFor="product">Product of interest</Label>
      <Select
        items={items}
        value={(choice ?? linked?.value) || null}
        onValueChange={(value) => onChoice(value ?? "")}
      >
        <SelectTrigger id="product" className="w-full min-w-0">
          <SelectValue placeholder="Select a product line" />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
