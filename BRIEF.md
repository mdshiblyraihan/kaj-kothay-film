# Full film: "এত মানুষ, এত কাজ কোথায়?" (about 8:31, 1920x1080, 30 fps, Bangla voice)

The owner chose the FIRST version of direction C as final: `../style-frames/kaj-kothay-30s-C-v2.mp4`, source `../style-frames/c/film.js`, `frames.js`, stills `../style-frames/c/1-4.png`. He loves its text placement, layouts and colour. Not the Humaaans version (v3/v4).

## Visual language (never break)
- One bright ground seen from above at an angle, one low sun, long shadows to the lower right. People are the data. Text lies in the world: carved out of a crowd, sitting in a clearing, or lying along the isometric axis of an object like "প্রথম ধাপটা".
- Palette: the film.js ground, ink blues and one coral. Coral means "left out / at risk / the question", never decoration. Numbers and nouns in ink, one key word or number per shot in coral at most.
- Type: Anek Bangla only. Lead line thin (100-250), key line 600 at most and about 1.5-2.5x larger, tight gap. Bangla digits. No em dash. Nothing covers a letter. Minimum text 26 px; sources always bottom left, "© মোঃ শিবলী রায়হান" bottom right.
- Consecutive shots must differ in layout, scale and camera angle. No cards, glass, glow, gradients on text, generic icons, dashboards.
- Exact counts: if a caption says one person = N, the number of drawn people is computed from data and asserted in code.

## People (the owner rejected these before: be strict)
- Smooth rounded limbs, natural proportions, no faceted polygons, varied hair, scarf, clothes, bags, height; Bangladeshi clothing where it fits.
- Never taller than 20% of frame height. Need a detail? Show an OBJECT large and the people tiny. No hand-tool close-ups.
- Feet planted unless walking somewhere; walking feet do not slide. No overlapping bodies, no floating, no walking through objects.

## Motion
- Camera: slow, eased moves on the ground plane. At least one meaningful change every 3-4 s, tied to the spoken word (cue), never random.
- Crowds may walk between formations inside a shot only when every path is clean. If something cannot be made to look right, cut on the sentence and start in the finished pose. No morphs, ghosts, squash, or growing objects from zero except buildings rising floor by floor.
- Text enters as whole words: opacity and a small rise, 8-10 frames, drawn to an offscreen layer first so overlapping glyph parts never look darker. It leaves with the cut.
- The first frame of every shot must already be a good picture.

## Timing
`timing.json` holds every sentence with an id (p01s01...), text, start, end. Now it is estimated; later the real voice replaces it. Every animation time is relative to a sentence cue, never an absolute second. Changing timing.json must be enough to re-time the whole film.

## Where things run
Everything renders on GitHub Actions in the PUBLIC repo `mdshiblyraihan/kaj-kothay-film`. The laptop only edits text files and looks at downloaded results: no local Chrome renders, no local encodes.
Git identity for this repo only: name `Md Shibly Raihan`, email = the account's GitHub noreply address. Never commit a real email address, keys, voice files, or anything from outside this folder. Look at `git status` before each commit.
C: is nearly full (about 13 GB): keep downloads small and in the session scratchpad.

## Review
Look at stills at FULL size with enlarged crops of people, joints and text edges. Never judge by contact sheet only.
