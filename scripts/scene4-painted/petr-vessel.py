"""Paint a small cargo vessel's engine trunk and wheelhouse in the Blender quay's own projection.
The existing hull, mooring lines, bollards and Petr's crates stay registered, including his waiting-cargo tag.
"""

from pathlib import Path
import argparse
import hashlib
import json
import math
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

ROOT = Path.cwd()
RUNTIME = ROOT / "public/scene-art/barge-v7"
L = json.loads(
    (ROOT / "src/scenes/crane/layers.ts").read_text().split("export const craneLayers = ")[1].split(" as const;")[0]
)


def wheelhouse(fmt, look, clean_plate):
    fleet = look == "fleet"
    if fleet:
        look = "A"
    a, b = L[fmt]["affine"]

    def uv(p):
        x, y, z = p
        return a[0] * x + a[1] * y + a[2] * z + a[3], b[0] * x + b[1] * y + b[2] * z + b[3]

    bounds = [uv((x, y, z)) for x in [9, 35] for y in [-12, -1] for z in [-2, 7]]
    x0, y0 = [int(min(row[k] for row in bounds)) - 4 for k in [0, 1]]
    x1, y1 = [math.ceil(max(row[k] for row in bounds)) + 4 for k in [0, 1]]
    scale = 4
    im = Image.new("RGBA", ((x1 - x0) * scale, (y1 - y0) * scale))
    d = ImageDraw.Draw(im)

    def pts(ps):
        return [(round((u - x0) * scale), round((v - y0) * scale)) for u, v in map(uv, ps)]

    ink = "#48515a"
    palette = (
        {
            "#48515a": "#29324d",
            "#768c8d": "#fae7d8",
            "#72898a": "#c8c0c8",
            "#acc0ba": "#fff0df",
            "#506c72": "#204b8f",
            "#435c64": "#153b77",
            "#63858b": "#2055a4",
            "#abc4bd": "#92b8e4",
            "#a5b3aa": "#e9d8c9",
            "#394f60": "#254467",
            "#d3d4bd": "#fff0e0",
            "#b8baa7": "#d2c8cc",
            "#3d5159": "#242b3d",
            "#e9e4ce": "#f8e9e1",
            "#698f9d": "#506b88",
            "#466878": "#34465c",
            "#395767": "#293547",
            "#72796c": "#8d8390",
            "#49565c": "#33344b",
            "#698e91": "#1f51a0",
            "#6b7675": "#8c8290",
            "#425158": "#292d38",
            "#48525a": "#17212e",
            "#506468": "#393c49",
            "#ac8765": "#ec621c",
            "#454f56": "#292c39",
            "#c6cbbe": "#e8dcd8",
            "#596972": "#343b4a",
            "#b77c58": "#e87630",
            "#637071": "#52536a",
            "#d4d1b8": "#ece4d9",
        }
        if fleet
        else {}
    )

    def paint(c):
        return palette.get(c, c)

    def line(ps, c, width=0.7):
        d.line(pts(ps), fill=paint(c), width=max(1, round(width * scale)), joint="curve")

    def face(ps, c, edge=ink):
        d.polygon(pts(ps), fill=paint(c))
        if edge:
            line(ps + [ps[0]], edge, 0.95 if fleet else 0.7)

    def block(x, y, z, X, Y, Z, front, side, top):
        face([(x, y, z), (X, y, z), (X, y, Z), (x, y, Z)], side)
        face([(x, y, z), (x, y, Z), (x, Y, Z), (x, Y, z)], front)
        face([(x, y, Z), (X, y, Z), (X, Y, Z), (x, Y, Z)], top)

    def cap(x, y, z, X, Y, h, c="#63858b"):
        block(x, y, z, X, Y, z + h, "#506c72", "#435c64", c)
        line([(x, Y, z + h), (x, y, z + h), (X, y, z + h)], "#abc4bd", 0.85)

    # The painted deck is grey steel; cast contact shadow onto it, without tinting surrounding water.
    foot = 19 if look == "A" else 19.8
    shadow = [(foot, -9.3, -1.04), (32.5, -9.3, -1.04), (33.5, -7.9, -1.04), (32.8, -4, -1.04), (foot, -4, -1.04)]
    face(shadow, (33, 42, 57, 96), None)
    im = im.filter(ImageFilter.GaussianBlur(scale * 1.3))
    d = ImageDraw.Draw(im)
    # Engine casing, sternward of the cargo. Raised coaming and portlights make this a vessel, not a cabin on a quay.
    deck = -1.05
    y = -9.1
    Y = -4.6
    x = foot
    X = 31.8
    z = 0.15 if look == "A" else 0.6
    block(x, y, deck, X, Y, z, "#768c8d", "#72898a", "#acc0ba")
    cap(x - 0.15, y - 0.12, z, X + 0.12, Y + 0.12, 0.14, "#a5b3aa")
    for px in [x + 1.1, x + 2.6, X - 2.2, X - 1]:
        face(
            [
                (px, y - 0.04, z - 0.8),
                (px + 0.62, y - 0.04, z - 0.8),
                (px + 0.62, y - 0.04, z - 0.40),
                (px, y - 0.04, z - 0.40),
            ],
            "#394f60",
        )
    tx = x + 0.6
    TX = x + (8.2 if look == "A" else 7.2)
    ty = y + 0.14
    TY = Y - 0.2
    floor = z + 0.14
    top = floor + (3.45 if look == "A" else 3.75)
    if look == "B":
        # B: shorter bridge with rounded brow, atop a taller cream forecastle.
        block(tx, ty, floor, TX, TY, floor + 0.85, "#c8be9e", "#aba88d", "#e1d2ac")
        floor += 0.85
    block(
        tx,
        ty,
        floor,
        TX,
        TY,
        top,
        "#d3d4bd" if look == "A" else "#e0c796",
        "#b8baa7" if look == "A" else "#c2ac84",
        "#d8d6b9",
    )
    # Side door aft, alternating dark/lit panes: a broad window ribbon, not pinpricks.
    low = top - 1.84
    high = top - 0.32

    def pane(p, q, color):
        face([p[0], p[1], p[2], p[3]], color, "#3d5159")
        line([p[3], p[0], p[1]], "#e9e4ce", 0.9)
        face(q, "#698f9d", None)

    for k in range(3):
        lo = ty + 0.28 + k * ((TY - ty - 0.5) / 3)
        hi = lo + (TY - ty - 0.5) / 3 - 0.12
        v = tx - 0.015
        pane(
            [(v, lo, low), (v, hi, low), (v, hi, high), (v, lo, high)],
            [
                (v, lo + 0.04, high - 0.05),
                (v, hi - 0.03, high - 0.05),
                (v, hi - 0.03, high - 0.45),
                (v, lo + 0.04, high - 0.68),
            ],
            "#466878",
        )
    for k in range(4):
        lo = tx + 0.3 + k * ((TX - tx - 0.6) / 4)
        hi = lo + (TX - tx - 0.6) / 4 - 0.16
        v = ty - 0.015
        pane(
            [(lo, v, low), (hi, v, low), (hi, v, high), (lo, v, high)],
            [
                (lo + 0.03, v, high - 0.04),
                (hi - 0.04, v, high - 0.04),
                (hi - 0.04, v, high - 0.45),
                (lo + 0.03, v, high - 0.25),
            ],
            "#395767",
        )
    line(
        [
            (TX - 1.75, ty - 0.04, floor + 0.14),
            (TX - 1.75, ty - 0.04, top - 0.16),
            (TX - 0.12, ty - 0.04, top - 0.16),
            (TX - 0.12, ty - 0.04, floor + 0.14),
        ],
        "#72796c",
        0.7,
    )
    line([(TX - 1.5, ty - 0.06, floor + 1.27), (TX - 1.12, ty - 0.06, floor + 1.27)], "#49565c", 1)
    # Overhanging roof. Tiny rail and stack reflect the main ship's brushwork but not its height or red livery.
    cap(tx - 0.36, ty - 0.3, top, TX + 0.32, TY + 0.3, 0.27, "#698e91" if look == "A" else "#a88c5f")
    for px in [TX + 1.5, TX + 2, TX + 2.5]:
        line([(px, y + 0.8, z + 0.2), (px, Y - 0.8, z + 0.2)], "#6b7675", 1.1)

    # Vented stack; elliptic sections projected from a circular pipe in world space.
    def cyl(cx, cy, bot, r, h, col):
        rings = [
            [(cx + math.cos(i * math.pi / 12) * r, cy + math.sin(i * math.pi / 12) * r, zz) for i in range(24)]
            for zz in [bot, bot + h]
        ]
        face(rings[0], col, None)
        for i in range(24):
            j = (i + 1) % 24
            dx = math.cos((i + 0.5) * math.pi / 12)
            dy = math.sin((i + 0.5) * math.pi / 12)
            if (dx * a[1] - dy * a[0]) > 0:
                face([rings[0][i], rings[0][j], rings[1][j], rings[1][i]], col, None)
        face(rings[1], "#425158", "#48525a")

    cx, cy = TX + 1.8, TY - 0.1
    stack = floor + (1.35 if fleet else 0)
    cyl(cx, cy, floor - 0.1, 0.51, stack - floor + 2.5, "#506468")
    cyl(cx, cy, stack + 1.38, 0.52, 0.5, "#ac8765")
    cyl(cx, cy, stack + 2.24, 0.55, 0.19, "#454f56")
    # Roof ventilator and restrained signal pennant.
    cyl(TX - 1.1, (ty + TY) / 2, top + 0.27, 0.45, 0.45, "#c6cbbe")
    px, py = TX - 0.5, TY - 0.3
    line([(px, py, top + 0.25), (px, py, top + 1.9)], "#596972", 1.3)
    face(
        [(px, py, top + 1.88), (px + 1.35, py, top + 1.64), (px + 0.55, py, top + 1.28), (px, py, top + 1.31)],
        "#b77c58",
        None,
    )
    # Safety rail around the aft working platform, open towards the main cargo deck.
    for u in [TX + 0.6, (TX + X) / 2, X - 0.2]:
        line([(u, y + 0.1, z + 0.25), (u, y + 0.1, z + 1.18)], "#637071", 1.4)
    line([(TX + 0.6, y + 0.1, z + 1.18), (X - 0.2, y + 0.1, z + 1.18), (X - 0.2, Y - 0.2, z + 1.18)], "#d4d1b8", 1.6)
    # Apply a low-amplitude, broad brush grain sampled from the same painted guide; don't alter the surrounding scene.
    im = im.resize((2 * (x1 - x0), 2 * (y1 - y0)), Image.Resampling.LANCZOS)
    arr = np.array(im)
    texture = np.array(clean_plate.convert("L"), dtype=float)
    sm = np.array(Image.fromarray(texture.astype("uint8")).filter(ImageFilter.GaussianBlur(5)), dtype=float)
    arr[:, :, :3] = np.clip(arr[:, :, :3].astype(float) + (texture - sm)[:, :, None] * 0.11, 0, 255)
    return (2 * x0, 2 * y0), Image.fromarray(arr)


# The old full-size stills use wide. Their rail stills crop the mid camera with no scaling.
# Registered against each original still (634/622/604 SIFT inliers, offsets rounded to the nearest source px).
def surfaces(fmt):
    yield f"{fmt}/plate.webp", (0, 0)
    yield f"{fmt}/occluder.webp", (0, 0)
    for way in ["rush", "petr", "remote"]:
        if fmt == "wide":
            yield f"outcome-{way}.webp", (0, 0)
        if fmt == "mid":
            yield f"outcome-{way}-rail.webp", (-961, -77) if way == "petr" else (-939, -66)


def export(look, output):
    # Small clean source crops, not historical full plates. A later palette change restores these first.
    inputs = ROOT / "design/scene-04/r32/clean-berth"

    def clean_box(path):
        return inputs / (path.replace("/", "-").replace(".webp", ".png"))

    for fmt in L:
        pos, patch = wheelhouse(fmt, "fleet" if look == "plain" else look, Image.open(clean_box(f"{fmt}/plate.webp")))
        for path, (dx, dy) in surfaces(fmt):
            target = output / path
            target.parent.mkdir(parents=True, exist_ok=True)
            image = Image.open(RUNTIME / path).convert("RGBA")
            x, y = pos[0] + dx, pos[1] + dy
            roi = (max(0, x), max(0, y), min(image.width, x + patch.width), min(image.height, y + patch.height))
            if roi[0] >= roi[2] or roi[1] >= roi[3]:
                raise ValueError(f"{path}: wheelhouse outside drawing")
            clean = clean_box(path)
            crop = Image.open(clean)
            assert crop.size == (roi[2] - roi[0], roi[3] - roi[1]), f"{path}: clean patch no longer fits"
            image.paste(crop, roi[:2])
            if look != "plain":
                image.alpha_composite(patch, (x, y))
            if "occluder" not in path:
                image = image.convert("RGB")
            # Lossless WebP preserves every decoded pixel outside the addition, also on the original JPEG-like stills.
            image.save(target.with_suffix(".new.webp"), lossless=True, exact=True, method=3)
            target.with_suffix(".new.webp").replace(target)
            print(path, image.size, hashlib.sha256(target.read_bytes()).hexdigest(), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("look", choices=["plain", "A", "B", "fleet"])
    parser.add_argument("output", type=Path, help="candidate directory or public/scene-art/barge-v7")
    args = parser.parse_args()
    export(args.look, args.output)
