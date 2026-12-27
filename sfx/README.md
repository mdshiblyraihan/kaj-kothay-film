# Sound

Rebuild the whole soundtrack after any change to `timing.json`, `cues.json` or `music-plan.json`
(commit and push first), from the repo folder:

    node sfx/final.js "path/to/voice.wav"

It builds music and effects on GitHub Actions, downloads them, processes the voice on this machine
and writes `sfx/out/final-mix.wav`, `final-mix-first90.m4a` and `final-report.txt`.

- `--no-build` reuses the downloaded stems (voice or mix changes only).
- `--video silent.mp4` also writes `sfx/out/final-film.mp4` (picture copied, not re-encoded).

The narration is private: never commit or upload it, or anything mixed with it. `sfx/out/` is ignored by git.
