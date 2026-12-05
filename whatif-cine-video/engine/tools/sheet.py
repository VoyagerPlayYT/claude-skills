"""Contact sheet of a finished video: 4 frames per scene with the scene name ABOVE the frames (names never go into the video).
usage: python3 tools/sheet.py <projectDir>  -> <projectDir>/preview.jpg"""
import json, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
P = sys.argv[1]; sc = json.load(open(f"{P}/scenes.json")); os.makedirs(f"{P}/_sheet", exist_ok=True)
W, H, pad = 480, 270, 34
try: font = ImageFont.truetype("DejaVuSans-Bold.ttf", 20)
except Exception: font = ImageFont.load_default()
im = Image.new("RGB", (W * 4 + 20, len(sc) * (H + pad) + 8), (22, 22, 28)); d = ImageDraw.Draw(im)
for i, s in enumerate(sc):
    y = i * (H + pad) + 4; L = s["end"] - s["start"]
    d.text((8, y + 4), f"{s['id']}  {s.get('name', '')}  ·  {s['start']:.1f}–{s['end']:.1f} с", fill=(255, 220, 120), font=font)
    for k, fr in enumerate([0.12, 0.4, 0.68, 0.92]):
        fn = f"{P}/_sheet/{s['id']}_{k}.jpg"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{s['start'] + L * fr:.3f}", "-i", f"{P}/FINAL.mp4", "-frames:v", "1", "-vf", f"scale={W}:-1", fn])
        im.paste(Image.open(fn), (4 + k * (W + 4), y + pad - 4))
im.save(f"{P}/preview.jpg", quality=82); print("preview.jpg")
