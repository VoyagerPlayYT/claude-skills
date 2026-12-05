"""Opaque baked layers -> jpg (much smaller, faster to render). usage: python3 tools/to_jpg.py layer1 layer2 ..."""
import sys, os
from PIL import Image
for n in sys.argv[1:]:
    p = f"public/bake/{n}.png"; Image.open(p).convert("RGB").save(f"public/bake/{n}.jpg", quality=92); os.remove(p); print("jpg", n)
