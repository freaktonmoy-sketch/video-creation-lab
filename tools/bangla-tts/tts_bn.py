#!/usr/bin/env python3
"""Reusable Bangla TTS CLI wrapper around indic-tiny-tts-bengali.
Matches lemo-opuscar/core/tts/tts.py interface:
  tts_bn.py lines.json out_dir [--voice female|male] [--seed 0]
Writes <id>.wav (24 kHz) and dur.json inside out_dir.
"""
import argparse
import json
import sys
from pathlib import Path

MODEL_DIR = Path("/home/antigravity/freaktonmoy-sketch/video-creation-lab/bangla-tts-benchmark/01-indic-tiny-tts-bengali/model")
sys.path.insert(0, str(MODEL_DIR))

from indic_tiny_tts import TinyTTSOnnx  # noqa: E402
import numpy as np  # noqa: E402


def trim_silence(wav, sr=24000, thresh=0.008, pad_ms=60):
    arr = np.asarray(wav, dtype=np.float32).squeeze()
    if arr.size == 0:
        return arr
    idx = np.where(np.abs(arr) > thresh)[0]
    if idx.size == 0:
        return arr
    pad = int(sr * pad_ms / 1000.0)
    i0 = max(0, int(idx[0]) - pad)
    i1 = min(arr.size, int(idx[-1]) + pad)
    return arr[i0:i1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("lines_json")
    ap.add_argument("out_dir")
    ap.add_argument("--voice", default="female", choices=["female", "male"])
    ap.add_argument("--seed", type=int, default=0)
    args = ap.parse_args()

    lines = json.loads(Path(args.lines_json).read_text(encoding="utf-8"))
    out = Path(args.out_dir)
    out.mkdir(parents=True, exist_ok=True)

    tts = TinyTTSOnnx.from_pretrained(str(MODEL_DIR))
    durs = {}
    sr = 24000
    for item in lines:
        lid = item["id"]
        text = item["text"]
        voice = item.get("voice", args.voice)
        seed = int(item.get("seed", args.seed))
        wav = tts.synthesize(text, voice=voice, seed=seed)
        wav = trim_silence(wav, sr=sr)
        out_path = out / f"{lid}.wav"
        tts.save_wav(wav, str(out_path))
        dur = len(wav) / float(sr)
        durs[lid] = round(dur, 3)
        print(f"[{voice}] {lid}: {dur:.2f}s -> {out_path}")

    (out / "dur.json").write_text(json.dumps(durs, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Wrote", out / "dur.json")


if __name__ == "__main__":
    main()
