"""Audio mixer for দুটি পাতা একটি কুঁড়ি (Bangla Tea: Leaf to Cup).
Combines indic-tiny-tts-bengali 24 kHz narration clips with ducked
acoustic kalimba/marimba music, breeze ambience, and event-driven foley.
"""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000
HERE = Path(__file__).parent
EV_PATH = HERE / "events.json"
VO_DIR = HERE / "voices"
OUT_DIR = HERE / "out"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VO_START = {
    "s0_intro": 0.40,
    "s1_pluck": 6.35,
    "s2_wither": 13.00,
    "s3_roll": 19.55,
    "s4_fire": 26.60,
    "s5_steep": 34.65,
    "s6_outro": 42.25,
}


def lp(x, fc):
    return sosfilt(butter(2, min(fc / (SR * 0.5), 0.99), "low", output="sos"), x)


def bp(x, f0, f1):
    return sosfilt(butter(2, [max(20.0, f0) / (SR * 0.5), min(f1 / (SR * 0.5), 0.99)], "band", output="sos"), x)


def hp(x, fc):
    return sosfilt(butter(2, max(20.0, fc) / (SR * 0.5), "high", output="sos"), x)


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def add_stereo(buf, sig, at_s, gain=1.0, pan=0.0):
    i0 = int(round(at_s * SR))
    if i0 < 0 or i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + len(sig))
    seg = sig[: i1 - i0] * gain
    lg = np.cos((pan + 1.0) * 0.25 * np.pi)
    rg = np.sin((pan + 1.0) * 0.25 * np.pi)
    buf[i0:i1, 0] += seg * lg
    buf[i0:i1, 1] += seg * rg


def kalimba(freq, dur=0.75, bright=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.004) * np.exp(-t / (dur * 0.38))
    return (
        0.72 * np.sin(2 * np.pi * freq * t)
        + 0.22 * bright * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / 0.14)
        + 0.08 * bright * np.sin(2 * np.pi * freq * 3.98 * t) * np.exp(-t / 0.04)
    ) * env


def marimba(freq, dur=0.42):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.003) * np.exp(-t / 0.14)
    return (0.78 * np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t / 0.03)) * env


def shaker(rng):
    n = int(0.065 * SR)
    t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 3200, 9000) * np.exp(-t / 0.014) * np.minimum(1.0, t / 0.005)


def foley_snap(rng):
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    return 0.65 * bp(rng.standard_normal(n), 1400, 5200) * np.exp(-t / 0.008) + 0.35 * np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.015)


def foley_whoosh(rng, dur=1.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 240, 1300) * (np.sin(np.pi * t / dur) ** 1.6)


def foley_roll(rng):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 220, 760) * np.sin(np.pi * t / 0.16) * 0.55


def foley_tin():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for i, f in enumerate([740, 1185, 1690, 2240]):
        out += (0.5 / (i + 1)) * np.sin(2 * np.pi * f * t) * np.exp(-t / (0.14 - i * 0.02))
    return out


def foley_pour(rng, dur=1.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.12) * np.minimum(1.0, (dur - t) / 0.22)
    f = 340 + 420 * (t / dur)
    bubble = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.35 + 0.35 * np.sin(2 * np.pi * 11 * t))
    return (0.65 * bp(rng.standard_normal(n), 500, 2400) + 0.35 * bubble) * env


def foley_plink():
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    return (0.7 * np.sin(2 * np.pi * 1860 * t) + 0.3 * np.sin(2 * np.pi * 2790 * t)) * np.exp(-t / 0.12)


def main():
    data = json.loads(EV_PATH.read_text())
    dur = float(data.get("dur", 47.0))
    events = data.get("ev", [])
    n = int(round(dur * SR))
    music = np.zeros((n, 2), dtype=np.float64)
    vo = np.zeros((n, 2), dtype=np.float64)
    vo_mask = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(2026)

    # 1. Load & resample all 7 Bangla narration clips (24 kHz -> 48 kHz)
    for lid, start_s in VO_START.items():
        wav_path = VO_DIR / f"{lid}.wav"
        y, sr_in = sf.read(wav_path)
        if y.ndim > 1:
            y = y.mean(axis=1)
        if sr_in != SR:
            y = resample_poly(y, SR, sr_in)
        # Gentle high-pass to keep speech crisp and clean
        y = hp(y, 85)
        pk = np.max(np.abs(y))
        if pk > 0:
            y = y / pk * 0.85
        i0 = int(round(start_s * SR))
        i1 = min(n, i0 + len(y))
        if i1 > i0:
            vo[i0:i1, 0] += y[: i1 - i0] * 0.96
            vo[i0:i1, 1] += y[: i1 - i0] * 0.96
            vo_mask[i0:i1] = 1.0

    # Smooth ducking envelope (duck music/ambience ~10 dB during speech)
    win = int(0.18 * SR)
    kernel = np.hanning(win * 2 + 1)
    kernel /= kernel.sum()
    duck_env = np.convolve(vo_mask, kernel, mode="same")
    duck_gain = 1.0 - 0.68 * np.clip(duck_env, 0.0, 1.0)

    # 2. Soft highland breeze bed (kept low under Bangla speech)
    for ch in range(2):
        music[:, ch] += hp(lp(rng.standard_normal(n), 620), 120) * 0.025

    # 3. Acoustic kalimba/marimba groove @ 112 BPM
    beat = 60.0 / 112.0
    prog = [
        [50, 57, 62, 66],  # D
        [55, 62, 66, 69],  # Gmaj7
        [57, 64, 69, 73],  # A
        [59, 62, 66, 69],  # Bm7
    ]
    shk = shaker(rng)
    for k in range(int(dur / beat)):
        t_s = k * beat
        if t_s >= dur - 1.5:
            continue
        chord = prog[(k // 4) % len(prog)]
        note = chord[k % len(chord)]
        if k % 2 == 0:
            add_stereo(music, kalimba(midi_hz(note + 12), 0.72), t_s, gain=0.14, pan=rng.uniform(-0.35, 0.35))
        else:
            add_stereo(music, marimba(midi_hz(note), 0.38), t_s, gain=0.10, pan=rng.uniform(-0.25, 0.25))
        if k % 4 == 0:
            add_stereo(music, marimba(midi_hz(chord[0] - 12), 0.65), t_s, gain=0.16, pan=0.0)
        if 6.2 <= t_s <= 42.0 and k % 2 == 1:
            add_stereo(music, shk, t_s, gain=0.075, pan=0.2 if (k // 2) % 2 else -0.2)

    # 4. Event-driven material foley
    pip_scale = [62, 64, 66, 69, 71, 74, 76, 78, 81, 74]
    for e in events:
        et = float(e["t"])
        kind = e.get("type")
        if kind == "chime":
            add_stereo(music, kalimba(midi_hz(e.get("note", 62)), 1.05, bright=1.2), et, gain=0.24, pan=rng.uniform(-0.2, 0.2))
        elif kind == "snap":
            add_stereo(music, foley_snap(rng), et, gain=0.24, pan=rng.uniform(-0.3, 0.3))
        elif kind == "cut":
            add_stereo(music, foley_snap(rng), et, gain=0.20, pan=0.1)
        elif kind == "whoosh":
            add_stereo(music, foley_whoosh(rng, 1.35), et, gain=0.20, pan=0.2)
        elif kind == "roll":
            add_stereo(music, foley_roll(rng), et, gain=0.18, pan=-0.1)
        elif kind == "pip":
            idx = int(e.get("idx", 0))
            add_stereo(music, kalimba(midi_hz(pip_scale[idx % len(pip_scale)]), 0.35, bright=1.3), et, gain=0.18, pan=-0.2 + 0.04 * idx)
        elif kind == "tin":
            add_stereo(music, foley_tin(), et, gain=0.22, pan=-0.15)
        elif kind == "pour":
            add_stereo(music, foley_pour(rng, 1.85), et, gain=0.24, pan=0.08)
        elif kind == "pop":
            add_stereo(music, marimba(midi_hz(78), 0.22), et, gain=0.20, pan=0.3)
        elif kind == "plink":
            add_stereo(music, foley_plink(), et, gain=0.24, pan=0.1)

    for m in [50, 57, 61, 64, 66, 74]:
        add_stereo(music, kalimba(midi_hz(m), 1.65, bright=1.1), 45.2, gain=0.12, pan=rng.uniform(-0.3, 0.3))

    # Apply ducking to music/ambience/foley and combine with crisp Bangla VO
    buf = music * duck_gain[:, None] + vo

    fi = int(0.18 * SR)
    fo = int(0.95 * SR)
    buf[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    buf[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    peak = np.max(np.abs(buf))
    if peak > 0:
        buf = buf / peak * 0.88

    out_path = OUT_DIR / "mix.wav"
    sf.write(out_path, buf, SR, subtype="PCM_16")
    print(f"Wrote {out_path} ({dur:.2f}s, {SR}Hz stereo with Bangla VO)")


if __name__ == "__main__":
    main()
