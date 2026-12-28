"""Vox editorial_pulse soundtrack + Foley + exact same Kokoro bm_george VO clips.
Reuses projects/underwater-internet/voices/ for a true apples-to-apples comparison!
"""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000
DUR = 58.0
HERE = Path(__file__).parent
VO_DIR = HERE.parent / "underwater-internet" / "voices"
OUT_DIR = HERE / "out"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VO_START = {
    "b1_hook": 0.50,
    "b2_scale": 9.80,
    "b3_cutaway": 20.20,
    "b4_speed": 32.20,
    "b5_break": 40.80,
    "b6_payoff": 49.40,
}


def lp(x, fc):
    return sosfilt(butter(2, min(fc / (SR * 0.5), 0.99), "low", output="sos"), x)


def bp(x, f0, f1):
    return sosfilt(butter(2, [max(20.0, f0) / (SR * 0.5), min(f1 / (SR * 0.5), 0.99)], "band", output="sos"), x)


def hp(x, fc):
    return sosfilt(butter(2, max(20.0, fc) / (SR * 0.5), "high", output="sos"), x)


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def add_st(buf, sig, at_s, gain=1.0, pan=0.0):
    i0 = int(round(at_s * SR))
    if i0 < 0 or i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + len(sig))
    s = sig[: i1 - i0] * gain
    lg = np.cos((pan + 1.0) * 0.25 * np.pi)
    rg = np.sin((pan + 1.0) * 0.25 * np.pi)
    buf[i0:i1, 0] += s * lg
    buf[i0:i1, 1] += s * rg


def main():
    n = int(round(DUR * SR))
    rng = np.random.default_rng(41)
    music = np.zeros((n, 2), dtype=np.float64)
    vo = np.zeros((n, 2), dtype=np.float64)
    vo_mask = np.zeros(n, dtype=np.float64)

    # 1. Reuse exact Kokoro bm_george VO clips (24 kHz -> 48 kHz)
    for lid, st in VO_START.items():
        y, sr_in = sf.read(VO_DIR / f"{lid}.wav")
        if y.ndim > 1:
            y = y.mean(axis=1)
        if sr_in != SR:
            y = resample_poly(y, SR, sr_in)
        y = hp(y, 75)
        pk = np.max(np.abs(y))
        if pk > 0:
            y = y / pk * 0.88
        i0 = int(round(st * SR))
        i1 = min(n, i0 + len(y))
        vo[i0:i1, 0] += y[: i1 - i0]
        vo[i0:i1, 1] += y[: i1 - i0]
        vo_mask[i0:i1] = 1.0

    win = int(0.20 * SR)
    kern = np.hanning(win * 2 + 1)
    kern /= kern.sum()
    duck = 1.0 - 0.65 * np.clip(np.convolve(vo_mask, kern, mode="same"), 0.0, 1.0)

    # 2. Snappy Vox-style editorial_pulse groove @ 110 BPM
    def pluck(f, d=0.28):
        m = int(d * SR); tt = np.arange(m) / SR
        env = np.minimum(1.0, tt / 0.004) * np.exp(-tt / 0.11)
        return (0.7 * np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt / 0.04)) * env

    def bass(f, d=0.35):
        m = int(d * SR); tt = np.arange(m) / SR
        saw = 2.0 * (tt * f - np.floor(0.5 + tt * f))
        return lp(0.65 * np.sin(2 * np.pi * f * tt) + 0.35 * saw, 380) * np.exp(-tt / 0.22) * np.minimum(1.0, tt / 0.008)

    def hat():
        m = int(0.04 * SR); tt = np.arange(m) / SR
        return bp(rng.standard_normal(m), 5200, 10500) * np.exp(-tt / 0.009)

    step = 60.0 / 110.0 / 2.0  # 8th notes
    arp = [62, 69, 65, 69, 60, 67, 64, 67]  # Dm / C newsroom pulse
    roots = [38, 38, 36, 36, 34, 34, 33, 33]
    h = hat()
    for k in range(int((DUR - 2.0) / step)):
        ts = k * step
        note = arp[k % len(arp)]
        add_st(music, pluck(midi_hz(note)), ts, gain=0.12 if k % 2 == 0 else 0.075, pan=0.22 if k % 2 else -0.22)
        if k % 4 == 0:
            add_st(music, bass(midi_hz(roots[(k // 4) % len(roots)])), ts, gain=0.19, pan=0.0)
        if k % 2 == 1:
            add_st(music, h, ts, gain=0.065, pan=0.18 if (k // 2) % 2 else -0.18)

    # 3. Tactile Vox Foley cues
    def marker():
        m = int(0.22 * SR); tt = np.arange(m) / SR
        return bp(rng.standard_normal(m), 650, 2900) * np.exp(-tt / 0.09) * 0.68

    def paper():
        m = int(0.26 * SR); tt = np.arange(m) / SR
        return bp(rng.standard_normal(m), 950, 4200) * np.sin(np.pi * tt / 0.26) * 0.55

    def pop():
        m = int(0.11 * SR); tt = np.arange(m) / SR
        f = 520 * np.exp(-tt / 0.04) + 180
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.04)

    def whoosh():
        m = int(0.55 * SR); tt = np.arange(m) / SR
        return bp(rng.standard_normal(m), 280, 1900) * np.sin(np.pi * tt / 0.55) ** 1.4

    def click():
        m = int(0.04 * SR); tt = np.arange(m) / SR
        return bp(rng.standard_normal(m), 1700, 5600) * np.exp(-tt / 0.005)

    def chime():
        m = int(2.2 * SR); tt = np.arange(m) / SR
        return (0.65 * np.sin(2 * np.pi * 587.3 * tt) + 0.35 * np.sin(2 * np.pi * 880 * tt)) * np.exp(-tt / 0.9)

    cues = [
        (0.4, pop(), 0.25, 0.0), (1.4, marker(), 0.28, 0.2), (3.5, marker(), 0.30, -0.2),
        (5.0, whoosh(), 0.22, 0.0), (9.6, paper(), 0.28, 0.0), (11.4, marker(), 0.25, -0.2),
        (13.8, marker(), 0.25, -0.2), (20.0, click(), 0.24, 0.0), (22.8, click(), 0.22, 0.2),
        (25.0, click(), 0.22, -0.2), (27.2, click(), 0.22, 0.2), (29.0, pop(), 0.24, 0.3),
        (32.0, whoosh(), 0.24, 0.0), (34.4, chime(), 0.22, 0.1), (40.6, paper(), 0.26, 0.0),
        (44.5, marker(), 0.34, 0.0), (46.8, pop(), 0.24, 0.0), (49.2, click(), 0.22, 0.0),
        (53.6, chime(), 0.28, 0.0),
    ]
    for at_s, sig, g, p in cues:
        add_st(music, sig, at_s, gain=g, pan=p)

    buf = music * duck[:, None] + vo
    fi = int(0.15 * SR); fo = int(1.2 * SR)
    buf[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    buf[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
    pk = np.max(np.abs(buf))
    if pk > 0:
        buf = buf / pk * 0.90

    out = OUT_DIR / "mix.wav"
    sf.write(out, buf, SR, subtype="PCM_16")
    print(f"Wrote {out} ({DUR:.1f}s, {SR}Hz stereo, editorial_pulse + Kokoro bm_george)")


if __name__ == "__main__":
    main()
