import Image from "next/image";
import { cn } from "@/lib/utils";
import logo from "../../public/images/fluidteccontrols_logo.png";

export function LogoMark({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white">
        <Image src={logo} alt="" className="size-full object-contain p-0.5" />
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
