# Video Creation Lab

A clean, organized hub of **code-based video creation skills**, rendered sample videos, full-resolution screenshots, and reproducible film sources—ready to reference directly from other repositories.

## Repository Structure

```text
video-creation-lab/
├── README.md
├── AGENTS.md                        # Delivery workflow rules
├── .gitignore                       # Ignores local .clones/, .venv/, node_modules/, *.wav
├── lemo-opuscar/                    # 99 artistic & craft film styles (Canvas/WebGL2)
│   ├── SKILL.md                     # Skill entry point (reference from any agent/repo)
│   ├── scripts/setup.sh             # Bootstrap & tier installer
│   ├── LICENSE                      # Upstream license
│   ├── README.md                    # Full video + screenshot gallery
│   ├── projects/                    # Lightweight sources (Neon Tubes, Iso EN, Iso BN)
│   └── results/
│       ├── videos/                  # 3 rendered MP4s
│       └── screenshots/             # 19 full-res 1080p stills
├── explainer-video/                 # 133 YouTube explainer & dev-launch styles (16:9 & 9:16)
│   ├── SKILL.md                     # Skill entry point (reference from any agent/repo)
│   ├── references/                  # Style catalog, director playbook, QA, TTS, thumbnails
│   ├── scripts/                     # Render & thumbnail scripts
│   ├── LICENSE                      # Upstream MIT license
│   ├── README.md                    # Side-by-side LEMMiNO vs Vox gallery
│   ├── projects/                    # Lightweight sources (LEMMiNO + Vox halftone)
│   └── results/
│       ├── videos/                  # 2 rendered 58s 1080p MP4s (same script & voice)
│       └── screenshots/             # 12 full-res 1080p stills
├── vox-ai-motion-graphics-generator/ # Torn-paper Vox collage pipeline (native MuAPI; local Kokoro adaptation)
│   ├── SKILL.md                     # Skill entry point (muapi-director)
│   ├── references/                  # Beat layer, prompt guide, voices
│   ├── examples/                    # Sample beats.json
│   ├── scripts/                     # Upstream scripts (styles.py, text_overlay.py, assemble.py, etc.)
│   ├── README.md                    # MUAPI note, local adaptation table, 6-still gallery
│   ├── projects/underwater-internet/ # beats.json, assemble_local.py, 6 collage keyframes
│   └── results/
│       ├── videos/                  # 1 rendered 58s 1080p MP4 (same script & voice)
│       └── screenshots/             # 6 full-res 1080p captioned stills
└── video-shotcraft/                 # Remotion product promo skill (124 shot recipe cards / 150 shots)
    ├── SKILL.md                     # Skill entry point (reference from any agent/repo)
    ├── references/                  # Shot cards, pipeline, sound design, beat sync, QA
    ├── assets/lib/                  # Reusable Remotion components (DigitRoll, FlashCut, etc.)
    ├── LICENSE                      # Upstream Apache-2.0 license
    ├── README.md                    # AirPods Max promo breakdown, CC credits, 8-frame gallery
    ├── projects/airpods-max-promo/  # Remotion TSX source, mix_audio.py, Wikimedia studio photos
    └── results/
        ├── videos/                  # 1 rendered 30s 1080p 30fps MP4
        └── screenshots/             # 8 full-res 1080p frames
```

---

## Published Skills

| Skill | Upstream Repo | Styles / Mode | Cost / Engine | Best For | Results |
|---|---|---|---|---|---|
| **[`lemo-opuscar`](lemo-opuscar/)** | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | 99 film styles | `$0` local (Canvas/WebGL2 + ffmpeg) | Artistic, handcrafted, print, painting, craft, Neon Tubes, Isometric Infographic | **3 videos · 19 screenshots** |
| **[`explainer-video`](explainer-video/)** | [doorlessai/explainer-video](https://github.com/doorlessai/explainer-video) | 133 YouTube styles | `$0` local (HTML/Canvas + ffmpeg) | Viral explainers (*Vox*, *LEMMiNO*, *Kurzgesagt*, *3Blue1Brown*, *Fern*, dev launches) | **2 videos · 12 screenshots** |
| **[`vox-ai-motion-graphics-generator`](vox-ai-motion-graphics-generator/)** | [Anil-matcha/vox-ai-motion-graphics-generator](https://github.com/Anil-matcha/vox-ai-motion-graphics-generator) | Torn-paper collage (A/B/C-roll) | Cloud `MUAPI_API_KEY` *(local test used `generate_image` + ffmpeg + Kokoro)* | Magazine/editorial torn-paper collage posters with paper-card captions | **1 video · 6 screenshots** |
| **[`video-shotcraft`](video-shotcraft/)** | [Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) | 124 recipe cards / 150 shots | `$0` local (Remotion + React + ffmpeg) | Sleek hardware & software product launch promos with real photography/UI | **1 video · 8 screenshots** |

### Quick Results Index

#### `lemo-opuscar` ([see full gallery →](lemo-opuscar/README.md))
- **Neon Tubes:** [`family-coffee-farm-neon.mp4`](lemo-opuscar/results/videos/family-coffee-farm-neon.mp4) (`16 s`, `720p`, `7.8 MB`)
- **Isometric Infographic (EN):** [`tea-leaf-to-cup-iso.mp4`](lemo-opuscar/results/videos/tea-leaf-to-cup-iso.mp4) (`30 s`, `1080p`, `6.7 MB`)
- **Isometric Infographic (BN + Female VO):** [`tea-leaf-to-cup-bn.mp4`](lemo-opuscar/results/videos/tea-leaf-to-cup-bn.mp4) (`47 s`, `1080p`, `9.3 MB`)

#### `explainer-video` ([see full gallery →](explainer-video/README.md))
- **LEMMiNO Obsidian Dossier (EN + Kokoro `bm_george`):** [`underwater-internet-lemmino.mp4`](explainer-video/results/videos/underwater-internet-lemmino.mp4) (`58 s`, `1080p`, `7.2 MB`)
- **Vox Editorial Halftone 3D (Same Script & Voice):** [`underwater-internet-vox.mp4`](explainer-video/results/videos/underwater-internet-vox.mp4) (`58 s`, `1080p`, `8.2 MB`)

#### `vox-ai-motion-graphics-generator` ([see full gallery →](vox-ai-motion-graphics-generator/README.md))
- **Vox Torn-Paper Collage (Same Script & Kokoro `bm_george` Voice):** [`underwater-internet-collage.mp4`](vox-ai-motion-graphics-generator/results/videos/underwater-internet-collage.mp4) (`58 s`, `1080p`, `9.3 MB`)

#### `video-shotcraft` ([see full gallery →](video-shotcraft/README.md))
- **AirPods Max Product Promo (EN + Kokoro `bm_george`):** [`airpods-max-promo.mp4`](video-shotcraft/results/videos/airpods-max-promo.mp4) (`30 s`, `1080p`, `30 fps`, `5.5 MB`)

---

## Voiceover Narration Routing

| Language | Engine | Upstream Source | Voices |
|---|---|---|---|
| **Bangla (`bn`)** | [`indic-tiny-tts-bengali`](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-bengali) (ONNX Runtime CPU, RTF ~0.18) | [`freaktonmoy-sketch/bangla-tts-benchmark`](https://github.com/freaktonmoy-sketch/bangla-tts-benchmark) | `female`, `male` (`24 kHz`) |
| **English / other** | **Kokoro** (`kokoro-onnx`, offline Apache 2.0) + `edge-tts` + `faster-whisper` QA | `lemo-opuscar` (`core/tts/tts.py`) | `af_bella`, `bf_alice`, `bm_george`, etc. |

## Referencing Skills from Other Repos

Copy any folder directly into your agent's skills directory, or link by URL:

- `https://github.com/freaktonmoy-sketch/video-creation-lab/tree/main/lemo-opuscar`
- `https://github.com/freaktonmoy-sketch/video-creation-lab/tree/main/explainer-video`
- `https://github.com/freaktonmoy-sketch/video-creation-lab/tree/main/vox-ai-motion-graphics-generator`
- `https://github.com/freaktonmoy-sketch/video-creation-lab/tree/main/video-shotcraft`

Local upstream clones, virtual environments (`.venv/`), and `node_modules/` are kept inside gitignored `.clones/` so each keeps its own isolated history and dependencies.
