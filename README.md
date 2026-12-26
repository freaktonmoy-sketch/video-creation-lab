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
│       ├── tea-leaf-to-cup-iso.mp4       # Sample 2: Isometric Infographic (12 MB, 1080p, 30 s)
│       └── tea-leaf-to-cup-preview.jpg   # Closing poster infographic still (1080p)
└── lemo-opuscar/                     # Cloned from https://github.com/lemomo-ai/lemo-opuscar
    ├── .venv/                        # Isolated Python 3.12 virtualenv (core tier)
    ├── node_modules/                 # playwright-core, three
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

#### Re-run / reproduce the sample films

```bash
export PATH="$HOME/.local/bin:$PATH"
cd lemo-opuscar

# Sample 1: Neon Tubes (WebGL2)
LEMO_ANGLE=swiftshader node core/render/events.mjs films/family-coffee-farm
.venv/bin/python films/family-coffee-farm/audio.py
LEMO_ANGLE=swiftshader node core/render/video.mjs films/family-coffee-farm --fps 24 --workers 4 --out films/family-coffee-farm/out/video.mp4
sh core/render/mux.sh films/family-coffee-farm/out/video.mp4 films/family-coffee-farm/out/mix.wav films/family-coffee-farm/out/family-coffee-farm-neon.mp4 24 2

# Sample 2: Isometric Infographic (Canvas 2D — fast 1080p!)
node core/render/events.mjs films/tea-leaf-to-cup
.venv/bin/python films/tea-leaf-to-cup/audio.py
node core/render/video.mjs films/tea-leaf-to-cup --fps 24 --workers 3 --out films/tea-leaf-to-cup/out/video.mp4
sh core/render/mux.sh films/tea-leaf-to-cup/out/video.mp4 films/tea-leaf-to-cup/out/mix.wav films/tea-leaf-to-cup/out/tea-leaf-to-cup-iso.mp4 24 0
```

## Adding Another Repo

Clone each new repo into its own subfolder, create a local `.venv` inside it, and add the folder name to `.gitignore`:

```bash
git clone <repo-url> <repo-name>
cd <repo-name>
python3 -m venv .venv
```
