# Fluidteccontrols

Marketing & product catalog website for Fluidteccontrols — hydraulic
cylinders, power packs, presses, special purpose machines (SPM) and quick
die change systems.

## Stack

- **Next.js 16** (App Router, Turbopack, React 19)
- **TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui** (Base UI primitives under the hood)
- **next-themes** for the light/dark toggle
- **sonner** for toast notifications

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build + type check
npm start        # serve the production build
```

## How the app is put together

This is a Next.js **App Router** site — almost every page is a plain
Server Component that renders static content or maps over data from
`products-data.ts` (no client JS, no API calls). The one exception is the
contact form, which needs interactivity (typing, submitting, showing a
toast), so it's split in two:

- [src/components/contact-form.tsx](src/components/contact-form.tsx) — a
  **Client Component** (`"use client"`). Owns the form fields and the
  submit handler; renders inside the Server Component
  [src/app/contact/page.tsx](src/app/contact/page.tsx).
- [src/app/actions.ts](src/app/actions.ts) — a **Server Action**
  (`"use server"`). The client form calls `sendContactEnquiry(data)`
  directly like a function, but it actually runs on the server (never
  shipped to the browser), where it's safe to hold the Resend API key.

To change what happens on submit (extra fields, validation, subject line,
etc.), edit `contact-form.tsx` (the form/UI and the `ContactPayload` it
sends) and `actions.ts` (what's done with that payload) together — they
share the `ContactPayload` type.

## Linking your Gmail to the enquiry form ("where do submissions go")

The form sends real email via [Resend](https://resend.com) — it isn't a UI
mock. The flow is:

```
visitor submits form (contact-form.tsx)
        │
        ▼
sendContactEnquiry() Server Action (actions.ts)
        │  reads RESEND_API_KEY / CONTACT_TO_EMAIL / CONTACT_FROM_EMAIL
        ▼
Resend API  →  email lands in CONTACT_TO_EMAIL (your Gmail)
                reply-to is set to the visitor's email, so hitting
                "Reply" in Gmail goes straight back to them
```

To point it at your Gmail:

1. Sign up at resend.com and create an API key: https://resend.com/api-keys
2. Copy `.env.example` to `.env.local`, paste the key into `RESEND_API_KEY`.
3. Set `CONTACT_TO_EMAIL` to **your Gmail address** — that's the only step
   that "links" the Gmail account, there's no OAuth/login involved, Resend
   just sends a normal email to that address.
4. Restart `npm run dev`.

That's it — enquiries go out from Resend's shared `onboarding@resend.dev`
sender to whatever `CONTACT_TO_EMAIL` is (`fluidteccontrols@gmail.com` by
default). No domain verification is required to start.

Once you verify your own domain in Resend
(https://resend.com/domains), set `CONTACT_FROM_EMAIL` in `.env.local` to
send from your own address instead, e.g.
`Fluidteccontrols <enquiries@fluidteccontrols.com>`.

Without `RESEND_API_KEY` set, submissions fail gracefully with a toast
asking the visitor to call or email directly — the site still builds and
runs fine, the form just won't deliver until the key is added.

## Where things live

| What | Where |
|---|---|
| Product catalog data (categories, variants, specs) | [src/lib/products-data.ts](src/lib/products-data.ts) |
| Site-wide colors / brand tokens | [src/app/globals.css](src/app/globals.css) — see the `--brand-*` and `--primary` custom properties |
| Header / nav (incl. the Products mega-menu) | [src/components/site-header.tsx](src/components/site-header.tsx) |
| Footer | [src/components/site-footer.tsx](src/components/site-footer.tsx) |
| Homepage | [src/app/page.tsx](src/app/page.tsx) |
| Product category pages (e.g. `/products/hydraulic-cylinders`) | [src/app/products/[category]/page.tsx](src/app/products/%5Bcategory%5D/page.tsx) — driven entirely by `products-data.ts`, no per-category files needed |
| Product detail pages (e.g. `/products/hydraulic-cylinders/tie-rod-cylinders`) | [src/app/products/[category]/[slug]/page.tsx](src/app/products/%5Bcategory%5D/%5Bslug%5D/page.tsx) |
| Contact page layout (map, address, hours) | [src/app/contact/page.tsx](src/app/contact/page.tsx) |
| Contact form UI + fields | [src/components/contact-form.tsx](src/components/contact-form.tsx) |
| Contact form email sending logic (Server Action) | [src/app/actions.ts](src/app/actions.ts) |
| Where to drop real photos + exact filenames/sizes needed | [public/images/README.txt](public/images/README.txt) |
| Gallery videos: setup, adding, replacing, removing | [media/gallery/README.md](media/gallery/README.md) |
| Gallery data loader (reads the R2 bucket) | [src/lib/gallery-data.ts](src/lib/gallery-data.ts) |

## Adding or editing products

Everything under **Products** is generated from the single array in
`src/lib/products-data.ts`. To add a new variant to an existing category
(e.g. a new cylinder type), add an entry to that category's `variants`
array — the listing page and a new detail page at
`/products/<category>/<new-slug>` appear automatically, including its spec
table. To add a whole new category, add a new object to
`productCategories` and give it an icon in the `categoryIcons` maps in
`site-header.tsx`, `page.tsx` and `products/page.tsx`.

All specs, highlights and applications in there are **placeholder content**
written to be industry-plausible — replace them with real datasheet values
before launch.

## Adding real photos

Every image slot on the site renders `<SmartImage />`
([src/components/smart-image.tsx](src/components/smart-image.tsx)), which
checks `public/images/...` for a real file at request time and falls back to
a labeled `<ImagePlaceholder />` if nothing's there yet.

**You don't need to touch any code** — just drop a photo into
[public/images/](public/images/README.txt) with the exact name that folder's
`README.txt` lists (e.g. `public/images/hero.jpg`), restart/rebuild, and it
replaces that placeholder automatically. That file also has the full list of
every image the site needs, the folder each goes in, and the recommended
pixel size, plus a checklist to track progress. 28 images cover every slot
on the site; add them whenever you have the photo, in any order.

## Gallery videos (Cloudflare R2)

Videos are **not** stored in this repo. They live in a Cloudflare R2 bucket
and are served from Cloudflare's CDN. Storage is free up to 10 GB and about
$1.35 a month at 100 GB, and bandwidth is always free.

```
media/gallery/  (local, git-ignored except gallery.json)
        │  npm run gallery:push
        ▼
R2 bucket  gallery/<slug>.mp4, gallery/<slug>.jpg, gallery/gallery.json
        │  src/lib/gallery-data.ts lists the bucket (server-side, S3 API)
        ▼
/gallery page  (re-checks the bucket at most every 5 minutes, no redeploy)
        │  <video src="R2_PUBLIC_URL/gallery/<slug>.mp4?v=<etag>">
        ▼
visitor's browser streams straight from Cloudflare's CDN
```

One-time setup and the day-to-day steps are in
[media/gallery/README.md](media/gallery/README.md). Without the `R2_*`
variables from `.env.example`, the site still builds and the Gallery page
just shows its empty state.

## Brand colors

The accent/primary color, dark "brand-navy" sections (hero, CTA bands,
footer) and their tokens are defined once in `globals.css` under `:root`
(`--primary`, `--brand-accent`, `--brand-navy`, etc.) and mirrored for dark
mode under `.dark`. Change the color there and it propagates everywhere.

## Known placeholders to fill in before launch

- Real phone number, address and email (currently placeholder values in
  `site-header.tsx`, `site-footer.tsx`, `contact/page.tsx`)
- Product photography in place of every `ImagePlaceholder`
- Real specifications per product variant in `products-data.ts`
- `RESEND_API_KEY` env var (see "Linking your Gmail to the enquiry form" above) — required for the contact form to actually send
- Favicon (`src/app/favicon.ico`) is still the default Next.js icon
- Product photography — see `public/images/README.txt` for the full list and how to add it
- `R2_*` env vars and the R2 bucket for gallery videos (see [media/gallery/README.md](media/gallery/README.md))
