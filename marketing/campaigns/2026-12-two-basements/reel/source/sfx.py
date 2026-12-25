"""Every sound except the voices, made from scratch: no licences to worry about."""
import numpy as np, wave, sys
SR = 48000; rng = np.random.default_rng(7)
def t(s): return np.arange(int(s * SR)) / SR
def filt(x, lo=None, hi=None, soft=.15):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if lo: g *= 1 / (1 + (lo / np.maximum(f, 1e-3)) ** 6) ** .5
    if hi: g *= 1 / (1 + (f / hi) ** 6) ** .5
    return np.fft.irfft(X * g, len(x))
def noise(s): return rng.standard_normal(int(s * SR))
def norm(x, peak=.9): return x / (np.abs(x).max() + 1e-9) * peak
def fade(x, a=.01, b=.05):
    n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def room(x, size=.35, wet=.25):
    """A small concrete basement."""
    n = int(size * SR); ir = noise(size) * np.exp(-np.arange(n) / SR * 11); ir = filt(ir, 180, 4200); ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L); return np.pad(x, (0, n)) + wet * y
def buzz(s=.42):
    """A phone vibrating on wood: a 155 Hz motor rattling against the stool."""
    x = t(s); m = np.sign(np.sin(2 * np.pi * 155 * x)) * .3 + np.sin(2 * np.pi * 155 * x) + .5 * np.sin(2 * np.pi * 310 * x + .4)
    r = filt(noise(s), 700, 3800) * (np.maximum(0, np.sin(2 * np.pi * 155 * x)) ** 5) * 1.1
    return fade(filt(m, 90, 2600) * .7 + r * .5, .02, .06)
def ringtone(s=1.5):
    """Our own ringtone: a soft wooden marimba figure."""
    out = np.zeros(int((s + .8) * SR))
    for k, (at, n) in enumerate([(0, 76), (.14, 83), (.28, 88), (.42, 83), (.70, 81), (.84, 88), (.98, 93)]):
        f = 440 * 2 ** ((n - 69) / 12); x = t(.7); v = (np.sin(2 * np.pi * f * x) * np.exp(-x * 9) + .35 * np.sin(2 * np.pi * f * 3.93 * x) * np.exp(-x * 26) + .1 * noise(.7) * np.exp(-x * 240))
        i = int(at * SR); out[i:i + len(v)] += v * (.8 + .2 * (k % 3 == 2))
    return filt(out, 250, 7000)
def furnace(s):
    x = t(s); b = filt(np.cumsum(noise(s)) * .02 - 0, 45, 420); b = b / b.std(); hiss = filt(noise(s), 500, 2400); hiss /= hiss.std()
    return (b * (.8 + .2 * np.sin(2 * np.pi * .7 * x)) + .22 * hiss + .5 * np.sin(2 * np.pi * 60 * x) * .6) * .12
def wind(s):
    x = t(s); n = noise(s); a = filt(n, 180, 520); b = filt(n, 500, 1100); m = .5 + .5 * np.sin(2 * np.pi * .13 * x + 1) * np.sin(2 * np.pi * .31 * x); return (a / a.std() * .7 + b / b.std() * .25 * m) * (.5 + .6 * m) * .1
def die(s=1.3):
    """Burners going out: the roar stutters, a valve clunks, then hot metal ticks."""
    x = t(s); y = furnace(s) * 2.2; g = np.where(x < .5, (1 - x / .5) * (.5 + .7 * np.sin(x * 34) ** 2), 0); y = y * g
    c = filt(noise(.25) * np.exp(-t(.25) * 40), 90, 900); c = c / np.abs(c).max() + .8 * np.sin(2 * np.pi * 92 * t(.25)) * np.exp(-t(.25) * 26); i = int(.5 * SR); y[i:i + len(c)] += c * .75
    for at in (.82, 1.02, 1.17):
        k = filt(noise(.03) * np.exp(-t(.03) * 260), 2200, 6500); k = k / np.abs(k).max() * .16; j = int(at * SR); y[j:j + len(k)] += k
    return y
def whoosh(s=1.1):
    x = t(s); e = np.sin(np.pi * np.clip(x / s, 0, 1)) ** 2.4; a = filt(noise(s), 120, 700); b = filt(noise(s), 700, 2600); return (a / a.std() + .35 * b / b.std() * e) * e * .16
def message():
    out = np.zeros(int(.7 * SR))
    for at, f in ((0, 1046.5), (.11, 1568)):
        x = t(.5); v = np.sin(2 * np.pi * f * x) * np.exp(-x * 11) + .25 * np.sin(2 * np.pi * f * 2 * x) * np.exp(-x * 20); i = int(at * SR); out[i:i + len(v)] += v
    return out * .5
def key(k):
    """The two tones a keypad really makes for each digit."""
    lo, hi = {"1": (697, 1209), "2": (697, 1336), "3": (697, 1477), "4": (770, 1209), "5": (770, 1336), "6": (770, 1477), "7": (852, 1209), "8": (852, 1336), "9": (852, 1477), "0": (941, 1336)}[k]
    x = t(.095); return fade(np.sin(2 * np.pi * lo * x) + np.sin(2 * np.pi * hi * x), .004, .02) * .3
def ringback(s=.9): x = t(s); return fade(np.sin(2 * np.pi * 440 * x) + np.sin(2 * np.pi * 480 * x), .02, .04) * .3
def pad(s, notes, lo=0):
    """A quiet warm chord underneath, so the scene isn't dry."""
    x = t(s); y = np.zeros_like(x)
    for n in notes:
        f = 440 * 2 ** ((n - 69) / 12)
        for d in (-.11, .07, .13): y += np.sin(2 * np.pi * f * (1 + d / 100) * x + rng.random() * 6) + .3 * np.sin(4 * np.pi * f * (1 + d / 100) * x + rng.random() * 6)
    return filt(y, 60, 900) / len(notes) * .10
