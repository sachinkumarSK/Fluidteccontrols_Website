"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Box, ImageIcon, Move3d } from "lucide-react";

import type { ProductModel } from "@/components/three/three-canvas";
import { cn } from "@/lib/utils";

// Three.js (~140 KB gzipped) loads in its own chunk, only in the browser and
// only on the product pages that show a model.
const ThreeCanvas = dynamic(() => import("@/components/three/three-canvas"), { ssr: false });

/**
 * A product line's interactive 3D model in the spot where its photo sits,
 * with a switch to flip between the 3D model and the photo. Drag to rotate
 * on desktop; on touch screens the model turns on its own.
 */
export function ProductModelViewer({
  model,
  label,
  photo,
  reference,
}: {
  model: ProductModel;
  /** Describes the model for screen readers. */
  label: string;
  /** The category photo (rendered on the server); omit when there is none. */
  photo?: React.ReactNode;
  /** The catalog product the model was based on. */
  reference?: { name: string; href: string };
}) {
  const [view, setView] = useState<"3d" | "photo">("3d");

  return (
    <div>
      <div className="relative">
        {view === "3d" ? (
          <div
            role="img"
            aria-label={label}
            className="relative aspect-video w-full overflow-hidden rounded-2xl border bg-brand-navy"
          >
            {/* Soft light behind the model, and a faint grid floor. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 [background:radial-gradient(55%_60%_at_50%_45%,color-mix(in_oklch,var(--brand-accent)_22%,transparent)_0%,transparent_70%)]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(70%_70%_at_50%_60%,black_30%,transparent_100%)]"
            />
            <ThreeCanvas model={model} fallback={photo} />
            <span
              aria-hidden
              className="pointer-events-none absolute right-3 bottom-3 hidden items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur [@media(hover:hover)_and_(pointer:fine)]:flex"
            >
              <Move3d className="size-3.5" />
              Drag to rotate
            </span>
          </div>
        ) : (
          photo
        )}

        {photo && (
          <div
            role="group"
            aria-label="Choose view"
            className="absolute top-3 left-3 z-10 flex gap-1 rounded-lg bg-black/45 p-1 backdrop-blur"
          >
            <ViewButton active={view === "3d"} onClick={() => setView("3d")} icon={Box} label="3D model" />
            <ViewButton active={view === "photo"} onClick={() => setView("photo")} icon={ImageIcon} label="Photo" />
          </div>
        )}
      </div>

      {reference && (
        <p className="mt-3 text-sm text-muted-foreground">
          3D model based on{" "}
          <Link href={reference.href} className="font-medium text-primary hover:underline">
            {reference.name}
          </Link>
        </p>
      )}
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none",
        active ? "bg-white text-brand-navy" : "text-white/80 hover:bg-white/10 hover:text-white",
      )}
    >
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}
