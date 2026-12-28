"""LEMMiNO-style atmospheric docu_drone bed + procedural Foley + Kokoro bm_george VO.
Mixes 24 kHz Kokoro narration clips with subtle dark sub-drone, pulsing tension tick,
and synced documentary Foley cues (paper flip, marker strike, sub drop, clicks, glitch, chime).
"""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000
DUR = 58.0
HERE = Path(__file__).parent
VO_DIR = HERE / "voices"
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
    t = np.arange(n) / SR
    rng = np.random.default_rng(99)

    music = np.zeros((n, 2), dtype=np.float64)
    vo = np.zeros((n, 2), dtype=np.float64)
    vo_mask = np.zeros(n, dtype=np.float64)

    # 1. Load & place Kokoro bm_george narration (24 kHz -> 48 kHz)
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

    win = int(0.22 * SR)
    kern = np.hanning(win * 2 + 1)
    kern /= kern.sum()
    duck = 1.0 - 0.58 * np.clip(np.convolve(vo_mask, kern, mode="same"), 0.0, 1.0)

    # 2. LEMMiNO-style dark minimalist ambient docu_drone (D1/A1/F2 subtle detuned pad)
    pad_l = (
        0.22 * np.sin(2 * np.pi * 55.0 * t)
        + 0.14 * np.sin(2 * np.pi * 82.4 * t * 1.0015)
        + 0.08 * np.sin(2 * np.pi * 110.0 * t * 0.998)
        + 0.05 * np.sin(2 * np.pi * 164.8 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t))
    )
    pad_r = (
        0.22 * np.sin(2 * np.pi * 55.0 * t + 0.4)
        + 0.14 * np.sin(2 * np.pi * 82.4 * t * 0.9985 + 0.2)
        + 0.08 * np.sin(2 * np.pi * 110.0 * t * 1.002)
        + 0.05 * np.sin(2 * np.pi * 164.8 * t + 0.6) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.065 * t))
    )
    # Slow breathing filter sweep
    air = lp(rng.standard_normal(n), 360) * 0.035
    music[:, 0] += lp(pad_l, 290) * 0.36 + air
    music[:, 1] += lp(pad_r, 290) * 0.36 + air * 0.95

    # Minimalist tension pulse tick (every 1.0 s quietly)
    tk_n = int(0.035 * SR)
    tk_t = np.arange(tk_n) / SR
    tick = np.sin(2 * np.pi * 920 * tk_t) * np.exp(-tk_t / 0.005)
    for sec in range(1, int(DUR) - 2):
        add_st(music, tick, sec, gain=0.055, pan=0.18 if sec % 2 else -0.18)

    # 3. Procedural Foley cues synced to index.html timeline
    def paper_flip():
        m = int(0.28 * SR); tt = np.arange(m) / SR
        return bp(rng.standard_normal(m), 900, 3800) * np.sin(np.pi * tt / 0.28) * 0.5

    def marker():
        m = int(0.24 * SR); tt = np.arange(m) / SR
        return bp(rng.standard_normal(m), 600, 2600) * np.exp(-tt / 0.10) * 0.7

    def sub_drop():
        m = int(1.3 * SR); tt = np.arange(m) / SR
        f = 105 * np.exp(-tt / 0.35) + 34
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.65)

    def click():
        m = int(0.04 * SR); tt = np.arange(m) / SR
        return bp(rng.standard_normal(m), 1600, 5400) * np.exp(-tt / 0.005)

    def radar_ping():
        m = int(1.2 * SR); tt = np.arange(m) / SR
        return np.sin(2 * np.pi * 1180 * tt) * np.exp(-tt / 0.32) * np.minimum(1.0, tt / 0.006)

    def whoosh():
        m = int(0.65 * SR); tt = np.arange(m) / SR
        return bp(rng.standard_normal(m), 260, 1800) * np.sin(np.pi * tt / 0.65) ** 1.5

    def glitch():
        m = int(0.32 * SR); tt = np.arange(m) / SR
        sq = np.sign(np.sin(2 * np.pi * 180 * tt)) * (rng.random(m) > 0.35)
        return (0.4 * sq + 0.6 * bp(rng.standard_normal(m), 800, 4800)) * np.exp(-tt / 0.12)

    def chime():
        m = int(2.6 * SR); tt = np.arange(m) / SR
        return (0.65 * np.sin(2 * np.pi * 587.3 * tt) + 0.35 * np.sin(2 * np.pi * 880.0 * tt)) * np.exp(-tt / 1.1)

    cues = [
        (0.4,  paper_flip(), 0.24, -0.2),
        (3.6,  marker(),     0.28, -0.3),
        (4.9,  sub_drop(),   0.38,  0.0),
        (9.6,  whoosh(),     0.25,  0.1),
        (11.2, click(),      0.22, -0.2),
        (13.0, click(),      0.20,  0.2),
        (15.2, paper_flip(), 0.18,  0.0),
        (20.0, click(),      0.24,  0.0),
        (23.0, click(),      0.22,  0.25),
        (25.0, click(),      0.22,  0.25),
        (27.0, click(),      0.22,  0.25),
        (29.0, radar_ping(), 0.18,  0.1),
        (32.0, radar_ping(), 0.24, -0.2),
        (34.4, whoosh(),     0.24,  0.2),
        (40.6, click(),      0.22,  0.0),
        (44.5, glitch(),     0.32,  0.0),
        (46.8, click(),      0.22,  0.2),
        (49.2, paper_flip(), 0.22,  0.0),
        (54.0, chime(),      0.28,  0.0),
    ]
    for at_s, sig, g, p in cues:
        add_st(music, sig, at_s, gain=g, pan=p)

    # Combine ducked atmosphere/foley + crisp Kokoro VO
    buf = music * duck[:, None] + vo

    fi = int(0.18 * SR)
    fo = int(1.4 * SR)
    buf[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    buf[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    pk = np.max(np.abs(buf))
    if pk > 0:
        buf = buf / pk * 0.90

    out_path = OUT_DIR / "mix.wav"
    sf.write(out_path, buf, SR, subtype="PCM_16")
    print(f"Wrote {out_path} ({DUR:.1f}s, {SR}Hz stereo, Kokoro bm_george + docu_drone)")


if __name__ == "__main__":
    main()
