"""Builds each reel's sound and timeline. python3 mix.py [reels...]   DUMMY=1 leaves the voice out. The tools come from the ten reels' mix.py; the cast and the song are ours."""
import json, pathlib, sys, numpy as np
HERE = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parents[1] / "2027-01-ten-reels/source")); names, sys.argv = sys.argv[1:], sys.argv[:1]
import importlib.util; spec = importlib.util.spec_from_file_location("kitmix", HERE.parents[1] / "2027-01-ten-reels/source/mix.py"); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
M.HERE = HERE; M.LINES = json.loads((HERE / "lines.json").read_text()); (HERE / "timeline").mkdir(exist_ok=True); S, SR, sec, fade, filt, norm = M.S, M.SR, M.sec, M.fade, M.filt, M.norm
def drone(s, root=55., rise=True):
    """A low, wide chord that slowly opens up: the held breath before the song."""
    x = sec(s); y = sum(np.sin(2 * np.pi * root * m * x * (1 + d) + p) * g for m, g in ((1, 1), (1.5, .5), (2, .45), (3, .22), (4, .12)) for d, p in ((0, 0), (.004, 1.3), (-.003, 2.1))); y *= .8 + .2 * np.sin(2 * np.pi * .31 * x)
    return fade(y / np.abs(y).max() * (np.linspace(.55, 1, len(x)) if rise else 1), .25, .12) * .2
def riser(s): x = sec(s); n = np.random.default_rng(3).standard_normal(len(x)); u = x / s; y = filt(n, 300, 1600) * (1 - u) + filt(n, 1500, 7000) * u; return fade(y / y.std() * u ** 2.2 * .13, .02, .03)
def boom(s=1.8, f=48): x = sec(s); return fade(np.sin(2 * np.pi * (f * x + 14 * (1 - np.exp(-x * 9)))) * np.exp(-x * 2.4) + .25 * norm(filt(np.random.default_rng(6).standard_normal(len(x)) * np.exp(-x * 9), 60, 900), 1), .002, .2) * .75
def pop(k): x = sec(.09); return np.sin(2 * np.pi * (360 + 55 * (k % 9)) * x * (1 + 2.2 * x)) * np.exp(-x * 55) * .4
def clang(): x = sec(1.1); return sum(np.sin(2 * np.pi * f * x) * np.exp(-x * d) * g for f, d, g in ((1130, 5, .4), (2410, 7, .3), (3870, 11, .2), (640, 6, .25))) * .5
def drill(s): x = sec(s); w = 95 + 20 * np.minimum(1, x * 4); p = np.cumsum(w) / SR; y = np.sign(np.sin(2 * np.pi * p)) * .3 + np.sin(2 * np.pi * p * 7.03) * .3 + filt(np.random.default_rng(1).standard_normal(len(x)), 900, 5000) * .25; return fade(y, .05, .06) * .16
class Reel(M.Reel):
    def talk(r, gap, shown=None):
        """Says the next line. Words marked * in shown are light blue on screen."""
        at = r.say(gap, shown); return at
    def book(r, gap=.12): r.mark("book", gap); r.put(boom(1.4, 52), r.t - .02, .8); r.put(riser(1.5), r.t - 1.5, .9); r.mid = r.t
    def ding(r, back=.0): r.T["ding"] = round(r.t - back, 3); r.put(S.message(), r.t - back, .6)
    def done(r, hold=.7, root=55.): r.put(drone(r.mid, root), 0); r.T["hush"] = [[0, r.mid - .04]]; return r.finish(r.t + hold, r.mid, radio=0, gain=.17, tone=.02)
def r01(r):
    r.t = .05; r.talk(0, "If you *cloned yourself every day, and so did every clone,"); L = r.T["lines"][0]; r.T["pops"] = [round(.35 + 2.45 * (max(0, k - 1) / 4) ** .85, 3) for k in range(6)]
    for k, p in enumerate(r.T["pops"]): r.put(pop(k), p, .8)
    r.talk(.1, "in *ten *days there'd be *a *thousand of you."); a, b = r.T["lines"][1]["start"], r.T["lines"][1]["end"]
    for k in range(26): r.put(pop(k), a + (b - a) * (k / 26) ** .8, .3)
    r.mark("globe", .05); r.put(S.whoosh(1.1), r.t - .3, .8); r.talk(.08, "In *thirty-three, more of you than *people *on *Earth."); r.mark("ring", .12); r.put(boom(1.2), r.t, .6); r.ring(r.t, r.t + 4.9, .5, tone=False); r.talk(.35, "And the phone would *still *ring *out."); r.talk(.15, "Every one of you thought *another *you *had *it.")
    r.book(.35); r.T["buzz"] = [[a, min(b, r.mid)] for a, b in r.T["buzz"] if a < r.mid]; r.talk(.02, "So *our *AI *picks *up, and *books *the *job."); r.ding(.45); r.talk(.2, "*One of you is *plenty."); r.done(.75)
def r02(r):
    r.put(clang(), .02, .25); r.put(S.whoosh(1.3), .45, .7); r.put(S.wind(12), .4, .35); r.t = .05; r.talk(0, "If you dropped a *wrench down a hole through *the *whole *Earth,"); r.talk(.06, "it'd pop out the other side in about *forty *minutes."); r.T["out"] = round(r.T["lines"][1]["start"] + .95, 3); r.put(S.whoosh(1.1), r.T["out"] - .5, .9); r.put(boom(1.2), r.T["out"], .5)
    r.mark("back", .1); r.talk(0, "Then it'd fall *all *the *way *back to you."); r.put(S.whoosh(1.2), r.t - .9, .7); r.mark("who", .3); r.ring(r.t, r.t + 4.4, .42, tone=False); r.talk(.12, "The guy who *called while you were *staring *down *a *hole?"); r.talk(.22, "He's *not *coming *back.")
    r.book(.3); r.T["buzz"] = [[a, min(b, r.mid)] for a, b in r.T["buzz"] if a < r.mid]; r.talk(.02, "So *our *AI *picks *up, and *books *the *job."); r.ding(.45); r.talk(.25, "Now go *catch *your *wrench."); r.mark("catch", .12); r.put(clang(), r.t, .7); r.done(.75)
def r03(r):
    r.put(S.whoosh(1.2), .2, .9); r.t = .05; r.talk(0, "If you threw your phone *at *the *moon, it'd take about *three *days to get there."); r.T["buzz"] = []; r.ring(1.5, r.t + 1.9, .5); r.talk(.1, "And it'd ring *the *whole *way."); r.mark("land", .12); r.put(boom(1.6), r.t, .8); r.T["quiet"] = [r.t + .1]
    r.talk(.3, "Up there, you'd *never *hear *it."); r.mark("down", .15); r.put(S.whoosh(1.), r.t - .3, .6); r.put(S.wind(5), r.t, .6); r.talk(.1, "Down here, it's *nine *p.m. and her *furnace *just *quit."); r.mark("you", .12); r.talk(0, "And your phone's *on *the *moon.")
    r.T["buzz"] += [[round(a, 3), round(a + .85, 3)] for a in np.arange(r.T["land"] + .3, r.t, 1.3)]; r.book(.35); r.talk(.02, "So *our *AI *picks *up, and *books *the *job."); r.ding(.95); r.talk(.4, "You're gonna *want that phone *back."); r.done(.8)
def r04(r):
    r.put(boom(3, 34), .0, .9); r.t = .05; r.talk(0, "If you stood close enough to a *black *hole, *five *minutes for you could be *ten *years on Earth."); r.mark("say", .12); r.talk(0, "So when you say, “I'll call her back in *five *minutes,”"); r.mark("years", .1); r.put(S.whoosh(1.1), r.t - .2, .8)
    r.talk(.12, "she's got a *new *furnace, *two *grandkids,"); L = r.T["lines"][2]["words"]; [r.put(pop(k * 3), w, 1) for k, w in enumerate((L[3][0], L[5][0], L[5][0] + .16))]; r.talk(.12, "and *another *HVAC *guy."); r.put(M.squeak(), r.t - .35, .5)
    r.book(.4); r.ring(r.t - .02, r.t + .3, .4); r.talk(.02, "*Our *AI *picks *up right now, and *books *the *job."); r.ding(1.0); r.talk(.5, "So go ahead. Take your *five *minutes."); r.done(.8, 49.)
def r05(r):
    r.put(boom(2.6, 40), .28, 1.1); r.put(S.ringtone(1.3), .0, .6); r.t = .05; r.talk(0, "If your phone rang as loud as the *loudest *volcano on record,"); r.mark("globe", .02); r.put(S.whoosh(1.2), r.t - .4, .8); r.put(boom(2, 44), r.t + .1, .9); r.talk(.06, "people would hear it *three *thousand *miles *away."); r.T["hush2"] = 0
    r.mark("you", .2); end = r.t + 4.6; r.talk(.35, "Except *you."); r.talk(.35, "Because you're under a *furnace. With a *drill."); e = r.t + .25; r.put(drill(e - r.T["you"]), r.T["you"], .55); r.ring(r.T["you"], e, .3, tone=False)
    r.book(.3); r.talk(.02, "So *our *AI *picks *up, and *books *the *job."); r.ding(.45); r.talk(.25, "And you *didn't *hear *a *thing."); r.put(drill(.55), r.t + .1, .5); r.T["bzz"] = round(r.t + .1, 3); r.done(1.25)
for n in M.LINES:
    if not names or n in names: globals()["r" + n[:2]](Reel(n))
