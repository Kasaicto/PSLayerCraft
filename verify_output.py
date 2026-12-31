#!/usr/bin/env python3
"""Structural verification of exported PNG and layered PSD against spec.json.

Usage: python verify_output.py <path-to-spec.json>
Note: VERIFY OK covers structural items only; visual items must be checked
separately against the quality checklist in sop-full.md (section 10).
"""
import json
import sys
from pathlib import Path
from PIL import Image
from psd_tools import PSDImage

def main():
    if len(sys.argv) != 2:
        print("Usage: python verify_output.py <path-to-spec.json>", file=sys.stderr)
        return 2
    spec_path = Path(sys.argv[1])
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    psd = PSDImage.open(spec["output_psd"])
    png = Image.open(spec["output_png"])

    assert (png.width, png.height) == (spec["W"], spec["H"]), "PNG 尺寸不符"
    assert png.mode == spec.get("color_mode", "RGB"), "PNG 色彩模式不符"
    groups = [l.name for l in psd if l.is_group()]
    assert set(groups) == set(spec["groups"]), "PSD 图层组不符"
    texts = {l.name: l.text.replace("\r", "\n") for l in psd.descendants() if l.kind == "type"}
    expected = {k: v.replace("\r", "\n") for k, v in spec["texts"].items()}
    assert texts == expected, "文字图层内容不符"
    safe = spec.get("safe_margin", 60)
    for l in psd.descendants():
        if l.kind == "type":
            x0, y0, x1, y1 = l.bbox
            assert x0 >= safe and y0 >= safe and x1 <= psd.width - safe and y1 <= psd.height - safe, \
                "文字越安全边距: " + l.name
    print("VERIFY OK (structural only)")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
