"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Move3d } from "lucide-react";

import type { ProductModel } from "@/components/three/three-canvas";
import { cn } from "@/lib/utils";

// Three.js (~140 KB gzipped) loads in its own chunk, and only once a
// visitor asks to see the 3D model.
const ThreeCanvas = dynamic(() => import("@/components/three/three-canvas"), { ssr: false });

/**
 * A product line's photo with its interactive 3D model on a second slide.
 * The photo shows first; the visitor presses the arrow to slide to the 3D
 * model and back. Nothing moves on its own. The 3D scene is only loaded
 * when its slide is opened, and is unloaded again after sliding back.
 * Without a photo, the 3D model shows on its own.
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
  /** The category photo, without its own frame (rendered on the server). */
  photo?: React.ReactNode;
  /** The catalog product the model was based on. */
  reference?: { name: string; href: string };
}) {
  const hasPhoto = Boolean(photo);
  const [slide, setSlide] = useState<"photo" | "3d">(hasPhoto ? "photo" : "3d");
  const [sceneLoaded, setSceneLoaded] = useState(!hasPhoto);

  const show3d = () => {
    setSceneLoaded(true);
    setSlide("3d");
  };
  const showPhoto = () => setSlide("photo");

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border bg-muted">
        <div
          className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: slide === "3d" && hasPhoto ? "translateX(-100%)" : undefined }}
          onTransitionEnd={(event) => {
            // Once the 3D slide is fully out of view, stop rendering it.
            if (event.target === event.currentTarget && slide === "photo") setSceneLoaded(false);
          }}
        >
          {hasPhoto && (
            <div className="relative h-full w-full shrink-0" inert={slide !== "photo"}>
              {photo}
            </div>
          )}
          <div
            role="img"
            aria-label={label}
            inert={slide !== "3d"}
            className="relative h-full w-full shrink-0 bg-[radial-gradient(65%_75%_at_50%_40%,#ffffff_0%,#f1f4f8_60%,#e2e8f0_100%)] dark:bg-brand-navy dark:bg-none"
          >
            {/* Soft orange light behind the model, and a faint grid floor (dark lines in light mode, light lines in dark mode). */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-50 [background:radial-gradient(50%_55%_at_50%_45%,color-mix(in_oklch,var(--brand-accent)_22%,transparent)_0%,transparent_70%)] dark:opacity-100"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(15,23,42,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.06)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(70%_70%_at_50%_60%,black_30%,transparent_100%)] dark:hidden"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 hidden [background-image:linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(70%_70%_at_50%_60%,black_30%,transparent_100%)] dark:block"
            />
            {sceneLoaded && <ThreeCanvas model={model} fallback={photo} />}
            <span
              aria-hidden
              className="pointer-events-none absolute right-3 bottom-3 hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-medium text-slate-600 backdrop-blur dark:border-transparent dark:bg-black/40 dark:text-white/80 [@media(hover:hover)_and_(pointer:fine)]:flex"
            >
              <Move3d className="size-3.5" />
              Drag to rotate
            </span>
          </div>
        </div>

        {hasPhoto && (
          <>
            {slide === "photo" ? (
              <button
                type="button"
                onClick={show3d}
                aria-label="Show the 3D model"
                className="absolute top-1/2 right-3 flex h-11 -translate-y-1/2 cursor-pointer items-center gap-0.5 rounded-full border border-black/5 bg-white/90 pr-2.5 pl-4 text-sm font-semibold text-slate-900 shadow-lg backdrop-blur transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                3D
                <ChevronRight className="size-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={showPhoto}
                aria-label="Back to the photo"
                className="absolute top-1/2 left-3 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-black/5 bg-white/90 text-slate-900 shadow-lg backdrop-blur transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                <ChevronLeft className="size-5" />
              </button>
            )}

            <div
              role="group"
              aria-label="Choose view"
              className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-black/45 p-1 backdrop-blur"
            >
              <SlideTab active={slide === "photo"} onClick={showPhoto} label="Photo" />
              <SlideTab active={slide === "3d"} onClick={show3d} label="3D model" />
            </div>
          </>
        )}
      </div>

      {reference && (
        <p className={cn("mt-3 min-h-5 text-sm text-muted-foreground", slide !== "3d" && "invisible")}>
          3D model based on{" "}
          <Link href={reference.href} className="font-medium text-primary-text hover:underline">
            {reference.name}
          </Link>
        </p>
      )}
    </div>
  );
}

function SlideTab({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none",
        active ? "bg-white text-slate-900" : "text-white/80 hover:text-white",
      )}
    >
      {label}
    </button>
  );
}
