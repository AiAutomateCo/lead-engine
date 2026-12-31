"""Builds each reel's sound and timeline. python3 mix.py [reels...]
The voice and small sounds come from the earlier reels' mix.py. The music is one played piece per story, and it follows the scene: it stops on the joke and comes back for the ending."""
import json, pathlib, sys, wave, numpy as np, importlib.util
HERE = pathlib.Path(__file__).resolve().parent; names, sys.argv = sys.argv[1:], sys.argv[:1]; K = HERE.parents[1] / "2027-01-ten-reels/source"; sys.path.insert(0, str(K))
spec = importlib.util.spec_from_file_location("kitmix", K / "mix.py"); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
M.HERE = HERE; M.LINES = json.loads((HERE / "lines.json").read_text()); S, SR, sec, fade, filt, norm = M.S, M.SR, M.sec, M.fade, M.filt, M.norm; rng = np.random.default_rng
CACHE = {}
def track(n):
    if n not in CACHE: x = M.load(HERE / f"music/{n}.mp3"); e = np.sqrt(np.convolve(x ** 2, np.ones(4800) / 4800, "same")); CACHE[n] = x / np.percentile(e, 80) * .13
    return CACHE[n]
def pop(k=0): x = sec(.09); return np.sin(2 * np.pi * (360 + 55 * (k % 9)) * x * (1 + 2.2 * x)) * np.exp(-x * 55) * .4
def bell(f=2093, d=5): x = sec(1.2); return sum(np.sin(2 * np.pi * f * m * x) * np.exp(-x * d * m ** .7) * g for m, g in ((1, .5), (2.76, .25), (5.4, .12))) * .5
def snore(): x = sec(1.5); u = x / 1.5; n = filt(rng(4).standard_normal(len(x)), 90, 700); a = n / n.std() * np.where(u < .5, np.sin(np.pi * u * 2) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 27 * x))), 0); w = np.sin(2 * np.pi * np.cumsum(900 - 500 * np.clip((u - .55) * 2.2, 0, 1)) / SR) * np.where(u > .55, np.sin(np.pi * np.clip((u - .55) / .45, 0, 1)), 0); return a * .09 + w * .05
def water(s): x = sec(s); y = filt(rng(5).standard_normal(len(x)), 1200, 9000); return fade(y / y.std() * .05, .02, .04)
def crack(): x = sec(.7); r = rng(11); y = np.zeros(len(x)); [y.__setitem__(slice(i, i + 1600), y[i:i + 1600] + filt(r.standard_normal(1600) * np.exp(-np.arange(1600) / 160), 1500, 12000)) for i in (r.random(16) ** 1.8 * (len(x) - 1700)).astype(int)]; return norm(y, .6)
def trumpet(s=1.3):                                            # the mammoth
    x = sec(s); u = x / s; f = 190 + 260 * np.sin(np.pi * np.clip(u * 1.1, 0, 1)) + 14 * np.sin(2 * np.pi * 23 * x); p = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(p * m) / m ** .7 for m in range(1, 12)); y = np.tanh(y * 1.2 + .5 * rng(3).standard_normal(len(x))); return fade(filt(y, 250, 4200), .06, .3) * .3
def organ(notes, beat=.5):
    y = np.zeros(int((sum(n[1] for n in notes) * beat + .5) * SR)); at = 0
    for ch, b in notes:
        x = sec(b * beat * .96); v = sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * h * x) * g for m in ch for h, g in ((1, .5), (2, .35), (4, .2), (.5, .25))); v = fade(v, .02, .06) * .06; i = int(at * SR); y[i:i + len(v)] += v; at += b * beat
    return M.room(y, .5, .3)
def chatter(s, seed=2): x = sec(s); y = sum(filt(rng(seed + k).standard_normal(len(x)), 260 + 90 * k, 620 + 260 * k) * (.5 + .5 * np.sin(2 * np.pi * (2.3 + .7 * k) * x + k)) for k in range(5)); return fade(y / y.std() * .035, .2, .1)
def cup(): return bell(3300, 22) * .4

class Reel(M.Reel):
    def __init__(r, n): super().__init__(n); r.cues = []; r.bus = np.zeros(60 * SR)
    def talk(r, gap, shown=None): return r.say(gap, shown)
    def last(r): return r.T["lines"][-1]
    def cue(r, name, off, a, b, g=1., fin=.01, fout=.06, tinny=False, slow=None, hit=False):
        """Plays the piece from its second `off`, between a and b. slow=(from, to): the tape winds down between those moments."""
        x = track(name); n = int((b - a) * SR); pos = np.arange(n) / SR
        if slow: q = np.clip((a + pos - slow[0]) / (slow[1] - slow[0]), 0, 1); pos = np.cumsum(1 - .92 * q ** 1.4) / SR
        y = np.interp((off + pos) * SR, np.arange(len(x)), x)
        if tinny: y = filt(filt(y, 420, 2900), 420, 2900) * 1.5
        r.bus[int(a * SR):int(a * SR) + n] += fade(y, fin, fout) * g
    def book(r, gap=.12): r.mark("book", gap); return r.t
    def ding(r, back): r.T["ding"] = round(r.t - back, 3); r.put(S.message(), r.t - back, .55)
    def close(r, hold):
        r.T["stop"] = round((r.t + hold) * 30) / 30; n = int(r.T["stop"] * SR); mix, vox, duck, bus = r.mix[:n], r.vox[:n], r.duck[:n], r.bus[:n]; sm = np.convolve(duck, np.ones(7200) / 7200, "same")
        air = filt(np.cumsum(rng(2).standard_normal(n)), 60, 400); y = mix * (1 - .5 * sm) + bus * (1 - .42 * sm) + vox + air / air.std() * .006; y[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR)); y = np.tanh(y / np.abs(y).max() * 1.25) / np.tanh(1.25) * .89
        with wave.open(str(M.OUT / f"{r.name}.wav"), "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
        (HERE / "timeline" / f"{r.name}.js").write_text("window.T = " + json.dumps(r.T) + ";\n"); print(f"{r.name}: {r.T['stop']:.1f}s", {k: v for k, v in r.T.items() if isinstance(v, float)})

def r01(r):
    r.t = .05; r.talk(0, "This is *Gary. He's your *voicemail."); r.mark("in", .1); r.put(bell(), r.t, .5); r.put(S.wind(2.4), r.t, .5); r.talk(.12, "A customer walks in. *Her *heat's *out."); r.mark("eye", .15); r.talk(.05, "Gary looks her *dead *in *the *eye, and goes,")
    r.mark("beep", .55); r.put(M.beep(.62), r.t, 1.1); r.cue("mischief", .48, 0, r.t - .5); L = LINES_i(r); r.t += .1; r.talk(0, "*Beep."); r.t = r.T["beep"] + 1.45; r.mark("sleep"); r.put(M.thud(3), r.t + .5, .9); r.talk(.05, "Then he goes *back *to *sleep."); r.put(snore(), r.t - .2, .9); r.mark("fired", .75); r.cue("mischief", 16.48, r.t - .05, 60)
    r.put(M.thud(5), r.t + .1, .8); r.talk(.08, "You'd *fire Gary *by *lunch."); r.book(.28); r.put(pop(4), r.t, .8); r.talk(.02, "So *our *AI *picks *up, and *books *the *job."); r.ding(.7); r.mark("night", .35); r.talk(.1, "Sleep tight, *Gary."); r.put(snore(), r.t + .05, .9); r.T["title"] = ["If your voicemail was a real person", r.T["in"] - .05]; r.close(1.5)
def LINES_i(r): return r.i
def r02(r):
    r.t = .05; r.talk(0, "Your phone can *see *you."); r.mark("day", .18); r.cue("bayou", .39, 0, 60, 1); r.talk(.1, "All day, *nothing."); r.mark("lean", .25); r.talk(.05, "You look *right *at *it. *Nothing."); r.mark("hands", .4); r.talk(.02, "Then you put *both *hands in a furnace.")
    r.mark("slide", .1); r.mark("ring", .75); a = r.t; r.bus[int((a - .75) * SR):] = 0; r.ring(a, a + 3.0, .55, on=.6, off=.22); r.put(M.thud(2), a, 1); r.talk(.95, "It was *waiting."); r.T["buzz"] = [[x, min(y, r.t + .3)] for x, y in r.T["buzz"] if x < r.t + .3]
    r.book(.35); r.mix[int(r.t * SR):] = 0; r.cue("bayou", 36.06, r.t, 60, 1); r.talk(.02, "So *our *AI *picks *up, and *books *the *job."); r.ding(.7); r.mark("hate", .35); r.talk(.1, "Your phone *hates *that."); r.T["title"] = ["Why your phone only rings when you're busy", r.T["day"]]; r.T["eg"] = r.T["ring"]; r.close(1.1)
def r03(r):
    r.cue("lucky", .7, 0, 60, 1); r.t = .05; r.talk(0, "If you answered *every *call yourself,"); r.mark("roof", .1); r.put(S.wind(2.0), r.t, .8); r.talk(.08, "you'd do it on a *roof."); r.mark("shower", .32); r.put(water(2.1), r.t, 1.1); r.talk(.08, "You'd do it in the *shower."); r.mark("wed", .32); r.bus[int(r.t * SR):] = 0
    G = [((60, 64, 67, 72), 1), ((65, 69, 72, 77), .75), ((65, 69, 72, 77), .25), ((65, 69, 72, 77), 2)]; r.put(organ(G, .52), r.t, 1.); r.talk(.2, "You'd do it at your own *wedding."); r.mark("ring", .3); r.ring(r.t, r.t + 1.15, .6, on=.42, off=.16); r.mark("ido", 1.25); r.talk(.05, "“I do. And what's *the *address?”"); r.mark("gasp", .1); r.put(M.thud(7), r.t, .5)
    r.book(.85); r.cue("lucky", 7.38, r.t, 60, 1); r.talk(.02, "So *our *AI *picks *up, and *books *the *job."); r.ding(.7); r.mark("kiss", .35); r.talk(.1, "You may now *kiss *the *bride."); r.put(bell(1568, 3), r.t + .15, .8); r.put(bell(1318, 3), r.t + .55, .7); r.T["title"] = ["POV: you answer every call yourself", r.T["roof"] + .3]; r.T["eg"] = r.T["title"][1]; r.close(1.3)
def r04(r):
    r.t = .05; r.talk(0, "You told her, “I'll call you back in *five *minutes.”"); r.mark("wait", .15); r.talk(.25, "That was *a *while *ago."); r.mark("cold", .25); r.put(S.wind(8), r.t, .7); r.talk(.1, "First, it got *cold."); r.mark("ice", .3); r.put(crack(), r.t + .1, .7); r.talk(.35, "Then it got *really *cold."); r.put(crack(), r.t - .3, .6)
    r.cue("waltz", .44, .25, r.t + .35, 1., tinny=True, slow=(r.T["cold"], r.t + .3), fout=.2); r.mark("dial", .5); [r.put(S.key(str(k + 3)), r.t + .1 + k * .11, .8) for k in range(5)]; r.talk(.12, "So you finally call her *back."); r.put(S.ringback(.9), r.t + .1, .6); r.mark("mam", 1.15); r.talk(.1, "And a *mammoth answers."); r.put(trumpet(), r.t + .05, 1.); r.t += 1.25
    r.book(.1); r.cue("waltz", 38.86, r.t, 60, 1.); r.talk(.02, "Next time, *our *AI *picks *up, and *books *the *job."); r.ding(.7); r.mark("hi", .35); r.talk(.1, "The mammoth says *hi."); r.put(trumpet(.8), r.t + .1, .45); r.T["title"] = ["How long “five minutes” really is", r.T["wait"]]; r.T["eg"] = r.T["title"][1]; r.close(1.3)
def r05(r):
    r.cue("busybody", .1, 0, 60, 1); r.t = .05; r.talk(0, "If everyone who got your *voicemail showed up at *your *shop,"); r.put(chatter(r.t + 4.4), .2, 1.); r.mark("block", .08); r.talk(.02, "the line would go *around *the *block."); r.mark("ask", .3); r.talk(.08, "And they'd all ask you *the *same *thing."); r.mark("her", .3); r.bus[int((r.t - .1) * SR):] = 0; r.mix[int((r.t) * SR):] = 0
    r.say(.15, "“Did you get *my *message?”", on_phone=False); r.mark("him", .55); r.talk(.3, "You did *not get her message."); r.book(.5); r.cue("busybody", 28.33, r.t, 60, 1); [r.put(pop(k), r.t + .9 + k * .07, .5) for k in range(14)]; r.talk(.02, "So *our *AI *picks *up, and *books *the *job."); r.ding(.7); r.mark("lot", .35); r.talk(.1, "And you get your *parking *lot back."); r.put(S.wind(1.4), r.t, .3); r.T["title"] = ["POV: everyone you sent to voicemail", r.T["block"] - .3]; r.close(1.2)
if __name__ == "__main__":
    for n in M.LINES:
        if not names or n in names: globals()["r" + n[:2]](Reel(n))
