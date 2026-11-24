"""Add the game's Arseniy to the r22 destination bank; preserve both aircraft pixel-for-pixel."""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[3]
FAMILY = ROOT / 'public/scene-art/lastmile-family-v1'
OUT = FAMILY / 'revision-32'
OUT.mkdir(exist_ok=True)

# Trace the full-body character card, not the snow or its cast shadow.
card = Image.open(ROOT / 'design/scene-01/assets/current/choices/arseniy.webp').convert('RGBA')
outline = [
    (195,47), (205,48), (214,54), (220,63), (224,78), (223,87), (219,98), (232,102),
    (241,111), (245,121), (240,125), (255,130), (263,140), (273,170), (278,166), (289,163),
    (295,153), (305,146), (308,146), (307,150), (302,156), (323,151), (329,152), (329,155),
    (332,157), (330,161), (326,163), (328,164), (325,167), (310,177), (303,180), (301,187),
    (292,201), (278,211), (271,216), (262,214), (253,209), (247,201), (251,281), (248,289),
    (249,330), (249,347), (253,361), (251,373), (255,388), (257,424), (254,438), (258,447),
    (267,453), (270,460), (269,467), (257,470), (244,469), (233,464), (221,458), (220,446),
    (218,438), (216,413), (211,391), (211,377), (207,366), (209,355), (196,299), (186,338),
    (186,354), (183,363), (184,372), (182,390), (181,414), (177,440), (177,453), (171,457),
    (160,459), (152,466), (140,469), (125,468), (124,462), (126,455), (140,443), (142,438),
    (140,432), (141,422), (139,409), (142,389), (145,373), (143,368), (144,349), (148,335),
    (145,330), (147,303), (150,287), (146,285), (145,263), (140,278), (143,287), (142,291),
    (138,291), (134,285), (135,292), (139,298), (137,302), (127,298), (121,292), (118,285),
    (117,268), (114,264), (119,226), (119,214), (122,209), (121,204), (123,197), (125,180),
    (132,158), (142,139), (147,130), (156,127), (162,126), (152,120), (156,111), (165,102),
    (177,99), (173,92), (172,82), (173,69), (180,56), (188,50),
]
mask = Image.new('L', card.size)
ImageDraw.Draw(mask).polygon([(round(x * card.width / 400), round(y * card.height / 500)) for x,y in outline], fill=255)
card.putalpha(mask)
worker = card.crop(mask.getbbox()).resize((20, 39), Image.Resampling.LANCZOS)
# A short warm cast shadow follows the lighting of the buildings, to the right.
patch = Image.new('RGBA', (50,48))
shadow = Image.new('L', patch.size)
ImageDraw.Draw(shadow).polygon([(5,40),(16,38),(29,39),(36,42),(29,43),(21,42),(16,42)], fill=86)
patch.paste((63,43,46), (0,0,*patch.size), shadow.filter(ImageFilter.GaussianBlur(1.1)))
patch.alpha_composite(worker, (0,2))
for gift in ('boat','parcel'):
    base = Image.open(FAMILY / f'revision-22/flight-{gift}-tall.webp').convert('RGB')
    painted = base.copy()
    painted.paste(patch, (816,1429), patch)
    path = OUT / f'flight-{gift}-arseniy-tall.webp'
    painted.save(path, lossless=True, method=6)
    with Image.open(path) as decoded:
        assert decoded.size == (1672,2200) and not ImageChops.difference(painted, decoded.convert('RGB')).getbbox()
        box = ImageChops.difference(base,decoded.convert('RGB')).getbbox()
        assert box and 816 <= box[0] < box[2] <= 866 and 1429 <= box[1] < box[3] <= 1477
        print(path.name, box)
