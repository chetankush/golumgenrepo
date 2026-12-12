# Shelbies: the Coin Lessons art style

**Every new Coin Lessons video is made in this style. Any other kind of video uses the normal golumgenrepo stick figures** (the three.js engine in the main README). The older styles (egg-village, coffee-blender, the three.js videos) stay as they are.

The look: flat, hand-drawn 2D characters inside a real, textured, sun-lit 3D Blender world. The cast is an original 1920s city gang in flat caps and long overcoats (in the period style; not any show's characters). It is the Rick's Clips formula, measured in Mr Quad's research, adapted to this Mac.

![cast](docs/character_sheet.png)

## The cast

| Role (`cast.ROLES`) | Who | Look |
|---|---|---|
| `boss` | The Boss | grey tweed flat cap, long charcoal overcoat, pinstripe waistcoat, red tie, gold watch chain; tall and slim, stern; talks through a tight mouth |
| `brother` | The Older Brother | brown tweed cap, brown overcoat, droopy moustache, stubble, watch chain |
| `young` | The Young One | blue tweed cap, navy overcoat, blue tie, freckles |

All three are drawn in code (`kit/rick-match/stories/01-salted-cows/chars/cast.py`, hat `newsboy`, coat `overcoat`, `sheet_mouth=True` so talking uses the sheet's mouths). Never use a real actor's likeness, a show's name, or downloaded stills.

## The video recipe (from the research: `docs/Cartoon_Shorts_Research.pdf`)

- **Story:** a true money trick or scam from history, told as one person doing one strange physical thing with an object, and hiding why. Money lesson at the end (like "salted cows" → "watered stock"). Check nobody has made it (YouTube Shorts, TikTok, Reels, 2 phrasings).
- **Script:** 55-66 s, 200-245 words, ~3.7 words/s, voice from 0.00 s. Hook of ~12 words in the first 3 s ("He [did a strange thing] with [object]"), someone laughs at it, "You see," + stakes, it gets worse, the turn, the reveal ("You see," again), the last word is the payoff. 1-5 concrete numbers. No "you" or question opening, no call to action.
- **Title:** "The [Object] That [Verb] [Thing]" or "Why [Group] [Did Odd Thing]", plus hashtags. Not "How X works" or "The science behind".
- **Picture:** 1080×1920. A new framing about every 2 s: the camera moves, lands on what the voice names, holds, then moves on; clean cuts on the voice between places. 5-13 lit places per short (day → sunset → night or a warm interior). One sun, real shadows, haze, Poly Haven textures, busy backgrounds. Characters always flat to the camera, acting every frame.
- **Sound:** one calm narrator, one quiet music bed, real recorded sounds (Freesound), mastered to **-14 LUFS**.
- **Deliverables:** MP4, SRT, YouTube pack (title with hashtags, description, tags) and thumbnail.

The full rules are in `skills/rick-style-short/SKILL.md` (read its "THIS MAC" section first), with camera, animation, character and world references beside it. `skills/cinema/` is the cinematic-shot method used for lighting and the camera.

## How a video gets made (steps, each with a check)

1. **Story + script** → you approve the script. Voice: free local Kokoro (`faceless-shorts` skill: `voice.py` then `words.py`), no key needed.
2. **Beat sheet:** every sentence → subject, shot size, hold, camera move. You approve.
3. **Sets:** build each place in Blender from code with Poly Haven textures (downloads need your yes).
4. **Cast:** the three gang members already exist; new characters are a new entry in `cast.ROLES` + `python -I rig/toonparts.py parts <role>`.
5. **Sections:** one script per section, rendered small; must pass `kit/rick-match/tools/motion_check.py` and the freeze check.
6. **Notes:** the smallest change per note, re-render only what changed.
7. **Sound:** voice, music bed, sounds, -14 LUFS.
8. **Full size** overnight (this Air has no fan: plan ~4-5 h per minute of Full HD with EEVEE).

## Folders

| Path | What |
|---|---|
| `kit/` | Mr Quad's kit, adapted to this Mac (Metal, Mac paths, fonts). Python tools: `kit/.venv/bin/python -I <tool>` |
| `kit/rick-match/stories/00-rig-test/` | **the working template**: `test_rig.py` puts a gang member in a Blender set, walks him in, lip-syncs a Kokoro line, casts shadows. `ROLE=boss blender -b <set.blend> -P test_rig.py -- <outdir> 50 16`. Also `sheet.py` (character sheet) and `lineup.py` |
| `kit/rick-match/stories/01-salted-cows/` | the worked example's code: the rig (`rig/`), the cast (`chars/cast.py`), sets, camera libs. Its pictures/voice are not included, so it is for learning and reuse, not rendering as is |
| `kit/rick-match/stories/NN-<slug>/` | where each new video goes |
| `skills/rick-style-short/` | the skill (also installed in Claude; local only) |
| `skills/cinema/` | the cinema skill (local only) |
| `docs/` | research + system PDFs, character sheet, lineup, `boss-test.mp4` (not in git) |

## What is in git, what is not

The repo is public, so only our own work is committed: this README, `THIS-MAC.md`, `setup_kit.py`, `patches/salted-cows-gang.diff` (our gang characters, flat cap, overcoat, sheet mouths, serious talk), the `00-rig-test` template scripts and the character sheet. Mr Quad's kit (`kit/`), his PDFs (`docs/*.pdf`) and the skills (`skills/`) stay on this Mac.

**New Mac or fresh clone:** download the free kit zip from Mr Quad's page (linked in his video "Claude Finally Cracked the Viral Rick's Clips Shorts"), then `python3 shelbies/setup_kit.py ~/Downloads/Cartoon_Shorts_Kit_free.zip`. It unzips the kit into `kit/`, points it at this folder, switches to Metal and Mac fonts, applies our patch, builds `kit/.venv` and paints the gang's parts. Install the skill by copying its `rick-style-short` folder to `~/.claude-personal/skills/` and pasting `THIS-MAC.md` at the top of its SKILL.md.

## Known quirks

- The kit's `toonrig.DEF` has no `mo_teeth`; key `mo_teeth` on frame 1 or `solve()` fails.
- `kit/.venv` and `kit/rick-match/assets/` are not in git (rebuild: `python3 -m venv kit/.venv && kit/.venv/bin/pip install numpy pillow scipy opencv-python-headless faster-whisper requests`).
- Credits: Poly Haven (CC0), Quaternius (CC0); Freesound sounds need their licence checked and CC BY credited in the description. Kit and research by Mr Quad (free download), not affiliated with Rick's Clips.
