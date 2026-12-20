import sys, os, json, shutil, subprocess, numpy as np; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from src.raster_engine.canvas import Layer, polygon_mask, composite, to_image
from src.brush_engine.brush import PRESETS, draw_stroke

def test_canvas():
    L = Layer(64, 32); assert L.px.shape == (32, 64, 4) and L.px.max() == 0

def test_brush_writes_pixels_and_pressure_varies_width():
    L = Layer(400, 100)
    draw_stroke(L, [(20, 50, .2), (200, 50, 1), (380, 50, .2)], PRESETS["g_pen"], size=12)
    a = L.alpha(); w_mid = (a[:, 200] > .5).sum(); w_end = (a[:, 40] > .5).sum()
    assert a.max() > .9 and w_mid > w_end, (w_mid, w_end)

def test_antialiased_edges():
    L = Layer(200, 200); draw_stroke(L, [(20, 20), (180, 170)], PRESETS["round_pen"], size=8)
    a = L.alpha(); assert ((a > .05) & (a < .95)).sum() > 50

def test_eraser():
    L = Layer(100, 100); m, x, y = polygon_mask(100, 100, [(0, 0), (100, 0), (100, 100), (0, 100)])
    L.over_mask(m, (255, 0, 0), x, y); draw_stroke(L, [(10, 50), (90, 50)], PRESETS["eraser"], size=20)
    assert L.alpha()[50, 50] < .05 and L.alpha()[5, 50] > .95

def test_fill_and_composite():
    L = Layer(50, 50); m, x, y = polygon_mask(50, 50, [(10, 10), (40, 10), (25, 40)]); L.over_mask(m, (0, 255, 0), x, y)
    img = np.asarray(to_image(composite([L], (0, 0, 0)))); assert img[20, 25, 1] > 250 and img[45, 5].sum() == 0

def test_render_resume_and_encode(tmp_path="/tmp/sakuga_test"):
    from src.animation_engine.timesheet import Timesheet
    from src.rendering_engine.render_queue import render
    shutil.rmtree(tmp_path, ignore_errors=True)
    ts = Timesheet(4); [ts.key(c, 0, 0) for c in ("yaw", "tilt", "look", "brow", "blush", "bob")]
    poses = ts.poses()
    render(poses[:2] + poses[2:], tmp_path, W=640, H=360, workers=2)
    os.remove(f"{tmp_path}/frames/f_00003.png")
    ck = json.load(open(f"{tmp_path}/checkpoint.json")); ck["done"].remove(3); json.dump(ck, open(f"{tmp_path}/checkpoint.json", "w"))
    stats = render(poses, tmp_path, W=640, H=360, workers=1)
    assert len(stats) == 1 and os.path.exists(f"{tmp_path}/frames/f_00003.png")   # resumed: only the missing frame redrawn
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "24", "-i", f"{tmp_path}/frames/f_%05d.png", "-pix_fmt", "yuv420p", f"{tmp_path}/t.mp4"], check=True)
    assert os.path.getsize(f"{tmp_path}/t.mp4") > 1000

if __name__ == "__main__":
    for k, v in list(globals().items()):
        if k.startswith("test_"): v(); print("PASS", k)
