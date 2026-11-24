"""Revision 33: the remote rig stands alone and upright on a gravel pad; the four modules beside it are gone.
One paid edit (paint.txt) of both camps in one sheet (prepare.py). This composites only the camp region back into
each runtime plate. Run from the checkout root with the ComfyUI venv:
  $HOME/.local/share/comfyui/venv/bin/python design/scene-05/r33/export.py
"""
from pathlib import Path
import argparse
import json
import cv2 as cv
import numpy as np
from PIL import Image, ImageChops, ImageDraw
from prepare import CROPS, root

dst = root / 'revision-33'
review = Path('.tmp-work/s5-layout-2311/rig')
dst.mkdir(exist_ok=True)
sheet = Image.open(review / 'paint/camp-1.png').convert('RGB')

# Native polygons: old leaning tower, the four modules with their shadows, and the new upright rig and pad.
# The АБК annex at the flight crop's lower left (x<1300, y>1350) stays outside the mask.
regions = {
    'wide': [(1414, 232), (1508, 232), (1512, 345), (1545, 352), (1550, 428), (1352, 428), (1352, 350), (1412, 345)],
    'flight': [(1340, 1070), (1430, 1070), (1432, 1255), (1512, 1262), (1515, 1356), (1236, 1352), (1236, 1258), (1340, 1255)],
}
plates = {
    'choice-wide.webp': ('revision-31', 'wide', dict(quality=94, method=6)),
    'flight-boat-tall.webp': ('revision-22', 'flight', dict(lossless=True, method=6)),
    'flight-parcel-tall.webp': ('revision-22', 'flight', dict(lossless=True, method=6)),
    'flight-boat-arseniy-tall.webp': ('revision-32', 'flight', dict(lossless=True, method=6)),
    'flight-parcel-arseniy-tall.webp': ('revision-32', 'flight', dict(lossless=True, method=6)),
}


def patch_for(view):
    i = list(CROPS).index(view)
    x0, y0, x1, y1 = CROPS[view][1]
    return sheet.crop((i * 768, 0, i * 768 + 768, 1024)).resize((x1 - x0, y1 - y0), Image.Resampling.LANCZOS), (x0, y0)


def composite(art, view):
    patch, (x0, y0) = patch_for(view)
    w, h = patch.size
    a = np.asarray(art).astype(np.float32)
    orig = a[y0:y0 + h, x0:x0 + w]
    p = np.asarray(patch).astype(np.float32)
    m = Image.new('L', (w, h))
    ImageDraw.Draw(m).polygon([(x - x0, y - y0) for x, y in regions[view]], fill=255)
    hard = np.asarray(m).astype(np.float32) / 255
    # The edit re-renders the whole sheet with a slightly different tone. Pull its low frequencies to the original's,
    # measured just outside the mask (normalised convolution), so the feathered edge has no tonal step or band.
    ring = (cv.dilate(hard, np.ones((25, 25), np.uint8)) > 0) & (hard == 0)
    wgt = cv.GaussianBlur(ring.astype(np.float32), (0, 0), 14)[..., None]
    delta = cv.GaussianBlur((orig - p) * ring[..., None], (0, 0), 14) / np.maximum(wgt, 1e-3)
    p = p + delta
    alpha = cv.GaussianBlur(hard, (0, 0), 4)[..., None] * (cv.dilate(hard, np.ones((13, 13), np.uint8))[..., None] > 0)
    a[y0:y0 + h, x0:x0 + w] = orig * (1 - alpha) + p * alpha
    return Image.fromarray(np.clip(np.rint(a), 0, 255).astype(np.uint8))


def smoothstep(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def fix_flight_tundra(camp, src):
    fixed = camp.copy()
    # Native cores and offsets to clean tundra in the corresponding r22/r32 source.
    stamps = [
        ('join', [(1238, 1255), (1242, 1255), (1244, 1345), (1238, 1345)], (212, -98)),
        ('shadows', [(1497, 1304), (1547, 1304), (1574, 1326), (1547, 1330), (1547, 1352), (1501, 1353)], (-332, -90)),
    ]
    feather = 46
    for name, core, (dx, dy) in stamps:
        points = np.array(core, dtype=np.int32)
        x, y = points.min(axis=0) - feather
        right, bottom = points.max(axis=0) + feather + 1
        yy, xx = np.mgrid[y:bottom, x:right]
        mask = np.ones(xx.shape, dtype=np.uint8)
        cv.fillPoly(mask, [points - (x, y)], 0)
        alpha = smoothstep(1 - cv.distanceTransform(mask, cv.DIST_L2, cv.DIST_MASK_PRECISE) / feather)
        if name == 'join':  # Stop before the helipad and the white annex roof.
            alpha *= smoothstep((xx - 1211) / 26) * smoothstep((1351 - yy) / 12)
        else:  # Keep the entire short shadow cast by the upright rig.
            alpha *= smoothstep((xx - 1466) / 25)
        base = np.asarray(camp.crop((x, y, right, bottom)), dtype=np.float32)
        donor = np.asarray(src.crop((x + dx, y + dy, right + dx, bottom + dy)), dtype=np.float32)
        rim = (alpha > 0.01) & (alpha < 0.15)
        offset = np.median(base[rim] - donor[rim], axis=0)
        blend = base + alpha[..., None] * (donor + offset - base)
        fixed.paste(Image.fromarray(np.uint8(np.clip(blend.round(), 0, 255))), (x, y))
    return fixed


parser = argparse.ArgumentParser()
parser.add_argument('--flights-only', action='store_true', help='leave the existing choice plate untouched')
flights_only = parser.parse_args().flights_only
receipt = {}
for name, (rev, view, save) in plates.items():
    if flights_only and view != 'flight':
        continue
    src = Image.open(root / rev / name).convert('RGB')
    camp = composite(src, view)
    final = fix_flight_tundra(camp, src) if view == 'flight' else camp
    final.save(dst / name, **save)
    a = np.asarray(src).astype(int)
    decoded = Image.open(dst / name).convert('RGB')
    if view == 'flight':
        diff = ImageChops.difference(camp, decoded)
        assert diff.getbbox(), f'{name}: no tundra retouch'
        for ground in ((1212, 1209, 1290, 1351), (1467, 1258, 1620, 1399)):
            diff.paste(0, ground)
        assert diff.getbbox() is None, f'{name}: changed pixels outside the two tundra windows'
    b = np.asarray(decoded).astype(int)
    d = np.abs(a - b).max(2)
    ys, xs = np.nonzero(d > 24)
    box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    outside = d.copy()
    outside[box[1]:box[3], box[0]:box[2]] = 0
    receipt[name] = dict(base=f'{rev}/{name}', bytes=(dst / name).stat().st_size, baseBytes=(root / rev / name).stat().st_size,
                         changedOver24=box, maxDiffOutside=int(outside.max()), meanDiffOutside=round(float(outside.mean()), 3))
    # The seam comparison starts outside the paid crop so both sides of the join are visible.
    flight = view == 'flight'
    x0, y0, x1, y1 = (1120, 1070, 1625, 1385) if flight else CROPS[view][1]
    for s in ((2,) if flight else (1, 2)):
        pair = Image.new('RGB', ((x1 - x0) * s * 2 + 10, (y1 - y0) * s), 'white')
        for k, im in enumerate((camp if flight else src, decoded)):
            pair.paste(im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * s, (y1 - y0) * s), Image.Resampling.LANCZOS), (k * ((x1 - x0) * s + 10), 0))
        pair.save(review / f'{"seamfix" if flight else "before-after"}-{Path(name).stem}-{s}x.png')
(review / ('seamfix-receipt.json' if flights_only else 'receipt.json')).write_text(json.dumps(receipt, indent=2) + '\n')
print(json.dumps(receipt, indent=2))
