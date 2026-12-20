"""Checkpointed, parallel frame renderer. Each frame is drawn on fresh raster layers, saved as PNG
with its stroke log (gzipped JSON). Restarting skips frames already recorded as complete."""
import json, gzip, os, time, numpy as np, multiprocessing as mp
from ..raster_engine.canvas import composite, to_image
from ..character_engine.character import Yuzuha
from ..background_engine.background import paint_dusk

def _init(W, H):
    global CH, BG, BW
    CH = Yuzuha(W, H)
    BW = W + 160
    BG, _ = paint_dusk(BW, H)

def _render(args):
    f, pose, out, cam, W = args
    t = time.time()
    char = CH.draw(pose, cx=960 + cam[0], cy=440 + pose["bob"] * 12 + cam[1], r=215)
    # 2D multiplane camera: background layers slide at different rates
    from ..raster_engine.canvas import Layer
    bgl = []
    for k, L in enumerate(BG):
        off = int(80 + cam[0] * (.3 + .4 * k)); S = Layer(W, L.h); S.px[:] = L.px[:, off:off + W]; bgl.append(S)
    img = to_image(composite(bgl + char))
    img.save(f"{out}/frames/f_{f:05d}.png", compress_level=3)
    with gzip.open(f"{out}/strokes/f_{f:05d}.json.gz", "wt") as fh: json.dump({"frame": f, "pose": {k: (v if not isinstance(v, np.floating) else float(v)) for k, v in pose.items()}, "ops": CH.log}, fh)
    return f, time.time() - t, len(CH.log)

def render(poses, out, W=1920, H=1080, cams=None, workers=4):
    os.makedirs(f"{out}/frames", exist_ok=True); os.makedirs(f"{out}/strokes", exist_ok=True)
    ck = f"{out}/checkpoint.json"; done = set(json.load(open(ck))["done"]) if os.path.exists(ck) else set()
    todo = [(f, p, out, (cams[f] if cams else (0, 0)), W) for f, p in enumerate(poses) if f not in done]
    stats = []
    with mp.Pool(workers, _init, (W, H)) as pool:
        for i, (f, dt, nops) in enumerate(pool.imap_unordered(_render, todo)):
            done.add(f); stats.append((dt, nops))
            if i % 10 == 0 or i == len(todo) - 1:
                json.dump({"done": sorted(done), "total": len(poses)}, open(ck, "w"))
                print(f"[{len(done)}/{len(poses)}] {dt:.2f}s/frame  ops={nops}", flush=True)
    return stats
