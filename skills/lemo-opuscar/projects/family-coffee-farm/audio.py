"""Synthesized soundtrack and neon foley for Highland Glow (Solis Family Coffee Farm).
Driven by events.json exported from film.js.
Uses numpy, scipy, soundfile (core tier in .venv).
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


def add(buf, sig, at_s, gain=1.0, pan=0.0):
    i0 = int(round(at_s * SR))
    if i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + len(sig))
    seg = sig[: i1 - i0] * gain
    if seg.ndim == 1:
        lg = np.cos((pan + 1.0) * 0.25 * np.pi)
        rg = np.sin((pan + 1.0) * 0.25 * np.pi)
        buf[i0:i1, 0] += seg * lg
        buf[i0:i1, 1] += seg * rg
    else:
        buf[i0:i1] += seg


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def synth_strike():
    # Crisp double-flash neon ignition: snap + electrical buzz
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(42)
    noise = rng.standard_normal(n)
    snap1 = bp(noise, 1800, 6500) * np.exp(-t / 0.009)
    snap2 = bp(noise, 1400, 5200) * np.exp(-np.maximum(0.0, t - 0.12) / 0.011) * (t >= 0.12)
    buzz = (0.5 * np.sin(2 * np.pi * 100 * t) + 0.25 * np.sin(2 * np.pi * 200 * t) + 0.12 * np.sin(2 * np.pi * 300 * t))
    buzz *= np.exp(-t / 0.22) * (0.4 + 0.6 * (t >= 0.12))
    return 0.7 * snap1 + 0.55 * snap2 + 0.35 * buzz


def synth_relay():
    n = int(0.045 * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(7)
    click = bp(rng.standard_normal(n), 900, 4200) * np.exp(-t / 0.004)
    thump = np.sin(2 * np.pi * 165 * t) * np.exp(-t / 0.008)
    return 0.55 * click + 0.3 * thump


def synth_drip(rng):
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    f0 = rng.uniform(520, 820)
    f = f0 * (1.0 + 0.55 * np.exp(-t / 0.035))
    phase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(phase) * np.exp(-t / 0.045) * (1.0 - np.exp(-t / 0.004))


def synth_chord(freqs, dur, gain=0.18):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.025) * np.exp(-t / (dur * 0.65))
    out = np.zeros(n)
    for f in freqs:
        out += 0.55 * np.sin(2 * np.pi * f * t)
        out += 0.25 * np.sin(2 * np.pi * f * 1.003 * t)
        out += 0.12 * np.sin(2 * np.pi * f * 2.0 * t)
    return lp(out / max(1, len(freqs)), 2200) * env * gain


def synth_bass(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.01) * np.exp(-t / (dur * 0.72))
    saw = 2.0 * (t * freq - np.floor(0.5 + t * freq))
    return lp(0.6 * np.sin(2 * np.pi * freq * t) + 0.4 * saw, 420) * env


def main():
    data = json.loads(EV_PATH.read_text())
    dur = float(data.get("dur", 16.0))
    events = data.get("ev", [])
    n = int(round(dur * SR))
    buf = np.zeros((n, 2), dtype=np.float64)
    rng = np.random.default_rng(1234)
    t = np.arange(n) / SR

    # 1. Ambient night rain bed (stereo)
    for ch in range(2):
        rain = hp(lp(rng.standard_normal(n), 4600), 380) * 0.06
        buf[:, ch] += rain

    # 2. Transformer hum (100 Hz + harmonics, always present beneath the rain)
    hum = (
        0.026 * np.sin(2 * np.pi * 100 * t)
        + 0.014 * np.sin(2 * np.pi * 200 * t)
        + 0.006 * np.sin(2 * np.pi * 300 * t)
    )
    buf[:, 0] += hum
    buf[:, 1] += hum * 0.94

    # 3. Synthesized city-pop bass & chords on the 120 BPM grid
    # Drop near-silence (hum + rain only) between 10.0 and 10.5 s!
    beat = 0.5
    prog = [
        (0.5, [50, 57, 61, 64]),   # Dmaj7 (GROW)
        (3.0, [55, 62, 66, 69]),   # Gmaj7 (WASH)
        (6.0, [52, 59, 62, 66]),   # Em7   (ROAST)
        (8.0, [57, 61, 64, 67]),   # A7    (lead-in)
        (10.5, [50, 57, 61, 64, 69]), # Dmaj9 (SOLIS COFFEE reveal)
        (13.0, [55, 62, 66, 69, 73]), # Gmaj9 (wide street)
        (14.5, [50, 57, 61, 64, 69]), # resolve Dmaj9
    ]
    for at_s, notes in prog:
        d = 2.4 if at_s < 14.0 else 1.4
        add(buf, synth_chord([midi_hz(m) for m in notes], d, gain=0.34), at_s, gain=0.85, pan=0.0)

    # Pulsing synth bass line (pauses during 10.0 - 10.5 drop)
    bass_notes = [38, 38, 43, 43, 40, 40, 45, 45]
    for k in range(int(dur / beat)):
        at_s = k * beat
        if at_s < 0.5 or (10.0 <= at_s < 10.5) or at_s >= 15.5:
            continue
        m = bass_notes[(k // 4) % len(bass_notes)]
        if k % 2 == 1:
            m += 12 if (k % 4 == 3) else 0
        add(buf, synth_bass(midi_hz(m), 0.36), at_s, gain=0.22, pan=0.0)

    # 4. Event-driven neon foley
    strike_sig = synth_strike()
    relay_sig = synth_relay()
    for e in events:
        et = float(e["t"])
        kind = e.get("type")
        if kind == "strike":
            add(buf, strike_sig, et, gain=0.58, pan=rng.uniform(-0.25, 0.25))
            if "note" in e:
                add(buf, synth_chord([midi_hz(e["note"] + 12)], 0.55, gain=0.22), et, gain=0.75)
        elif kind == "relay":
            add(buf, relay_sig, et, gain=0.24, pan=rng.uniform(-0.35, 0.35))
        elif kind == "jump":
            add(buf, relay_sig, et, gain=0.32, pan=rng.uniform(-0.2, 0.2))
        elif kind == "drip":
            add(buf, synth_drip(rng), et, gain=0.16, pan=rng.uniform(-0.6, 0.6))

    # Gentle fade in/out
    fi = int(0.15 * SR)
    fo = int(0.55 * SR)
    buf[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    buf[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    # Soft normalize before mux.sh loudnorm mastering
    peak = np.max(np.abs(buf))
    if peak > 0:
        buf = buf / peak * 0.88

    out_path = OUT_DIR / "mix.wav"
    sf.write(out_path, buf, SR, subtype="PCM_16")
    print(f"Wrote {out_path} ({dur:.2f}s, {SR}Hz stereo)")


if __name__ == "__main__":
    main()
