# Owner 25.11 (adaptivity): taller stages show the whole 3:2 quay plus generated grass above / water below,
# instead of cropping the sides. Higgsfield FLUX.2 Pro Outpaint (inputs/outputs in .tmp-work/outpaint-quay, not kept):
#   flux_2_pro_outpaint --image in-plate.png (desk plate at 1536x1024) --expand_top 256 --expand_bottom 256 -> hf-plate.png 1536x1536
# `python3 design/outpaint-2511/quay.py <gen dir>` pastes the original plate back so only the bands are generated.
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

gen = Path(sys.argv[1])
desk = Path(__file__).resolve().parents[2] / "public/scene-art/barge-v7/desk"
src = Image.open(desk / "plate.webp").convert("RGB")  # 3072x2048
W, H = src.size
band = H // 4
canvas = Image.open(gen / "hf-plate.png").convert("RGB").resize((W, H + 2 * band), Image.LANCZOS)
blend = 48
mask = Image.new("L", src.size)
ImageDraw.Draw(mask).rectangle((-99, blend, W + 99, H - blend - 1), fill=255)
canvas.paste(src, (0, band), mask.filter(ImageFilter.GaussianBlur(blend / 3)))
out = desk / "plate-tall.webp"
canvas.save(out, quality=86, method=6)
print(out, canvas.size)
