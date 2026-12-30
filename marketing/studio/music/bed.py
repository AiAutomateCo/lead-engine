"""Lays a music track under a voice. Needs numpy and ffmpeg."""
import pathlib, subprocess, numpy as np

HERE = pathlib.Path(__file__).resolve().parent

def load(name, rate):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(HERE / name), "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float); return x / np.sqrt((x ** 2).mean())

def ramp(points, n, rate):
    """[(seconds, level), ...] as one smooth level for every sample."""
    t, v = zip(*sorted(points)); return np.interp(np.arange(n) / rate, t, v)

def radio(x, rate):
    """The same music, coming out of a small radio across the room."""
    f = np.fft.rfftfreq(len(x), 1 / rate); y = np.fft.irfft(np.fft.rfft(x) / np.sqrt((1 + (320 / np.maximum(f, 1)) ** 4) * (1 + (f / 2100) ** 4)), len(x)); return np.tanh(1.4 * y) / 1.4

def bed(name, seconds, rate, meet, full, talk, under=.42):
    """meet: (moment in the track, moment in the video) that must land together. full: [(seconds, 0 to 1)], from small radio to the full band.
    talk: 0 to 1 for every sample, where someone speaks. under: how much music is left while they do."""
    n = int(seconds * rate); x = load(name, rate); i = int((meet[0] - meet[1]) * rate); assert i >= 0, "The track has too little music before that moment"
    x = x[i:i + n]; x = np.pad(x, (0, n - len(x))); open_ = ramp(full, n, rate); smooth = int(.16 * rate)
    quiet = np.convolve(np.pad(talk, (0, max(0, n - len(talk))))[:n], np.ones(smooth) / smooth, "same")
    return (radio(x, rate) * np.sqrt(1 - open_) + x * np.sqrt(open_)) * (1 - (1 - under) * np.clip(quiet, 0, 1))
