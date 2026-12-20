"""5-second / 120-frame acting test: Yuzuha looks away at the dusk sky, notices the camera,
turns with anticipation and overshoot, blinks, smiles and says "ne" while the wind moves her hair."""
import sys, subprocess, json, time; sys.path.insert(0, '.')
from src.animation_engine.timesheet import Timesheet
from src.rendering_engine.render_queue import render
from src.audio_engine.ambience import make
N = 120; ts = Timesheet(N)
ts.key("yaw", 0, -.45).key("yaw", 34, -.5).key("yaw", 40, -.55).key("yaw", 58, .02, "back").key("yaw", 120, 0)
ts.key("tilt", 0, -.06).key("tilt", 40, -.08).key("tilt", 60, .04).key("tilt", 90, .03).key("tilt", 120, 0)
ts.key("look", 0, -.8).key("look", 30, -.8).key("look", 38, .2).key("look", 60, 0).key("look", 120, 0)
ts.key("brow", 0, 0).key("brow", 36, .8).key("brow", 60, .4).key("brow", 120, .2)
ts.key("blush", 0, .4).key("blush", 70, .9).key("blush", 120, .9)
ts.key("bob", 0, 0).key("bob", 38, .8).key("bob", 50, -.3).key("bob", 64, 0).key("bob", 120, 0)
ts.blinks = [14, 34, 98]
ts.mouth = [(62, 68, "closed", "a"), (68, 76, "a", "smile"), (100, 106, "smile", "a"), (106, 114, "a", "smile")]
poses = ts.poses()
cams = [(-12 + 24 * f / N, 0) for f in range(N)]
t = time.time(); stats = render(poses, "output/test_5s", cams=cams)
make("output/test_5s/audio.wav", N / 24)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "24", "-i", "output/test_5s/frames/f_%05d.png", "-i", "output/test_5s/audio.wav",
                "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", "output/TEST_5s.mp4"], check=True)
if stats: json.dump({"frames": N, "wall_s": time.time() - t, "mean_s_per_frame_per_worker": sum(s for s, _ in stats) / len(stats),
           "mean_stroke_ops": sum(o for _, o in stats) / len(stats)}, open("reports/perf_test_5s.json", "w"), indent=1)
