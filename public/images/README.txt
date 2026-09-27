FLUIDTECCONTROLS — WHERE TO PUT YOUR IMAGES
=============================================

You are in the right folder. Everything below lives inside this
"images" folder (public/images) — that's the only place you need to
paste files.

HOW IT WORKS
------------
Every photo slot on the site currently shows a gray placeholder box
with a label like "HERO PRODUCT PHOTOGRAPH". The site checks this
folder automatically: the moment you save a file with the EXACT name
listed below in the EXACT subfolder listed below, that placeholder is
replaced with your real photo — no code changes, just restart/refresh
the site (or redeploy it) after adding files.

FILE NAME RULES
----------------
- Use the exact file name given below (before the dot). Case matters.
- Extension can be .jpg, .jpeg, .png, .webp or .avif — any of these
  work, just match one file per slot (if you have both hero.jpg and
  hero.png, jpg wins).
- Don't add extra words to the name (no "hero-final-v2.jpg" — just
  "hero.jpg").

WANT MORE THAN ONE PHOTO IN THE SAME SPOT? (slideshow)
---------------------------------------------------------
Any slot can hold extra photos that automatically play as a slideshow
in that exact same spot, crossfading to the next one every 10 seconds.
No new folders, no code changes — just drop extra files right next to
the original one, adding "-2", "-3", "-4"... before the extension:

  images/products/hydraulic-cylinders/tie-rod-cylinders.jpg    (photo 1)
  images/products/hydraulic-cylinders/tie-rod-cylinders-2.jpg  (photo 2)
  images/products/hydraulic-cylinders/tie-rod-cylinders-3.jpg  (photo 3)

Number them with no gaps starting at 2 (the site stops looking the
moment a number is missing, so -2 and -4 with no -3 means only the
first two show up). This works for every slot on this list, not just
product photos — the homepage hero, category photos, etc. all support
it the same way.

IMAGE QUALITY GUIDELINES (applies to every image below)
---------------------------------------------------------
- Format: JPG for photos (smaller file size), PNG only if you need
  transparency.
- File size: keep each file under 500 KB if possible (compress with
  https://squoosh.app or similar) so the site stays fast.
- Content: clean, well-lit product/facility photos. A plain or
  softly blurred background works best since these sit in white
  cards. Avoid photos with a lot of text/watermarks baked in.
- The site crops every image to fit its box (like Instagram does) —
  so as long as the important part of the photo is centered, it'll
  look right in both a small thumbnail and a wide banner.


1) HOMEPAGE SCROLL SHOWCASES  (4 images)
-------------------------------------------
The very first thing visitors see. Four full-screen photo sections, one
per product line, run right at the top of the homepage before anything
else. On desktop, each photo opens completely full-screen and shrinks
down to dock on the left or right (alternating) as the visitor scrolls,
with that product's specification appearing beside it. (Simpler
side-by-side layout on mobile/tablet — no scroll effect there.)

Size for all 4: 1920 x 1200 px or larger, landscape — each needs to
hold up both full-bleed (edge to edge of the screen) and cropped down
to a narrower side panel, so keep the main subject centered rather
than close to the left/right edges. These are your "wow" photos —
whatever best shows off each product line: a finished unit, one
mid-build, or a hero shot on the shop floor.

File:     images/showcases/hydraulic-cylinders.jpg
Subject:  Your best hydraulic cylinder shot.

File:     images/showcases/hydraulic-power-packs.jpg
Subject:  Your best hydraulic power pack shot.

File:     images/showcases/hydraulic-presses.jpg
Subject:  Your best hydraulic press shot.

File:     images/showcases/special-purpose-machines.jpg
Subject:  Your best SPM / assembly-line shot.


2) HOMEPAGE HERO  (1 image)
----------------------------
File:     images/hero.jpg
Size:     1600 x 1600 px   (square, 1:1)
Used on:  Homepage, top-right of the tagline banner (right after the
          four showcases above).
Subject:  Your best single "hero" shot — a finished machine, a
          cylinder on a test bench, or your factory floor.


3) PRODUCT CATEGORY PHOTOS  (6 images)
-----------------------------------------
One photo per product line. Each is reused twice automatically (as a
small thumbnail on the homepage/product grid, and as a wide banner on
that category's page) so pick a shot where the subject is centered.

Size for all 6: 1600 x 900 px (16:9) or larger, same aspect ratio.

File:     images/categories/hydraulic-cylinders.jpg
Subject:  A representative hydraulic cylinder (or a few lined up).

File:     images/categories/hydraulic-power-packs.jpg
Subject:  A hydraulic power pack unit.

File:     images/categories/hydraulic-presses.jpg
Subject:  A hydraulic press (H-frame, C-frame, whichever you have a
          good photo of).

File:     images/categories/special-purpose-machines.jpg
Subject:  One of your SPM stations/assembly lines.

File:     images/categories/quick-die-change-systems.jpg
Subject:  A quick die change clamp, table, or cart system.

File:     images/categories/manifold-blocks.jpg
Subject:  A machined hydraulic manifold block, bare or with valves fitted.


4) INDIVIDUAL PRODUCT PHOTOS  (20 images)
--------------------------------------------
One photo per product variant (the specific product page each one
gets, e.g. "Tie-Rod Cylinders"). Each is reused twice automatically
(square thumbnail in listings, wide banner on its own detail page).

Size for all 20: 1600 x 1600 px (square) or larger — square works
best since it's cropped both ways.

  images/products/hydraulic-cylinders/tie-rod-cylinders.jpg
  images/products/hydraulic-cylinders/welded-body-cylinders.jpg
  images/products/hydraulic-cylinders/telescopic-cylinders.jpg
  images/products/hydraulic-cylinders/press-duty-cylinders.jpg

  images/products/hydraulic-power-packs/standard-power-packs.jpg
  images/products/hydraulic-power-packs/compact-mini-power-packs.jpg
  images/products/hydraulic-power-packs/high-pressure-power-packs.jpg
  images/products/hydraulic-power-packs/custom-engineered-power-packs.jpg

  images/products/hydraulic-presses/h-frame-presses.jpg
  images/products/hydraulic-presses/c-frame-presses.jpg
  images/products/hydraulic-presses/four-column-presses.jpg
  images/products/hydraulic-presses/deep-drawing-presses.jpg

  images/products/special-purpose-machines/press-fit-spm.jpg
  images/products/special-purpose-machines/assembly-testing-spm.jpg
  images/products/special-purpose-machines/riveting-spm.jpg
  images/products/special-purpose-machines/broaching-spm.jpg

  images/products/quick-die-change-systems/hydraulic-clamping-qdc.jpg
  images/products/quick-die-change-systems/roller-ball-transfer-table.jpg
  images/products/quick-die-change-systems/t-slot-manual-clamping-qdc.jpg
  images/products/quick-die-change-systems/automated-cart-type-qdc.jpg

  images/products/manifold-blocks/custom-hydraulic-manifold-blocks.jpg
  images/products/manifold-blocks/cartridge-valve-manifolds.jpg
  images/products/manifold-blocks/cetop-subplate-bar-manifolds.jpg

The matching folders already exist under images/products/ — just drop
each file into the correct one. Don't have a photo for a specific
variant yet? Leave it out — that one page will keep showing the
placeholder until you add it, everything else still works.


5) ABOUT PAGE  (1 image)
--------------------------
File:     images/about-facility.jpg
Size:     1600 x 900 px (16:9)
Subject:  Your factory / workshop floor — the "About Us" page photo.


6) CONTACT PAGE  (1 image)
-----------------------------
File:     images/contact-map.jpg
Size:     1600 x 900 px (16:9)
Subject:  A map/location graphic for how to find your factory (a
          screenshot of your location on Google Maps works fine), or
          another photo of your building/entrance.


QUICK CHECKLIST
-----------------
[ ] images/showcases/hydraulic-cylinders.jpg                        1920x1200
[ ] images/showcases/hydraulic-power-packs.jpg                      1920x1200
[ ] images/showcases/hydraulic-presses.jpg                          1920x1200
[ ] images/showcases/special-purpose-machines.jpg                   1920x1200
[ ] images/hero.jpg                                                1600x1600
[ ] images/categories/hydraulic-cylinders.jpg                       1600x900
[ ] images/categories/hydraulic-power-packs.jpg                     1600x900
[ ] images/categories/hydraulic-presses.jpg                         1600x900
[ ] images/categories/special-purpose-machines.jpg                  1600x900
[ ] images/categories/quick-die-change-systems.jpg                  1600x900
[ ] images/categories/manifold-blocks.jpg                           1600x900
[ ] images/products/hydraulic-cylinders/tie-rod-cylinders.jpg       1600x1600
[ ] images/products/hydraulic-cylinders/welded-body-cylinders.jpg   1600x1600
[ ] images/products/hydraulic-cylinders/telescopic-cylinders.jpg    1600x1600
[ ] images/products/hydraulic-cylinders/press-duty-cylinders.jpg    1600x1600
[ ] images/products/hydraulic-power-packs/standard-power-packs.jpg  1600x1600
[ ] images/products/hydraulic-power-packs/compact-mini-power-packs.jpg      1600x1600
[ ] images/products/hydraulic-power-packs/high-pressure-power-packs.jpg     1600x1600
[ ] images/products/hydraulic-power-packs/custom-engineered-power-packs.jpg 1600x1600
[ ] images/products/hydraulic-presses/h-frame-presses.jpg           1600x1600
[ ] images/products/hydraulic-presses/c-frame-presses.jpg           1600x1600
[ ] images/products/hydraulic-presses/four-column-presses.jpg       1600x1600
[ ] images/products/hydraulic-presses/deep-drawing-presses.jpg      1600x1600
[ ] images/products/special-purpose-machines/press-fit-spm.jpg      1600x1600
[ ] images/products/special-purpose-machines/assembly-testing-spm.jpg       1600x1600
[ ] images/products/special-purpose-machines/riveting-spm.jpg       1600x1600
[ ] images/products/special-purpose-machines/broaching-spm.jpg      1600x1600
[ ] images/products/quick-die-change-systems/hydraulic-clamping-qdc.jpg     1600x1600
[ ] images/products/quick-die-change-systems/roller-ball-transfer-table.jpg 1600x1600
[ ] images/products/quick-die-change-systems/t-slot-manual-clamping-qdc.jpg 1600x1600
[ ] images/products/quick-die-change-systems/automated-cart-type-qdc.jpg    1600x1600
[ ] images/products/manifold-blocks/custom-hydraulic-manifold-blocks.jpg   1600x1600
[ ] images/products/manifold-blocks/cartridge-valve-manifolds.jpg          1600x1600
[ ] images/products/manifold-blocks/cetop-subplate-bar-manifolds.jpg       1600x1600
[ ] images/about-facility.jpg                                       1600x900
[ ] images/contact-map.jpg                                          1600x900

That's 32 images total for a fully "real" site. You don't have to do
them all at once — add them whenever you have the photo, in any
order, and each placeholder swaps out for the real thing on its own.
