#!/usr/bin/env python3
"""
Local assembly script for vox-ai-motion-graphics-generator (no MUAPI_API_KEY needed).

Reuses the repository's native beats.json schema and scripts/text_overlay.py
(paper caption renderer + automatic dominant accent color extraction), while
replacing cloud MuAPI calls with:
  - local keyframe posters (keyframes/kf_*.jpg)
  - smooth anti-jitter ffmpeg Ken Burns living-poster motion clips
  - single valid -filter_complex xfade + paper caption overlay graph
  - existing Kokoro bm_george + editorial_pulse 58.0s mixed audio track

Fixes the upstream assemble.py bug where multiple -filter_complex flags were
appended inside a loop.
"""
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
# Allow importing scripts/text_overlay.py from either the clone or published root folder
for candidate in (
    os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", "scripts")),
    os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", "..", "scripts")),
):
    if os.path.exists(os.path.join(candidate, "text_overlay.py")):
        sys.path.insert(0, candidate)
        break

import text_overlay  # noqa: E402

W, H = 1920, 1080
FPS = 24
XFADE_DUR = 0.35


def ff(args):
    cmd = ["ffmpeg", "-y", "-loglevel", "error", *args]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg failed:\n{' '.join(cmd)}\n{res.stderr}")


def find_vo_split(wav_path, vo_start, cues):
    """Split a beat's narration window near the quietest energy dip around the cue ratio."""
    data, sr = sf.read(wav_path)
    if data.ndim > 1:
        data = data.mean(axis=1)
    dur = len(data) / float(sr)
    if len(cues) <= 1:
        return [(cues[0], vo_start, vo_start + dur + 0.35)]

    # Expected proportion based on character count of first cue
    r = len(cues[0]) / float(len(cues[0]) + len(cues[1]))
    # Search +-18% around expected proportion for the lowest RMS energy dip (sentence pause)
    win = int(sr * 0.14)
    hop = int(sr * 0.02)
    rms = np.array([
        np.sqrt(np.mean(data[i:i + win] ** 2))
        for i in range(0, max(1, len(data) - win), hop)
    ])
    t_center = dur * r
    lo = max(0, int((t_center - dur * 0.18) / 0.02))
    hi = min(len(rms), int((t_center + dur * 0.18) / 0.02))
    if hi > lo:
        # Weight slightly toward expected center so true silence wins without jumping too far
        idxs = np.arange(lo, hi)
        ts = idxs * 0.02 + 0.07
        penalty = 0.015 * np.abs(ts - t_center)
        best_idx = idxs[np.argmin(rms[lo:hi] + penalty)]
        split_t = float(best_idx * 0.02 + 0.07)
    else:
        split_t = t_center

    return [
        (cues[0], vo_start, vo_start + split_t),
        (cues[1], vo_start + split_t + 0.05, vo_start + dur + 0.45),
    ]


def zoompan_filter(move, nframes):
    """Return smooth, anti-jitter zoompan expressions on a 2x upscaled 3840x2160 canvas."""
    d = max(1, nframes)
    p = f"(on/{max(1, d - 1)})"  # normalized progress 0..1
    # Cosine ease in-out for editorial camera smoothness
    e = f"(0.5-0.5*cos(PI*{p}))"

    if move == "push_in":
        z = f"1.00+0.09*{e}"
        x = "(iw-iw/zoom)/2"
        y = "(ih-ih/zoom)*0.48"
    elif move == "pan_right":
        z = "1.08"
        x = f"(iw-iw/zoom)*(0.08+0.84*{e})"
        y = "(ih-ih/zoom)*0.42"
    elif move == "zoom_out":
        z = f"1.10-0.10*{e}"
        x = "(iw-iw/zoom)/2"
        y = "(ih-ih/zoom)*0.48"
    elif move == "push_in_right":
        z = f"1.00+0.09*{e}"
        x = f"(iw-iw/zoom)*(0.15+0.70*{e})"
        y = "(ih-ih/zoom)*0.56"
    elif move == "tilt_down":
        z = "1.09"
        x = "(iw-iw/zoom)*0.50"
        y = f"(ih-ih/zoom)*(0.05+0.88*{e})"
    elif move == "slow_pullback":
        z = f"1.09-0.09*{e}"
        x = "(iw-iw/zoom)/2"
        y = "(ih-ih/zoom)*0.46"
    else:
        z = f"1.00+0.06*{e}"
        x = "(iw-iw/zoom)/2"
        y = "(ih-ih/zoom)/2"

    return (
        f"scale=3840:2160:flags=lanczos,"
        f"zoompan=z='{z}':x='{x}':y='{y}':d={d}:s={W}x{H}:fps={FPS},"
        f"setsar=1,format=yuv420p"
    )


def render_clip(kf_path, out_clip, dur, move):
    nframes = int(round(dur * FPS))
    vf = zoompan_filter(move, nframes)
    ff([
        "-i", kf_path,
        "-vf", vf,
        "-frames:v", str(nframes),
        "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
        out_clip,
    ])


def assemble(project_dir, mix_wav):
    beats_path = os.path.join(project_dir, "beats.json")
    with open(beats_path, "r", encoding="utf-8") as f:
        doc = json.load(f)

    beats = doc["beats"]
    total_dur = float(doc.get("total_dur", sum(b["dur"] for b in beats)))
    cap_style = doc.get("caption_style", "paper")
    tmp = os.path.join(project_dir, "_seg")
    clips_dir = os.path.join(project_dir, "clips")
    os.makedirs(tmp, exist_ok=True)
    os.makedirs(clips_dir, exist_ok=True)

    # 1. Render smooth living-poster motion clips, padded by XFADE_DUR for overlapping beats
    clip_paths = []
    clip_durs = []
    for i, b in enumerate(beats):
        shot = b["shots"][0]
        extra = XFADE_DUR if i < len(beats) - 1 else 0.0
        cdur = float(b["dur"]) + extra
        kf = os.path.join(project_dir, b["keyframe_path"])
        out_clip = os.path.join(project_dir, b["clip_path"])
        if os.path.exists(out_clip) and os.path.getsize(out_clip) > 100_000 and "--force-clips" not in sys.argv:
            print(f"[clip {i+1}/{len(beats)}] reusing {out_clip}")
        else:
            print(f"[clip {i+1}/{len(beats)}] {b['slug']} ({shot['camera_move']}, {cdur:.2f}s) -> {out_clip}")
            render_clip(kf, out_clip, cdur, shot["camera_move"])
        clip_paths.append(out_clip)
        clip_durs.append(cdur)

    # 2. Generate crisp single-line paper caption PNGs via repo's native text_overlay.py
    cap_items = []
    for i, b in enumerate(beats):
        kf = os.path.join(project_dir, b["keyframe_path"])
        acc = text_overlay.accent_color(kf)
        vo_path = os.path.abspath(os.path.join(project_dir, b["audio_path"]))
        cues = b.get("caption_cues", [b["narration"]])
        spans = find_vo_split(vo_path, float(b["vo_start"]), cues)
        print(f"[captions {i+1}] accent={acc} cues={[(round(s,2), round(e,2), t[:28]) for t, s, e in spans]}")
        for j, (text, t0, t1) in enumerate(spans):
            # Clamp inside beat duration slightly before next beat fade
            t1_clamped = min(t1, float(b["start"]) + float(b["dur"]) - 0.12)
            out_png = os.path.join(tmp, f"cap_{i+1}_{j+1}.png")
            text_overlay.render_caption(
                text, out_png, W=W, H=H, margin_v=32, accent=acc, style=cap_style
            )
            cap_items.append((out_png, max(0.0, t0), max(t0 + 0.2, t1_clamped)))

    # 3. Single valid ffmpeg -filter_complex: xfade chain + vignette + captions + fade-out
    inputs = []
    for cp in clip_paths:
        inputs.extend(["-i", cp])
    for png, _, _ in cap_items:
        inputs.extend(["-i", png])
    audio_idx = len(clip_paths) + len(cap_items)
    inputs.extend(["-i", mix_wav])

    fc = []
    # xfade chain hitting exact beat['start'] timestamps
    prev = "[0:v]"
    for i in range(1, len(beats)):
        trans = beats[i - 1]["shots"][0].get("transition_out", "fade")
        offset = float(beats[i]["start"]) - 0.0  # beat i begins at offset during prev tail
        out_label = f"[xf{i}]"
        fc.append(f"{prev}[{i}:v]xfade=transition={trans}:duration={XFADE_DUR}:offset={offset:.3f}{out_label}")
        prev = out_label

    # Gentle editorial vignette + clean opening/closing fades (halftone textures already supply print grain)
    fc.append(
        f"{prev}vignette=angle=PI/7,"
        f"fade=t=in:st=0:d=0.35,"
        f"fade=t=out:st={total_dur - 0.85:.2f}:d=0.85[vbase]"
    )

    # Burn in timed paper caption cards cleanly on top
    prev = "[vbase]"
    for k, (_, t0, t1) in enumerate(cap_items):
        in_idx = len(clip_paths) + k
        out_label = f"[vc{k}]"
        fc.append(
            f"{prev}[{in_idx}:v]overlay=0:0:enable='between(t,{t0:.3f},{t1:.3f})'{out_label}"
        )
        prev = out_label

    fc.append(f"{prev}format=yuv420p[vfinal]")
    filter_complex = ";".join(fc)

    final_mp4 = os.path.join(project_dir, f"{doc['project']}.mp4")
    print(f"[assemble] encoding -> {final_mp4}")
    ff([
        *inputs,
        "-filter_complex", filter_complex,
        "-map", "[vfinal]",
        "-map", f"{audio_idx}:a",
        "-t", f"{total_dur:.2f}",
        "-c:v", "libx264", "-preset", "medium", "-profile:v", "high", "-level:v", "4.0",
        "-crf", "26", "-maxrate", "1300k", "-bufsize", "2600k", "-pix_fmt", "yuv420p",
        "-af", "loudnorm=I=-14:TP=-1.2:LRA=7",
        "-ar", "48000",
        "-c:a", "aac", "-b:a", "192k", "-ac", "2",
        "-movflags", "+faststart",
        final_mp4,
    ])
    size_mb = os.path.getsize(final_mp4) / (1024 * 1024)
    print(f"DONE: {final_mp4} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    proj_dir = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else SCRIPT_DIR
    mix_path = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.abspath(
        os.path.join(
            proj_dir, "..", "..", "..", "..", "explainer-video",
            "projects", "underwater-internet-vox", "out", "mix.wav",
        )
    )
    if not os.path.exists(mix_path):
        raise FileNotFoundError(f"mix.wav not found at {mix_path}")
    assemble(proj_dir, mix_path)
