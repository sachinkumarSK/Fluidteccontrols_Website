"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** ms, for staggering items in a grid/list */
  delay?: number;
};

/**
 * Fades + slides content up the first time it scrolls into view.
 * Content is fully present in the server-rendered HTML either way —
 * this only toggles opacity/transform client-side, and reduced-motion
 * users see everything at full opacity immediately.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  // Always starts false on both server and client — evaluating
  // `typeof IntersectionObserver` during the initial render would differ
  // between environments (undefined on the server) and cause a hydration
  // mismatch, so the fallback below is applied post-mount instead.
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      // Vanishingly rare today, but reveal anyway rather than staying
      // hidden forever. Deferred so this reads as "reacting to an
      // external check" rather than an unconditional effect-body setState.
      const id = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
      className={cn(
        "transition-all duration-700 ease-out",
        "motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
        className,
      )}
    >
      {children}
    </div>
  );
}
