# `vox-ai-motion-graphics-generator` (`muapi-director`)

Upstream: [`Anil-matcha/vox-ai-motion-graphics-generator`](https://github.com/Anil-matcha/vox-ai-motion-graphics-generator) *(no separate `LICENSE` file in upstream repo; README badge states MIT)*.

Turns a topic (B-roll), talking-head video (A-roll), or single photo (C-roll) into a **Vox-style torn-paper collage explainer video** with voice-over, music, and paper-card captions.

> **Important upstream dependency note (`MUAPI_API_KEY`):** Unlike `lemo-opuscar` and `explainer-video` (which render 100% locally in code for `$0`), this upstream skill's native pipeline requires a paid **`MUAPI_API_KEY`** (`api.muapi.ai`) for image generation (`flux-dev`/`nano-banana-2`), image-to-video (`veo3.1-image-to-video`), TTS (`minimax-speech-2.6`), and BGM (`suno-create-music`).

## How This Local Test Was Built

Because `MUAPI_API_KEY` was unset and Kokoro English narration was requested, this test preserved the repo's **editorial design system, `beats.json` schema, and caption renderer** while substituting local alternatives for the cloud API calls:

| Stage | Upstream (`muapi-director`) | This Test Run |
|---|---|---|
| Beat schema & prompts | `examples/sample-beats.json`, `scripts/styles.py` (`newsprint-editorial`) | **Native** — exact `newsprint-editorial` torn-paper collage style bible & schema |
| Keyframe posters | MuAPI `flux-dev` / `nano-banana-2` | **Substituted** — 6 cohesive `16:9` posters via built-in `generate_image` |
| Motion clips | MuAPI `veo3.1-image-to-video` | **Substituted** — smooth anti-jitter `ffmpeg` Ken Burns (`zoompan` from `3840×2160` upscale) + `xfade` |
| Voiceover narration | MuAPI `minimax-speech-2.6` | **Substituted** — local **Kokoro `bm_george`** (exact same 6 WAV clips as the LEMMiNO & Vox halftone videos) |
| Background music | MuAPI `suno-create-music` | **Substituted** — shared upbeat `editorial_pulse` ducked mix (`-14 LUFS`, `48 kHz`) |
| Paper caption cards | `scripts/text_overlay.py` (`style="paper"` + `accent_color()`) | **Native** — single-line paper pills with auto-extracted dominant accent top borders |
| Final assembly | `scripts/assemble.py` *(bug: multiple `-filter_complex` flags inside a loop)* | **Fixed locally** — [`projects/underwater-internet/assemble_local.py`](projects/underwater-internet/assemble_local.py) uses a single valid `-filter_complex` graph |

---

## Rendered Result

- **Video:** [`underwater-internet-collage.mp4`](results/videos/underwater-internet-collage.mp4) (`58.0 s`, `1920×1080`, `24 fps`, `H.264 High@L4.0`, `AAC 48 kHz stereo`, **`9.27 MB`**)
- **Script & Voice:** Identical 6-beat *"99% of the Internet Is Underwater"* script and Kokoro `bm_george` narration used in [`explainer-video`](../explainer-video/) for a direct 3-way visual comparison.
- **Reproducible source:** [`beats.json`](projects/underwater-internet/beats.json) · [`assemble_local.py`](projects/underwater-internet/assemble_local.py) · [`keyframes/`](projects/underwater-internet/keyframes/)

### 6-Beat Gallery (Full-Res 1080p Captioned Frames)

| Beat | Time | Camera Move | Screenshot |
|---|---|---|---|
| **1. Hook (`99%`)** | `0.0 → 9.6 s` | `push_in` | ![](results/screenshots/underwater-internet-collage/01_hook.jpg) |
| **2. Scale (`550+ CABLES`)** | `9.6 → 20.0 s` | `pan_right` | ![](results/screenshots/underwater-internet-collage/02_scale.jpg) |
| **3. Cutaway (`INSIDE THE CABLE`)** | `20.0 → 32.0 s` | `zoom_out` | ![](results/screenshots/underwater-internet-collage/03_cutaway.jpg) |
| **4. Speed (`140 ms`)** | `32.0 → 40.6 s` | `push_in_right` | ![](results/screenshots/underwater-internet-collage/04_speed.jpg) |
| **5. Break (`BREAK!`)** | `40.6 → 49.2 s` | `tilt_down` | ![](results/screenshots/underwater-internet-collage/05_break.jpg) |
| **6. Payoff (`UNDER THE SEA`)** | `49.2 → 58.0 s` | `slow_pullback` | ![](results/screenshots/underwater-internet-collage/06_payoff.jpg) |
