#!/usr/bin/env python3
"""
Deterministic generator for original, privacy-safe SP/24 Bedroom B01 textures.
Zero external imagery, zero raw photograph pixels, zero EXIF metadata.
Outputs compact PNG textures under public/textures/bedroom/.
"""
import math
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "textures" / "bedroom"


def make_rose(draw: ImageDraw.ImageDraw, cx: float, cy: float, radius: float, seed: int) -> None:
    rng = random.Random(seed)
    leaf_color = (143, 132, 101, 255)
    leaf_dark = (102, 95, 72, 255)
    for i in range(4):
        ang = rng.uniform(0, math.tau)
        lx = cx + math.cos(ang) * radius * 0.92
        ly = cy + math.sin(ang) * radius * 0.92
        pts = []
        for k in range(12):
            t = k / 12 * math.tau
            rx = radius * 0.42 * math.cos(t)
            ry = radius * 0.19 * math.sin(t)
            px = lx + rx * math.cos(ang) - ry * math.sin(ang)
            py = ly + rx * math.sin(ang) + ry * math.cos(ang)
            pts.append((px, py))
        draw.polygon(pts, fill=leaf_color if i % 2 == 0 else leaf_dark)

    # Organic rose petals matched to Reference A/B warm ivory/blush/mauve/shadow blooms
    layers = [
        (7, 0.96, 0.52, (98, 66, 56, 255)),
        (6, 0.78, 0.46, (158, 120, 102, 255)),
        (5, 0.60, 0.42, (206, 174, 152, 255)),
        (5, 0.42, 0.35, (232, 214, 194, 255)),
        (4, 0.24, 0.25, (202, 168, 148, 255)),
        (3, 0.13, 0.16, (94, 60, 52, 255)),
    ]
    for count, dist_scale, petal_scale, col in layers:
        base_ang = rng.uniform(0, math.tau)
        for i in range(count):
            ang = base_ang + (i / count) * math.tau + rng.uniform(-0.18, 0.18)
            px_c = cx + math.cos(ang) * radius * dist_scale * 0.55
            py_c = cy + math.sin(ang) * radius * dist_scale * 0.55
            rw = radius * petal_scale * rng.uniform(0.9, 1.12)
            rh = radius * petal_scale * 0.76 * rng.uniform(0.88, 1.1)
            pts = []
            for k in range(16):
                t = (k / 16) * math.tau
                wobble = 1.0 + 0.08 * math.sin(3 * t + i)
                ex = rw * wobble * math.cos(t)
                ey = rh * wobble * math.sin(t)
                x = px_c + ex * math.cos(ang) - ey * math.sin(ang)
                y = py_c + ex * math.sin(ang) + ey * math.cos(ang)
                pts.append((x, y))
            draw.polygon(pts, fill=col)


def generate_rose_bedding(size: int = 512) -> Path:
    img = Image.new("RGBA", (size, size), (34, 27, 29, 255))
    draw = ImageDraw.Draw(img)

    rng = random.Random(101)
    for _ in range(2000):
        x = rng.randint(0, size - 1)
        y = rng.randint(0, size - 1)
        c = rng.randint(28, 46)
        draw.point((x, y), fill=(c, c - 4, c - 2, 255))

    roses = [
        (0.20, 0.22, 0.19, 11),
        (0.72, 0.18, 0.17, 22),
        (0.46, 0.52, 0.21, 33),
        (0.14, 0.76, 0.16, 44),
        (0.84, 0.72, 0.18, 55),
        (0.54, 0.96, 0.15, 66),
        (0.02, 0.48, 0.13, 77),
        (0.44, 0.10, 0.11, 88),
        (0.88, 0.38, 0.12, 99),
    ]
    for rx, ry, rr, sd in roses:
        for ox in (-1, 0, 1):
            for oy in (-1, 0, 1):
                cx = (rx + ox) * size
                cy = (ry + oy) * size
                rad = rr * size
                if -rad * 1.4 <= cx <= size + rad * 1.4 and -rad * 1.4 <= cy <= size + rad * 1.4:
                    make_rose(draw, cx, cy, rad, sd)

    out = OUT_DIR / "rose-bedding.png"
    img.convert("RGB").save(out, format="PNG", optimize=True)
    return out


def generate_blanket_weave(size: int = 256) -> Path:
    img = Image.new("RGB", (size, size), (102, 32, 53))
    draw = ImageDraw.Draw(img)
    bands = [
        (0.00, 0.34, (102, 32, 53)),
        (0.34, 0.46, (214, 107, 40)),
        (0.46, 0.53, (205, 185, 172)),
        (0.53, 0.72, (103, 81, 106)),
        (0.72, 0.84, (214, 107, 40)),
        (0.84, 1.00, (102, 32, 53)),
    ]
    for y0, y1, col in bands:
        draw.rectangle([0, int(y0 * size), size, int(y1 * size)], fill=col)

    rng = random.Random(202)
    for y in range(0, size, 3):
        for x in range(0, size, 4):
            if rng.random() < 0.35:
                r, g, b = img.getpixel((x, y))
                d = rng.randint(-12, 12)
                draw.point((x, y), fill=(max(0, min(255, r + d)), max(0, min(255, g + d)), max(0, min(255, b + d))))

    out = OUT_DIR / "blanket-weave.png"
    img.save(out, format="PNG", optimize=True)
    return out


def generate_ivory_tile(size: int = 256) -> Path:
    img = Image.new("RGB", (size, size), (201, 197, 181))
    draw = ImageDraw.Draw(img)
    rng = random.Random(303)
    for y in range(0, size, 2):
        for x in range(0, size, 2):
            v = rng.randint(-4, 4)
            draw.rectangle([x, y, x + 1, y + 1], fill=(201 + v, 197 + v, 181 + v))
    grout = (179, 176, 163)
    draw.rectangle([0, 0, size - 1, 2], fill=grout)
    draw.rectangle([0, 0, 2, size - 1], fill=grout)
    out = OUT_DIR / "ivory-tile.png"
    img.save(out, format="PNG", optimize=True)
    return out


def generate_clock_face(size: int = 256) -> Path:
    img = Image.new("RGB", (size, size), (191, 162, 133))
    draw = ImageDraw.Draw(img)
    cx = cy = size / 2
    r_outer = size * 0.47
    draw.ellipse([cx - r_outer, cy - r_outer, cx + r_outer, cy + r_outer], fill=(191, 162, 133), outline=(48, 33, 27), width=6)

    for i in range(60):
        ang = (i / 60) * math.tau - math.pi / 2
        is_hr = i % 5 == 0
        r0 = r_outer * (0.82 if is_hr else 0.89)
        r1 = r_outer * 0.94
        draw.line(
            [cx + math.cos(ang) * r0, cy + math.sin(ang) * r0, cx + math.cos(ang) * r1, cy + math.sin(ang) * r1],
            fill=(48, 33, 27),
            width=4 if is_hr else 2,
        )

    font = ImageFont.load_default()
    for n in range(1, 13):
        ang = (n / 12) * math.tau - math.pi / 2
        nr = r_outer * 0.67
        nx = cx + math.cos(ang) * nr
        ny = cy + math.sin(ang) * nr
        text = str(n)
        bbox = draw.textbbox((0, 0), text, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        draw.text((nx - tw / 2, ny - th / 2), text, fill=(48, 33, 27), font=font)

    def hand(angle_deg: float, length: float, width: int) -> None:
        a = math.radians(angle_deg - 90)
        draw.line([cx, cy, cx + math.cos(a) * r_outer * length, cy + math.sin(a) * r_outer * length], fill=(32, 18, 10), width=width)

    hand(300, 0.45, 7)
    hand(60, 0.68, 4)
    draw.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=(32, 18, 10))

    out = OUT_DIR / "clock-face.png"
    img.save(out, format="PNG", optimize=True)
    return out


def generate_chest_cloth(size: int = 256) -> Path:
    img = Image.new("RGB", (size, size), (102, 32, 53))
    draw = ImageDraw.Draw(img)
    tan = (198, 168, 130)
    dark = (66, 22, 36)
    draw.rectangle([10, 10, size - 11, size - 11], outline=tan, width=6)
    draw.rectangle([22, 22, size - 23, size - 23], outline=dark, width=3)
    cx = cy = size // 2
    draw.polygon([(cx, 56), (size - 56, cy), (cx, size - 56), (56, cy)], outline=tan, width=4)
    out = OUT_DIR / "chest-cloth.png"
    img.save(out, format="PNG", optimize=True)
    return out


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    paths = [
        generate_rose_bedding(512),
        generate_blanket_weave(256),
        generate_ivory_tile(256),
        generate_clock_face(256),
        generate_chest_cloth(256),
    ]
    total = 0
    for p in paths:
        sz = p.stat().st_size
        total += sz
        print(f"Generated {p.name}: {sz} bytes")
    print(f"Total bedroom derived textures: {total} bytes ({total / 1024:.1f} KiB)")


if __name__ == "__main__":
    main()

