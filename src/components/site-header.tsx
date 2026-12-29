"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Cuboid,
  Gauge,
  Menu,
  MoveVertical,
  Phone,
  RefreshCw,
  Settings2,
  SquareStack,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { LogoMark } from "@/components/logo-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { productCategories } from "@/lib/products-data";
import { quoteHrefForPath } from "@/lib/quote-link";
import { PHONE_HREF } from "@/lib/site";
import { cn } from "@/lib/utils";

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "hydraulic-cylinders": MoveVertical,
  "hydraulic-power-packs": Gauge,
  "hydraulic-presses": SquareStack,
  "special-purpose-machines": Settings2,
  "quick-die-change-systems": RefreshCw,
  "manifold-blocks": Cuboid,
};

const secondaryLinks = [
  { href: "/gallery", label: "Gallery" },
  { href: "/clients", label: "Clients" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = usePathname();
  // On a product page, "Request a Quote" opens the form with that product chosen.
  const quoteLink = quoteHrefForPath(pathname);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-background/97 backdrop-blur transition-shadow duration-300",
        scrolled ? "border-border shadow-sm" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <LogoMark serifName />
        </Link>

        <div className="hidden lg:flex lg:items-center lg:gap-1">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/" />}
                  data-active={pathname === "/" ? "true" : undefined}
                  className="text-sm font-medium data-[active=true]:text-primary-text"
                >
                  Home
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger
                  className={cn(pathname.startsWith("/products") && "text-primary-text")}
                >
                  Products
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-150 grid-cols-2 gap-1 p-2">
                    {productCategories.map((category) => {
                      const Icon = categoryIcons[category.slug] ?? Settings2;
                      return (
                        <li key={category.slug}>
                          <NavigationMenuLink
                            render={<Link href={`/products/${category.slug}`} />}
                            className="flex-row items-start gap-3 rounded-lg p-3"
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <Icon className="size-4.5" />
                            </span>
                            <span className="flex flex-col gap-0.5">
                              <span className="text-sm font-semibold text-foreground">
                                {category.name}
                              </span>
                              <span className="text-xs leading-relaxed text-muted-foreground">
                                {category.tagline}
                              </span>
                            </span>
                          </NavigationMenuLink>
                        </li>
                      );
                    })}
                    <li className="col-span-2">
                      <NavigationMenuLink
                        render={<Link href="/products" />}
                        className="justify-center gap-1.5 rounded-lg bg-muted/60 py-2.5 text-sm font-medium text-primary-text"
                      >
                        View all products
                        <ArrowRight className="size-3.5" />
                      </NavigationMenuLink>
                    </li>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/gallery" />}
                  data-active={pathname === "/gallery" ? "true" : undefined}
                  className="text-sm font-medium data-[active=true]:text-primary-text"
                >
                  Gallery
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/clients" />}
                  data-active={pathname === "/clients" ? "true" : undefined}
                  className="text-sm font-medium data-[active=true]:text-primary-text"
                >
                  Clients
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/about" />}
                  data-active={pathname === "/about" ? "true" : undefined}
                  className="text-sm font-medium data-[active=true]:text-primary-text"
                >
                  About
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<Link href="/contact" />}
                  data-active={pathname === "/contact" ? "true" : undefined}
                  className="text-sm font-medium data-[active=true]:text-primary-text"
                >
                  Contact
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <a
            href={PHONE_HREF}
            className="hidden items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground xl:flex"
          >
            <Phone className="size-3.5" />
            +91 9841727799
          </a>
          <ThemeToggle />
          <Button nativeButton={false} render={<Link href={quoteLink} />} className="hidden sm:inline-flex">
            Request a Quote
          </Button>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger render={<Button variant="outline" size="icon" className="lg:hidden" />}>
              <Menu className="size-4" />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85%] p-0 sm:max-w-sm">
              <SheetHeader className="border-b">
                <SheetTitle>
                  {/* Smaller, so it clears the menu's close button. */}
                  <LogoMark serifName nameClassName="text-[clamp(1rem,calc(10vw-1rem),2rem)]" />
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  Home
                </Link>
                <div className="mt-2 border-t pt-2">
                  <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Products
                  </p>
                  {productCategories.map((category) => (
                    <Link
                      key={category.slug}
                      href={`/products/${category.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
                <div className="mt-2 border-t pt-2">
                  {secondaryLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </nav>
              <div className="border-t p-4">
                <Button
                  nativeButton={false}
                  render={<Link href={quoteLink} onClick={() => setMobileOpen(false)} />}
                  className="w-full"
                >
                  Request a Quote
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
