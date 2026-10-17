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
- **Cloudflare R2** + `@aws-sdk/client-s3` for gallery videos
- Hosted on **Hostinger** (Node.js web app, deployed from GitHub); DNS and CDN on **Cloudflare**

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build + type check
npm start        # serve the production build
npm run gallery:push   # upload gallery videos to Cloudflare R2
```

Copy `.env.example` to `.env.local` and fill it in first. Without it the
site still runs, but the contact form can't send and the Gallery is empty.

## Hosting and deployment

The live site is **https://fluidteccontrols.com**. The old address,
https://fluidteccontrols.in, permanently redirects to it.

| Piece | Where |
|---|---|
| Website | Hostinger, as a Node.js web app built from this GitHub repo. In hPanel it's still listed as `fluidteccontrols.in`, with `fluidteccontrols.com` attached as a parked domain. |
| Domain registration | Hostinger, for both domains |
| DNS for both domains | Cloudflare, Free plan. Manage every DNS record there, not in hPanel. |
| HTTPS and CDN for fluidteccontrols.com | Hostinger's CDN. Cloudflare only answers DNS for the site (records are DNS only). |
| fluidteccontrols.in | A Cloudflare Redirect Rule sends the site to .com. The `media` subdomain still lives here. |
| Gallery videos | Cloudflare R2 bucket `fluidteccontrols`, served at https://media.fluidteccontrols.in |
| Product editor | https://admin.fluidteccontrols.com, a Cloudflare Worker in [admin/](admin/README.md), behind Cloudflare Access |

### Deploying

Push to GitHub. Hostinger installs dependencies, runs `npm run build` and
restarts the app. Adding gallery videos does **not** need a deploy, see
[Gallery videos](#gallery-videos-cloudflare-r2).

Hostinger builds Next.js in standalone mode by wrapping `next.config.js`, so
that file must keep exporting a plain object, not a function.

### Environment variables on Hostinger

In hPanel, open the website's dashboard and click **Environment variables**
in the sidebar. Saving there redeploys the site. The names match
`.env.example`:

- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` for the contact form.
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`,
  `R2_PUBLIC_URL` for the gallery, using the **read-only** R2 token.

Add them one at a time. Don't use "Import .env" with your `.env.local`: it
holds the read & write R2 keys, and its empty lines would overwrite real values.

### fluidteccontrols.com on Cloudflare

| Type | Name | Content | Proxy status |
|---|---|---|---|
| CNAME | fluidteccontrols.com | fluidteccontrols.com.cdn.hstgr.net, Hostinger's CDN in front of the site | **DNS only** |
| CNAME | www | www.fluidteccontrols.com.cdn.hstgr.net | **DNS only** |
| Worker | admin | The product editor | Managed by the Worker's custom domain, don't edit |
| MX, TXT (SPF), CNAME (`hostingermail-*._domainkey`, `autodiscover`, `autoconfig`), TXT `_dmarc` | | Hostinger Email | DNS only. Keep these, or mail to `@fluidteccontrols.com` stops. |

Never turn the proxy (orange cloud) on for the site records. Hostinger's CDN
already sits in front of the site, and running both causes redirect loops.
Hostinger's CDN also issues the site's HTTPS certificate, and it caches the
hashed `/_next/static/` files but not pages, so a deploy shows up right away.

In hPanel the website is still named `fluidteccontrols.in`, with
`fluidteccontrols.com` attached as a parked domain. That's only a label.

### fluidteccontrols.in on Cloudflare

| Type | Name | Content | Proxy status |
|---|---|---|---|
| A | fluidteccontrols.in | 217.21.90.64, the Hostinger server | Proxied |
| AAAA | fluidteccontrols.in | 2a02:4780:11:934:0:219b:2672:4, the Hostinger server | Proxied |
| CNAME | www | fluidteccontrols.in | Proxied |
| A | ftp | 217.21.90.64 | DNS only, because FTP can't pass through the proxy |
| R2 | media | Bucket `fluidteccontrols` | Managed by R2, don't edit |
| Worker | admin | The product editor, which only forwards to admin.fluidteccontrols.com | Managed by the Worker's custom domain |
| TXT | fluidteccontrols.in, `_dmarc`, `*._domainkey` | "This domain sends no email" records | DNS only |

**Rules → Redirect Rules → "Redirect .in to .com"** matches the hostnames
`fluidteccontrols.in` and `www.fluidteccontrols.in` only, so `media` and
`admin` are left alone. It sends a 301 to
`concat("https://fluidteccontrols.com", http.request.uri.path)` and keeps the
query string. Cloudflare answers the redirect itself, so visitors to .in never
reach Hostinger. The A, AAAA and www records just have to stay **Proxied**
for the rule to run.

## What's not in Git

- **Videos:** every `.mp4`, `.mov`, `.webm` and `.m4v` file is ignored. They live in R2.
- **`media/gallery/`:** everything except its README. The videos and the
  list (`gallery.json`) live in R2, so gallery changes never need a push.
- **`.env.local`:** your secrets. `.env.example` is the tracked template.
- **`.claude/`:** local Claude Code tooling, not part of the website.

## How the app is put together

This is a Next.js **App Router** site — almost every page is a plain
Server Component that renders static content or maps over data from
`products-data.ts`, which reads `src/content/products.json` (no client JS, no
API calls). The one exception is the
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
`Fluidteccontrols <enquiries@fluidteccontrols.com>`. Resend gives you DNS
records to add in Cloudflare. Add them next to the Hostinger Email records and
don't replace those, see "fluidteccontrols.com on Cloudflare" above.

Without `RESEND_API_KEY` set, submissions fail gracefully with a toast
asking the visitor to call or email directly — the site still builds and
runs fine, the form just won't deliver until the key is added.

## Where things live

| What | Where |
|---|---|
| Product catalog data (categories, variants, specs) | [src/content/products.json](src/content/products.json), with its types and helpers in [src/lib/products-data.ts](src/lib/products-data.ts) |
| Product editor app (admin.fluidteccontrols.com) | [admin/](admin/README.md) |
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
| R2 connection and public video URLs | [src/lib/r2.ts](src/lib/r2.ts) |
| Gallery upload script (`npm run gallery:push`) | [scripts/upload-gallery.mjs](scripts/upload-gallery.mjs) |
| Environment variable template | [.env.example](.env.example) |

## Adding or editing products

**Without code:** use the product editor at https://admin.fluidteccontrols.com.
It adds, edits, moves and deletes products and their photos, and publishes
each change as one commit on `master`, which Hostinger then deploys. Setup
and the how-to guide are in [admin/README.md](admin/README.md). Because it
commits to `master`, run `git pull` before you start coding.

**In code:** everything under **Products** is generated from
`src/content/products.json`. To add a new variant to an existing category
(e.g. a new cylinder type), add an entry to that category's `variants`
array — the listing page and a new detail page at
`/products/<category>/<new-slug>` appear automatically, including its spec
table. To add a whole new category, add a new object to the top-level array
and give it an icon in the `categoryIcons` maps in `site-header.tsx`,
`page.tsx` and `products/page.tsx`.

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

Videos are **not** stored in this repo. They live in the Cloudflare R2 bucket
`fluidteccontrols` and are served from https://media.fluidteccontrols.in
through Cloudflare's CDN. Storage is free up to 10 GB and about $1.35 a
month at 100 GB. Bandwidth is always free.

```
Gallery tab of admin.fluidteccontrols.com  (writes through the editor's R2 binding)
  or media/gallery/ on your computer      (npm run gallery:push, read & write R2 token in .env.local)
        │
        ▼
R2 bucket fluidteccontrols  gallery/<slug>.mp4, gallery/<slug>.jpg, gallery/gallery.json
        │  src/lib/gallery-data.ts lists it server-side (read-only token on Hostinger)
        ▼
/gallery page               re-checks the bucket at most every 5 minutes, no redeploy
        │  <video src="https://media.fluidteccontrols.in/gallery/<slug>.mp4?v=<etag>">
        ▼
visitor's browser           streams the video from Cloudflare's CDN
```

The easiest way to add, edit, reorder or remove videos is the **Gallery**
tab of the product editor at https://admin.fluidteccontrols.com, which
uploads straight to the bucket. From your computer: put the video in
`media/gallery/`, run `npm run gallery:pull`, add an entry to
`gallery.json` and run `npm run gallery:push`. The full guide, including
setting up a new computer and troubleshooting, is in
[media/gallery/README.md](media/gallery/README.md).

## Brand colors

The accent/primary color, dark "brand-navy" sections (hero, CTA bands,
footer) and their tokens are defined once in `globals.css` under `:root`
(`--primary`, `--brand-accent`, `--brand-navy`, etc.) and mirrored for dark
mode under `.dark`. Change the color there and it propagates everywhere.

## Known placeholders to fill in before launch

- Real phone number, address and email (currently placeholder values in
  `site-header.tsx`, `site-footer.tsx`, `contact/page.tsx`)
- Product photography in place of every `ImagePlaceholder`, see `public/images/README.txt` for the full list
- Real specifications per product variant in `src/content/products.json`
- `RESEND_API_KEY` env var (see "Linking your Gmail to the enquiry form" above) — required for the contact form to actually send
- Favicon (`src/app/favicon.ico`) is still the default Next.js icon
