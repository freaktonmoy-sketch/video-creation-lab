#!/usr/bin/env python3
"""Mix 30.0s AirPods Max promo audio: Kokoro bm_george VO + Mixkit house-vibez.mp3 + subtle SFX hits."""
import os
import subprocess
import numpy as np
import soundfile as sf

PROJ = os.path.dirname(os.path.abspath(__file__))
VO_DIR = os.path.join(PROJ, "voices")
BGM_SRC = os.path.join(PROJ, "public", "audio", "house-vibez.mp3")
OUT_WAV = os.path.join(PROJ, "public", "audio", "promo_mix.wav")

SR = 48000
DUR = 30.0
N = int(SR * DUR)

# Exact scene starts & VO placements (frames @ 30fps)
VO_CUES = [
    ("s1_open",   0.55),   # Shot 1: 0.0 - 4.4s
    ("s2_craft",  4.70),   # Shot 2: 4.4 - 10.6s
    ("s3_specs",  10.90),  # Shot 3: 10.6 - 17.0s
    ("s4_rhythm", 17.30),  # Shot 4: 17.0 - 21.4s
    ("s5_case",   21.70),  # Shot 5: 21.4 - 25.2s
    ("s6_outro",  25.60),  # Shot 6: 25.2 - 30.0s (ends ~28.14s -> 1.86s calm tail)
]

# Decode BGM slice (skip 8s quiet intro of house-vibez.mp3 so beat drops cleanly!) to temp 48kHz stereo wav
tmp_bgm = os.path.join(PROJ, "public", "audio", "_bgm_48k.wav")
subprocess.run([
    "ffmpeg", "-y", "-loglevel", "error",
    "-ss", "14.0", "-t", str(DUR), "-i", BGM_SRC,
    "-ar", str(SR), "-ac", "2", tmp_bgm
], check=True)
bgm, _ = sf.read(tmp_bgm)
os.remove(tmp_bgm)
if len(bgm) < N:
    bgm = np.pad(bgm, ((0, N - len(bgm)), (0, 0)))
bgm = bgm[:N].astype(np.float64)

# Build VO bus (mono -> stereo) + smooth sidechain envelope
vo_bus = np.zeros((N, 2), dtype=np.float64)
vo_env = np.zeros(N, dtype=np.float64)

for cid, t0 in VO_CUES:
    tmp_v = os.path.join(VO_DIR, f"_{cid}_48k.wav")
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error",
        "-i", os.path.join(VO_DIR, f"{cid}.wav"),
        "-ar", str(SR), "-ac", "1", tmp_v
    ], check=True)
    w, _ = sf.read(tmp_v)
    os.remove(tmp_v)
    # Normalize each clip gently to peak 0.85
    pk = max(1e-6, np.max(np.abs(w)))
    w = (w / pk) * 0.85
    i0 = int(t0 * SR)
    i1 = min(N, i0 + len(w))
    seg = w[:i1 - i0]
    vo_bus[i0:i1, 0] += seg
    vo_bus[i0:i1, 1] += seg
    # Mark active ducking mask
    pad_pre = int(0.18 * SR)
    pad_post = int(0.32 * SR)
    d0 = max(0, i0 - pad_pre)
    d1 = min(N, i1 + pad_post)
    vo_env[d0:d1] = 1.0

# Smooth ducking curve using moving average window (~160ms)
win = int(0.16 * SR)
kernel = np.hanning(win)
kernel /= kernel.sum()
vo_smooth = np.convolve(vo_env, kernel, mode="same")
# BGM dips cleanly under speech (0.20 under VO, 0.44 in breaks/outro)
bgm_gain = 0.44 - 0.24 * np.clip(vo_smooth, 0.0, 1.0)
# Fade in first 0.7s and fade out last 1.6s
t_axis = np.arange(N) / float(SR)
fade_in = np.clip(t_axis / 0.7, 0.0, 1.0)
fade_out = np.clip((DUR - t_axis) / 1.6, 0.0, 1.0)
bgm_gain *= fade_in * fade_out

# Subtle synthesized SFX bus (light-clunk, soft whoosh on transitions, camera flash ticks, lockup chime)
sfx_bus = np.zeros((N, 2), dtype=np.float64)
rng = np.random.default_rng(42)

def add_sub_thump(t_sec, amp=0.30, f0=115.0, f1=38.0, dur=0.32):
    i0 = int(t_sec * SR)
    ln = int(dur * SR)
    if i0 >= N:
        return
    ln = min(ln, N - i0)
    tt = np.arange(ln) / float(SR)
    freq = f0 * ((f1 / f0) ** (tt / dur))
    ph = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-tt * 9.5) * np.clip(tt / 0.008, 0.0, 1.0)
    sig = amp * env * np.sin(ph)
    sfx_bus[i0:i0 + ln, 0] += sig
    sfx_bus[i0:i0 + ln, 1] += sig

def add_whoosh(t_sec, amp=0.14, dur=0.36):
    i0 = int(t_sec * SR)
    ln = int(dur * SR)
    if i0 >= N:
        return
    ln = min(ln, N - i0)
    tt = np.arange(ln) / float(SR)
    noise = rng.standard_normal(ln)
    # Simple moving lowpass feel by smoothing
    k = np.hanning(19); k /= k.sum()
    smooth = np.convolve(noise, k, mode="same")
    env = np.sin(np.pi * tt / dur) ** 2.2
    sig = amp * env * smooth * 3.0
    # Slight stereo pan sweep
    pan = np.linspace(0.3, 0.7, ln)
    sfx_bus[i0:i0 + ln, 0] += sig * (1.0 - pan * 0.5)
    sfx_bus[i0:i0 + ln, 1] += sig * (0.5 + pan * 0.5)

def add_flash_click(t_sec, amp=0.16):
    i0 = int(t_sec * SR)
    ln = int(0.065 * SR)
    if i0 >= N:
        return
    ln = min(ln, N - i0)
    tt = np.arange(ln) / float(SR)
    burst = rng.standard_normal(ln) * np.exp(-tt * 95.0)
    ping = np.sin(2 * np.pi * 1650 * tt) * np.exp(-tt * 70.0) * 0.4
    sig = amp * (burst * 0.6 + ping)
    sfx_bus[i0:i0 + ln, 0] += sig
    sfx_bus[i0:i0 + ln, 1] += sig

def add_chime(t_sec, amp=0.11, freqs=(523.25, 659.25, 783.99), dur=1.4):
    i0 = int(t_sec * SR)
    ln = int(dur * SR)
    if i0 >= N:
        return
    ln = min(ln, N - i0)
    tt = np.arange(ln) / float(SR)
    sig = np.zeros(ln)
    for fi, f in enumerate(freqs):
        sig += np.sin(2 * np.pi * f * tt) * np.exp(-tt * (2.6 + fi * 0.5)) * (1.0 / (fi + 1.0))
    sig *= amp * np.clip(tt / 0.015, 0.0, 1.0)
    sfx_bus[i0:i0 + ln, 0] += sig * 0.95
    sfx_bus[i0:i0 + ln, 1] += sig * 1.05

# Score hits locked to shot transitions
add_sub_thump(0.08, amp=0.28)            # Theater light-clunk opening
add_whoosh(4.15, amp=0.16, dur=0.40)     # FlashCut into hero cutout float
add_sub_thump(4.42, amp=0.22)
add_whoosh(10.35, amp=0.13, dur=0.35)    # Cut into DigitRoll specs
add_flash_click(11.15, amp=0.10)         # DigitRoll tick 1
add_flash_click(12.25, amp=0.10)         # DigitRoll tick 2
add_flash_click(13.35, amp=0.10)         # DigitRoll tick 3
# Paparazzi triple-flash rhythm cuts (17.0s, 18.45s, 19.90s)
add_flash_click(17.00, amp=0.18); add_sub_thump(17.00, amp=0.18, dur=0.22)
add_flash_click(18.45, amp=0.18); add_sub_thump(18.45, amp=0.18, dur=0.22)
add_flash_click(19.90, amp=0.18); add_sub_thump(19.90, amp=0.18, dur=0.22)
add_whoosh(21.15, amp=0.14, dur=0.35)    # Crisp inversion into Smart Case
add_whoosh(24.95, amp=0.15, dur=0.40)    # Return to obsidian outro
add_chime(25.30, amp=0.13)               # Luxury lockup shimmer

mix = bgm * bgm_gain[:, None] + vo_bus * 1.05 + sfx_bus
peak = np.max(np.abs(mix))
if peak > 0.94:
    mix = mix * (0.94 / peak)

# Write raw WAV then normalize to broadcast -14 LUFS via ffmpeg
raw_wav = os.path.join(PROJ, "public", "audio", "_raw_mix.wav")
sf.write(raw_wav, mix.astype(np.float32), SR)
subprocess.run([
    "ffmpeg", "-y", "-loglevel", "error",
    "-i", raw_wav,
    "-af", "loudnorm=I=-14:TP=-1.2:LRA=7",
    "-ar", str(SR), "-ac", "2", OUT_WAV
], check=True)
os.remove(raw_wav)
print(f"MIX OK -> {OUT_WAV} ({os.path.getsize(OUT_WAV)/(1024*1024):.2f} MB)")
