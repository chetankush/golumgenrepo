# coffee-blender: the first Blender short

"The real cost of your coffee" (~25 s, vertical). A realistic golden-hour café built in Blender with code, flat Leo cut-outs (the Rick's Clips look), ONE camera move from the street to the counter, and 3D label cards that sit in the scene.

Method (from the cinema skill): agree the frame → build → prove it with one 4K still → time a frame → render.

| Step | Command (run in this folder) |
|---|---|
| Leo poses as PNG cut-outs | `node ../egg-village/tools/capture.mjs sprites ../coffee-blender/sprites '<json>'` |
| Voice (free, local Kokoro AI, the default) | `~/.faceless-shorts/venv/bin/python ~/.claude-personal/skills/faceless-shorts/scripts/voice.py .` then `words.py .` |
| Voice (ElevenLabs, ask first; `script.eleven.json`) | `ELEVENLABS_API_KEY=… python3 tools/voice_eleven.py nPczCjzI2devNBz1zQrb 1.12` |
| Timing before the voice exists | `python3 tools/placeholder_timing.py` |
| Build the scene (re-times to the voice) | `blender -b -P blender/build.py -- eevee` (or `cycles`) → `blender/coffee.blend` |
| Textures (Poly Haven CC0, 2K, ~43 MB, not in git) | `../assets/polyhaven/<id>/{diff,nor_gl,rough}.jpg` from `https://api.polyhaven.com/files/<id>`: red_brick_03, wood_floor_worn, dark_wooden_planks, concrete_pavement, asphalt_02 |
| Test stills | `blender -b blender/coffee.blend -P blender/stills.py -- <percent> <samples> $PWD/review/s <frames>` |
| Render frames (~2 h at Full HD) | `caffeinate -i blender -b blender/coffee.blend -P blender/render.py -- 100 40 $PWD/frames` |
| Mix, captions, -14 LUFS master, MP4 | `python3 tools/finish.py` → `renders/coffee-real-cost.mp4` |
| SRT | `python3 ../audio-tools/make_srt.py coffee-blender` |

Lessons kept as rules:
- In EEVEE, glass must be alpha-blended and cast no shadow, or it renders as a white block and blocks the sun.
- Brick on walls that face the camera needs its texture coordinates rotated, or it shows as stripes.
- Label cards are built flat facing +Z, then copy the camera's rotation, so they stay square to the lens.
- Keep the flat character out of the camera's path; the lens passing through a cut-out looks broken.
- On this Mac (M5, 8-core GPU) one 4K EEVEE frame is about 73 s and one Cycles frame several minutes, so check the render budget before a full render.
- Master the final to -14 LUFS (what Rick's Clips ships). Peak-normalising alone left this short at -21 LUFS.
- Poly Haven textures are box-projected in object space (`pbr()` in build.py), so code-built boxes need no UVs.
