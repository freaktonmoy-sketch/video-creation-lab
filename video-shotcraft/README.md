# `video-shotcraft`

Upstream: [`Vincentwei1021/video-shotcraft`](https://github.com/Vincentwei1021/video-shotcraft) (**Apache-2.0**, [`LICENSE`](LICENSE)).

A pure-code **Remotion** product promo skill featuring **124 shot recipe cards / 150 tuned motion recipes**, reusable React components (`DigitRoll`, `FlashCut`, `PageCam`, `ClipCard`, `helpers/rand`), bundled Mixkit BGM tracks, and a visual QA workflow. Every frame is rendered locally by code for **`$0`**.

---

## Rendered Result: AirPods Max (Space Gray) — *HEAR SILENCE.*

- **Video:** [`airpods-max-promo.mp4`](results/videos/airpods-max-promo.mp4) (`30.0 s`, `1920×1080`, `30 fps`, `H.264 High@L4.0`, `AAC 48 kHz stereo`, **`5.5 MB`**)
- **Narration:** Local **Kokoro `bm_george`** (English, `24 kHz` → `48 kHz`)
- **BGM & SFX:** Bundled Mixkit [`house-vibez.mp3`](https://assets.mixkit.co/music/745/745.mp3) by Lily J (~123 BPM, ducked under voice) + subtle transition whoosh, flash click, and lockup chime SFX (`-14 LUFS`)
- **Source:** [`src/AirPodsMaxPromo.tsx`](projects/airpods-max-promo/src/AirPodsMaxPromo.tsx) · [`mix_audio.py`](projects/airpods-max-promo/mix_audio.py) · [`public/images/`](projects/airpods-max-promo/public/images/)

### Script & Shot Breakdown (900 frames @ 30 fps)

| # | Time | Shot Recipe | Voiceover Narration (`bm_george`) | Frame |
|---|---|---|---|---|
| **1** | `0.0 → 4.4 s` | `spotlight-hero-card` theater reveal | *"Silence, sculpted in anodized aluminum."* | ![](results/screenshots/airpods-max-promo/01_open.jpg) |
| **2** | `4.4 → 10.6 s` | `FlashCut` → alpha-cutout float + leader callouts | *"Machined aluminum cups. A breathable knit canopy that disappears on your head."* | ![](results/screenshots/airpods-max-promo/02_craft.jpg) |
| **3** | `10.6 → 17.0 s` | `DigitRoll` odometer specs (`40mm` / `9 mic` / `20hr`) | *"Forty-millimeter custom drivers. Nine microphones. Twenty hours of listening."* | ![](results/screenshots/airpods-max-promo/03_specs.jpg) |
| **4a** | `17.0 → 18.5 s` | `paparazzi-flash` macro cut (`BREATHABLE`) | *"Tuned in real time. Turn the crown to hear the world."* | ![](results/screenshots/airpods-max-promo/04_rhythm_breathable.jpg) |
| **4b** | `18.5 → 19.9 s` | `paparazzi-flash` macro cut (`TACTILE`) | *(continuous)* | ![](results/screenshots/airpods-max-promo/05_rhythm_tactile.jpg) |
| **4c** | `19.9 → 21.4 s` | `paparazzi-flash` bokeh desk (`IMMERSIVE`) | *(continuous)* | ![](results/screenshots/airpods-max-promo/06_rhythm_immersive.jpg) |
| **5** | `21.4 → 25.2 s` | Pearl-white studio inversion (`Smart Case`) | *"Slide them in. Instant ultra-low power."* | ![](results/screenshots/airpods-max-promo/07_smart_case.jpg) |
| **6** | `25.2 → 30.0 s` | `logo-shrink-wordmark-lockup` calm hold | *"AirPods Max. Hear silence."* | ![](results/screenshots/airpods-max-promo/08_outro.jpg) |

---

## Product Photo Credits (Wikimedia Commons)

All product imagery uses real, watermark-free open-license studio photography:
- `hero_light.jpg` / `hero_cutout.png` — *Apple airpods max 1.jpg* (CC BY-SA 3.0 DE)
- `smart_case.jpg` — *Apple airpods max with case.jpg* (Wikimedia Commons Quality Image, CC BY-SA 3.0 DE)
- `hero_dark.jpg` — *Apple AirPods Max 2.jpg* by SimonWaldherr (CC BY-SA 4.0)
- `detail_stand.jpg` — *Apple AirPods Max 5.jpg* by SimonWaldherr (CC BY-SA 4.0)
- `lifestyle_desk.jpg` — *Apple AirPods Max 6.jpg* by SimonWaldherr (CC BY-SA 4.0)

*Note: Rendering engine [Remotion](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) carries its own license (free for individuals and small teams).*
