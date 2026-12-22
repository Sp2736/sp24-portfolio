#!/usr/bin/env python3
"""
Deterministic generator for original SP/24 Commute C01 textures.
Zero raw photos, zero map tiles, zero copyrighted art, zero EXIF metadata.
Outputs compact PNGs under public/textures/commute/.
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "textures" / "commute"


def generate_diamond_quilt(size: int = 256) -> Path:
    img = Image.new("RGB", (size, size), (55, 61, 64))
    draw = ImageDraw.Draw(img)
    step = 32
    stitch = (148, 100, 97)
    shade = (44, 49, 52)
    for k in range(-size, size * 2, step):
        draw.line([(k, 0), (k + size, size)], fill=shade, width=3)
        draw.line([(k, 0), (k + size, size)], fill=stitch, width=1)
        draw.line([(k, size), (k + size, 0)], fill=shade, width=3)
        draw.line([(k, size), (k + size, 0)], fill=stitch, width=1)
    out = OUT_DIR / "diamond-quilt.png"
    img.save(out, format="PNG", optimize=True)
    return out


def generate_golden_sky(width: int = 512, height: int = 256) -> Path:
    img = Image.new("RGB", (width, height))
    pixels = img.load()
    top = (165, 177, 192)       # #A5B1C0
    mid = (168, 154, 140)       # #A89A8C
    horizon = (233, 164, 92)    # #E9A45C
    lower = (97, 90, 85)        # #615A55

    for y in range(height):
        t = y / (height - 1)
        if t < 0.48:
            u = t / 0.48
            col = tuple(int(top[i] + (mid[i] - top[i]) * u) for i in range(3))
        elif t < 0.78:
            u = (t - 0.48) / 0.30
            col = tuple(int(mid[i] + (horizon[i] - mid[i]) * u) for i in range(3))
        else:
            u = (t - 0.78) / 0.22
            col = tuple(int(horizon[i] + (lower[i] - horizon[i]) * u) for i in range(3))
        for x in range(width):
            pixels[x, y] = col

    draw = ImageDraw.Draw(img, "RGBA")
    # Soft low cloud bands
    clouds = [
        (0.18, 0.36, 0.22, 0.06, (164, 155, 144, 110)),
        (0.55, 0.30, 0.28, 0.07, (176, 166, 154, 100)),
        (0.84, 0.42, 0.20, 0.05, (214, 170, 128, 95)),
    ]
    for cx, cy, rx, ry, col in clouds:
        draw.ellipse(
            [(cx - rx) * width, (cy - ry) * height, (cx + rx) * width, (cy + ry) * height],
            fill=col,
        )

    # Single coherent golden-hour low sun disc & warm halo
    sx, sy = width * 0.62, height * 0.67
    for rad, alpha in ((52, 34), (34, 62), (20, 130)):
        draw.ellipse([sx - rad, sy - rad, sx + rad, sy + rad], fill=(255, 216, 145, alpha))
    draw.ellipse([sx - 12, sy - 12, sx + 12, sy + 12], fill=(255, 232, 176, 255))

    out = OUT_DIR / "golden-sky.png"
    img.save(out, format="PNG", optimize=True)
    return out


def generate_glyph_zzz(size: int = 128) -> Path:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    col = (244, 239, 224, 240)
    # Draw three clean ascending diagonal-stroke Z glyphs (font-independent crispness)
    specs = [(24, 72, 22, 4), (54, 44, 26, 5), (86, 14, 30, 5)]
    for x, y, w, lw in specs:
        h = w
        draw.line([(x, y), (x + w, y)], fill=col, width=lw)
        draw.line([(x + w, y), (x, y + h)], fill=col, width=lw)
        draw.line([(x, y + h), (x + w, y + h)], fill=col, width=lw)
    out = OUT_DIR / "glyph-zzz.png"
    img.save(out, format="PNG", optimize=True)
    return out


def generate_glyph_haha(w: int = 192, h: int = 96) -> Path:
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    col = (246, 236, 212, 240)
    font = ImageFont.load_default(size=34)
    text = "HA HA"
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(((w - tw) / 2, (h - th) / 2 - 4), text, fill=col, font=font)
    out = OUT_DIR / "glyph-haha.png"
    img.save(out, format="PNG", optimize=True)
    return out


def generate_glyph_note(size: int = 128) -> Path:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    col = (242, 234, 210, 240)
    # Crisp paired beamed eighth-notes silhouette (silent visual cue)
    draw.ellipse([20, 82, 48, 104], fill=col)
    draw.ellipse([74, 72, 102, 94], fill=col)
    draw.rectangle([42, 28, 49, 93], fill=col)
    draw.rectangle([96, 18, 103, 83], fill=col)
    draw.polygon([(42, 28), (103, 18), (103, 31), (42, 41)], fill=col)
    out = OUT_DIR / "glyph-note.png"
    img.save(out, format="PNG", optimize=True)
    return out


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    paths = [
        generate_diamond_quilt(256),
        generate_golden_sky(512, 256),
        generate_glyph_zzz(128),
        generate_glyph_haha(192, 96),
        generate_glyph_note(128),
    ]
    total = 0
    for p in paths:
        sz = p.stat().st_size
        total += sz
        print(f"Generated {p.name}: {sz} bytes")
    print(f"Total commute derived textures: {total} bytes ({total / 1024:.1f} KiB)")


if __name__ == "__main__":
    main()
