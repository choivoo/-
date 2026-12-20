import sys, numpy as np; sys.path.insert(0, '.')
from src.raster_engine.canvas import Layer, composite, to_image
from src.brush_engine.brush import PRESETS, draw_stroke
L = Layer(1000, 700)
for i, (n, b) in enumerate(PRESETS.items()):
    y = 40 + i * 62; xs = np.linspace(60, 940, 9)
    s = np.column_stack([xs, y + 18 * np.sin(xs / 90), 0.4 + 0.6 * np.sin(np.linspace(0, np.pi, 9))])
    if n == "eraser": draw_stroke(L, s, PRESETS["texture"], (60, 90, 160), size=30)
    draw_stroke(L, s, b, (30, 25, 40) if n not in ("airbrush", "watercolor") else (60, 120, 220))
to_image(composite([L], (250, 248, 242))).save('reports/brush_sheet.png')
