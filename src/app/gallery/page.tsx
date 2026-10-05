import type { Metadata } from "next";
import { Clapperboard } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { CtaBand } from "@/components/cta-band";
import { VideoGallery } from "@/components/video-gallery";
import { getGalleryVideos } from "@/lib/gallery-data";

// Videos live in the Cloudflare R2 bucket, not in the repo, so re-check the
// bucket at most every 5 minutes: new uploads appear without a redeploy.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Watch our hydraulic cylinders, power packs, presses, SPMs and quick die change systems in action.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const videos = await getGalleryVideos();

  return (
    <>
      <section className="relative overflow-hidden border-b bg-muted/40">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Badge variant="outline">Gallery</Badge>
          <h1 className="mt-5 max-w-2xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            See the machines at work
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Short walkthroughs and on-floor footage of our cylinders, power
            packs, presses and special purpose machines — click any
            thumbnail to play.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {videos.length > 0 ? (
          <VideoGallery videos={videos} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed p-16 text-center">
            <Clapperboard className="size-9 text-muted-foreground/50" strokeWidth={1.25} />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Videos will show up here as soon as they&apos;re added — see
              media/gallery/README.md for how to publish one.
            </p>
          </div>
        )}
      </section>

      <CtaBand />
    </>
  );
}
