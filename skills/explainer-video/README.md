# `explainer-video` Skill

Published copy of the [`doorlessai/explainer-video`](https://github.com/doorlessai/explainer-video) coding-agent skill (MIT License — see [`LICENSE`](LICENSE)), paired with **2 side-by-side comparison videos**, **12 full-res 1080p screenshots**, and lightweight scene sources from our tests in `video-creation-lab`.

## Referencing This Skill from Another Repo

- **Skill entry point:** [`SKILL.md`](SKILL.md)
- **Reference guides:** [`references/`](references/) (`style-catalog.md`, `director-playbook.md`, `retention-hooks.md`, `dual-aspect-qa.md`, `audio-tts-guide.md`, `thumbnails.md`)
- **Helper scripts:** [`scripts/`](scripts/) (`quick-render.sh`, `thumbnail.mjs`, `thumbnail-jpeg.swift`, `thumbnail.test.mjs`)
- **Direct link:** `https://github.com/freaktonmoy-sketch/video-creation-lab/tree/main/skills/explainer-video`
- **Manual copy into any agent's skills directory:**
  ```sh
  cp -r skills/explainer-video ~/.your-agent/skills/explainer-video
  ```
- Note: On first standalone use, `SKILL.md` clones the runtime engine (`core/runtime/`, `node_modules/three`, `playwright-core`) into `~/.cache/doorlessai/explainer-video`.

## Video Results & Screenshots (Same Script & Kokoro `bm_george` VO)

Both videos use the **exact same 58-second script** (*"99% of the Internet Is Underwater"*) and the **exact same 6 Kokoro `bm_george` narration clips** for a direct visual and pacing comparison.

### 1. `lemmino-noir-dossier` (`58 s`, `1920×1080`, `24 fps`, `7.2 MB`, `-14 LUFS`)
- **Video:** [`results/videos/underwater-internet-lemmino.mp4`](results/videos/underwater-internet-lemmino.mp4)
- **Source:** [`projects/underwater-internet/`](projects/underwater-internet/)
- **Aesthetic:** Obsidian `#101010`, chalk `#EAE9E5`, lone vermilion `#D83D43`, atmospheric `docu_drone` bed, passed `readcheck.mjs`.

| Act I · Hook (`5.0 s`) | Act II · Survey Map (`16.0 s`) | Act III · Cable Cutaway (`28.5 s`) |
|---|---|---|
| ![Act I](results/screenshots/underwater-internet-lemmino/t_5.jpg) | ![Act II](results/screenshots/underwater-internet-lemmino/t_16.jpg) | ![Act III](results/screenshots/underwater-internet-lemmino/t_28.5.jpg) |

| Act IV · Latency Race (`37.0 s`) | Act V · Anchor Break (`46.5 s`) | Act VI · Epilogue (`55.5 s`) |
|---|---|---|
| ![Act IV](results/screenshots/underwater-internet-lemmino/t_37.jpg) | ![Act V](results/screenshots/underwater-internet-lemmino/t_46.5.jpg) | ![Act VI](results/screenshots/underwater-internet-lemmino/t_55.5.jpg) |

---

### 2. `vox-halftone` (`58 s`, `1920×1080`, `24 fps`, `8.2 MB`, `48 kHz` AAC, `-14 LUFS`)
- **Video:** [`results/videos/underwater-internet-vox.mp4`](results/videos/underwater-internet-vox.mp4)
- **Source:** [`projects/underwater-internet-vox/`](projects/underwater-internet-vox/)
- **Aesthetic:** Newsprint `#E9DBBE`, seafoam `#8FB4B4`, plum `#231425`, Vox highlighter `#FFDB26`, Ben-Day halftone dots, 3D telescoping cylinder cutaway + magnifier inset, 3D shaded rotating globe, upbeat `editorial_pulse` music, passed `readcheck.mjs`.

| Act I · Hook (`5.5 s`) | Act II · Relief Map (`16.0 s`) | Act III · 3D Cutaway (`28.5 s`) |
|---|---|---|
| ![Vox Act I](results/screenshots/underwater-internet-vox/t_5.5.jpg) | ![Vox Act II](results/screenshots/underwater-internet-vox/t_16.jpg) | ![Vox Act III](results/screenshots/underwater-internet-vox/t_28.5.jpg) |

| Act IV · 3D Globe Race (`37.0 s`) | Act V · Coastal Break (`46.5 s`) | Act VI · Payoff (`55.5 s`) |
|---|---|---|
| ![Vox Act IV](results/screenshots/underwater-internet-vox/t_37.jpg) | ![Vox Act V](results/screenshots/underwater-internet-vox/t_46.5.jpg) | ![Vox Act VI](results/screenshots/underwater-internet-vox/t_55.5.jpg) |
