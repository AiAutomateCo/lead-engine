"""Cuts the take we kept into lines, adds the sounds, and writes the soundtrack plus timeline.js for the picture.
Run: python mix.py <take without .flac> <where the soundtrack goes> [opening.json]     (needs numpy, ffmpeg and the take's word times from words.py)
An opening file swaps the first two lines for another recording and leaves everything after them as it was: see opening-calls.json."""
import json, pathlib, subprocess, sys, wave, numpy as np
import sounds as S
from sounds import SR, filt, fade, room, norm
STUDIO = pathlib.Path(__file__).resolve().parents[4] / "studio"; sys.path[:0] = [str(STUDIO / "music"), str(STUDIO / "voices")]; from bed import bed; import mic
HERE = pathlib.Path(__file__).resolve().parent; TAKE = sys.argv[1]; OUT = sys.argv[2]; P = json.loads((HERE / "pace.json").read_text())
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", TAKE + ".flac", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout; X = np.frombuffer(raw, np.float32).astype(float); W = json.load(open(TAKE + ".json"))
SAY = ["Both hands in a furnace.", "Guess what's ringing.", "Leave it.", "Our AI picks up.", "Job's booked.", "You never stood up.", "Don't believe me?", "Call it.", "Pretend your heat's out."]
O = json.loads(pathlib.Path(sys.argv[3]).read_text()) if len(sys.argv) > 3 else None
if O:                                                                       # the new opening, at the same loudness, then the kept take from "Leave it"
    take = pathlib.Path(sys.argv[3]).parent / O["take"]; raw = subprocess.run(["ffmpeg", "-v", "error", "-i", take, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout; Y = np.frombuffer(raw, np.float32).astype(float)
    at = (W[7][1] + W[8][0]) / 2; keep = X[int(at * SR):]; level = lambda z: np.percentile(np.abs(z), 97); Y = Y * level(X[:int(at * SR)]) / level(Y); gap = len(Y) / SR - at; X = np.concatenate([Y, keep])
    W = [[a, b, w] for a, b, w in O["words"]] + [[a + gap, b + gap, w] for a, b, w in W[8:]]; SAY[:2] = O["say"]; P["first"] = O["first"]
assert len(W) == sum(len(s.split()) for s in SAY), f"The take has {len(W)} words, the script {sum(len(s.split()) for s in SAY)}: {[w[2] for w in W]}"
# where each line really starts and stops in the take, from the sound itself (word times can be a quarter second off)
hop = int(.005 * SR); env = np.array([np.sqrt((X[i:i + 2 * hop] ** 2).mean()) for i in range(0, len(X) - 2 * hop, hop)]); loud = np.percentile(env, 95); quiet = env < loud * P["quiet"]
def low(a, b):
    i, j = int(a / .005), max(int(a / .005) + 2, int(b / .005)); return (i + int(np.convolve(env, np.ones(5) / 5, "same")[i:j].argmin())) * .005
spans = []; k = 0
for s in SAY: n = len(s.split()); spans.append([W[k], W[k + n - 1], W[k:k + n]]); k += n
cut = [0.] + [low(a[1][0] + .12, b[0][0] + .12) for a, b in zip(spans, spans[1:])] + [len(X) / SR]
def trim(a, b):
    i, j = int(a / .005), min(int(b / .005), len(quiet) - 1)
    while i < j and quiet[i]: i += 1
    while j > i and quiet[j]: j -= 1
    return max(a, i * .005 - .05), min(b, j * .005 + .11)
line = [trim(cut[i], cut[i + 1]) for i in range(len(SAY))]
V = mic.close(X, SR); V = np.concatenate([V, np.zeros(SR)])
mix = np.zeros(30 * SR); voice = np.zeros_like(mix); duck = np.zeros_like(mix); lines = [None] * len(SAY)
def say(first, last, at):
    """Lines first..last in one piece, with the speaker's own pauses, unless pace.json shortens one."""
    for n in range(first, last + 1):
        a, b = line[n]; x = fade(V[int(a * SR):int(b * SR)], .012, .06); i = int(at * SR); voice[i:i + len(x)] += x; duck[max(0, i - int(.07 * SR)):i + len(x)] = 1
        w = spans[n][2]; lines[n] = dict(text=SAY[n], start=round(at, 3), end=round(at + b - a, 3), words=[[round(at + max(0, s - a), 3), t] for (s, _, _), t in zip(w, SAY[n].split())])
        at += b - a
        if n < last: at += min(line[n + 1][0] - b, P["pause"][n])
    return at
def put(x, at, gain=1.): i = int(at * SR); mix[i:i + len(x)] += x * gain
T = {}
t = say(0, 1, P["first"]); t = say(2, 3, t + P["before_leave"]); T["pick"] = lines[3]["words"][2][0]          # the ringing stops on the word "picks"
T["text"] = t + P["before_text"]; T["ding"] = T["text"]; t = say(4, 4, T["ding"] + P["after_ding"]); t = say(5, 5, t + P["before_never"])
T["end"] = t + P["work_on"]; t = say(6, 8, T["end"] + P["end_voice"]); T["stop"] = round(max(t + .9, T["end"] + .4 + 4.4) * 30) / 30
# ---- the phone: long buzz, short gap, until someone picks up
T["turn"] = [round(lines[2]["start"] + P["back_to_work"], 3), P["turn"]]                                                                  # his wrist: when it starts, and how long one turn takes
T["buzz"] = []; at = 0.; beat = (T["pick"] - P["last_buzz"]) / P["rings"]; P["buzz"] = beat * P["on"]; P["gap"] = beat - P["buzz"]       # so the call is picked up in the middle of a buzz
while at < T["pick"]:
    b = min(at + P["buzz"], T["pick"]); T["buzz"].append([round(at, 3), round(b, 3)]); x = S.floor_buzz(P["buzz"], len(T["buzz"])); x = room(x, .22, .12); 
    mix[int(at * SR):int(at * SR) + len(x)] += x * P["buzz_gain"]; at += P["buzz"] + P["gap"]
if T["buzz"][-1][1] - T["buzz"][-1][0] < .12: T["buzz"].pop()
smooth = lambda z, s: np.convolve(z, np.ones(int(s * SR)) / int(s * SR), "same")
n = int(T["pick"] * SR); mix *= 1 - P["dip"] * smooth(duck, .10); mix[n:] = 0; mix[n - int(.006 * SR):n] *= np.linspace(1, 0, int(.006 * SR))     # and it stops dead
# ---- the room, and a man at work in it
end = int(T["stop"] * SR); tone = S.basement(30); lev = np.ones(len(mix)); e0 = int(T["end"] * SR); lev[e0:] = P["tone_end"]; lev[n:n + int(.32 * SR)] = .25; mix += tone[:len(mix)] * smooth(lev, .12) * P["tone"]
for a, f, g in P["taps"]: put(room(S.tap(f), .3, .22), (T[a[0]] if isinstance(a, list) else 0) + (a[1] if isinstance(a, list) else a), g)
for n, g in P["ratchets"]: put(room(S.ratchet(7, .058, seed=n + 3), .28, .2), T["turn"][0] + T["turn"][1] * (n + .57), g)                    # clicks as his wrist swings back
for a, g in P["cloth"]: put(S.cloth(), T[a[0]] + a[1], g)
put(room(S.floor_buzz(.16, 9), .2, .12), T["ding"], P["buzz_gain"] * .8); put(room(S.message(), .3, .2), T["ding"] + .02, P["ding_gain"])
far = room(voice[:end + SR], .16, .055)[:len(mix)]; full = mix.copy(); full[:len(far)] += far
# ---- music: a radio in the basement until the AI picks up, then the full band lands on that word
M = P["music"]; song = bed(M["file"], 30, SR, (M["drop"], T["pick"]), [(0, 0), (T["pick"] - .03, 0), (T["pick"] + .03, 1), (30, 1)], duck, M["under"]) * M["gain"]
song *= np.interp(np.arange(len(song)) / SR, [0, .35, T["pick"] - .03, T["pick"] + .03, T["stop"] - 1.3, T["stop"] - .1], [0, M["radio"], M["radio"], 1, 1, 0]); full += song[:len(full)]
full = full[:end]; full[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR)); full = np.tanh(full / np.abs(full).max() * 1.2) / np.tanh(1.2) * .89
def save(name, x):
    with wave.open(f"{OUT}/{name}", "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype(np.int16).tobytes())
save("mix.wav", full); post = full[:int(T["end"] * SR)].copy(); post[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR)); save("mix-post.wav", post)
T["lines"] = lines; T |= {"rows": O["rows"], "size": O["size"], "from": O["from"]} if O else {}; (HERE / (f"timeline-{O['name']}.js" if O else "timeline.js")).write_text("window.T = " + json.dumps({k: round(v, 3) if isinstance(v, float) else v for k, v in T.items()}) + ";\n")
for l in lines: print(f"{l['start']:6.2f}-{l['end']:6.2f}  {l['text']}")
print({k: round(v, 2) for k, v in T.items() if isinstance(v, float)}, "buzz", T["buzz"])
