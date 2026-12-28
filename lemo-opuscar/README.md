# `lemo-opuscar` Skill

Published copy of the [`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar) coding-agent skill (see [`LICENSE`](LICENSE) for upstream licensing), paired with **3 rendered sample videos**, **19 full-res screenshots**, and lightweight source code from our tests in `video-creation-lab`.

## Referencing This Skill from Another Repo

- **Skill entry point:** [`SKILL.md`](SKILL.md)
- **Setup bootstrap script:** [`scripts/setup.sh`](scripts/setup.sh)
- **Direct link:** `https://github.com/freaktonmoy-sketch/video-creation-lab/tree/main/lemo-opuscar`
- **Upstream install (Claude Code):**
  ```sh
  claude plugin marketplace add lemomo-ai/lemo-opuscar
  claude plugin install lemo-opuscar@lemolab
  ```
- **Manual copy into any agent's skills directory:**
  ```sh
  cp -r lemo-opuscar ~/.your-agent/skills/lemo-opuscar
  ```

## Video Results & Screenshots

### 1. *Highland Glow* — Neon Tubes (`16 s`, `1280×720`, `15 fps`, `7.8 MB`, `-14.1 LUFS`)
- **Video:** [`results/videos/family-coffee-farm-neon.mp4`](results/videos/family-coffee-farm-neon.mp4)
- **Source:** [`projects/family-coffee-farm/`](projects/family-coffee-farm/)
- **Prompt:** *"Make a film in the Neon Tubes style about the coffee farm my family runs."*

| `t = 1.2 s` (GROW) | `t = 4.2 s` (WASH) | `t = 7.5 s` (ROAST) | `t = 11.5 s` (SOLIS) | `t = 14.5 s` (Finale) |
|---|---|---|---|---|
| ![GROW](results/screenshots/family-coffee-farm/t_1.2.jpg) | ![WASH](results/screenshots/family-coffee-farm/t_4.2.jpg) | ![ROAST](results/screenshots/family-coffee-farm/t_7.5.jpg) | ![SOLIS](results/screenshots/family-coffee-farm/t_11.5.jpg) | ![Finale](results/screenshots/family-coffee-farm/t_14.5.jpg) |

---

### 2. *Two Leaves and a Bud (Tea: Leaf to Cup)* — Isometric Infographic EN (`30 s`, `1920×1080`, `24 fps`, `6.7 MB`, `-13.8 LUFS`)
- **Video:** [`results/videos/tea-leaf-to-cup-iso.mp4`](results/videos/tea-leaf-to-cup-iso.mp4)
- **Source:** [`projects/tea-leaf-to-cup/`](projects/tea-leaf-to-cup/)
- **Prompt:** *"Make a 30-second video in the Isometric Infographic style showing how tea goes from leaf to cup."*

| Opening (`1.2 s`) | 01 Pluck (`5.8 s`) | 02 Wither Cutaway (`9.8 s`) | 03 Roll & Oxidize (`15.0 s`) |
|---|---|---|---|
| ![Opening](results/screenshots/tea-leaf-to-cup-en/t_1.2.jpg) | ![Pluck](results/screenshots/tea-leaf-to-cup-en/t_5.8.jpg) | ![Wither](results/screenshots/tea-leaf-to-cup-en/t_9.8.jpg) | ![Roll](results/screenshots/tea-leaf-to-cup-en/t_15.0.jpg) |

| 04 Fire & Sort (`20.2 s`) | 05 Steep + Inset (`25.0 s`) | Closing Poster (`28.8 s`) |
|---|---|---|
| ![Fire](results/screenshots/tea-leaf-to-cup-en/t_20.2.jpg) | ![Steep](results/screenshots/tea-leaf-to-cup-en/t_25.0.jpg) | ![Poster](results/screenshots/tea-leaf-to-cup-en/t_28.8.jpg) |

---

### 3. *দুটি পাতা একটি কুঁড়ি* — Isometric Infographic BN + Voiceover (`47 s`, `1920×1080`, `24 fps`, `9.3 MB`, `-14.4 LUFS`)
- **Video:** [`results/videos/tea-leaf-to-cup-bn.mp4`](results/videos/tea-leaf-to-cup-bn.mp4)
- **Source:** [`projects/tea-leaf-to-cup-bn/`](projects/tea-leaf-to-cup-bn/)
- **Voiceover:** `indic-tiny-tts-bengali` (`female` voice, from [`freaktonmoy-sketch/bangla-tts-benchmark`](https://github.com/freaktonmoy-sketch/bangla-tts-benchmark))
- **Typography:** `Hind Siliguri` Bengali font family

| Opening (`2.0 s`) | ০১ পাতা তোলা (`9.8 s`) | ০২ শুকানো (`15.8 s`) | ০৩ রোলিং (`22.8 s`) |
|---|---|---|---|
| ![Opening BN](results/screenshots/tea-leaf-to-cup-bn/t_2.0.jpg) | ![Pluck BN](results/screenshots/tea-leaf-to-cup-bn/t_9.8.jpg) | ![Wither BN](results/screenshots/tea-leaf-to-cup-bn/t_15.8.jpg) | ![Roll BN](results/screenshots/tea-leaf-to-cup-bn/t_22.8.jpg) |

| ০৪ ভাজা ও বাছাই (`30.2 s`) | ০৫ জ্বাল দেওয়া (`38.5 s`) | Closing Poster (`44.5 s`) |
|---|---|---|
| ![Fire BN](results/screenshots/tea-leaf-to-cup-bn/t_30.2.jpg) | ![Steep BN](results/screenshots/tea-leaf-to-cup-bn/t_38.5.jpg) | ![Poster BN](results/screenshots/tea-leaf-to-cup-bn/t_44.5.jpg) |

## Reproducing in a Full Clone

Copy any folder under `projects/` into `lemo-opuscar/films/<name>/`, install `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps` (plus `voice` for Kokoro EN narration), and copy `gl.js`/`lib.js`/`glyphs.json` (for `neon-tubes`) or `engine.js` (for `iso-infographic`) from the matching upstream `styles/<slug>/demo/` folder.
