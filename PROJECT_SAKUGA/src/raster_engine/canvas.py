"""RGBA raster layers (premultiplied float32) and compositing. No vector output anywhere:
every mark is written into pixel buffers by brush dabs or raster masks."""
import numpy as np
from PIL import Image, ImageDraw

class Layer:
    def __init__(self, w, h, name=""):
        self.w, self.h, self.name = w, h, name
        self.px = np.zeros((h, w, 4), np.float32)   # premultiplied RGB + A, 0..1

    def over_mask(self, mask, color, x0=0, y0=0, opacity=1.0):
        """Composite a colour through an alpha mask (patch at x0,y0)."""
        h, w = mask.shape
        xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, self.w), min(y0 + h, self.h)
        if xa >= xb or ya >= yb: return
        m = mask[ya - y0:yb - y0, xa - x0:xb - x0, None] * opacity
        dst = self.px[ya:yb, xa:xb]
        c = np.asarray(color, np.float32)[:3] / 255.0
        dst[..., :3] = c * m + dst[..., :3] * (1 - m)
        dst[..., 3:] = m + dst[..., 3:] * (1 - m)

    def erase_mask(self, mask, x0=0, y0=0, opacity=1.0):
        h, w = mask.shape
        xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, self.w), min(y0 + h, self.h)
        if xa >= xb or ya >= yb: return
        self.px[ya:yb, xa:xb] *= 1 - mask[ya - y0:yb - y0, xa - x0:xb - x0, None] * opacity

    def alpha(self):
        return self.px[..., 3]

def polygon_mask(w, h, pts, ss=3):
    """Anti-aliased raster polygon mask (supersampled scanline fill)."""
    pts = np.asarray(pts, np.float64)
    x0, y0 = np.floor(pts.min(0)).astype(int) - 2
    x1, y1 = np.ceil(pts.max(0)).astype(int) + 2
    x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, w), min(y1, h)
    if x1 <= x0 or y1 <= y0: return None, 0, 0
    im = Image.new("L", ((x1 - x0) * ss, (y1 - y0) * ss))
    ImageDraw.Draw(im).polygon([((x - x0) * ss, (y - y0) * ss) for x, y in pts], fill=255)
    im = im.resize((x1 - x0, y1 - y0), Image.BOX)
    return np.asarray(im, np.float32) / 255.0, x0, y0

def composite(layers, bg=(0, 0, 0)):
    h, w = layers[0].h, layers[0].w
    out = np.empty((h, w, 3), np.float32); out[:] = np.asarray(bg, np.float32) / 255
    for L in layers:
        a = L.px[..., 3:]
        out = L.px[..., :3] + out * (1 - a)
    return out

def to_image(rgb):
    return Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8))
