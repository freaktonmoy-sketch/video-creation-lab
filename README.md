# Video Creation Lab

A workspace for testing and comparing code-based video creation repositories. Each repository lives in its own isolated folder with its own virtual environment (`.venv/`) so dependencies never clash.

## Workspace Layout

```text
video-creation-lab/
├── README.md
├── .gitignore
├── samples/
│   └── lemo-opuscar/
│       ├── family-coffee-farm-neon.mp4   # Rendered sample video (7.8 MB)
│       └── highland-glow-preview.jpg     # Wide street finale still (1080p)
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
- **Sample film produced:** *Highland Glow* — [Watch/download `family-coffee-farm-neon.mp4`](samples/lemo-opuscar/family-coffee-farm-neon.mp4) (`16 s`, `1280×720`, `15 fps`, `7.8 MB`, audio mastered to `-14.1 LUFS`). Preview:

  ![Highland Glow preview](samples/lemo-opuscar/highland-glow-preview.jpg)

#### Re-run / reproduce the sample film

```bash
export PATH="$HOME/.local/bin:$PATH"
cd lemo-opuscar

# 1. Export sound/cue events
LEMO_ANGLE=swiftshader node core/render/events.mjs films/family-coffee-farm

# 2. Synthesize music & neon foley
.venv/bin/python films/family-coffee-farm/audio.py

# 3. Render review stills (optional)
LEMO_ANGLE=swiftshader node core/render/still.mjs films/family-coffee-farm 1.2 4.2 7.5 11.5 14.5

# 4. Render full video & mux with loudness mastering
LEMO_ANGLE=swiftshader node core/render/video.mjs films/family-coffee-farm --fps 24 --workers 4 --out films/family-coffee-farm/out/video.mp4
sh core/render/mux.sh films/family-coffee-farm/out/video.mp4 films/family-coffee-farm/out/mix.wav films/family-coffee-farm/out/family-coffee-farm-neon.mp4 24 2
```

## Adding Another Repo

Clone each new repo into its own subfolder, create a local `.venv` inside it, and add the folder name to `.gitignore`:

```bash
git clone <repo-url> <repo-name>
cd <repo-name>
python3 -m venv .venv
```
