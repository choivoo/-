"""Original procedural audio: evening wind + distant chime motif (no external samples)."""
import numpy as np, wave
def make(path, dur, sr=44100, seed=1):
    rng = np.random.default_rng(seed); n = int(dur * sr); t = np.arange(n) / sr
    noise = rng.normal(0, 1, n); k = np.exp(-np.arange(400) / 60); k /= k.sum()
    wind = np.convolve(noise, k, "same") * (0.5 + 0.5 * np.sin(2 * np.pi * t / 4.3)) * .25
    mel = [(0.6, 659.3), (1.4, 783.99), (2.2, 987.8), (3.4, 880.0), (4.0, 783.99)]
    ch = np.zeros(n)
    for st, f in mel:
        i = int(st * sr); L = n - i; tt = np.arange(L) / sr
        ch[i:] += (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt * 2.2) * .18
    x = wind + ch; x = np.stack([x * .9 + np.roll(x, 300) * .1, x * .9 + np.roll(x, 500) * .1], 1)
    x /= np.abs(x).max() * 1.12
    w = wave.open(path, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
