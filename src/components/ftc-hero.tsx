"use client";

import { useEffect, useRef } from "react";

import { YearsEmblem } from "@/components/years-emblem";

const LINES = [
  { letter: "F", phrase: "Formulating Design into Automation" },
  { letter: "T", phrase: "Trusted Quality for 25 Years" },
  { letter: "C", phrase: "Creativity Meets Functionality" },
];

/** "FluidTecControls", split after each capital: F·luid, T·ec, C·ontrols. */
const WORD = [
  ["F", "luid"],
  ["T", "ec"],
  ["C", "ontrols"],
] as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Repeatable pseudo-random 0..1 per index, so each dust particle keeps its own path. */
const noise = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * The homepage hero, pinned while the visitor scrolls through it:
 *
 * 1. It opens on "FluidTecControls" as one bold horizontal word.
 * 2. Scrolling dissolves the lowercase letters into dust while F, T and C
 *    glide down into a vertical stack.
 * 3. In the same scroll, each letter's phrase materialises from dust, left
 *    to right.
 *
 * On wide screens a "25+ YEARS" emblem sits still on the right throughout.
 *
 * Everything is driven by scroll position (no timers), so scrolling back
 * up plays it in reverse. With reduced motion turned on, the section isn't
 * pinned and shows the finished stack (see .ftc-* in globals.css). The
 * server renders the opening state, so the word shows before JavaScript.
 */
export function FtcHero({ before, after }: { before?: React.ReactNode; after: React.ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const all = <T extends HTMLElement>(selector: string) => [...section.querySelectorAll<T>(selector)];
    const wordCaps = all("[data-word-cap]");
    const wordRest = all("[data-word-rest]");
    const caps = all("[data-cap]");
    const lines = all("[data-line]").map((line) => ({ line, chars: [...line.querySelectorAll<HTMLElement>("[data-char]")] }));

    // How far each travelling capital has to move (and scale) to sit exactly
    // on its letter in the horizontal word.
    let offsets = caps.map(() => ({ x: 0, y: 0, scale: 1 }));

    const progress = () => {
      const rect = section.getBoundingClientRect();
      const stickyTop = parseFloat(getComputedStyle(sticky).top) || 0;
      const distance = rect.height - sticky.offsetHeight;
      return distance > 0 ? clamp((stickyTop - rect.top) / distance) : 1;
    };

    const render = () => {
      const p = progress();
      const started = p > 0.002;

      // The word's own capitals hand over to the travelling ones the moment
      // scrolling starts; they sit in the same spot, so the swap is invisible.
      wordCaps.forEach((el) => (el.style.opacity = started ? "0" : "1"));
      caps.forEach((cap, k) => {
        const t = easeInOut(clamp((p - 0.06 - k * 0.04) / 0.42));
        const { x, y, scale } = offsets[k];
        cap.style.opacity = started ? "1" : "0";
        cap.style.transform = `translate(${x * (1 - t)}px, ${y * (1 - t)}px) scale(${scale + (1 - scale) * t})`;
      });

      // Lowercase letters crumble into dust: drift, spin, blur and fade.
      wordRest.forEach((el, i) => {
        const t = easeOut(clamp((p - 0.02 - noise(i + 1) * 0.12) / 0.24));
        el.style.opacity = String(1 - t);
        el.style.transform =
          t > 0
            ? `translate(${(noise(i + 7) - 0.35) * 70 * t}px, ${(noise(i + 13) - 0.75) * 80 * t}px) rotate(${(noise(i + 3) - 0.5) * 50 * t}deg) scale(${1 - 0.45 * t})`
            : "";
        el.style.filter = t > 0 ? `blur(${t * 6}px)` : "";
      });

      // Phrases gather out of dust, sweeping left to right, one line after another.
      lines.forEach(({ chars }, lineIndex) => {
        chars.forEach((el, j) => {
          const start = 0.3 + lineIndex * 0.1 + (j / chars.length) * 0.3;
          const t = easeOut(clamp((p - start) / 0.14));
          const seed = lineIndex * 100 + j;
          el.style.opacity = String(t);
          el.style.transform =
            t < 1
              ? `translate(${(noise(seed) - 0.85) * 80 * (1 - t)}px, ${(noise(seed + 1) - 0.5) * 60 * (1 - t)}px) rotate(${(noise(seed + 2) - 0.5) * 40 * (1 - t)}deg) scale(${0.55 + 0.45 * t})`
              : "";
          el.style.filter = t < 1 ? `blur(${(1 - t) * 8}px)` : "";
        });
      });
    };

    const measure = () => {
      caps.forEach((cap) => (cap.style.transform = "none"));
      offsets = caps.map((cap, k) => {
        const from = wordCaps[k].getBoundingClientRect();
        const to = cap.getBoundingClientRect();
        return { x: from.left - to.left, y: from.top - to.top, scale: from.height / to.height };
      });
      // Each phrase letter carries a slice of one gradient spanning its whole
      // line, so the line reads as a single sweep from light to strong red.
      lines.forEach(({ line, chars }) => {
        chars.forEach((el) => (el.style.transform = "none"));
        const lineRect = line.getBoundingClientRect();
        chars.forEach((el) => {
          const rect = el.getBoundingClientRect();
          el.style.backgroundSize = `${lineRect.width}px 100%`;
          el.style.backgroundPosition = `${lineRect.left - rect.left}px 0`;
        });
      });
      render();
    };

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(render);
    };
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    // Tall section with a pinned panel inside: the extra height is the scroll
    // distance the animation plays over. No overflow-hidden here, or the
    // panel couldn't stick.
    <section ref={sectionRef} className="relative h-[165svh] bg-brand-navy motion-reduce:h-auto">
      <div
        ref={stickyRef}
        className="sticky top-[calc(4rem+1px)] flex h-[calc(100svh-4rem-1px)] flex-col justify-center overflow-hidden motion-reduce:static motion-reduce:h-auto motion-reduce:min-h-[calc(100svh-4rem-1px)]"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50 [background:radial-gradient(50%_50%_at_80%_0%,var(--brand-accent)_0%,transparent_60%)]"
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            {before}

            <h1 className="relative mt-6">
              <span className="sr-only">
                FluidTecControls: Formulating Design into Automation. Trusted Quality for 25 Years. Creativity
                Meets Functionality.
              </span>

              {/* Opening state: the whole name, centred on the stack it becomes. */}
              <span
                aria-hidden
                className="ftc-word pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-[clamp(1.75rem,9.8vw,6rem)] leading-none font-black whitespace-nowrap"
              >
                {WORD.map(([cap, rest]) => (
                  <span key={cap}>
                    <span data-word-cap className="text-gradient-red inline-block">
                      {cap}
                    </span>
                    {[...rest].map((letter, i) => (
                      <span key={i} data-word-rest className="text-gradient-red inline-block">
                        {letter}
                      </span>
                    ))}
                  </span>
                ))}
              </span>

              {/* Finished state: F, T, C stacked, each starting its phrase. */}
              <span aria-hidden className="block space-y-1 sm:space-y-2">
                {LINES.map(({ letter, phrase }) => (
                  <span key={letter} className="flex items-center gap-4 sm:gap-6">
                    <span
                      data-cap
                      className="ftc-cap text-gradient-red inline-block w-[0.78em] shrink-0 origin-top-left text-6xl leading-none font-black sm:text-7xl lg:text-8xl"
                    >
                      {letter}
                    </span>
                    <span
                      data-line
                      className="ftc-line text-[1.35rem] leading-tight font-extrabold tracking-tight sm:text-3xl lg:text-[2.1rem] lg:whitespace-nowrap"
                    >
                      {phrase.split(" ").map((word, w, words) => (
                        <span key={w}>
                          <span className="inline-block whitespace-nowrap">
                            {[...word].map((char, c) => (
                              <span key={c} data-char className="ftc-char">
                                {char}
                              </span>
                            ))}
                          </span>
                          {w < words.length - 1 && " "}
                        </span>
                      ))}
                    </span>
                  </span>
                ))}
              </span>
            </h1>


            {after}
          </div>

          {/* Always visible, so it has to clear the opening word: beside it from xl up, below it on lg. */}
          <div className="pointer-events-none absolute inset-y-0 right-8 hidden w-48 items-end pb-28 lg:flex xl:right-4 xl:w-60 xl:items-center xl:pb-0 2xl:-right-16">
            <div data-emblem className="relative w-full">
              {/* Darkens the machines behind the letters so they stand out. */}
              <div
                aria-hidden
                className="absolute -inset-x-1/4 -inset-y-1/2 [background:radial-gradient(closest-side,rgb(5_12_28/0.8)_0%,rgb(5_12_28/0.55)_50%,transparent_100%)]"
              />
              <YearsEmblem className="relative w-full [filter:drop-shadow(0_0_22px_rgb(242_40_30/0.35))_drop-shadow(0_4px_2px_rgb(0_0_0/0.35))]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
