"""Pre-blurred copies of baked backgrounds for depth of field (CSS blur on a 4K layer is very slow to render).
usage: python3 tools/blur_bg.py layer1 layer2 ...   -> public/bake/<layer>_b1.jpg (soft) and _b2.jpg (strong)"""
import sys
from PIL import Image, ImageFilter
for n in sys.argv[1:]:
    im = Image.open(f"public/bake/{n}.jpg")
    for r, suf in ((10, "_b1"), (22, "_b2")): im.filter(ImageFilter.GaussianBlur(r)).save(f"public/bake/{n}{suf}.jpg", quality=88)
    print("blurred", n)
