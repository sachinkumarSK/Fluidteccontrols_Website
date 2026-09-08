import { Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";

const FACTORY_LAT = 13.0989747;
const FACTORY_LNG = 80.1627976;
const FACTORY_NAME = "Fluidteccontrols";

const embedSrc = `https://www.google.com/maps?q=${FACTORY_LAT},${FACTORY_LNG}&z=17&output=embed`;
const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${FACTORY_LAT},${FACTORY_LNG}`;

/**
 * Embeds Google Maps pinned to the factory address. The embed is a read-only
 * view, so visitors can pan/zoom but can't drop or move any other pin.
 */
export function ContactMap() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="aspect-[21/9] w-full">
        <iframe
          src={embedSrc}
          title={`Map to the ${FACTORY_NAME} factory`}
          className="size-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <div className="flex items-center justify-between gap-4 border-t px-5 py-4">
        <p className="text-sm text-muted-foreground">Ambattur Industrial Estate, Chennai</p>
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          render={<a href={directionsHref} target="_blank" rel="noopener noreferrer" />}
          className="gap-1.5"
        >
          <Navigation className="size-3.5" />
          Get directions
        </Button>
      </div>
    </div>
  );
}
