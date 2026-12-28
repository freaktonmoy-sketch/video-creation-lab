# Treatment — *Highland Glow* (Family Coffee Farm, Neon Tubes Style)

**Prompt (from `README.md` example):**
> Make a film in the Neon Tubes style about the coffee farm my family runs.

**Style:** Neon Tubes (`styles/neon-tubes/STYLE.md`)
**Format:** 1920×1080, 30 fps, ~16.0 seconds (480 frames), 120 BPM (0.5 s / beat, 8 bars = 32 beats).
**Language:** English (Latin monoline bent-glass signage only; no subtitle bar, story told wordlessly in signs, light, and rhythm).

---

## 1. Three Candidate Structures

1. **Seed-to-Cup Street Sequence (Lateral Truck)**
   A camera glides past four glowing shopfront/barn signs lined along a rainy highland village street—`NURSERY`, `HARVEST`, `DRYING`, `ROAST`—each striking on the beat while a glowing neon coffee bean mascot hops from sign to sign. Ends pulling back to show the full roastery awning lit in the rain.

2. **Two Signs Across the Courtyard (Call and Response)**
   A wet cobblestone patio after midnight: on the left wall, an old hand-bent `FARM · EST. 1978` sign with a coffee branch; on the right, a newer `ROASTERY` sign. They flicker and trade pulses across the rain-slicked ground, waking a steaming neon mug that connects the generations.

3. **Before Dawn at the Roastery (Single Sign Left → Awakening)**
   Opens pitch dark in the rain on a puddle showing nothing until a single neon coffee cherry strikes alive (`HARVEST`). The camera rises from the puddle to follow a pulse along a chaser arrow into `WASHED`, `ROAST`, and finally `FAMILY COFFEE`, where the whole terrace lights up in warm harmony and steam curls as morning rain falls.

### Choice: **Structure 1 (with Structure 3's puddle opening & payoff)**
It showcases the style's signature moves in 16 seconds:
- **Puddle reflection & cold-glass strike** opening (unlit clear/milky glass tubes striking on with double-flash flicker).
- **Chaser arrows** guiding the eye left-to-right across the route (`GROW` → `ROAST` → `POUR`).
- **Frame-switched alternate circuits** (coffee cherry pulsing, steam curls switching on the beat, drum rotating by switched arcs).
- **Rain, wet asphalt/stone reflections, brick/tile relief lit by real neon bloom**, and **no morphing or tweened glow lines**.
- Ends pulling back to reveal the whole family farm's roadside coffee house glowing in the rain (`SOLIS & SONS · COFFEE`), reflected in the puddle below.

---

## 2. Visual & Colour Logic (following `STYLE.md`)

- **Ground:** Dark, rainy highland night (`#07090e` sky, wet brick/plaster walls `#11131a`, wet asphalt with glints and puddles).
- **Boards:** Deep desaturated versions of their tube colors (bottle green `#0a1d14`, oxblood `#260b0d`, deep navy `#0b1526`, espresso aubergine `#1c0e18`).
- **Gas colours:**
  - **Neon red-orange (clear glass):** `#ff3b14` — coffee cherries, `ROAST` sign, glowing drum embers.
  - **Argon-mercury blue (clear glass):** `#3d8bff` — rain-wash water drops, `FAMILY` / `EST. 1978` accent border, cools down the night sky contrast.
  - **Phosphor emerald green (milky off):** `#1ff29e` — coffee leaves & terrace hills (`GROW`).
  - **Phosphor warm amber/gold (milky off):** `#ffbe3b` — steaming cup, `SOLIS & SONS` title, chaser arrows.
  - **Hero hue (never reused by a wall sign):** Crisp turquoise `#1ff2d9` for the traveling neon coffee bean spark / pouring stream mascot; warm coral-red `#ff3b14` for the cherries.
- **Built-object details:** Every tube renders as a cylindrical glass profile (`h = sqrt(1 - r²)` with specular streak, gas bore, dark rim), standoffs/ties, blacked-out double-backs, electrode caps at tube ends, transformer boxes beside boards, and rain streaks + expanding puddle ripples.

---

## 3. Beat Sheet (16.0 s = 32 beats at 120 BPM)

| Time | Beats | Shot & Camera | Visual Action & Signs | Sound |
|---|---|---|---|---|
| 0.0–2.5 s | 1–5 | Low puddle-level push-in on cold sign | Rain falls on dark wet street. Cold clear/milky glass tubes of `GROW` + coffee branch silhouette are faintly visible. At 0.5 s, **two-flash strike** lights the emerald leaf & red-orange cherry! Reflected cleanly in the puddle below. | Rain bed + 100 Hz transformer hum; crisp strike *crack-buzz* & synth bass note 1 |
| 2.5–6.0 s | 6–12 | Lateral truck right (smooth ease) | Chaser arrow (`>>>`) clicks forward in 16ths. Passes `GROW` (cherry alternates 2 circuits on beat) into `EST. 1978` / rain-washed `WASH` blue argon-mercury sign (starts dim violet, warms to blue). Water drops switch down in 8th notes. | Relay clacks on chaser 16ths; synth arpeggio climbs; water plop foley |
| 6.0–10.0 s | 13–20 | Locked medium → slight push on `ROAST` | Chaser carries the spark into `ROAST` oxblood board. Rotating roaster drum uses **3 switched arc frames** (no tween). Neon red-orange glow turns brick warm; steam plumes alternate above the drum. | Warm electric chord; soft rhythmic drum relay click; sizzle/roast crackle texture |
| 10.0–12.5 s | 21–25 | Slight crane up & truck right to `POUR` | One brief half-beat **drop / near-silence** (hum only) at 10.0 s before `SOLIS & SONS` strikes with a bright golden double-flash. Below it, a porcelain-coated cup pours a glowing stream (switched frames) and steam curls up on the beat. | Half-beat hum drop → punchy brassy synth chord + double relay strike |
| 12.5–16.0 s | 26–32 | Pull back & settle to wide street frame | All four boards (`GROW` · `WASH` · `ROAST` · `SOLIS & SONS · COFFEE`) shine together down the rainy highland lane, breathing with subtle ±3 % mains shimmer, doubled in the wide puddle. Gentle fade out at 15.6–16.0 s. | Full city-pop synth groove swells & resolves on final warm chord + rain tail |

---

## 4. Technical Plan

- Build self-contained in `lemo-opuscar/films/family-coffee-farm/` (`index.html`, `film.js`, `audio.py`, `out/`).
- Use `lemo-opuscar`'s shared tools:
  - `node core/render/events.mjs films/family-coffee-farm` → `events.json`
  - `.venv/bin/python films/family-coffee-farm/audio.py` → `out/mix.wav`
  - `node core/render/still.mjs films/family-coffee-farm ...` → visual inspection stills
  - `node core/render/video.mjs films/family-coffee-farm --fps 30 --workers 3` → `out/video.mp4`
  - `sh core/render/mux.sh films/family-coffee-farm/out/video.mp4 films/family-coffee-farm/out/mix.wav films/family-coffee-farm/out/family-coffee-farm-neon.mp4 30 2`
- Note: We check if `styles/neon-tubes/demo` can be inspected for reference only (never modify `styles/` or `core/`).
