"""Original character 'Yuzuha Kirise' (霧瀬ゆずは) drawn entirely with raster brush strokes and
raster fills. Every frame re-derives each stroke from the pose (no image warping)."""
import numpy as np
from ..raster_engine.canvas import Layer, polygon_mask
from ..brush_engine.brush import PRESETS, draw_stroke

PAL = dict(  # colour sheet
    line=(42, 28, 40), skin=(255, 228, 214), skin_sh=(240, 186, 176), skin_sh2=(222, 158, 152),
    hair=(66, 58, 112), hair_sh=(44, 38, 82), hair_hl=(150, 140, 210), hair_line=(30, 22, 52),
    iris=(226, 140, 60), iris_dk=(130, 60, 30), iris_lt=(255, 215, 120), pupil=(50, 22, 16),
    white=(255, 255, 255), eye_sh=(214, 210, 236), jacket=(40, 48, 78), jacket_sh=(26, 30, 54),
    trim=(240, 150, 70), shirt=(246, 246, 250), shirt_sh=(200, 204, 226), mouth=(150, 60, 70),
    tongue=(230, 120, 120), blush=(255, 140, 150))

def bez(p0, p1, p2, p3, n=24):
    t = np.linspace(0, 1, n)[:, None]
    return (1-t)**3*p0 + 3*(1-t)**2*t*p1 + 3*(1-t)*t**2*p2 + t**3*p3

def ribbon(c, w0, wexp=0.9, wroot=1.0):
    """Tapered filled shape around a centreline -> polygon (hair strand)."""
    d = np.gradient(c, axis=0); n = np.column_stack([-d[:, 1], d[:, 0]])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    u = np.linspace(0, 1, len(c))[:, None]
    w = w0 * (1 - u) ** wexp * (wroot + (1 - wroot) * np.minimum(u * 5, 1))
    return c + n * w / 2, c - n * w / 2

def inbetween_strokes(a, b, t):
    """Stroke-level in-betweening of two key drawings: corresponding strokes are resampled to
    equal point count and their points interpolated (new pen paths, not image morphing)."""
    out = {}
    for k in a:
        A, B = np.asarray(a[k], float), np.asarray(b[k], float)
        n = max(len(A), len(B)); ua = np.linspace(0, 1, len(A)); ub = np.linspace(0, 1, len(B)); u = np.linspace(0, 1, n)
        A = np.column_stack([np.interp(u, ua, A[:, j]) for j in range(A.shape[1])])
        B = np.column_stack([np.interp(u, ub, B[:, j]) for j in range(B.shape[1])])
        out[k] = A + (B - A) * t
    return out

# mouth key drawings in head-local units (x, y, pressure)
MOUTH_KEYS = {
    "closed": {"upper": [(-.10, .62, .5), (-.03, .635, .9), (.04, .632, .9), (.10, .615, .5)],
               "lower": [(-.03, .66, .2), (0, .662, .3), (.03, .66, .2)]},
    "smile":  {"upper": [(-.13, .60, .5), (-.05, .64, 1), (.05, .64, 1), (.13, .60, .5)],
               "lower": [(-.04, .665, .2), (0, .67, .3), (.04, .665, .2)]},
    "a":      {"upper": [(-.11, .61, .6), (-.04, .60, 1), (.04, .60, 1), (.11, .61, .6)],
               "lower": [(-.10, .63, .5), (-.04, .74, 1), (.04, .74, 1), (.10, .63, .5)]},
}

class Yuzuha:
    def __init__(self, W, H):
        self.W, self.H = W, H
        self.layers = {n: Layer(W, H, n) for n in ("hair_back", "body", "face", "hair_front")}

    # --- primitive ops (all recorded) ---------------------------------------------------------
    def T(self, p):
        p = np.asarray(p, float); xy = p[..., :2].copy()
        yaw = self.pose["yaw"]
        depth = np.clip(1 - np.abs(xy[..., 0]) * .6, 0, 1) * (xy[..., 1] < 1.2)  # feature depth
        xy[..., 0] = xy[..., 0] * (1 - .22 * yaw * np.sign(xy[..., 0])) + yaw * .28 * depth
        c, s = np.cos(self.pose["tilt"]), np.sin(self.pose["tilt"])
        x, y = xy[..., 0] * c - xy[..., 1] * s, xy[..., 0] * s + xy[..., 1] * c
        out = np.stack([self.cx + x * self.r, self.cy + y * self.r], -1)
        return np.concatenate([out, p[..., 2:]], -1) if p.shape[-1] > 2 else out

    def fill(self, layer, pts, col, clip=None, screen=False, op=1.0):
        P = pts if screen else self.T(pts)
        m, x0, y0 = polygon_mask(self.W, self.H, P)
        if m is None: return None
        if clip is not None:
            cm, cx0, cy0 = clip
            full = np.zeros((self.H, self.W), np.float32); full[cy0:cy0+cm.shape[0], cx0:cx0+cm.shape[1]] = cm
            m = m * full[y0:y0+m.shape[0], x0:x0+m.shape[1]]
        self.layers[layer].over_mask(m, col, x0, y0, op)
        self.log.append({"op": "fill", "layer": layer, "n": len(P)})
        return (m if clip is None else polygon_mask(self.W, self.H, P)[0]), x0, y0

    def line(self, layer, pts, brush="g_pen", col=None, size=None, screen=False, op=None):
        P = np.asarray(pts, float)
        if P.shape[1] == 2: P = np.column_stack([P, np.ones(len(P))])
        P = P if screen else self.T(P)
        rec = draw_stroke(self.layers[layer], P, PRESETS[brush], col or PAL["line"],
                          size=(size or PRESETS[brush].size) * self.r / 200, opacity=op)
        rec["layer"] = layer; self.log.append(rec)

    # --- character parts ------------------------------------------------------------------------
    def hair_strand(self, layer, root, ctrl1, ctrl2, tip, w, sway, shade=True, hl=False):
        u = np.linspace(0, 1, 26)[:, None]
        c = bez(*map(np.asarray, (root, ctrl1, ctrl2, tip)), n=26)
        c = c + np.column_stack([sway * u[:, 0] ** 1.6, np.zeros(len(c))])
        a, b = ribbon(c, w, .85)
        poly = np.vstack([a, b[::-1]])
        m = self.fill(layer, poly, PAL["hair"])
        if shade and m is not None:  # 1st shadow: band hugging one edge, clipped to strand
            sa, sb = ribbon(c + (b - a) * .12, w * .55, .85)
            self.fill(layer, np.vstack([sa, sb[::-1]])[:], PAL["hair_sh"], clip=m)
        lp = np.column_stack([a, np.linspace(.4, 1, len(a)) * np.linspace(1, .2, len(a))])
        rp = np.column_stack([b, np.linspace(.4, 1, len(b)) * np.linspace(1, .2, len(b))])
        self.line(layer, lp, "g_pen", PAL["hair_line"], 4.2)
        self.line(layer, rp, "g_pen", PAL["hair_line"], 4.2)
        return c

    def draw(self, pose, cx=960, cy=430, r=200):
        self.pose, self.cx, self.cy, self.r, self.log = pose, cx, cy, r, []
        for L in self.layers.values(): L.px[:] = 0
        P, yaw, ph, wind = PAL, pose["yaw"], pose["phase"], pose["hair_sway"]
        sw = lambda k, lag: wind * np.sin(ph * 2.1 - lag) * .06 + pose["hair_lag"] * (1 + k * .05)
        br = pose["breath"] * .025

        # ---- back hair (long, behind body): solid mass first, then strands drawn over it ----
        mass = [(x, y) for x, y in zip(np.cos(np.linspace(np.pi, 2 * np.pi, 24)) * 1.1, np.sin(np.linspace(np.pi, 2 * np.pi, 24)) * 1.1 - .2)]
        mass += [(1.2 + sw(8, 3) * .5, 1.2), (1.25 + sw(8, 4), 2.3), (-1.25 + sw(0, 4), 2.3), (-1.2 + sw(0, 3) * .5, 1.2)]
        self.fill("hair_back", mass, P["hair_sh"])
        for i, x in enumerate(np.linspace(-1.05, 1.05, 9)):
            side = np.sign(x) if x else 1
            self.hair_strand("hair_back", (x * .8, -.4), (x * 1.25, .4), (x * 1.3 + side * .08, 1.4),
                             (x * 1.15 + side * .12, 2.35 + .1 * np.cos(i * 1.7)), .55, sw(i, i * .4), shade=True)
        # ---- body: neck, shirt, jacket (breathing) ----
        neck = [(-.26, .55), (.26, .55), (.30, 1.55 + br), (-.30, 1.55 + br)]
        nm = self.fill("body", neck, P["skin"])
        self.fill("body", [(-.4, .5), (.4, .5), (.35, 1.05), (0, 1.15), (-.35, 1.05)], P["skin_sh"], clip=nm)
        self.line("body", [(-.26, .7, .6), (-.28, 1.2, 1), (-.30, 1.5, .6)], size=4.5)
        self.line("body", [(.26, .7, .6), (.28, 1.2, 1), (.30, 1.5, .6)], size=4.5)
        sy = 1.5 + br
        torso = [(-.42, sy - .05), (-1.25, sy + .25), (-1.75, sy + .7), (-2.1, 3.3), (2.1, 3.3), (1.75, sy + .7), (1.25, sy + .25), (.42, sy - .05)]
        tm = self.fill("body", torso, P["jacket"])
        self.fill("body", [(-2.2, sy + .5), (-1.2, sy + .55), (-1.0, 3.4), (-2.3, 3.4)], P["jacket_sh"], clip=tm)
        self.fill("body", [(.55, sy + .6), (2.3, sy + .4), (2.3, 3.4), (.8, 3.4)], P["jacket_sh"], clip=tm, op=.55)
        shirt = [(-.40, sy - .04), (.40, sy - .04), (.12, sy + .9), (0, sy + 1.05), (-.12, sy + .9)]
        smk = self.fill("body", shirt, P["shirt"])
        self.fill("body", [(-.4, sy - .04), (.4, sy - .04), (.3, sy + .18), (-.3, sy + .18)], P["shirt_sh"], clip=smk)
        for s in (-1, 1):  # collar lapels with orange trim
            lap = [(s * .40, sy - .06), (s * .15, sy + .95), (s * .32, sy + 1.0), (s * .78, sy + .1)]
            self.fill("body", lap, P["jacket"])
            self.line("body", [(s * .44, sy - .04, .6), (s * .26, sy + .5, 1), (s * .16, sy + .95, .6)], "round_pen", P["trim"], 7)
            self.line("body", np.column_stack([np.array(lap)[:, 0], np.array(lap)[:, 1], [.5, 1, 1, .5]]), size=5)
        self.line("body", [(-.42, sy - .05, .6), (-1.25, sy + .25, 1), (-1.75, sy + .7, 1), (-2.05, 3.3, .7)], "ink_pen", size=7)
        self.line("body", [(.42, sy - .05, .6), (1.25, sy + .25, 1), (1.75, sy + .7, 1), (2.05, 3.3, .7)], "ink_pen", size=7)
        for s in (-1, 1):  # fabric folds (inner detail lines thinner)
            self.line("body", [(s * 1.0, sy + .9, .3), (s * .95, sy + 1.4, 1), (s * 1.05, sy + 1.8, .3)], "g_pen", P["jacket_sh"], 3.5)
            self.line("body", [(s * 1.45, sy + .55, .3), (s * 1.3, sy + .9, .8), (s * 1.35, sy + 1.2, .2)], "g_pen", P["line"], 3)

        # ---- face ----
        face = [(-.90, -.35), (-.92, .05), (-.80, .45), (-.48, .80), (-.12, .98), (0, 1.0), (.12, .98), (.48, .80), (.80, .45), (.92, .05), (.90, -.35), (.6, -.9), (-.6, -.9)]
        fm = self.fill("face", face, P["skin"])
        for s in (-1, 1):  # ears
            ear = [(s * .88, .05), (s * 1.04, -.02), (s * 1.08, .22), (s * .95, .42), (s * .86, .38)]
            self.fill("face", ear, P["skin"]); self.fill("face", [(s * .92, .1), (s * 1.0, .12), (s * .96, .32)], P["skin_sh"])
            self.line("face", [(s * .88, .02, .4), (s * 1.05, -.02, 1), (s * 1.08, .22, 1), (s * .94, .43, .4)], size=4)
        self.fill("face", [(-1, -.9), (1, -.9), (1, -.02), (.5, -.12), (0, .02), (-.5, -.12), (-1, -.02)], P["skin_sh"], clip=fm)  # shadow cast by bangs
        self.fill("face", [(.45 - yaw * .5, .2), (1, .1), (1, .9), (.3, .95)], P["skin_sh"], clip=fm, op=.0 + max(0, -yaw) * .8)
        jaw = [(-.92, .02, .5), (-.80, .45, .9), (-.48, .80, 1), (-.12, .97, .8), (0, 1.0, .7), (.12, .97, .8), (.48, .80, 1), (.80, .45, .9), (.92, .02, .5)]
        self.line("face", jaw, "ink_pen", size=6.5)
        # blush (airbrush)
        for s in (-1, 1):
            q = self.T(np.array([[s * .45, .5]]))[0]
            self.line("face", np.array([[q[0] - 30, q[1]], [q[0] + 30, q[1]]]), "airbrush", P["blush"], 70 * pose["blush"] + 30, screen=True, op=.05)
            for k in range(3):
                self.line("face", [(s * .37 + k * .06 - .02, .52, .7), (s * .37 + k * .06 - .05, .58, .4)], "mech_pencil", P["skin_sh2"], 2.2)
        # eyes
        for s in (-1, 1): self.eye(s, pose)
        # brows
        bl = pose["brow"]
        for s in (-1, 1):
            self.line("face", [(s * .22, -.02 - bl * .05, .5), (s * .42, -.08 - bl * .08, 1), (s * .62, -.04 - bl * .06, .4)], "g_pen", P["hair_line"], 4.5)
        # nose & mouth
        self.line("face", [(.02, .42, .4), (-.01, .47, .9)], "g_pen", P["skin_sh2"], 3.5)
        mk = pose["mouth"]
        mouth = inbetween_strokes(MOUTH_KEYS[mk[0]], MOUTH_KEYS[mk[1]], mk[2])
        open_amt = (mk[1] == "a") * mk[2] + (mk[0] == "a") * (1 - mk[2])
        if open_amt > .05:
            poly = np.vstack([mouth["upper"][:, :2], mouth["lower"][::-1, :2]])
            mm = self.fill("face", poly, P["mouth"])
            self.fill("face", [(-.08, .74), (-.03, .67), (.03, .67), (.08, .74)], P["tongue"], clip=mm)
        self.line("face", mouth["upper"], "g_pen", size=4.2)
        self.line("face", mouth["lower"], "g_pen", P["mouth"] if open_amt < .05 else P["line"], 3.5)

        # ---- front hair: cap, angel ring, bangs, side locks ----
        cap = [(x, y) for x, y in zip(np.cos(np.linspace(np.pi * 1.02, np.pi * 1.98, 30)) * 1.08,
                                      np.sin(np.linspace(np.pi * 1.02, np.pi * 1.98, 30)) * 1.08 - .2)] + [(.98, -.25), (.5, -.55), (-.5, -.55), (-.98, -.25)]
        cm = self.fill("hair_front", cap, P["hair"])
        ring = [(x, y) for x, y in zip(np.cos(np.linspace(np.pi * 1.1, np.pi * 1.9, 20)) * .95, np.sin(np.linspace(np.pi * 1.1, np.pi * 1.9, 20)) * .95 - .02)]
        ring += [(x, y) for x, y in zip(np.cos(np.linspace(np.pi * 1.9, np.pi * 1.1, 20)) * .87, np.sin(np.linspace(np.pi * 1.9, np.pi * 1.1, 20)) * .87 - .02)]
        self.fill("hair_front", ring, P["hair_hl"], clip=cm, op=.85)
        arc = np.column_stack([np.cos(np.linspace(np.pi * 1.02, np.pi * 1.98, 30)) * 1.08, np.sin(np.linspace(np.pi * 1.02, np.pi * 1.98, 30)) * 1.08 - .2, np.r_[np.linspace(.5, 1, 15), np.linspace(1, .5, 15)]])
        self.line("hair_front", arc, "ink_pen", P["hair_line"], 7)
        bangs = [(-.95, -.55, -1.0, .28, .30), (-.72, -.72, -.70, .02, .34), (-.50, -.78, -.36, .10, .26), (-.25, -.80, -.20, -.04, .24),
                 (-.05, -.80, .06, .13, .30), (.20, -.80, .30, -.02, .22), (.45, -.77, .48, .10, .30), (.72, -.70, .74, .0, .30), (.95, -.55, 1.0, .26, .30)]
        for i, (rx, ry, tx, ty, w) in enumerate(bangs):
            self.hair_strand("hair_front", (rx, ry), (rx * 1.06, ry + .3), (tx * 1.04 + .06 * np.sin(i * 2.3), ty - .3), (tx + .05 * np.sin(i * 1.7), ty), w, sw(i, i * .3) * .35)
        for s in (-1, 1):  # side locks in front of ears
            self.hair_strand("hair_front", (s * .92, -.4), (s * 1.02, .2), (s * .98, .8), (s * 1.0 + .05 * s, 1.45), .26, sw(5, 1.3) * 1.2)
        # hair clip accessory (original: orange star clip)
        q = np.array([(.62 + .09 * np.cos(a), -.55 + .09 * np.sin(a)) if k % 2 == 0 else (.62 + .04 * np.cos(a), -.55 + .04 * np.sin(a))
                      for k, a in enumerate(np.linspace(-np.pi / 2, 3 * np.pi / 2, 11)[:-1])])
        self.fill("hair_front", q, P["trim"]); self.line("hair_front", np.vstack([q, q[:1]]), "round_pen", P["line"], 3)
        return [self.layers[n] for n in ("hair_back", "body", "face", "hair_front")]

    def eye(self, s, pose):
        P = PAL; o = np.clip(pose["blink"], 0, 1)  # openness
        ex, ey = s * .40, .26
        inner, outer = (ex - s * .17, ey + .02), (ex + s * .20, ey - .04)
        up_open = np.array([inner, (ex - s * .10, ey - .17), (ex + s * .08, ey - .19), outer])
        lo = np.array([(ex - s * .13, ey + .14), (ex, ey + .17), (ex + s * .14, ey + .12)])
        lo_lid = np.array([inner, (ex - s * .08, ey + .15), (ex + s * .08, ey + .15), (outer[0], outer[1] + .06)])
        up = lo_lid + (up_open - lo_lid) * o  # eyelid in-between (new curve each frame)
        upc = bez(*up, 20)
        if o > .12:
            white = np.vstack([upc, bez(*lo_lid, 20)[::-1]])
            wm = self.fill("face", white, P["white"])
            self.fill("face", np.vstack([upc, upc[::-1] + [0, .06]]), P["eye_sh"], clip=wm)
            look = pose["look"]; ic = np.array([ex + look * .05, ey + .03])
            th = np.linspace(0, 2 * np.pi, 40)
            iris = np.column_stack([ic[0] + .105 * np.cos(th), ic[1] + .15 * np.sin(th)])
            self.fill("face", iris, P["iris"], clip=wm)
            self.fill("face", np.column_stack([ic[0] + .105 * np.cos(th), ic[1] - .05 + .09 * np.sin(th)]), P["iris_dk"], clip=wm)
            self.fill("face", np.column_stack([ic[0] + .07 * np.cos(th), ic[1] + .08 + .05 * np.sin(th)]), P["iris_lt"], clip=wm, op=.9)
            self.fill("face", np.column_stack([ic[0] + .045 * np.cos(th), ic[1] + .01 + .07 * np.sin(th)]), P["pupil"], clip=wm)
            self.fill("face", np.column_stack([ic[0] - s * .035 + .035 * np.cos(th), ic[1] - .06 + .03 * np.sin(th)]), P["white"], clip=wm)
            self.fill("face", np.column_stack([ic[0] + s * .045 + .015 * np.cos(th), ic[1] + .07 + .012 * np.sin(th)]), P["white"], clip=wm, op=.9)
            self.line("face", np.column_stack([iris, np.full(40, .5)]), "mech_pencil", P["iris_dk"], 2)
            self.line("face", np.column_stack([lo, [.3, .8, .3]]), "g_pen", size=3.2)
        # upper lid + lashes (thick at outer corner)
        self.line("face", np.column_stack([upc, np.linspace(.5, 1, 20) ** .7]), "ink_pen", size=9)
        oc = upc[-1]
        for k, (dx, dy) in enumerate([(.07, -.05), (.08, .0), (.05, .04)]):
            self.line("face", [(oc[0], oc[1] - .005, 1), (oc[0] + s * dx, oc[1] + dy * (.4 + .6 * o) - .02, .2)], "g_pen", size=5)
        if o > .12: self.line("face", np.column_stack([up_open[:, 0], up_open[:, 1] - .05, [.2, .6, .6, .2]]) * [1, 1, 1] if o > .9 else np.zeros((0, 3)), "g_pen", size=2.5) if o > .9 else None
