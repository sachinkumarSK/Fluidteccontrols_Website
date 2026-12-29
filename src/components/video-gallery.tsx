"use client";

import { useState } from "react";
import Image from "next/image";
import { Play, Video as VideoIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { GalleryVideo } from "@/lib/gallery-data";

export function VideoGallery({ videos }: { videos: GalleryVideo[] }) {
  const [selected, setSelected] = useState<GalleryVideo | null>(null);

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <button
            key={video.slug}
            type="button"
            onClick={() => setSelected(video)}
            className="group flex flex-col overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-foreground/5"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-muted">
              {video.thumbnail ? (
                <Image
                  src={video.thumbnail}
                  alt={video.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <VideoIcon className="size-9 text-muted-foreground/50" strokeWidth={1.25} />
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/10 transition-colors duration-300 group-hover:bg-black/30">
                <span className="flex size-14 items-center justify-center rounded-full bg-black/55 text-white shadow-lg ring-1 ring-white/40 backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Play className="ml-0.5 size-6 fill-current" strokeWidth={1.5} />
                </span>
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-5">
              <h3 className="text-base font-semibold text-foreground">{video.title}</h3>
              <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                {video.description}
              </p>
            </div>
          </button>
        ))}
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="w-full max-w-3xl gap-0 overflow-hidden p-0 sm:max-w-3xl">
          {selected && (
            <>
              <div className="relative aspect-video w-full bg-black">
                <video
                  key={selected.videoUrl}
                  src={selected.videoUrl}
                  controls
                  controlsList="nodownload noremoteplayback"
                  disablePictureInPicture
                  disableRemotePlayback
                  onContextMenu={(e) => e.preventDefault()}
                  autoPlay
                  className="size-full"
                />
              </div>
              <DialogHeader className="gap-2 p-5">
                <DialogTitle className="text-lg">{selected.title}</DialogTitle>
                <DialogDescription className="text-sm leading-relaxed">
                  {selected.description}
                </DialogDescription>
              </DialogHeader>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
