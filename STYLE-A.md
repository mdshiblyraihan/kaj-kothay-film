# Style A (owner-approved 27 Dec 2026). This overrides the colours in BRIEF.md and the pictures in STORYBOARD.md

Approved reference: `../style-frames/kaj-kothay-1min-A-main.mp4` (parts 1-2) and its source `shots/a1.js`, `shots/p01.js`, `shots/p02.js`. Look at frames of it first.
The film alternates two kinds of shot:
- **CARD**: film A. Flat full-screen blocks of TEAL, GOLD, WHITE (MID for accents), giant Anek Bangla, hard edges, no shadow, no perspective, no grey. Use `FA.*` (lib/filma.js) and the helpers in `shots/a1.js` (`big`, `pw`, `acredit`).
- **SCENE**: the existing aerial shots in the new palette. Already recoloured by script; they need checking and repair.

## Card rules
- Block sizes ARE the data (exact proportions). Counted things are drawn in exact numbers (`assertCount`).
- One idea, one giant word or number; a thin line (200-300) with it; key word 600. No boxes with small text.
- Blocks slide or grow in 0.4-0.6 s with a strong ease-out exactly on the spoken word (`s.since(sentence, fraction)`), then hold still. A panel is never empty for more than 0.7 s: bring the block in with its text.
- Text at least 90 px from all frame edges, 30 px from other text (mind descenders like ন্ত্ব, শু) and objects. Never set text with alpha (letter overlaps show): use `mix()` for paler colours.
- Two cards in a row must not share the same background or layout. No fade between cards: cut.
- Credit `© মোঃ শিবলী রায়হান` on every shot, source line wherever a figure is shown. On clear flat ground only.

## Scene repair rules
- Text colours: white and GOLD on dark, `DARK` (or FA.TEAL) on white or gold. INK is now WHITE: anything drawn in INK on a white object is invisible; use DARK.
- No large light areas behind white text (rivers, roads, plazas become '#0c5a5f' or darker teal). No grey: shadows are multiplied teal already.
- GOLD keeps the old meaning of coral: key word, or the people the sentence is about. Not decoration.
- Objects must stand out from the ground: dark teal parts on the dark ground need a lighter face or white edge.
- Wheels, hands, feet, joints and edges must meet exactly.

## Which sentence is a CARD (everything else stays a SCENE)
P3: s01 GOLD, a TEAL slab pressing down from the top onto "আসল চাপ". s02 WHITE block "১২০ কোটি তরুণ" fills the left half (film A scene2). s03 GOLD block "৪২ কোটি নতুন কাজ" at 42/120 of the height on the right, small people standing on it. s04 the empty space above it is marked: "বাকি ৭৮ কোটি?". s05 full GOLD, one giant "না।".
P4: s01 "এআই" wiped on by a white bar over GOLD (film A `open`). s05-s07 two blocks, height 100 and 81: "কম প্রভাব", "বেশি প্রভাব", the missing 19 outlined in gold with "১৯% পিছিয়ে". s08 full WHITE giant "কেন?". s12-s13 film A's own staircase with the student; the gold first step crumbles on "প্রথম ধাপটা".
P5: s03-s04 full GOLD giant "২০০০" over a flat TEAL factory skyline. s08 four panels (phone, solar, car, server; flat icons like FA fields) "নতুন শিল্প". s09-s10 two blocks 17 : 9.2. s17-s19 100 x 100 tiles on TEAL (10,000), 500 turn GOLD.
P6: s03-s05 three columns, heights 1.74 : 3.66 : 5 crore (third GOLD). s12 full GOLD "তবে সাবধান".
P7: s01 full WHITE "সবচেয়ে গভীর প্রশ্নটা". s06-s08 output block grows to three times while the wage block shrinks from 2 crore to 90 lakh (exact 200 : 90). s16 full GOLD giant "মানুষ". s17 four panels: মজুরি, কর, প্রশিক্ষণ, নীতি, each on its word.
P8: s02-s04 film A's 140 tiles; 87 turn GOLD; then "ফারাক ৫৩ লাখ". s06-s07 two blocks, 4 : 13.5 ("৪% এর নিচে", "১৩.৫% স্নাতক").
P9: s02-s03 GOLD fills exactly 55% of the width: "৫৫%". s12-s13 split: TEAL "ভয়" / GOLD "আশা".
P10: s02 full WHITE giant "৩টা কথা". s03, s07, s11 each a full-bleed giant numeral ১ / ২ / ৩ (GOLD, WHITE, TEAL grounds). s05 five panels: খাবার, পানি, বিদ্যুৎ, চিকিৎসা, যন্ত্র, each on its word. s06 "+১৩ লাখ" giant, blocks of 13 units.
P11: s08 GOLD, film A's word that changes width: "কাজের ধরন" (`change`). s10 film A's staircase again, the gold first step comes back whole and the student steps on it.

## Working rules (four people work in this folder at once, branch `a-style`)
- Edit only your own `shots/pNN.js` and your card file: P3-4 `shots/a2.js`, P5-6 `shots/a3.js`, P7-8 `shots/a4.js`, P9-11 `shots/a5.js`. Never edit lib/, film.html, sfx/, timing.json: ask the lead.
- When a card takes over a sentence, delete or shorten the old shot's `from`/`to`; no overlap and no hole.
- Stills on this laptop are allowed now, one render process at a time each:
  `CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" node tools/render.js stills <new folder in scratchpad> "3a@0.3,p03s03@0.6"` (about 0.3 s a frame, 15 stills per call).
- Motion: render short ranges to mp4 with `node tools/render.js film <out.mp4> <fromFrame> <toFrame>` with `SCALE=0.5`, then a sheet of every 3rd frame around each cut.
- Commit only your own files: `git commit --only <files> -m ...` (end the message with the Co-Authored-By line for your model). Do not push.
- When finished write `docs/cues-<your card file>.md`: for every changed shot, the visible actions as `shot | sentence | fraction | what happens | soft sound you would expect`.
