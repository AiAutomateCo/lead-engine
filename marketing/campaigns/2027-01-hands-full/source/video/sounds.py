"""The sounds only this video needs. All made from scratch, so there are no licences to worry about.
The building blocks (noise, filters, room, buzz, message) come from Two basements."""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[3] / "2026-12-two-basements/reel/source"))
import numpy as np
from sfx import SR, t, filt, noise, norm, fade, room, message

def floor_buzz(s, seed=1):
    """A phone vibrating face up on concrete: a low motor hum, and the hard case chattering against the floor."""
    x = t(s); r = np.random.default_rng(seed); wob = 1 + .012 * np.sin(2 * np.pi * 5.3 * x + seed); ph = 2 * np.pi * 158 * np.cumsum(wob) / SR
    hum = np.sin(ph) + .55 * np.sin(2 * ph + .4) + .32 * np.sin(3 * ph + 1.1) + .16 * np.sin(5 * ph)
    hits = np.zeros(len(x)); at = 0.
    while at < s:                                                     # each turn of the motor taps the floor, never twice the same
        i = int(at * SR); n = min(int(.0045 * SR), len(x) - i); hits[i:i + n] += r.standard_normal(n) * np.exp(-np.arange(n) / SR * 900) * r.uniform(.35, 1.)
        at += (1 / 158) * r.choice([1, 1, 1, 2]) * r.uniform(.97, 1.03)
    hits = filt(hits, 900, 5200); hits /= np.abs(hits).max(); swell = .72 + .28 * np.sin(2 * np.pi * 3.1 * x + seed * 1.7)
    return fade(filt(hum, 110, 2400) * .34 + hits * .62 * swell, .012, .05)

def tap(f=2150, s=.5, hard=1.):
    """A wrench touching a steel cabinet: a click, then a few thin ringing tones."""
    x = t(s); y = filt(noise(s) * np.exp(-x * 420), 1200, 9000); y = y / np.abs(y).max() * .8 * hard
    for k, (m, a, d) in enumerate([(1, .5, 15), (1.71, .34, 22), (2.43, .22, 30), (.31, .5, 26), (3.62, .1, 45)]): y += a * np.sin(2 * np.pi * f * m * x + k) * np.exp(-x * d)
    return fade(y, .0006, .1) * .6

def ratchet(n=7, gap=.052, seed=3):
    """A ratchet handle swinging back: small even clicks, speeding up a little."""
    r = np.random.default_rng(seed); y = np.zeros(int((n * gap + .3) * SR)); at = 0.
    for k in range(n):
        x = t(.03); c = filt(r.standard_normal(len(x)) * np.exp(-x * 330), 1700, 8500); c = c / np.abs(c).max() * r.uniform(.6, 1.) + .25 * np.sin(2 * np.pi * 3100 * x) * np.exp(-x * 190)
        i = int(at * SR); y[i:i + len(c)] += c; at += gap * r.uniform(.9, 1.08) * (1 - .03 * k)
    return y * .5

def basement(s):
    """Room tone in the daytime: air, a far-off hum, nothing you'd notice until it's gone."""
    x = t(s); a = filt(np.cumsum(noise(s)), 60, 300); a /= a.std(); b = filt(noise(s), 300, 1800); b /= b.std()
    return (a * .55 + b * .16 * (1 + .2 * np.sin(2 * np.pi * .21 * x)) + .10 * np.sin(2 * np.pi * 120 * x) + .05 * np.sin(2 * np.pi * 180 * x)) * .05

def cloth(s=.45, seed=5):
    """A sleeve moving."""
    r = np.random.default_rng(seed); x = t(s); y = filt(r.standard_normal(len(x)), 500, 3600); return y / y.std() * np.sin(np.pi * x / s) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 9 * x)) * .05
