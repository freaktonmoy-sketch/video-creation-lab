"""Warm acoustic kalimba/marimba soundtrack and material foley for Two Leaves and a Bud.
Driven by events.json exported from film.js.
Core tier only: numpy, scipy, soundfile.
"""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
HERE = Path(__file__).parent
EV_PATH = HERE / "events.json"
OUT_DIR = HERE / "out"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def lp(x, fc):
    sos = butter(2, min(fc / (SR * 0.5), 0.99), "low", output="sos")
    return sosfilt(sos, x)


def bp(x, f0, f1):
    sos = butter(2, [max(20.0, f0) / (SR * 0.5), min(f1 / (SR * 0.5), 0.99)], "band", output="sos")
    return sosfilt(sos, x)


def hp(x, fc):
    sos = butter(2, max(20.0, fc) / (SR * 0.5), "high", output="sos")
    return sosfilt(sos, x)


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def add(buf, sig, at_s, gain=1.0, pan=0.0):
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
    body = (
        0.72 * np.sin(2 * np.pi * freq * t)
        + 0.22 * bright * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / 0.14)
        + 0.08 * bright * np.sin(2 * np.pi * freq * 3.98 * t) * np.exp(-t / 0.04)
    )
    return body * env


def marimba(freq, dur=0.42):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.003) * np.exp(-t / 0.14)
    tone = 0.78 * np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(2 * np.pi * freq * 4.0 * t) * np.exp(-t / 0.03)
    return tone * env


def shaker(rng):
    n = int(0.065 * SR)
    t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 3200, 9000) * np.exp(-t / 0.014) * np.minimum(1.0, t / 0.005)


def foley_snap(rng):
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    click = bp(rng.standard_normal(n), 1400, 5200) * np.exp(-t / 0.008)
    wood = np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.015)
    return 0.65 * click + 0.35 * wood


def foley_whoosh(rng, dur=1.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / dur) ** 1.6
    return bp(rng.standard_normal(n), 240, 1400) * env


def foley_roll(rng):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 220, 760) * np.sin(np.pi * t / 0.16) * 0.55


def foley_tin():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    freqs = [740, 1185, 1690, 2240]
    out = np.zeros(n)
    for i, f in enumerate(freqs):
        out += (0.5 / (i + 1)) * np.sin(2 * np.pi * f * t) * np.exp(-t / (0.14 - i * 0.02))
    return out


def foley_pour(rng, dur=1.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    # Liquid pour with gently rising resonant pitch (cup filling!)
    env = np.minimum(1.0, t / 0.12) * np.minimum(1.0, (dur - t) / 0.22)
    noise = bp(rng.standard_normal(n), 500, 2800)
    f = 340 + 420 * (t / dur)
    bubble = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.35 + 0.35 * np.sin(2 * np.pi * 11 * t))
    return (0.65 * noise + 0.35 * bubble) * env


def foley_plink():
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    return (0.7 * np.sin(2 * np.pi * 1860 * t) + 0.3 * np.sin(2 * np.pi * 2790 * t)) * np.exp(-t / 0.12)


def main():
    data = json.loads(EV_PATH.read_text())
    dur = float(data.get("dur", 30.0))
    events = data.get("ev", [])
    n = int(round(dur * SR))
    buf = np.zeros((n, 2), dtype=np.float64)
    rng = np.random.default_rng(2026)

    # 1. Soft highland breeze bed (very low, warm)
    for ch in range(2):
        breeze = hp(lp(rng.standard_normal(n), 680), 120) * 0.028
        buf[:, ch] += breeze

    # 2. Light acoustic groove @ 112 BPM (D major pentatonic / Lydian tint)
    beat = 60.0 / 112.0
    prog = [
        [50, 57, 62, 66],  # D
        [55, 62, 66, 69],  # Gmaj7
        [57, 64, 69, 73],  # A
        [59, 62, 66, 69],  # Bm7
    ]
    shk = shaker(rng)
    total_beats = int(dur / beat)
    for k in range(total_beats):
        t_s = k * beat
        if t_s >= dur - 1.2:
            continue
        chord = prog[(k // 4) % len(prog)]
        # Gentle kalimba arp on beats
        note = chord[k % len(chord)]
        if k % 2 == 0:
            add(buf, kalimba(midi_hz(note + 12), 0.72), t_s, gain=0.14, pan=rng.uniform(-0.35, 0.35))
        else:
            add(buf, marimba(midi_hz(note), 0.38), t_s, gain=0.10, pan=rng.uniform(-0.25, 0.25))
        # Subtle warm bass on bar downbeats
        if k % 4 == 0:
            add(buf, marimba(midi_hz(chord[0] - 12), 0.65), t_s, gain=0.17, pan=0.0)
        # Light shaker on off-beats between 3.5s and 26.5s
        if 3.5 <= t_s <= 26.5 and k % 2 == 1:
            add(buf, shk, t_s, gain=0.09, pan=0.22 if (k // 2) % 2 else -0.22)

    # 3. Event-driven material foley
    pip_scale = [62, 64, 66, 69, 71, 74, 76, 78, 81, 74]
    for e in events:
        et = float(e["t"])
        kind = e.get("type")
        if kind == "chime":
            add(buf, kalimba(midi_hz(e.get("note", 62)), 1.05, bright=1.2), et, gain=0.26, pan=rng.uniform(-0.2, 0.2))
        elif kind == "snap":
            add(buf, foley_snap(rng), et, gain=0.28, pan=rng.uniform(-0.3, 0.3))
        elif kind == "cut":
            add(buf, foley_snap(rng), et, gain=0.22, pan=0.1)
        elif kind == "whoosh":
            add(buf, foley_whoosh(rng, 1.35), et, gain=0.22, pan=0.2)
        elif kind == "roll":
            add(buf, foley_roll(rng), et, gain=0.20, pan=-0.1)
        elif kind == "pip":
            idx = int(e.get("idx", 0))
            add(buf, kalimba(midi_hz(pip_scale[idx % len(pip_scale)]), 0.35, bright=1.3), et, gain=0.20, pan=-0.2 + 0.04 * idx)
        elif kind == "tin":
            add(buf, foley_tin(), et, gain=0.24, pan=-0.15)
        elif kind == "pour":
            add(buf, foley_pour(rng, 1.85), et, gain=0.26, pan=0.08)
        elif kind == "pop":
            add(buf, marimba(midi_hz(78), 0.22), et, gain=0.22, pan=0.3)
        elif kind == "plink":
            add(buf, foley_plink(), et, gain=0.25, pan=0.1)

    # Final gentle warm Dmaj9 chord at 28.4 s
    for m in [50, 57, 61, 64, 66, 74]:
        add(buf, kalimba(midi_hz(m), 1.55, bright=1.1), 28.35, gain=0.11, pan=rng.uniform(-0.3, 0.3))

    # Gentle fade in/out
    fi = int(0.18 * SR)
    fo = int(0.90 * SR)
    buf[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    buf[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    # Peak normalize before mux.sh loudnorm mastering
    peak = np.max(np.abs(buf))
    if peak > 0:
        buf = buf / peak * 0.88

    out_path = OUT_DIR / "mix.wav"
    sf.write(out_path, buf, SR, subtype="PCM_16")
    print(f"Wrote {out_path} ({dur:.2f}s, {SR}Hz stereo)")


if __name__ == "__main__":
    main()
