# Product editor (admin.fluidteccontrols.com)

A separate, private web app for adding and editing products on
https://fluidteccontrols.com without touching code. It is meant for someone
with no coding knowledge: plain forms for the name, category, photos, key
features, applications and specifications. Its **Gallery** tab also uploads
videos to the website's Gallery page.

The public website does not change and gets no login page. The editor runs
on its own address, `admin.fluidteccontrols.com`, as a Cloudflare Worker.

```
Dad opens admin.fluidteccontrols.com
        │  Cloudflare Access: email one-time code; only allowed emails get through
        ▼
Product editor (Cloudflare Worker, this folder)
        │  checks Cloudflare's signed sign-in token again, then on "Publish"
        │  makes ONE commit on the website's GitHub branch:
        │  src/content/products.json + photos in public/images/products/
        ▼
GitHub (master)  ──►  Hostinger rebuilds the site  ──►  live in about 3–5 minutes
```

Gallery videos take a shorter path and never touch GitHub:

```
Gallery tab  ──►  R2 bucket fluidteccontrols, gallery/ folder  ──►  Gallery page within about 5 minutes
                  (video, thumbnail and gallery.json, uploaded in 10 MB pieces)
```

Cost: free. Cloudflare Workers Free (100,000 requests a day), Cloudflare
Zero Trust Free (up to 50 users), GitHub, and the Hostinger plan you already
pay for.

## One-time setup

Do these in order. Steps 1 and 2 are on your computer; the rest are in
GitHub and Cloudflare.

### 1. Put the website change live first

The editor edits `src/content/products.json`, which only exists after the
`feature/admin-app` branch is merged. The merge changes nothing visible on the
website (all 50 pages were checked to render identically).

```bash
git checkout master
git pull
git merge feature/admin-app
git push
```

Wait for Hostinger to finish redeploying, then check the website still looks
normal.

### 2. Try the editor on your computer (optional, safe)

```bash
cd admin
npm install
npm run playground
```

Open http://127.0.0.1:8787. This uses a fake copy of GitHub filled with the
real products and photos, so nothing you do reaches GitHub or the website.
Stop it with Ctrl+C; everything resets.

### 3. Create the GitHub key

GitHub → your profile picture → **Settings** → **Developer settings** →
**Personal access tokens** → **Fine-grained tokens** → **Generate new token**:

| Field | Value |
|---|---|
| Token name | Fluidteccontrols product editor |
| Expiration | The longest option offered. Put the expiry date in your calendar. |
| Resource owner | sachinkumarSK |
| Repository access | **Only select repositories** → `Fluidteccontrols_webpage` |
| Permissions → Repository permissions → **Contents** | **Read and write** |

Leave every other permission at "No access". Generate it and keep the page
open; you need the token in step 6.

### 4. Turn on Cloudflare Access (the email-code sign-in)

In the Cloudflare dashboard open **Zero Trust**. The first time, it asks you to
pick a **team name** and a plan: choose **Free**. It asks for payment details
even on the Free plan but does not charge. Your team domain is
`https://<team name>.cloudflareaccess.com`.

1. **Settings → Authentication → Login methods**: make sure **One-time PIN**
   is added.
2. **Access controls → Applications → Create new application →
   Self-hosted**, then **Add public hostname**: subdomain `admin`, domain
   `fluidteccontrols.com`.
3. **Access policy**: create one called "Product editors" with action
   **Allow**, and under Include pick **Emails** and add your email and your
   dad's email. (Anyone else is refused.)
4. **Login methods**: One-time PIN.
5. **Session duration**: 24 hours is the default. A week means your dad types
   a code less often.
6. **Create**. Then open the application → **Configure → Additional
   settings** and copy the **Application Audience (AUD) Tag**.

### 5. Fill in the editor's settings

In `admin/wrangler.jsonc`, fill in the three empty values:

```jsonc
"ACCESS_TEAM_DOMAIN": "https://<team name>.cloudflareaccess.com",
"ACCESS_AUD": "<the AUD tag from step 4>",
"ALLOWED_EMAILS": "dad@example.com,you@example.com"
```

None of these are secret, so commit and push the change.

### 6. Deploy the editor

```bash
cd admin
npm install
npx wrangler login              # opens the browser; allow access to your Cloudflare account
npm run deploy                  # creates admin.fluidteccontrols.com
npx wrangler secret put GITHUB_TOKEN   # paste the token from step 3
```

`npm run deploy` also creates the `admin` DNS record for you. Until the token
is added the editor shows a "GitHub key" error; that's expected.

### 7. Check it

1. Open https://admin.fluidteccontrols.com. Cloudflare asks for your email and
   sends a code. (The sign-in page's address also shows your team domain,
   if you need it for step 5.)
2. Open any product, change one letter in the tagline, and **Publish
   changes**.
3. After 3–5 minutes the change is on the website. Put it back the same way,
   or use **Recent changes → Undo**.

Then show your dad the guide below.

## Guide for the person editing products

- **Open** https://admin.fluidteccontrols.com on a computer or phone. Type your
  email, then the 6-digit code Cloudflare emails you (it comes from
  `noreply@notify.cloudflare.com`; check spam the first time).
- **Change a product:** click **Edit** next to it, change what you need, and
  press **Publish changes** at the bottom.
- **Add a product:** click **+ Add product here** next to the right category,
  fill in every box, and press **Publish new product**.
- **Photos:** press **Choose photos…** or drag photos onto the box. The first
  photo is the main one; ◀ ▶ change the order; **Remove** takes one out. Up to
  12 per product. Big phone photos are made smaller automatically.
- **After publishing** the website shows the change in about 3–5 minutes. If a
  photo still looks old, press Ctrl+Shift+R on the website page.
- **Made a mistake?** Open **Recent changes** and press **Undo** on the top
  line. Only the most recent change can be undone there; for anything older,
  ask Sachin.
- **Delete a product:** open it, scroll to the bottom, **Delete this
  product**. It can be undone straight afterwards from Recent changes.

The web address of a product never changes when it is renamed, so links
people already have keep working. Moving a product to another category does
change its address, and the editor warns before that.

## Guide for adding gallery videos

- **Open the Gallery tab** at the top of the editor. The list is in the same
  order as on the website's Gallery page.
- **Add a video:** press **+ Add a video**, choose the video file (or drag it
  in), check the title, add a sentence of description if you like, and press
  **Publish video**. Keep the page open while it uploads; the percentage
  shows how far it is.
- **Thumbnail:** the editor takes a picture from about 1 second into the
  video. To pick a better moment, play or pause the video where you like and
  press **Use this moment of the video**, or press **Use a photo instead**.
- **Change a video:** press **Edit** to change the title, description or
  thumbnail, or to upload a new version of the video.
- **Order:** the ▲ ▼ buttons move a video up or down on the website.
- **Remove:** **Remove** takes a video off the website but keeps the file. It
  then shows under **Not on the website**, where **Put back on website**
  brings it back and **Delete forever** removes the file for good.
- **Big videos:** MP4 works best. Videos up to 5 GB upload fine, but very big
  files make visitors wait, so the editor suggests compressing anything over
  500 MB with HandBrake first.
- Changes show on the website within about 5 minutes. No GitHub step is
  involved, so the **Recent changes** page doesn't list gallery changes.

## Things to know as the developer

- **Pull before you code.** The editor commits to `master` on GitHub, so run
  `git pull` before starting work, or you'll get merge conflicts with your
  dad's edits.
- **Every publish is one commit** with a message like
  `Admin: update product "Die Lifter" in Quick Die Change Systems`, authored
  with the editor's email. Normal Git history, revert and blame all work.
- **Nobody's work is overwritten.** If you push while your dad is publishing,
  the editor notices, re-reads the latest `master`, and applies his change on
  top.
- **What it edits:** products only: name, tagline, description, key features,
  applications, specifications and photos, and moving a product between
  categories. Categories, category photos and page text are still edited in
  code. `src/content/products.json` can still be edited by hand too.
- **Photo files** follow the website's rule: `<slug>.<ext>`, `<slug>-2.<ext>`
  and so on in `public/images/products/<category>/`. The editor renames files
  when photos are reordered and saves new uploads as `.webp` (or `.jpg` on
  browsers that can't make WebP).
- **Duplicate web addresses:** the Hydraulic Power Packs category has two
  products with the address `compact-mini-power-packs`; only the first opens
  on the website. The editor marks them and never deletes their shared photos.
- **When the GitHub key expires** the editor says so. Create a new token
  (step 3) and run `npx wrangler secret put GITHUB_TOKEN` in `admin/` again.
- **Changing the editor:** edit files here, run `npm test` and
  `npm run typecheck`, try it with `npm run playground`, then `npm run deploy`.
  Deploying the editor never redeploys the website.
- **Local development against real GitHub:** copy `.dev.vars.example` to
  `.dev.vars` and run `npm run dev`. Careful: publishing there changes the
  real website unless you set `GITHUB_BRANCH` to a test branch.

- **Gallery storage:** the Worker is connected to the R2 bucket
  `fluidteccontrols` through the `MEDIA` binding in `wrangler.jsonc` (no keys
  involved). Uploads can only write video and photo files directly inside
  `gallery/`; they can't overwrite `gallery.json` or anything else. Each
  change to the list is written only if nobody else changed it in the
  meantime, and the previous list is saved in `gallery-history/` in the same
  bucket, so a mistake can always be recovered from the Cloudflare dashboard.
- **Gallery and `npm run gallery:push`:** the bucket's `gallery.json` is the
  master copy and isn't in Git, so the editor's gallery changes never show
  up in `git status` or redeploy the site. Get it with
  `npm run gallery:pull`. The script refuses to upload your local list if
  the editor changed the list since your last pull.

### Security

- The public website is unchanged: no login page, no admin routes, no write
  access of any kind.
- Only emails in the Access policy can reach the editor at all; Cloudflare
  blocks everyone else before the Worker runs.
- The Worker also verifies Cloudflare's signed token itself on every request,
  including the page, and checks `ALLOWED_EMAILS`. If the Access settings are
  missing it refuses everything.
- There is no `*.workers.dev` address; the only way in is
  admin.fluidteccontrols.com.
- The GitHub key is a Cloudflare secret, never sent to the browser, and can
  only change the contents of this one repository.
- The page's security headers block other sites from embedding it or posting
  to it.

### Removing the editor

`npx wrangler delete` in `admin/`, delete the Access application in Zero
Trust, and delete the GitHub token. The website keeps working; product edits
then go back to editing `src/content/products.json` by hand.

## Files

| File | What it does |
|---|---|
| `src/worker.ts` | Sign-in check, API routes, publishing with retry, undo |
| `src/catalog.ts` | Product rules: validation, web addresses, photo naming, change planning (no network code) |
| `src/github.ts` | Talks to the GitHub API |
| `src/gallery.ts` | Gallery rules: file names, the list, matching files like the website (no network code) |
| `src/gallery-api.ts` | Gallery routes: list, uploads in pieces, save, reorder, remove, delete, video preview |
| `src/auth.ts` | Verifies the Cloudflare Access sign-in token |
| `public/` | The editor page (plain HTML, CSS and JavaScript, no build step); `public/gallery.js` is the Gallery tab |
| `wrangler.jsonc` | Worker settings |
| `test/catalog.test.ts` | Unit tests, including a check against the website's own photo lookup for every product |
| `test/gallery.test.ts` | Unit tests for the gallery rules |
| `test/mock-github.mjs`, `test/playground.mjs` | Fake GitHub and the practice mode |
