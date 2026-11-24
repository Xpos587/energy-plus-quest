"""Revision 33 paid-edit input: the remote camp of the choice plate (left) and of the flight plate (right), one 1536x1024 sheet.
Run from the checkout root with the ComfyUI venv."""
from pathlib import Path
from PIL import Image

root = Path('public/scene-art/lastmile-family-v1')
out = Path('.tmp-work/s5-layout-2311/rig/paint')
out.mkdir(parents=True, exist_ok=True)
# Native 300x400 crops (3:4), each upscaled 2.56x into a 768x1024 panel. Shared with export.py.
CROPS = {'wide': ('revision-31/choice-wide.webp', (1300, 150, 1600, 550)),
         'flight': ('revision-22/flight-parcel-tall.webp', (1240, 1000, 1540, 1400))}

if __name__ == '__main__':
    sheet = Image.new('RGB', (1536, 1024))
    for i, (src, box) in enumerate(CROPS.values()):
        sheet.paste(Image.open(root / src).convert('RGB').crop(box).resize((768, 1024), Image.Resampling.LANCZOS), (i * 768, 0))
    sheet.save(out / 'camp-target.png')
