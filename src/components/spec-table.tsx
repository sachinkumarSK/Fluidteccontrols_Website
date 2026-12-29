import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { Spec } from "@/lib/products-data";

export function SpecTable({ specs }: { specs: Spec[] }) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableBody>
          {specs.map((spec, i) => (
            <TableRow
              key={spec.label}
              className={cn(
                "transition-colors hover:bg-primary/5",
                i % 2 === 1 && "bg-muted/40",
              )}
            >
              <TableCell className="w-1/2 py-3 font-medium whitespace-normal text-foreground sm:w-2/5">
                {spec.label}
              </TableCell>
              <TableCell className="py-3 whitespace-normal text-muted-foreground">{spec.value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
