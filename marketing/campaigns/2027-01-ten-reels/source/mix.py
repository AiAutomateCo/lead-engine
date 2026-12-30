"""Builds each reel's soundtrack and its timeline. python3 mix.py [reels...]   Needs numpy and ffmpeg. Writes ../../../private/reels/<reel>.wav and timeline/<reel>.js
The voices are our fixed cast (say.py), the song is ours, and every other sound comes from Two basements' sfx.py or is made here."""
import json, pathlib, subprocess, sys, wave, numpy as np
HERE = pathlib.Path(__file__).resolve().parent; TOP = HERE.parents[2]; STUDIO = TOP / "studio"; OUT = TOP / "private/reels"; OUT.mkdir(parents=True, exist_ok=True); (HERE / "timeline").mkdir(exist_ok=True)
sys.path[:0] = [str(TOP / "campaigns/2026-12-two-basements/reel/source"), str(STUDIO / "music"), str(STUDIO / "voices")]
import sfx as S; from sfx import SR, filt, fade, room, norm; from bed import bed; import mic
LINES = json.loads((HERE / "lines.json").read_text()); PICK = json.loads((HERE / "picks.json").read_text()) if (HERE / "picks.json").exists() else {}
import os; DUMMY = os.environ.get("DUMMY")      # DUMMY=1: silence in place of voices that aren't recorded yet
sec = lambda s: np.arange(int(s * SR)) / SR
def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).astype(float)
def phone(x):
    y = filt(filt(x, 330, 3300), 330, 3300); return norm(np.tanh(2.6 * norm(y)), .62)
def trim(x, words):
    e = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, "same")); on = np.flatnonzero(e > e.max() * .03); a, b = max(0, on[0] - int(.03 * SR)), min(len(x), on[-1] + int(.09 * SR))
    return fade(x[a:b], .008, .06), [[max(0, w[0] - a / SR), w[2]] for w in words]
def tick(n): x = sec(.05); y = filt(np.random.default_rng(n % 2).standard_normal(len(x)) * np.exp(-x * 220), 1800 if n % 2 else 1300, 7000); return norm(y, .5) + .12 * np.sin(2 * np.pi * (2300 if n % 2 else 1900) * x) * np.exp(-x * 90)
def beep(s=.42, f=1000): return fade(np.sin(2 * np.pi * f * sec(s)), .006, .02) * .3
def thud(k): x = sec(.22); r = np.random.default_rng(k); y = np.sin(2 * np.pi * (120 + 40 * r.random()) * x) * np.exp(-x * 32) + .7 * norm(filt(r.standard_normal(len(x)) * np.exp(-x * 120), 500, 5000), 1); return y * .5
def squeak(): x = sec(.3); f = 900 + 700 * np.sin(np.pi * x / .3); p = 2 * np.pi * np.cumsum(f) / SR; return fade((np.sin(p) + .5 * np.sin(2 * p) + .25 * np.sin(3 * p)) * np.sin(np.pi * x / .3), .01, .05) * .22
def rattle(s, seed=4):
    x = sec(s); r = np.random.default_rng(seed); y = np.zeros(len(x) + SR); at = 0.
    while at < s:
        c = sec(.09); f = r.choice([410, 640, 980, 1430]); v = (np.sin(2 * np.pi * f * c) * np.exp(-c * 45) + .6 * filt(r.standard_normal(len(c)) * np.exp(-c * 160), 700, 5000)) * r.uniform(.3, 1); i = int(at * SR); y[i:i + len(v)] += v; at += r.choice([.07, .07, .11, .19])
    return y[:len(x)] * .2 + S.furnace(s) * .8
def paper(s): x = sec(s); y = filt(np.random.default_rng(8).standard_normal(len(x)), 1500, 8000) * (.35 + .65 * (np.sin(2 * np.pi * 14 * x) > 0)); return fade(y / y.std() * .05, .02, .05)
def low(s=1.4): x = sec(s); return fade(np.sin(2 * np.pi * 52 * x * (1 - .12 * x)) * np.exp(-x * 2.6), .004, .2) * .7

class Reel:
    def __init__(r, name): r.name = name; r.mix = np.zeros(60 * SR); r.vox = np.zeros(60 * SR); r.duck = np.zeros(60 * SR); r.t = 0.; r.T = dict(lines=[], buzz=[], voice=[]); r.i = 0
    def put(r, x, at, g=1.): i = int(at * SR); r.mix[i:i + len(x)] += x * g
    def mark(r, k, gap=0.): r.t += gap; r.T[k] = round(r.t, 3); return r.t
    def speak(r, who, x, words, text, gap, on_phone=None):
        r.t += gap; at = r.t; on_phone = who != "boy" if on_phone is None else on_phone
        y = phone(x) if on_phone else room(x, .16, .055)[:len(x) + int(.1 * SR)]; r.vox[int(at * SR):int(at * SR) + len(y)] += y * (.95 if on_phone else 1); d = len(x) / SR; r.duck[max(0, int((at - .1) * SR)):int((at + d + .1) * SR)] = 1
        shown = text.split(); times = [w[0] for w in words]
        if len(shown) != len(times): times = list(np.interp(np.linspace(0, len(times) - 1, len(shown)), range(len(times)), times))
        r.T["lines"].append(dict(who=who, start=round(at, 3), end=round(at + d, 3), words=[[round(at + a, 3), w] for a, w in zip(times, shown)])); r.t = at + d; return at
    def say(r, gap=.3, shown=None, on_phone=None):
        who, text = LINES[r.name][r.i]
        if DUMMY and not list((HERE / "voice").glob(f"{r.name}_{r.i}_*.json")):
            r.i += 1; n = len(text.split()); d = .15 + len(text) / 15; return r.speak(who, np.zeros(int(d * SR)) + 1e-6, [[d * k / n, 0, w] for k, w in enumerate(text.split())], shown or text, gap, on_phone)
        best = PICK.get(f"{r.name}_{r.i}")
        fs = sorted((HERE / "voice").glob(f"{r.name}_{r.i}_*.json"), key=lambda f: (-json.loads(f.read_text())["score"], json.loads(f.read_text())["secs"])); f = (HERE / "voice" / f"{r.name}_{r.i}_{best}.json") if best else fs[0]; r.i += 1
        x = load(f.with_suffix(".flac")); x = mic.close(x, SR) if who == "boy" else norm(x, .8); x, w = trim(x, json.loads(f.read_text())["words"]); return r.speak(who, x, w, shown or text, gap, on_phone)
    def cast(r, who, a, b, text, gap):
        """Words a..b of a saved cast recording, so the example call is the same one as in Two basements."""
        W = json.loads((STUDIO / f"voices/{who}.json").read_text()); x = load(STUDIO / f"voices/{who}.flac"); x = mic.close(x, SR) if who == "boy" else x
        s = max(0, (W[a - 1][1] + W[a][0]) / 2 if a else 0); e = (W[b][1] + W[b + 1][0]) / 2 + .02 if b + 1 < len(W) else len(x) / SR
        x, w = trim(x[int(s * SR):int(e * SR)], [[q[0] - s, q[1] - s, q[2]] for q in W[a:b + 1]]); return r.speak(who, x, w, text, gap)
    def ring(r, a, b, g=.5, on=.85, off=.45, tone=True):
        at = a
        while at < b - .1:
            e = min(at + on, b); r.T["buzz"].append([round(at, 3), round(e, 3)]); r.put(S.buzz(max(.1, e - at)), at, g * .8); at += on + off
        if tone:
            at = a
            while at < b - .05: x = S.ringtone(1.3); n = int((b - at) * SR); x = fade(x[:n], .001, .03) if n < len(x) else x; r.put(x, at, g * .55); at += 2.6
    def finish(r, stop, drop, radio=.8, gain=.14, tone=.03):
        r.T["stop"] = round(stop * 30) / 30; n = int(r.T["stop"] * SR); mix, vox, duck = r.mix[:n], r.vox[:n], r.duck[:n]; sm = np.convolve(duck, np.ones(4800) / 4800, "same"); mix = mix * (1 - .55 * sm)
        air = filt(np.cumsum(np.random.default_rng(2).standard_normal(n)), 60, 400); mix = mix + air / air.std() * tone + vox
        song = bed("gotta-keep-on-movin.mp3", r.T["stop"], SR, (34.959, drop), [(0, 0), (drop - .03, 0), (drop + .03, 1), (99, 1)], duck, .42) * gain; song *= np.interp(np.arange(n) / SR, [0, .3, drop - .03, drop + .03, r.T["stop"] - 1.2, r.T["stop"] - .1], [0, radio, radio, 1, 1, 0])
        for a, b in r.T.pop("hush", []): song *= 1 - np.interp(np.arange(n) / SR, [a - .06, a, b, b + .05], [0, 1, 1, 0])
        y = mix + song[:n]; y[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR)); y = np.tanh(y / np.abs(y).max() * 1.3) / np.tanh(1.3) * .89
        with wave.open(str(OUT / f"{r.name}.wav"), "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
        (HERE / "timeline" / f"{r.name}.js").write_text("window.T = " + json.dumps(r.T) + ";\n"); print(f"{r.name}: {r.T['stop']:.1f}s", {k: v for k, v in r.T.items() if isinstance(v, float)})
    def tag(r, gap=.25, hold=2.6): r.mark("tag", gap); return r.t + hold
    def end(r, gap=.3):
        r.mark("end", gap); W = json.loads((STUDIO / "voices/boy.json").read_text()); r.cast("boy", 20, len(W) - 1, "Don't believe me? Call it. Pretend your heat's out.", .1); return max(r.t + 1., r.T["end"] + 4.8)

def r01(r):
    r.t = 2.3; r.say(0); r.say(.55); r.mark("quiet", .35); r.ring(0, r.t); r.T["hush"] = [[r.t, r.t + 1.0]]; r.mark("missed", .12); r.put(beep(.16, 520), r.t); r.say(.85); r.say(.45); r.mark("fired", .12); r.put(squeak(), r.t + .12); r.put(thud(3), r.t, .8); return r.finish(r.tag(1.0, 2.7), r.T["fired"])
def r02(r):
    cuts = [3.0, 5.0, 7.0, 9.0]; r.T["cuts"] = cuts; r.ring(.2, 6.95, .3); r.put(S.buzz(.9), 6.95, .0); hum = sec(11.6); r.put(np.sin(2 * np.pi * 60 * hum) * .02 + np.sin(2 * np.pi * 120 * hum) * .012, 0)
    for k, c in enumerate(cuts): x = sec(.16); r.put(fade(filt(np.random.default_rng(k).standard_normal(len(x)), 900, 7000), .004, .05) * .12, c - .04)
    r.put(low(1.5), 7.0, .8); r.put(thud(3), 8.86, 1.1); r.put(squeak(), 8.62, .7); r.T["hush"] = [[0, 11.6]]; r.t = 10.0; r.say(0); r.t = max(r.t, 11.6); return r.finish(r.tag(.15, 2.9), 11.75, tone=.05)
def r03(r):
    r.put(rattle(4), 0, .8); r.t = 1.1
    r.say(0); r.mark("q1", .22); r.say(0); r.mark("a1", .2); r.say(.15); r.mark("q2", .3); r.say(0); r.mark("a2", .75); r.T["hush"] = [[r.T["a2"] - .7, r.t + 1.2]]; r.say(0); r.put(low(), r.t, .5); r.mark("book", .85); r.say(0); r.mark("ding", .2); r.put(S.message(), r.t, .6)
    e = r.t; r.put(rattle(e - 4), 4, .14); return r.finish(r.tag(.55, 2.7), r.T["book"])
def r04(r):
    five = 6.6; r.T["five"] = five
    for n in range(7): r.put(tick(n), five - 6 + n, .9 + .1 * n)
    r.t = 2.2; r.say(0); r.t = five; r.say(.35); r.mark("ring", -.08); r.ring(r.t, r.t + 2.3, .75); r.T["hush"] = [[0, r.t]]; r.t += 1.0; r.mark("cut"); r.t = r.T["ring"] + 2.3; r.mark("pick"); r.say(.2); r.mark("ding", .25); r.put(S.message(), r.t, .6); return r.finish(r.tag(1.2, 2.5), r.T["pick"], tone=.045)
def r05(r):
    drops = [1.15, 1.9, 2.5, 3.0, 3.4, 3.75, 4.05, 4.3, 4.5, 4.7, 4.88, 5.05, 5.2, 5.35, 5.5, 5.64, 5.78, 5.92]; r.T["drops"] = drops; r.ring(.0, 1.1, .3)
    for k, d in enumerate(drops):
        r.put(thud(k), d + .36, .8)
        for a in np.arange(d + .5, 7.6, 1.2 + .07 * (k % 4)): r.put(S.buzz(.6), a, .16)
        if k % 3 == 0:
            for a in np.arange(d + .45, 7.4, 2.1): r.put(S.ringtone(1.3) if k % 2 else np.interp(np.arange(int(1.6 * SR)) * 1.12, np.arange(int(2.1 * SR)), S.ringtone(1.3)), a, .17)
    n = int(7.7 * SR); r.t = 2.6; r.say(0); r.t = max(r.t + .5, 5.3); r.say(0); r.t = 7.7; r.mix[n:] = 0; r.mix[n - 400:n] *= np.linspace(1, 0, 400); r.mark("pick"); r.say(.55); return r.finish(r.tag(.7, 2.6), r.T["pick"], radio=.5)
def r06(r):
    r.t = 2.35; r.say(0); r.say(.3); r.mark("pick", .35); r.ring(0, r.t, .5); r.say(.15); r.mark("ding", .25); r.put(S.message(), r.t, .6); return r.finish(r.tag(.9, 2.6), r.T["pick"])
def r07(r):
    r.ring(0, 1.5, .5); r.mark("vm", 1.5); r.put(beep(.5), r.t + .35); r.t = 2.5; r.say(0); r.mark("hang", .1); r.put(thud(2), r.t + .45); r.say(.1); r.mark("next"); r.ring(r.t - .7, r.t + .9, .45); r.t += .9; r.mark("vm2"); r.put(beep(.25), r.t); r.mark("hang2", .3); r.put(thud(5), r.t + .45); r.mark("third", .35); r.ring(r.t, r.t + .8, .4); r.t += .8; r.mark("pick"); r.say(.1); r.mark("back", .3); r.say(.15); r.mark("ding", -.55); r.put(S.message(), r.t, .6); return r.finish(r.tag(1.5, 2.5), r.T["pick"])
def r08(r):
    r.ring(0, 1.7, .4); r.mark("vm", 1.7); r.say(.05, on_phone=True); r.mark("beep", .12); r.put(beep(.5), r.t); r.say(.75); r.mark("gone", .15); r.put(beep(.12, 480), r.t); r.put(beep(.12, 480), r.t + .22)
    r.T["hush"] = [[r.t, r.t + .8]]; r.mark("two", .8); r.ring(r.t, r.t + 1.0, .4); r.mark("pick", 1.0)
    r.cast("girl", 0, 4, "Thanks for calling Maple Heating.", .1); r.cast("girl", 5, 7, "What's going on?", .12); r.cast("caller", 0, 5, "Hi, um... our furnace just quit.", .2); r.cast("girl", 8, 9, "Oh no.", .2); r.cast("girl", 10, 18, "I can have someone there tonight, at 10:30.", .08); r.cast("caller", 10, 13, "Oh, yes. Yes, please.", .2)
    r.mark("ding", .25); r.put(S.message(), r.t, .6); r.t += 1.3; return r.finish(r.end(), r.T["pick"], radio=.6)
def r09(r):
    r.t = 2.6; r.say(0, "It's in the rules for Google's Local Services Ads."); r.say(.3); r.mark("twenty", -.55); r.ring(0, r.t + .5, .42); r.t += .55; r.mark("print", .1); r.put(paper(1.5), r.t, 1); r.put(S.message(), r.t + 1.5, .3); r.say(.35); r.mark("ai", .7); r.say(0); return r.finish(r.tag(.6, 2.7), r.T["print"])
def r10(r):
    r.t = 2.0; r.ring(.3, 1.9, .4)
    for k in range(3): r.mark(f"c{k}", .55 if k else 0); r.ring(r.t, r.t + .85, .5, tone=False); r.say(.12)
    r.mark("one", .5); r.T["hush"] = [[r.t, r.t + 1.2]]; r.say(.1); r.mark("ai", .5)
    for k in range(3): r.mark(f"d{k}", .1 if not k else .55); r.put(S.message(), r.t, .55)
    r.put(S.wind(20), 0, .5); r.t += 1.9; return r.finish(r.end(), r.T["ai"], radio=.45)
if __name__ == "__main__":
    for name in LINES:
        if len(sys.argv) < 2 or name in sys.argv[1:]:
            try: globals()["r" + name[:2]](Reel(name))
            except IndexError: print(name, "waiting for voices")
