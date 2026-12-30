"""The same microphone for him in every video. Both reels used to clean his voice in their own way, so the same man sounded different. Needs numpy."""
import numpy as np

def filt(x, rate, lo=None, hi=None):
    f = np.fft.rfftfreq(len(x), 1 / rate); g = np.ones_like(f)
    if lo: g *= 1 / (1 + (lo / np.maximum(f, 1e-3)) ** 6) ** .5
    if hi: g *= 1 / (1 + (f / hi) ** 6) ** .5
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))

def norm(x, peak): return x / (np.abs(x).max() + 1e-9) * peak

def close(x, rate):
    """Close microphone: a little body, a little air, evened out gently so it still breathes. Give it the whole take, before cutting it up."""
    n = int(.04 * rate); y = filt(x, rate, 70) + .22 * filt(x, rate, 70, 200) - .10 * filt(x, rate, 2600, 4200) + .12 * filt(x, rate, 7000, 15000)
    e = np.sqrt(np.convolve(y ** 2, np.ones(n) / n, "same")) + 1e-5; ref = np.percentile(e, 88); g = np.minimum(1.9, (ref / e) ** .26); g[e < ref * .05] = 1
    return norm(np.tanh(1.15 * norm(y * g, .9)), .82)
