import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type ImageRatio = "square" | "video" | "portrait" | "wide";

type ImagePlaceholderProps = {
  label?: string;
  ratio?: ImageRatio;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  className?: string;
  tone?: "light" | "dark";
};

export const ratioClass: Record<ImageRatio, string> = {
  square: "aspect-square",
  video: "aspect-video",
  portrait: "aspect-[3/4]",
  wide: "aspect-[21/9]",
};

export function ImagePlaceholder({
  label = "Image placeholder",
  ratio = "video",
  icon: Icon = ImageIcon,
  className,
  tone = "light",
}: ImagePlaceholderProps) {
  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border",
        ratioClass[ratio],
        tone === "light"
          ? "border-border bg-muted/60 text-muted-foreground"
          : "border-white/10 bg-white/5 text-white/40",
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 opacity-[0.35]",
          tone === "light"
            ? "bg-[linear-gradient(135deg,transparent_46%,var(--border)_46%,var(--border)_54%,transparent_54%)] bg-[length:14px_14px]"
            : "bg-[linear-gradient(135deg,transparent_46%,rgba(255,255,255,0.12)_46%,rgba(255,255,255,0.12)_54%,transparent_54%)] bg-[length:14px_14px]",
        )}
      />
      <Icon
        className="relative size-9 shrink-0 transition-transform duration-500 ease-out group-hover:scale-110"
        strokeWidth={1.25}
      />
      <span className="relative px-4 text-center text-xs font-medium uppercase tracking-wide">
        {label}
      </span>
    </div>
  );
}
