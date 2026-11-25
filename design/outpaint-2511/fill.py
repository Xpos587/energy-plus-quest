# Owner 25.11: no empty sky above the home cover and no letterbox bands on the scene 2 boat/place-3 result.
# Higgsfield FLUX.2 Pro Outpaint, one run per family (inputs/outputs in .tmp-work/outpaint-2511, not kept):
#   flux_2_pro_outpaint --image in-boat-crew-v50.png --expand_top 240 --expand_bottom 436   -> hf-boat.png 1536x1700
#   flux_2_pro_outpaint --image in-intro.png (intro-wide 1584x633) --expand_top 480       -> hf-intro.png 1584x1113
# `python3 design/outpaint-2511/fill.py <gen dir>` pastes the original pixels back so only the new bands are generated.
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

gen = Path(sys.argv[1])
root = Path(__file__).resolve().parents[2] / "public"


def seam_mask(w, h, top=True, bottom=True, blend=40):
    m = Image.new("L", (w, h))
    ImageDraw.Draw(m).rectangle((-99, blend if top else -99, w + 99, h - blend - 1 if bottom else h + 99), fill=255)
    return m.filter(ImageFilter.GaussianBlur(blend / 3))


boat = Image.open(gen / "hf-boat.png").convert("RGB")
assert boat.size == (1536, 1700), boat.size
for v in ["crew-v50", "old-v50", "old4-v50", "v48"]:
    mid = Image.open(root / f"compact-art/boat-zone3-no-fit-{v}.webp").convert("RGB")
    img = boat.copy()
    img.paste(mid, (0, 240), seam_mask(*mid.size))
    out = root / f"compact-art/boat-zone3-no-fit-tall-{v}.webp"
    img.save(out, quality=88, method=6)
    print(out)

src = Image.open(root / "scene-art/lastmile-family-v1/revision-15/intro-wide.webp").convert("RGB")  # 3166x1266
W, H = src.size
top = round(480 * W / 1584)
canvas = Image.open(gen / "hf-intro.png").convert("RGB").resize((W, top + H), Image.LANCZOS)
canvas.paste(src, (0, top), seam_mask(W, H, bottom=False, blend=60))
out = root / "scene-art/lastmile-family-v1/revision-35/intro-tall.webp"
out.parent.mkdir(exist_ok=True)
canvas.save(out, quality=88, method=6)
print(out, canvas.size)
