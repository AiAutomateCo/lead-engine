"""Cuts the takes, adds the sounds and writes the finished soundtrack plus timeline.js for the picture."""
import numpy as np, json, pathlib, subprocess, sys, wave
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[4] / "studio/music"))
import sfx; from sfx import SR, filt, fade, room, norm; from bed import bed as song
NARR = sys.argv[1] if len(sys.argv) > 1 else "takes/narrator_spark_12"; OUT = sys.argv[2] if len(sys.argv) > 2 else ".."
def load(p, tempo=1.):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p + ".flac", "-af", f"atempo={tempo}", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(r, np.float32).astype(np.float64)
W = {k: json.load(open(f"{v}.json")) for k, v in dict(n=NARR, a="takes/ai_31", c="takes/caller_41").items()}
SRC = dict(n=load(NARR), a=load("takes/ai_31"), c=load("takes/caller_41"))
def quiet(x, t, lo, hi):
    """The quietest moment near t, so cuts never clip a word."""
    a, b = int(max(0, t - lo) * SR), int((t + hi) * SR); e = np.convolve(x[a:b] ** 2, np.ones(480) / 480, "same"); return (a + int(e[240:-240].argmin()) + 240) / SR if b - a > 1000 else t
def edge(x, t, limit, way):
    """Walks from inside a word to where the voice really starts or stops. Word times alone can be a quarter second off."""
    loud = np.abs(x).max() * .012; hop = .01; run = 0
    while (t - limit) * way < 0:
        i = int(t * SR); run = run + 1 if np.abs(x[max(0, i):i + int(hop * SR)]).max(initial=0) < loud else 0
        if run >= 7: return max(0., t - way * .04)
        t += way * hop
    return quiet(x, limit, .12, .12) if 0 < limit < len(x) / SR else limit
def tighten(y, ts, quiet_level, most=.30):
    """Shortens long pauses inside a line, so the reel keeps moving. The rhythm of the words stays as spoken."""
    hop = int(.01 * SR); q = [np.abs(y[i:i + hop]).max() < quiet_level for i in range(0, len(y), hop)] + [False]; out = []; at = 0; i = 0; moved = [0.] * len(ts)
    while i < len(q):
        j = i
        while q[j]: j += 1
        if (j - i) * .01 > most:
            a, b = int((i * .01 + most / 2) * SR), int((j * .01 - most / 2) * SR); out.append(fade(y[at:a], .004, .012)); at = b
            for n, t in enumerate(ts):
                if t * SR > a: moved[n] += (b - a) / SR
        i = j + 1
    return np.concatenate(out + [fade(y[at:], .012, .004)]), [t - m for t, m in zip(ts, moved)]
def clip(k, first, last, shown=None):
    """Words first..last of a take, with clean edges. Returns sound and word times from 0."""
    w = W[k][first:last + 1]; x = SRC[k]; before = W[k][first - 1][1] if first else 0.; after = W[k][last + 1][0] if last + 1 < len(W[k]) else len(x) / SR
    s = edge(x, w[0][0] + .08, max(0., before - .05), -1); e = edge(x, max(w[-1][1], w[-1][0] + .2) - .05, min(len(x) / SR, after + .05), 1)
    names = shown.split() if shown else [t for _, _, t in w]; ts = [max(0, a - s) for a, _, _ in w]
    if len(names) != len(w): ts = list(np.interp(np.linspace(0, len(w) - 1, len(names)), range(len(w)), ts))
    y, ts = tighten(x[int(s * SR):int(e * SR)], ts, np.abs(x).max() * .03)
    return fade(y, .006, .05), list(zip(ts, names)), len(y) / SR
mix = np.zeros(int(40 * SR)); lines = []; duck = np.zeros_like(mix); env = {}
def put(x, at, gain=1., pan=None):
    i = int(at * SR); mix[i:i + len(x)] += x * gain
def warm(x):
    """Close microphone: a little body, a little air, evened out."""
    low = filt(x, 60, 190); air = filt(x, 6500, 15000); y = filt(x, 65, None) + .30 * low + .18 * air
    e = np.sqrt(np.convolve(y ** 2, np.ones(1440) / 1440, "same")) + 1e-5; ref = np.percentile(e, 88); g = np.minimum(2.2, (ref / e) ** .32); g[e < ref * .05] = 1; return norm(np.tanh(1.3 * norm(y * g)) , .82)
def line_phone(x):
    """What a voice sounds like down a phone line."""
    y = filt(filt(x, 330, 3300), 330, 3300); y = np.tanh(2.6 * norm(y)); n = filt(np.random.default_rng(3).standard_normal(len(y)), 400, 3000) * .006; return norm(y + n, .62)
def say(who, k, first, last, at, text=None, speed=1.):
    x, ws, d = clip(k, first, last, text); ws = [(round(at + t, 3), w) for t, w in ws]
    y = warm(x) if k == "n" else line_phone(x)
    if k != "n": env.setdefault("voice", []).append((at, x))
    put(y, at, 1. if k == "n" else .95); i = int((at - .1) * SR); duck[i:i + len(y) + int(.2 * SR)] = 1
    lines.append(dict(who=who, start=round(at, 3), end=round(at + d, 3), words=ws)); return at + d

T = {}
T["dolly"] = 1.70                                     # when the camera starts to move
t = say("n", "n", 0, 7, .30, "You can't be in two basements at once.")
t = say("n", "n", 8, 13, max(2.60, t + .06), "So while you're fixing this furnace…")
say("n", "n", 14, 17, max(4.72, t + .10), "that one just quit.")
T["ring"] = 6.92
t = say("n", "n", 18, 22, 7.40, "And now your phone's ringing.")
T["call"] = max(9.05, round(t + .08, 2)); T["pickup"] = t = T["call"] + .9
t = say("ai", "a", 0, 7, t + .12, "Thanks for calling Maple Heating. What's going on?")
t = say("caller", "c", 0, 1, t + .12, "Hi, um…"); T["cold0"] = t - .05; t = say("caller", "c", 2, 5, t - .02, "our furnace just quit."); T["cold1"] = t + .05; t = say("caller", "c", 6, 9, t + .10, "It's freezing in here.")
T["flames"] = t + .05
t = say("ai", "a", 8, 9, t + .15, "Oh no."); t = say("ai", "a", 10, 18, t + .04, "I can have someone there tonight, at 10:30.")
T["yes"] = t + .02
t = say("caller", "c", 10, 11, t + .10, "Oh, yes."); t = say("caller", "c", 12, 13, t + .05, "Yes, please.")
T["text"] = t + .18
i0 = 23; assert len(W["n"]) == 53 and W["n"][i0][2].lower().startswith("that"), [w[2] for w in W["n"]]
t = say("n", "n", i0, i0 + 4, T["text"] + .25, "That's what our AI does."); T["ding"] = t + .02
t = say("n", "n", i0 + 5, i0 + 13, t + .30, "It books the job, and texts you the details.")
T["end"] = t + .22
t = say("n", "n", i0 + 14, i0 + 17, T["end"] + .12, "Hear it for yourself."); T["dial"] = t + .52                 # after the word "Call", so the tones never cover it
t = say("n", "n", i0 + 18, i0 + 23, t + .22, "Call, and pretend your heat's out.")
t = say("n", "n", i0 + 24, i0 + 29, t + .20, "The first two weeks are free.")
T["stop"] = round(t + 1.7, 2); n = int(T["stop"] * SR)

# ---- the world around the voices
def bed(x, a, b, gain, fi=.4, fo=.4):
    i, j = int(a * SR), int(min(b, T["stop"]) * SR); y = x[:j - i].copy(); k, m = int(fi * SR), int(fo * SR); y[:k] *= np.linspace(0, 1, k); y[-m:] *= np.linspace(1, 0, m); mix[i:j] += y * gain * (1 - .35 * duck[i:j])
wind = sfx.wind(40); fire = sfx.furnace(40); D = T["dolly"]
bed(wind, 0, D + 1.0, .55, .15, .9); bed(fire, D + .1, D + 3.4, .55, .8, .9); put(sfx.whoosh(1.2), D - .1, .55); put(sfx.whoosh(1.5), D + 2.25, .42)
put(room(sfx.die()), D + 3.30, .62); bed(wind, D + 3.3, T["ring"], .42, .9, .05)
bed(fire, T["ring"], T["call"], .42, .03, .03)
for at in (T["ring"] + .03, T["ring"] + 1.28): put(room(sfx.buzz(.55), .25, .2), at, .24)
put(room(sfx.ringtone(), .3, .22), T["ring"] + .05, .27)
bed(wind, T["call"], T["flames"], .5, .03, .03); put(sfx.ringback(.62), T["call"] + .08, .34)
bed(fire, T["flames"], T["yes"], .55, .03, .03); bed(wind, T["yes"], T["text"], .5, .03, .03)
bed(fire, T["text"], T["stop"], .38, .03, 1.2); put(room(sfx.buzz(.22), .2, .15), T["ding"], .24); put(room(sfx.message(), .3, .25), T["ding"] + .02, .42)
digits = "7082865133"; T["keys"] = [round(T["dial"] + .15 + i * .165 + (.12 if i > 2 else 0) + (.12 if i > 5 else 0), 3) for i in range(10)]
for d, at in zip(digits, T["keys"]): put(sfx.key(d), at, .085)
# music: the band plays until her furnace dies, stays out of the way on the phone call, and comes back in full on "That's what our AI does"
off = D + 3.32; drop = T["text"] + .25; lev = lambda x, *p: x * np.interp(np.arange(len(x)) / SR, *zip(*p)); TUNE = "downtown-boogie.mp3"      # 105 beats a minute; bars start at .06 + 2.2857 n
intro = lev(song(TUNE, 42, SR, (18.346, .04), [(0, 1), (off, 1), (off + .3, 0), (42, 0)], duck, .42), (0, 1), (off, 1), (off + .4, 0))
outro = lev(song(TUNE, 42, SR, (36.631, drop), [(0, 0), (drop - .04, 0), (drop + .02, 1), (42, 1)], duck, .42), (0, 0), (T["pickup"] + .2, 0), (T["pickup"] + 2.2, .5), (drop - .04, .5), (drop + .02, 1), (T["stop"] - 1.5, 1), (T["stop"] - .15, 0))
mix += (intro + outro)[:len(mix)] * .14
mix = mix[:n]; mix = np.tanh(mix / np.abs(mix).max() * 1.25) / np.tanh(1.25) * .89
with wave.open(f"{OUT}/mix.wav", "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix * 32767).astype(np.int16).tobytes())
e = np.zeros(int(T["stop"] * 24) + 2)
for at, x in env["voice"]:
    for i in range(int(len(x) / SR * 24) + 1):
        s = x[int(i / 24 * SR):int((i + 1) / 24 * SR)]
        if len(s): e[min(len(e) - 1, int(at * 24) + i)] = max(e[min(len(e) - 1, int(at * 24) + i)], float(np.sqrt((s ** 2).mean())))
e = (e / e.max()) ** .6
open(f"{OUT}/timeline.js", "w").write("window.T = " + json.dumps(dict({k: (round(v, 3) if isinstance(v, float) else v) for k, v in T.items()}, lines=lines, level=[round(float(v), 3) for v in e])) + ";\n")
for l in lines: print(f"{l['start']:6.2f}-{l['end']:6.2f} {l['who']:6s}", " ".join(w for _, w in l["words"]))
print({k: round(v, 2) for k, v in T.items() if not isinstance(v, list)})
