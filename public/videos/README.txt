FLUIDTECCONTROLS — HOW TO ADD GALLERY VIDEOS
=================================================

This folder feeds the "Gallery" page on the website
(fluidteccontrols.com/gallery) — a grid of video thumbnails that play
a video with a description when clicked.

Adding a video takes two steps: write one entry in gallery.json (the
title + description), then drop the matching video file in this same
folder. The video appears on the site the moment both exist — no code
changes, just restart/refresh the site (or redeploy it) after adding
files.

STEP 1 — ADD AN ENTRY TO gallery.json
----------------------------------------
Open gallery.json in this folder. It's a list of entries like this:

  {
    "slug": "h-frame-press-walkthrough",
    "title": "H-Frame Press Walkthrough",
    "description": "A full cycle of our 100-ton H-frame press running a straightening job, shot on the shop floor."
  }

Add a new { ... } entry for each video (comma between entries, square
brackets `[ ]` around the whole list — it must stay valid JSON).

- "slug" — a short, unique, URL-safe name (lowercase, hyphens, no
  spaces) — this is also the file name you'll use in step 2.
- "title" — shown under the thumbnail and above the video.
- "description" — shown once the video is playing. A sentence or two
  is plenty.

There's an "example-machine-demo" entry already in the file to show
the format — delete it once you've added your own, or just leave it
(it won't show on the site since there's no matching video file for
it).

STEP 2 — DROP THE VIDEO FILE IN THIS FOLDER
------------------------------------------------
Save the video file right here, named EXACTLY after the "slug" you
used above:

  h-frame-press-walkthrough.mp4

- Extension can be .mp4, .webm or .mov (.mp4 is the safest choice —
  plays everywhere).
- Keep the file size reasonable for web playback — under ~50 MB is a
  good target. Compress with HandBrake (handbrake.fr) if a video is
  larger than that.
- Landscape (16:9) video looks best, since that's the shape of the
  thumbnail box.

OPTIONAL — A CUSTOM THUMBNAIL
----------------------------------
Without a thumbnail, the card just shows a plain video icon until
clicked — completely fine. For a real thumbnail (a frame from the
video, or any representative photo), save an image at:

  ../images/gallery/h-frame-press-walkthrough.jpg

(same slug, same rules as every other photo on the site — .jpg, .png,
.webp or .avif all work). See public/images/README.txt for the
general photo rules.

THAT'S IT
---------
Once gallery.json has the entry AND the video file with the matching
slug is sitting in this folder, it shows up on the Gallery page
automatically. Remove a video by deleting its entry from gallery.json
(or just delete the video file — either one makes it disappear).
