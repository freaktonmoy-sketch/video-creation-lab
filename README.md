# Video Creation Lab

A clean, organized hub of **code-based video creation skills**, rendered sample videos, full-resolution screenshots, and reproducible film sources—ready to reference directly from other repositories.

## Repository Structure

```text
video-creation-lab/
├── README.md
├── AGENTS.md                        # Delivery workflow rules
├── .gitignore                       # Ignores local cloned repos, .venv/, node_modules/, *.wav
├── skills/
│   ├── lemo-opuscar/                # 99 artistic & craft film styles (Canvas/WebGL2)
│   │   ├── SKILL.md                 # Skill entry point (reference from any agent/repo)
│   │   ├── scripts/setup.sh         # Bootstrap & tier installer
│   │   ├── LICENSE                  # Upstream license
│   │   ├── README.md                # Full video + screenshot gallery
│   │   ├── projects/                # Lightweight sources (Neon Tubes, Iso EN, Iso BN)
│   │   └── results/
│   │       ├── videos/              # 3 rendered MP4s
│   │       └── screenshots/         # 19 full-res 1080p stills
│   └── explainer-video/             # 133 YouTube explainer & dev-launch styles (16:9 & 9:16)
│       ├── SKILL.md                 # Skill entry point (reference from any agent/repo)
│       ├── references/              # Style catalog, director playbook, QA, TTS, thumbnails
│       ├── scripts/                 # Render & thumbnail scripts
│       ├── LICENSE                  # Upstream MIT license
│       ├── README.md                # Side-by-side LEMMiNO vs Vox gallery
│       ├── projects/                # Lightweight sources (LEMMiNO + Vox halftone)
│       └── results/
│           ├── videos/              # 2 rendered 58s 1080p MP4s (same script & voice)
│           └── screenshots/         # 12 full-res 1080p stills
└── tools/
    └── bangla-tts/
        └── tts_bn.py                # CLI wrapper for indic-tiny-tts-bengali (no model weights)
```

---

## Published Skills

| Skill | Upstream Repo | Styles | Best For | Results |
|---|---|---|---|---|
| **[`lemo-opuscar`](skills/lemo-opuscar/)** | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | 99 film styles | Artistic, handcrafted, print, painting, craft, Neon Tubes, Isometric Infographic | **3 videos · 19 screenshots** |
| **[`explainer-video`](skills/explainer-video/)** | [doorlessai/explainer-video](https://github.com/doorlessai/explainer-video) | 133 YouTube styles | Viral explainers (*Vox*, *LEMMiNO*, *Kurzgesagt*, *3Blue1Brown*, *Fern*, dev launches), native `16:9` & `9:16` | **2 videos · 12 screenshots** |

### Quick Results Index

#### `lemo-opuscar` ([see full gallery →](skills/lemo-opuscar/README.md))
- **Neon Tubes:** [`family-coffee-farm-neon.mp4`](skills/lemo-opuscar/results/videos/family-coffee-farm-neon.mp4) (`16 s`, `720p`, `7.8 MB`)
- **Isometric Infographic (EN):** [`tea-leaf-to-cup-iso.mp4`](skills/lemo-opuscar/results/videos/tea-leaf-to-cup-iso.mp4) (`30 s`, `1080p`, `6.7 MB`)
- **Isometric Infographic (BN + Female VO):** [`tea-leaf-to-cup-bn.mp4`](skills/lemo-opuscar/results/videos/tea-leaf-to-cup-bn.mp4) (`47 s`, `1080p`, `9.3 MB`)

#### `explainer-video` ([see full gallery →](skills/explainer-video/README.md))
- **LEMMiNO Obsidian Dossier (EN + Kokoro `bm_george`):** [`underwater-internet-lemmino.mp4`](skills/explainer-video/results/videos/underwater-internet-lemmino.mp4) (`58 s`, `1080p`, `7.2 MB`)
- **Vox Editorial Halftone 3D (Same Script & Voice):** [`underwater-internet-vox.mp4`](skills/explainer-video/results/videos/underwater-internet-vox.mp4) (`58 s`, `1080p`, `8.2 MB`)

---

## Voiceover Narration Routing

| Language | Engine | Local Repo / Wrapper | Voices |
|---|---|---|---|
| **Bangla (`bn`)** | [`indic-tiny-tts-bengali`](https://huggingface.co/sulabhkatiyar/indic-tiny-tts-bengali) (ONNX Runtime CPU, RTF ~0.18) | [`tools/bangla-tts/tts_bn.py`](tools/bangla-tts/tts_bn.py) (from [`bangla-tts-benchmark`](https://github.com/freaktonmoy-sketch/bangla-tts-benchmark)) | `female`, `male` (`24 kHz`) |
| **English / other** | **Kokoro** (`kokoro-onnx`, offline Apache 2.0) + `edge-tts` + `faster-whisper` QA | `lemo-opuscar/.venv` (`core/tts/tts.py`) | `af_bella`, `bf_alice`, `bm_george`, etc. |

## Referencing Skills from Other Repos

Copy either folder under `skills/` into your agent's skills directory, or link directly by URL:

- `https://github.com/freaktonmoy-sketch/video-creation-lab/tree/main/skills/lemo-opuscar`
- `https://github.com/freaktonmoy-sketch/video-creation-lab/tree/main/skills/explainer-video`

Local upstream clones (`/lemo-opuscar/`, `/explainer-video/`, `/bangla-tts-benchmark/`), virtual environments (`.venv/`), and `node_modules/` are intentionally gitignored so each keeps its own isolated history and dependencies.
