import sys, time, numpy as np; sys.path.insert(0, '.')
from src.raster_engine.canvas import composite, to_image
from src.character_engine.character import Yuzuha
from PIL import Image
c = Yuzuha(1920, 1080); tiles = []
poses = [dict(yaw=0, tilt=0, blink=1, brow=0, mouth=("closed", "closed", 0), look=0, blush=.5),
         dict(yaw=-.45, tilt=-.06, blink=1, brow=.4, mouth=("smile", "smile", 0), look=-.6, blush=.8),
         dict(yaw=.4, tilt=.05, blink=1, brow=1, mouth=("closed", "a", 1), look=.5, blush=.3),
         dict(yaw=0, tilt=0, blink=.0, brow=0, mouth=("smile", "smile", 0), look=0, blush=.7)]
t = time.time()
for p in poses:
    p.update(phase=0, hair_sway=1, hair_lag=0, breath=0)
    L = c.draw(p, cx=960, cy=400, r=230)
    tiles.append(to_image(composite(L, (236, 232, 245))))
print("sec/frame", (time.time() - t) / 4)
sheet = Image.new("RGB", (1920, 1080))
for i, im in enumerate(tiles): sheet.paste(im.resize((960, 540)), ((i % 2) * 960, (i // 2) * 540))
sheet.save("characters/yuzuha_expression_sheet.png")
