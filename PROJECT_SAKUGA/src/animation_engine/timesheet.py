"""Timesheet: key poses on frames, eased in-betweens, anticipation/overshoot, overlapping action
(spring-driven hair lag), blinks with in-between lids and lip-sync mouth keys."""
import numpy as np
def ease_io(t): return t * t * (3 - 2 * t)
def ease_out_back(t, k=1.7): t -= 1; return 1 + t * t * ((k + 1) * t + k)

class Timesheet:
    def __init__(self, n, fps=24):
        self.n, self.fps, self.keys, self.blinks, self.mouth = n, fps, {}, [], []
    def key(self, ch, f, v, ease="io"): self.keys.setdefault(ch, []).append((f, v, ease)); return self
    def channel(self, ch, f):
        ks = sorted(self.keys[ch])
        if f <= ks[0][0]: return ks[0][1]
        for (fa, a, _), (fb, b, e) in zip(ks, ks[1:]):
            if fa <= f <= fb:
                t = (f - fa) / max(fb - fa, 1)
                return a + (b - a) * (ease_out_back(t) if e == "back" else ease_io(t) if e == "io" else t)
        return ks[-1][1]
    def blink_open(self, f):  # 1 open -> 0 closed; 2 close frames, 1 hold, 3 open frames (in-between lids)
        o = 1.0
        for b in self.blinks:
            d = f - b; o = min(o, {0: .55, 1: .1, 2: 0, 3: .25, 4: .65, 5: .9}.get(d, 1))
        return o
    def mouth_at(self, f):
        cur = ("closed", "closed", 0)
        for fa, fb, a, b in self.mouth:
            if fa <= f <= fb: return (a, b, ease_io((f - fa) / max(fb - fa, 1)))
            if f > fb: cur = (b, b, 0)
        return cur
    def poses(self):
        out, lag, vel, prev = [], 0., 0., self.channel("yaw", 0)
        for f in range(self.n):
            yaw = self.channel("yaw", f)
            # hair follow-through: damped spring dragged by head motion
            acc = -(yaw - prev) * 6 - lag * .35 - vel * .25; vel += acc; lag += vel; prev = yaw
            out.append(dict(yaw=yaw, tilt=self.channel("tilt", f), brow=self.channel("brow", f), look=self.channel("look", f),
                            blush=self.channel("blush", f), bob=self.channel("bob", f), blink=self.blink_open(f), mouth=self.mouth_at(f),
                            phase=f / self.fps, hair_sway=1.0, hair_lag=float(np.clip(lag, -.35, .35)),
                            breath=np.sin(2 * np.pi * f / (self.fps * 3.2))))
        return out
