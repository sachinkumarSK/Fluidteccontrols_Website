import Image from "next/image";
import { cn } from "@/lib/utils";
import logo from "../../public/images/fluidteccontrols_logo.png";

export function LogoMark({
  className,
  tone = "light",
  serifName = false,
}: {
  className?: string;
  tone?: "light" | "dark";
  /** Site header style: "FluidtecControls" in Times New Roman, slightly larger. */
  serifName?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white">
        <Image src={logo} alt="" className="size-full object-contain p-0.5" />
      </span>
      <span
        className={cn(
          serifName ? "text-3xl leading-none font-bold" : "font-semibold tracking-tight",
          tone === "dark" ? "text-white" : "text-foreground",
        )}
        style={serifName ? { fontFamily: '"Times New Roman", Times, serif' } : undefined}
      >
        Fluidtec<span className="text-primary">{serifName ? "Controls" : "controls"}</span>
      </span>
    </span>
  );
}
