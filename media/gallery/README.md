# Gallery videos (Cloudflare R2)

The Gallery page, https://fluidteccontrols.com/gallery, plays videos straight
from the Cloudflare R2 bucket **fluidteccontrols**, served at
**https://media.fluidteccontrols.in**. The videos, their thumbnails and
`gallery.json` live in the bucket's `gallery/` folder. None of them are
stored in Git, so gallery changes never redeploy the website.

- **Cost:** the first 10 GB of storage are free, and bandwidth is always free.
  Above 10 GB you pay $0.015 per GB per month, so 100 GB costs about $1.35 a month.
- **No redeploy:** the site re-reads the bucket at most every 5 minutes, so
  changes show up on their own. You never need to push to GitHub for a video.
- **This folder** is your local staging area. Git ignores everything in it
  except this README, including your copy of `gallery.json`.

**Easiest way: the product editor.** The **Gallery** tab at
https://admin.fluidteccontrols.com adds, edits, reorders and removes videos
with no files or commands (see admin/README.md). The rest of this guide is
for doing it from your computer instead.

**The bucket's list is the master copy, and it isn't in Git.** The editor
changes `gallery/gallery.json` in the bucket directly, so `git pull` doesn't
bring it. Run `npm run gallery:pull` to copy it into this folder before
editing it. `npm run gallery:push` downloads it first if you don't have it,
and refuses to upload your list if it was changed in the editor since your
last pull (it still uploads video files).

## Adding a video

1. **Copy the video into this folder.** Its file name without the extension
   is its **slug**. Lowercase with hyphens is easiest, like
   `h-frame-press-walkthrough.mp4`. Capitals and underscores work too, as in
   `100_ton_High_speed_Press.mp4`, but the slug in `gallery.json` must match
   the file name exactly, capital letters included.
2. **Optionally add a thumbnail** with the same slug, like
   `h-frame-press-walkthrough.jpg`. `.jpg`, `.png`, `.webp` and `.avif` all
   work. Without one, the card shows a video icon. Older thumbnails in
   `public/images/gallery/` still work too.
3. **Run `npm run gallery:pull`, then add an entry to `gallery.json`.** The
   pull makes sure you start from the latest list. The order of entries is
   the order on the page.

   ```json
   {
     "slug": "h-frame-press-walkthrough",
     "title": "H-Frame Press Walkthrough",
     "description": "A full cycle of our 100-ton H-frame press running a straightening job."
   }
   ```

4. **Upload:**

   ```bash
   npm run gallery:push              # uploads new and changed files only
   npm run gallery:push -- --dry-run # preview, and show any warnings
   ```

The video appears on the site within about 5 minutes. The script warns you
about any entry that has no video and any video that has no entry. Neither
of those shows up on the site.

**Uploading through the Cloudflare dashboard** works too. Open the bucket's
`gallery/` folder, upload the video, and upload the updated `gallery.json`.
For large files the script is more reliable, because it uploads in parallel
chunks and skips files that are already there.

## Replacing or removing a video

- **Replace:** overwrite the file with the same name and run
  `npm run gallery:push`. Visitors get the new version right away, because the
  site adds a version tag to each video URL.
- **Remove:** run `npm run gallery:pull`, delete the entry from
  `gallery.json` and run `npm run gallery:push`. The script never deletes anything from the bucket,
  so delete the video file in the Cloudflare dashboard to free up storage.

## Setting up on a new computer

A fresh clone only has this README in this folder, because the videos and
the list aren't in Git. That's fine: the bucket already holds them, and the
upload script only sends what's in this folder and never deletes anything.

1. Run `npm install`.
2. Copy `.env.example` to `.env.local`. `R2_BUCKET` and `R2_PUBLIC_URL`
   are already filled in.
3. Fill in `R2_ACCOUNT_ID`. It's the long code at the start of the bucket's
   S3 API address, just before `.r2.cloudflarestorage.com`.
4. Fill in `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` from a **read & write**
   token. Cloudflare shows a token's secret only once, so if you don't have it,
   create a new token as described below.
5. Run `npm run gallery:pull` to get the current list into `gallery.json`.

## How it's set up

| Piece | Setting |
|---|---|
| Bucket | `fluidteccontrols`, in Cloudflare R2 |
| Public address | https://media.fluidteccontrols.in, connected under the bucket's **Settings → Custom Domains** |
| r2.dev address | Not used by the site. Cloudflare rate-limits it, so you can disable it. |
| Upload token | Account API token, **Object Read & Write**, limited to the bucket. Its keys go in your `.env.local`. |
| Website token | Account API token `fluidteccontrols-website`, **Object Read only**, limited to the bucket. Its keys are in Hostinger's **Environment variables**. |

**To create or replace a token:** in Cloudflare, open **R2 Object Storage →
Manage API tokens → Create Account API token**. Choose the permission above,
pick **Apply to specific buckets only → fluidteccontrols**, and create it.
Copy the **Access Key ID** and **Secret Access Key**, since the secret is
shown only once. You don't need the "Token value". Put the keys where the
table says, then delete the old token.

Changing the variables on Hostinger redeploys the site automatically.

## Troubleshooting

- **A video doesn't appear:** wait 5 minutes and reload. Then run
  `npm run gallery:push -- --dry-run` and read its warnings. The usual cause
  is a slug that doesn't match the file name exactly, including capital letters.
- **"Missing R2_… in .env.local":** fill in the empty values in `.env.local`.
- **"Could not read bucket":** the keys are wrong, or the token isn't allowed
  to use the `fluidteccontrols` bucket.
- **The video shows but won't play:** it's usually a `.mov` file or an unusual
  format. Convert it to MP4 as described below and upload it again.

## Video tips

- Use **.mp4 with H.264 video and AAC audio**. It plays in every browser;
  `.mov` files often don't play in Chrome or Firefox.
- Compress with [HandBrake](https://handbrake.fr) using the **Fast 1080p30**
  preset, and tick **Web Optimized** so playback starts before the whole file
  downloads.
- Landscape 16:9 fits the thumbnail box best.
