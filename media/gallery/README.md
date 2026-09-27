# Gallery videos (Cloudflare R2)

The Gallery page (`/gallery`) plays videos straight from a **Cloudflare R2**
bucket, not from this Git repo. Videos, thumbnails and the list of titles
(`gallery.json`) sit in the bucket's `gallery/` folder, and Cloudflare's CDN
delivers them to visitors.

- **Cost:** the first 10 GB of storage are free, and bandwidth is always free.
  Above 10 GB you pay $0.015 per GB per month, so 100 GB costs about $1.35 a month.
- **No redeploy:** the site re-reads the bucket at most every 5 minutes, so a
  new video shows up on its own.
- **This folder** is your local staging area. Everything in it except
  `gallery.json` and this README is ignored by Git.

## One-time setup

1. **Turn on R2.** In the [Cloudflare dashboard](https://dash.cloudflare.com),
   open **R2 Object Storage**. Cloudflare asks for a payment method even on the
   free tier; nothing is charged while you stay under 10 GB.
2. **Create a bucket**, for example `fluidteccontrols`.
3. **Make it public.** Open the bucket, then **Settings → Public access**:
   - For the live site, use **Custom Domains → Connect Domain** with something
     like `media.fluidteccontrols.in`. The domain's DNS must be on Cloudflare
     (in the same account). This is what puts the videos on Cloudflare's CDN.
   - For testing only, you can enable the `r2.dev` URL instead. Cloudflare
     rate-limits it and does not cache it, so don't use it in production.
4. **Create two API tokens** under **R2 → Manage API tokens**, both scoped to
   this bucket:
   - **Object Read & Write** for your own computer, used by `npm run gallery:push`.
   - **Object Read only** for the website's hosting provider.

   Each token shows an **Access Key ID** and a **Secret Access Key** once, so copy
   them right away. Your **Account ID** is on the R2 overview page.
5. **Fill in `.env.local`** in the project root, using `.env.example` as the
   template, with the read & write keys.
6. **Set the same five `R2_*` variables on your hosting provider**, for example
   in the Vercel project settings, using the read-only keys. Redeploy once
   afterwards, because `R2_PUBLIC_URL` is read at build time.
7. **Upload what's already here:**

   ```bash
   npm run gallery:push
   ```

## Adding a video

1. Copy the video into this folder, named after a short slug: lowercase, with
   hyphens and no spaces. Example: `h-frame-press-walkthrough.mp4`.
2. Optionally add a thumbnail with the same slug:
   `h-frame-press-walkthrough.jpg` (`.jpg`, `.png`, `.webp` or `.avif`).
   Without one, the card shows a video icon. Older thumbnails in
   `public/images/gallery/` still work too.
3. Add an entry to `gallery.json`. The order of entries is the order on the page.

   ```json
   {
     "slug": "h-frame-press-walkthrough",
     "title": "H-Frame Press Walkthrough",
     "description": "A full cycle of our 100-ton H-frame press running a straightening job."
   }
   ```

4. Push it:

   ```bash
   npm run gallery:push             # uploads new and changed files only
   npm run gallery:push -- --dry-run # preview what would be uploaded
   ```

5. Commit `gallery.json` so the titles are kept in Git history. The video
   itself is never committed.

The script warns you about any entry that has no video, and any video that
has no entry. Neither of those shows up on the site.

**Uploading through the Cloudflare dashboard instead** works too: open the
bucket's `gallery/` folder, upload the video, and upload the updated
`gallery.json`. For large files, the script is more reliable because it
uploads in parallel chunks.

## Replacing or removing a video

- **Replace:** overwrite the file with the same name and run
  `npm run gallery:push`. Visitors get the new version right away, because the
  site adds a version tag to each video URL.
- **Remove:** delete the entry from `gallery.json` and run
  `npm run gallery:push`. The script never deletes anything from the bucket,
  so delete the video file in the Cloudflare dashboard to free up storage.

## Video tips

- Use **.mp4 with H.264 video and AAC audio**. It plays in every browser;
  `.mov` files often don't play in Chrome or Firefox.
- Compress with [HandBrake](https://handbrake.fr) using the **Fast 1080p30**
  preset, and tick **Web Optimized** so playback starts before the whole file
  downloads.
- Landscape 16:9 fits the thumbnail box best.
