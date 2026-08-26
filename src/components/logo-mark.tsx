import { cn } from "@/lib/utils";

export function LogoMark({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none" aria-hidden>
          <path
            d="M12 3c1.8 2.6 5 6.7 5 10a5 5 0 1 1-10 0c0-3.3 3.2-7.4 5-10Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span
        className={cn(
          "font-semibold tracking-tight",
          tone === "dark" ? "text-white" : "text-foreground",
        )}
      >
        Fluidtec<span className="text-primary">controls</span>
      </span>
    </span>
  );
}
