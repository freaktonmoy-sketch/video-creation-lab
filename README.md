# Video Creation Lab

A workspace for testing and comparing code-based video creation repositories. Each repository lives in its own isolated folder with its own virtual environment (`.venv/`) so dependencies never clash.

## Workspace Layout

```text
video-creation-lab/
├── README.md
├── .gitignore
├── samples/
│   └── lemo-opuscar/
│       ├── family-coffee-farm-neon.mp4   # Sample 1: Neon Tubes (7.8 MB, 720p, 16 s)
│       ├── highland-glow-preview.jpg     # Wide street finale still (1080p)
│       ├── tea-leaf-to-cup-iso.mp4       # Sample 2: Isometric Infographic EN (12 MB, 1080p, 30 s)
│       ├── tea-leaf-to-cup-preview.jpg   # Closing poster infographic still (1080p)
│       ├── tea-leaf-to-cup-bn.mp4        # Sample 3: Isometric Infographic BN + Voiceover (1080p, 47 s)
│       └── tea-leaf-to-cup-bn-preview.jpg
├── bangla-tts-benchmark/                 # Cloned from https://github.com/freaktonmoy-sketch/bangla-tts-benchmark
│   └── 01-indic-tiny-tts-bengali/
│       ├── .venv/                        # Isolated Python 3.12 virtualenv (ONNX Runtime CPU)
│       ├── model/                        # sulabhkatiyar/indic-tiny-tts-bengali (87 MB)
│       └── tts_bn.py                     # CLI wrapper: female / male Bangla narration (24 kHz)
└── lemo-opuscar/                         # Cloned from https://github.com/lemomo-ai/lemo-opuscar
    ├── .venv/                            # Isolated Python 3.12 virtualenv (core + voice / Kokoro)
    ├── node_modules/                     # playwright-core, three
    └── films/
        └── family-coffee-farm/       # Sample Neon Tubes film ("Highland Glow")
            ├── TREATMENT.md
            ├── index.html
            ├── film.js
            ├── audio.py
            ├── gl.js / lib.js / glyphs.json
            ├── events.json
            ├── stills/
            └── out/
                ├── mix.wav
                ├── video.mp4
                └── family-coffee-farm-neon.mp4
```

## Tested Repositories

### 1. [`lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar)

A toolbox of **99 code-driven film styles** for coding agents—Canvas/WebGL2 rendered frame by frame, original synthesized/sampled scores, and ffmpeg mastering, with no video generation model required.

- **Environment:** `lemo-opuscar/.venv` (Python 3.12, core packages) + `node_modules/` + Playwright Chromium headless shell + static `ffmpeg 7.0.2` (`~/.local/bin/ffmpeg`).
- **Example prompt used** (from `lemo-opuscar/README.md`):
  > `Make a film in the Neon Tubes style about the coffee farm my family runs.`
- **Sample film 1 (Neon Tubes):** *Highland Glow* — [Watch/download `family-coffee-farm-neon.mp4`](samples/lemo-opuscar/family-coffee-farm-neon.mp4) (`16 s`, `1280×720`, `15 fps`, `7.8 MB`, audio mastered to `-14.1 LUFS`). Preview:

  ![Highland Glow preview](samples/lemo-opuscar/highland-glow-preview.jpg)

- **Sample film 2 (Isometric Infographic):** *Two Leaves and a Bud (Tea: Leaf to Cup)* — [Watch/download `tea-leaf-to-cup-iso.mp4`](samples/lemo-opuscar/tea-leaf-to-cup-iso.mp4) (`30 s`, `1920×1080`, `24 fps`, `12 MB`, audio mastered to `-13.8 LUFS`). Pure Canvas 2D diorama with 5 serpentine stations (`01 PLUCK` → `02 WITHER` cutaway → `03 ROLL & OXIDIZE` → `04 FIRE & SORT` with `100 g → 22 g` Isotype grid → `05 STEEP` with `90°C` unfurling inset) and acoustic kalimba/marimba score + material foley. Preview:

  ![Two Leaves and a Bud preview](samples/lemo-opuscar/tea-leaf-to-cup-preview.jpg)

- **Sample film 3 (Isometric Infographic — Bangla + Voiceover):** *দুটি পাতা একটি কুঁড়ি (চা: পাতা থেকে কাপ)* — [Watch/download `tea-leaf-to-cup-bn.mp4`](samples/lemo-opuscar/tea-leaf-to-cup-bn.mp4) (`47 s`, `1920×1080`, `24 fps`). Full Bangla typography (`Hind Siliguri`), `indic-tiny-tts-bengali` female narration synced to all 5 stations, and ducked acoustic kalimba/marimba score + material foley. Preview:

  ![দুটি পাতা একটি কুঁড়ি preview](samples/lemo-opuscar/tea-leaf-to-cup-bn-preview.jpg)

#### Voiceover Narration Systems (Language Routing)

| Language | Engine | Location | Voices |
|---|---|---|---|
| **Bangla (`bn`)** | [`indic-tiny-tts-bengali`](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-bengali) (ONNX CPU, RTF ~0.18) | `bangla-tts-benchmark/01-indic-tiny-tts-bengali/` (`.venv` + `tts_bn.py`) | `female`, `male` (24 kHz) |
| **English / other** | **Kokoro** (`kokoro-onnx`, offline Apache 2.0) + `edge-tts` + `faster-whisper` QA | `lemo-opuscar/.venv` (`core/tts/tts.py`, `tts_zh.py`, `asr_check.py`) | `af_bella`, `bf_alice`, `bm_george`, etc. |

```bash
# Bangla narration (uses indic-tiny-tts-bengali; --voice female|male)
bangla-tts-benchmark/01-indic-tiny-tts-bengali/.venv/bin/python \
  bangla-tts-benchmark/01-indic-tiny-tts-bengali/tts_bn.py \
  lines_bn.json voices_dir --voice female

# English / other narration (uses Kokoro inside lemo-opuscar/.venv)
lemo-opuscar/.venv/bin/python lemo-opuscar/core/tts/tts.py lines_en.json voices_dir
```

#### Re-run / reproduce the sample films

```bash
export PATH="$HOME/.local/bin:$PATH"
cd lemo-opuscar

# Sample 1: Neon Tubes (WebGL2)
LEMO_ANGLE=swiftshader node core/render/events.mjs films/family-coffee-farm
.venv/bin/python films/family-coffee-farm/audio.py
LEMO_ANGLE=swiftshader node core/render/video.mjs films/family-coffee-farm --fps 24 --workers 4 --out films/family-coffee-farm/out/video.mp4
sh core/render/mux.sh films/family-coffee-farm/out/video.mp4 films/family-coffee-farm/out/mix.wav films/family-coffee-farm/out/family-coffee-farm-neon.mp4 24 2

# Sample 2: Isometric Infographic — EN (Canvas 2D)
node core/render/events.mjs films/tea-leaf-to-cup
.venv/bin/python films/tea-leaf-to-cup/audio.py
node core/render/video.mjs films/tea-leaf-to-cup --fps 24 --workers 3 --out films/tea-leaf-to-cup/out/video.mp4
sh core/render/mux.sh films/tea-leaf-to-cup/out/video.mp4 films/tea-leaf-to-cup/out/mix.wav films/tea-leaf-to-cup/out/tea-leaf-to-cup-iso.mp4 24 0

# Sample 3: Isometric Infographic — BN + Voiceover (Canvas 2D)
node core/render/events.mjs films/tea-leaf-to-cup-bn
.venv/bin/python films/tea-leaf-to-cup-bn/audio.py
node core/render/video.mjs films/tea-leaf-to-cup-bn --fps 24 --workers 4 --out films/tea-leaf-to-cup-bn/out/video.mp4
sh core/render/mux.sh films/tea-leaf-to-cup-bn/out/video.mp4 films/tea-leaf-to-cup-bn/out/mix.wav films/tea-leaf-to-cup-bn/out/tea-leaf-to-cup-bn.mp4 24 0
```

### 2. [`explainer-video`](https://github.com/doorlessai/explainer-video)

133 viral YouTube explainer & developer-launch templates (*Vox*, *Kurzgesagt*, *3Blue1Brown*, *LEMMiNO*, *Fern*, *Branch Education*, etc.) in pure Three.js & Canvas code, native `16:9` / `9:16`, with built-in `readcheck.mjs` visual QA and `.glb` 3D support.

- **Environment:** `explainer-video/.venv` (Python 3.12) + `node_modules/` + Playwright Chromium.
- **Sample film (`lemmino-noir-dossier` · `16:9` · English Kokoro `bm_george`):** *99% of the Internet Is Underwater* — [Watch/download `underwater-internet-lemmino.mp4`](samples/explainer-video/underwater-internet-lemmino.mp4) (`58 s`, `1920×1080`, `24 fps`, `-14 LUFS` mastered). 6-act obsidian minimalist dossier with satellite myth hook, global subsea survey map (`LONDON ↔ MUMBAI ↔ DHAKA`), concentric cable cross-section cutaway, Dhaka-to-London latency race, anchor break & backup reroute, dark `docu_drone` bed, and synced Foley cues. Preview:

  ![99% of the Internet Is Underwater preview](samples/explainer-video/underwater-internet-lemmino-preview.jpg)

- **Comparison film (`vox-halftone` · `16:9` · Same script & Kokoro `bm_george` VO):** *99% of the Internet Is Underwater (Vox Halftone)* — [Watch/download `underwater-internet-vox.mp4`](samples/explainer-video/underwater-internet-vox.mp4) (`58 s`, `1920×1080`, `24 fps`, `48 kHz` stereo AAC, `-14 LUFS`). Recreates the exact same 6-act script with Ben-Day halftone newsprint, yellow `#FFDB26` highlighter strips, seafoam relief map with center fold shadow, **3D telescoping cable cylinder cutaway + magnifier inset**, **3D shaded rotating globe race**, coastal 3D slab anchor break, and upbeat `editorial_pulse` music. Preview:

  ![99% of the Internet Is Underwater (Vox Halftone) preview](samples/explainer-video/underwater-internet-vox-preview.jpg)

## Adding Another Repo

Clone each new repo into its own subfolder, create a local `.venv` inside it, and add the folder name to `.gitignore`:

```bash
git clone <repo-url> <repo-name>
cd <repo-name>
python3 -m venv .venv
```
