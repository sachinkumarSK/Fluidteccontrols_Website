import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { LogoMark } from "@/components/logo-mark";
import { productCategories } from "@/lib/products-data";
import { EMAIL_HREF, PHONE_HREF } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-brand-navy-border bg-brand-navy text-brand-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
        <div className="max-w-xs">
          <LogoMark tone="dark" />
          <p className="mt-4 text-sm leading-relaxed text-brand-navy-muted">
            Hydraulic cylinders, power packs, presses, special purpose machines
            and quick die change systems, engineered and built to your process.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Products</h3>
          <ul className="mt-4 space-y-2.5">
            {productCategories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/products/${category.slug}`}
                  className="text-sm text-brand-navy-muted transition-colors hover:text-brand-accent"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Company</h3>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/about" className="text-sm text-brand-navy-muted transition-colors hover:text-brand-accent">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/products" className="text-sm text-brand-navy-muted transition-colors hover:text-brand-accent">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="text-sm text-brand-navy-muted transition-colors hover:text-brand-accent">
                Gallery
              </Link>
            </li>
            <li>
              <Link href="/clients" className="text-sm text-brand-navy-muted transition-colors hover:text-brand-accent">
                Our Clients
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-sm text-brand-navy-muted transition-colors hover:text-brand-accent">
                Contact & Quotes
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Get in touch</h3>
          <ul className="mt-4 space-y-3">
            <li className="flex items-start gap-2.5 text-sm text-brand-navy-muted">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-accent" />
              No SP 49 A, 8th Street, <br />
              3rd Main Road, Ambattur Industrial Estate, <br />
              Chennai – 600058.
            </li>
            <li className="flex items-center gap-2.5 text-sm text-brand-navy-muted">
              <Phone className="size-4 shrink-0 text-brand-accent" />
              <a href={PHONE_HREF} className="transition-colors hover:text-brand-accent max-lg:py-2">
                +91 9841727799
              </a>
            </li>
            <li className="flex items-center gap-2.5 text-sm text-brand-navy-muted">
              <Mail className="size-4 shrink-0 text-brand-accent" />
              <a href={EMAIL_HREF} className="transition-colors hover:text-brand-accent max-lg:py-2">
                fluidteccontrols@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-brand-navy-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-brand-navy-muted sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Fluidteccontrols. All rights reserved.</p>
          <p>
            <Link href="/terms" className="transition-colors hover:text-brand-accent">
              Terms of use
            </Link>
            <span aria-hidden className="mx-2">·</span>
            Engineered & manufactured in India.
          </p>
        </div>
      </div>
    </footer>
  );
}
