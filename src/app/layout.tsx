import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/ui/sonner";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { WebMcp } from "@/components/web-mcp";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Lets pages give canonical links as paths ("/about") instead of full URLs.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Hydraulic Cylinder & Power Pack Manufacturer in Chennai | Fluidteccontrols",
    template: "%s | Fluidteccontrols",
  },
  description:
    "Fluidteccontrols designs and manufactures hydraulic cylinders, power packs, hydraulic presses, special purpose machines and quick die change systems for industrial applications.",
  // Shared-link previews. No title or description here on purpose: Next.js
  // then fills them from each page's own title and description. The image
  // comes from app/opengraph-image.tsx.
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <WhatsAppButton />
          <Toaster />
          <WebMcp />
        </ThemeProvider>
      </body>
    </html>
  );
}
