"""Stroke-based brush engine: stylus samples (x, y, pressure, tilt, time) -> smoothed path ->
spaced dabs with pressure-driven size/opacity -> pixel buffer."""
import numpy as np
from dataclasses import dataclass, field
from ..raster_engine.canvas import Layer

@dataclass
class Brush:
    name: str
    size: float              # max diameter in px at pressure 1
    hardness: float = 0.9    # 1 = crisp edge, 0 = soft
    opacity: float = 1.0
    spacing: float = 0.12    # fraction of diameter between dabs
    min_size: float = 0.15   # size fraction at zero pressure
    taper: float = 0.25      # fraction of the stroke used for entry/exit taper
    grain: float = 0.0       # paper-grain texture strength (pencil)
    accumulate: bool = False # airbrush style build-up instead of a single wet stroke
    jitter: float = 0.0      # positional wobble (rough sketch pen)
    eraser: bool = False

PRESETS = {
    "pencil":      Brush("pencil", 3.0, 0.6, 0.85, grain=0.55, taper=0.15),
    "mech_pencil": Brush("mech_pencil", 2.0, 0.8, 0.9, grain=0.35, taper=0.1),
    "g_pen":       Brush("g_pen", 5.0, 0.95, 1.0, min_size=0.08, taper=0.35),
    "round_pen":   Brush("round_pen", 4.0, 0.9, 1.0, min_size=0.5, taper=0.1),
    "ink_pen":     Brush("ink_pen", 6.0, 0.98, 1.0, min_size=0.05, taper=0.4),
    "rough":       Brush("rough", 2.5, 0.5, 0.35, grain=0.3, jitter=1.2, taper=0.1),
    "airbrush":    Brush("airbrush", 80, 0.0, 0.04, spacing=0.08, min_size=1.0, taper=0.0, accumulate=True),
    "watercolor":  Brush("watercolor", 40, 0.3, 0.25, spacing=0.1, min_size=0.7, taper=0.05, grain=0.35),
    "texture":     Brush("texture", 18, 0.5, 0.5, grain=0.8, min_size=0.6, taper=0.1),
    "eraser":      Brush("eraser", 12, 0.8, 1.0, min_size=1.0, taper=0.0, eraser=True),
}

_rng = np.random.default_rng(7)
GRAIN = _rng.random((512, 512)).astype(np.float32)
for _ in range(2):  # soften to a paper-tooth texture
    GRAIN = (GRAIN + np.roll(GRAIN, 1, 0) + np.roll(GRAIN, 1, 1) + np.roll(GRAIN, -1, 0)) / 4

def catmull_rom(pts, samples_per_seg=8):
    """Stroke stabiliser: centripetal-ish Catmull-Rom through stylus samples (removes jitter
    and gaps while keeping the hand-drawn curve)."""
    pts = np.asarray(pts, np.float64)
    if len(pts) < 3: return pts
    P = np.vstack([pts[0], pts, pts[-1]]); out = []
    t = np.linspace(0, 1, samples_per_seg, endpoint=False)[:, None]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t**2
                          + (-p0 + 3 * p1 - 3 * p2 + p3) * t**3))
    out.append(pts[-1:]); return np.vstack(out)

def resample(path, step):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(path[:, :2], axis=0).T))]
    if d[-1] < 1e-6: return path[:1], np.zeros(1)
    s = np.arange(0, d[-1] + 1e-9, max(step, 0.3))
    return np.column_stack([np.interp(s, d, path[:, k]) for k in range(path.shape[1])]), s / d[-1]

def _dab(r, hard, fx, fy):
    R = int(np.ceil(r + 1.5)); yy, xx = np.mgrid[-R:R + 1, -R:R + 1]
    d = np.hypot(xx - fx, yy - fy)
    if hard >= 0.5:  # crisp, 1px anti-aliased edge
        feather = max(0.6, (1 - hard) * r * 2)
        m = np.clip((r - d) / feather + 0.5, 0, 1)
    else:
        m = np.clip(1 - d / max(r, 0.5), 0, 1) ** (1.5 + (0.5 - hard) * 4)
    return m.astype(np.float32), R

def draw_stroke(layer: Layer, samples, brush: Brush, color=(20, 18, 28), size=None, opacity=None):
    """samples: (N,3) x, y, pressure  (also accepts N,2 -> pressure 1)."""
    s = np.asarray(samples, np.float64)
    if s.shape[1] == 2: s = np.column_stack([s, np.ones(len(s))])
    size = size or brush.size; op = brush.opacity if opacity is None else opacity
    path = catmull_rom(s)
    pts, u = resample(path, size * brush.spacing)
    tp = brush.taper
    taper = np.ones_like(u) if tp <= 0 else np.clip(np.minimum(u, 1 - u) / tp, 0, 1) ** 0.7
    press = pts[:, 2] * (brush.min_size + (1 - brush.min_size) * taper)
    radius = np.maximum(0.35, press * size / 2)
    if brush.jitter: pts[:, :2] += _rng.normal(0, brush.jitter, (len(pts), 2))
    x0, y0 = np.floor(pts[:, :2].min(0) - radius.max() - 3).astype(int)
    x1, y1 = np.ceil(pts[:, :2].max(0) + radius.max() + 3).astype(int)
    buf = np.zeros((y1 - y0, x1 - x0), np.float32)
    for (x, y, _), r in zip(pts, radius):
        ix, iy = int(np.floor(x)), int(np.floor(y))
        m, R = _dab(r, brush.hardness, x - ix, y - iy)
        bx, by = ix - R - x0, iy - R - y0
        sl = buf[by:by + m.shape[0], bx:bx + m.shape[1]]
        if brush.accumulate: sl += m * op * (1 - sl)
        else: np.maximum(sl, m, out=sl)    # one wet stroke: no dark beads where dabs overlap
    if not brush.accumulate: buf *= op
    if brush.grain:
        gy = (np.arange(y0, y1) % 512)[:, None]; gx = (np.arange(x0, x1) % 512)[None, :]
        buf *= 1 - brush.grain * (1 - GRAIN[gy, gx]) * 1.6
        np.clip(buf, 0, 1, out=buf)
    (layer.erase_mask if brush.eraser else lambda m, a, b: layer.over_mask(m, color, a, b))(buf, x0, y0)
    return {"brush": brush.name, "color": list(color), "size": size,
            "pts": np.round(s, 2).tolist()}
