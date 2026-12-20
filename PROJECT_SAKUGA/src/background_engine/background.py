"""Hand-painted dusk riverside sky, built with raster brushes only (airbrush gradient bands,
watercolour clouds, texture-brush hills, pen-drawn power lines)."""
import numpy as np
from ..raster_engine.canvas import Layer, polygon_mask
from ..brush_engine.brush import PRESETS, draw_stroke

def paint_dusk(W, H, seed=3):
    rng = np.random.default_rng(seed); far, mid = Layer(W, H, "bg_far"), Layer(W, H, "bg_mid")
    log = []
    bands = [(0, (40, 52, 110)), (.25, (90, 90, 170)), (.5, (220, 140, 170)), (.68, (255, 186, 140)), (.8, (255, 214, 160))]
    for y in range(0, H + 1, 6):  # sky: wide horizontal airbrush strokes, colour picked from the band ramp
        f = y / H; i = max(k for k, (b, _) in enumerate(bands) if b <= f) if f < .8 else 4
        j = min(i + 1, 4); a = (f - bands[i][0]) / max(bands[j][0] - bands[i][0], 1e-3) if j != i else 0
        c = tuple(int(bands[i][1][k] * (1 - a) + bands[j][1][k] * a) for k in range(3))
        far.over_mask(np.ones((7, W), np.float32), c, 0, y)
    for _ in range(26):   # clouds: watercolour + airbrush strokes, lit from below
        cx, cy, L = rng.uniform(-100, W + 100), rng.uniform(60, H * .5), rng.uniform(200, 600)
        xs = np.linspace(cx - L / 2, cx + L / 2, 7)
        pts = np.column_stack([xs, cy + rng.normal(0, 6, 7), np.sin(np.linspace(.2, np.pi - .2, 7))])
        log.append(draw_stroke(far, pts, PRESETS["watercolor"], (255, 190, 200), size=rng.uniform(30, 70)))
        log.append(draw_stroke(far, pts + [0, 14, 0], PRESETS["airbrush"], (255, 230, 190), size=50, opacity=.035))
        log.append(draw_stroke(far, pts - [0, 10, 0], PRESETS["airbrush"], (120, 110, 190), size=40, opacity=.03))
    for k, (base, col, rough) in enumerate([(H * .70, (120, 100, 160), 40), (H * .76, (80, 66, 120), 25)]):
        xs = np.linspace(-20, W + 20, 40)
        ys = base - rough * (np.sin(xs / 210 + k) + .5 * np.sin(xs / 70 + 2 * k)) - (k == 1) * 30 * (rng.random(40) > .7)
        m, x0, y0 = polygon_mask(W, H, np.vstack([np.column_stack([xs, ys]), [[W + 20, H], [-20, H]]]))
        mid.over_mask(m, col, x0, y0)
        log.append(draw_stroke(mid, np.column_stack([xs, ys + 8, np.full(40, .8)]), PRESETS["texture"], tuple(int(c * 1.25) for c in col), size=14))
    for x in (380, 1550):  # power poles + sagging wires (G-pen)
        log.append(draw_stroke(mid, [(x, H * .3, 1), (x + 3, H, 1)], PRESETS["round_pen"], (50, 40, 80), size=9))
        log.append(draw_stroke(mid, [(x - 40, H * .33, 1), (x + 40, H * .33, 1)], PRESETS["round_pen"], (50, 40, 80), size=6))
    xs = np.linspace(-50, W + 50, 30)
    for k in range(3):
        sag = H * .34 + k * 14 + 70 * np.sin(np.clip((xs - 380) / 1170, 0, 1) * np.pi)
        log.append(draw_stroke(mid, np.column_stack([xs, sag, np.full(30, .6)]), PRESETS["g_pen"], (60, 48, 90), size=3))
    return [far, mid], log
