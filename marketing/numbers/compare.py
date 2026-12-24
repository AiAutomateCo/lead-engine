#!/usr/bin/env python3
"""Which version won? Says so only when the numbers are strong enough.

  Read a test:  python3 marketing/numbers/compare.py results.csv
                The file has the columns version,shown,hits and, if you have it, spend.
                "shown" is how many people saw it. "hits" is how many did the thing we're counting: watched on, clicked, signed up.
  Plan a test:  python3 marketing/numbers/compare.py --plan --rate 1 --lift 50 --versions 3
                "We expect 1% to click, and want to spot a version that does 50% better."

Keep results files in marketing/private/, which git ignores. Read a test once, on the day its plan named: checking every day and
stopping when one is ahead makes lucky versions look like winners.
"""
import argparse, csv, math, random, sys
from statistics import NormalDist

SURE = .975   # how likely a version must be to be the best one before we call it the winner
SMALL = 1.1   # a lead of under a tenth isn't worth chasing
FEWEST = 10   # hits the leading versions need between them before we say anything


def chances(rows, draws=20000, seed=7):
    """For each version, the chance that it's really the best, given what we saw."""
    rng, wins = random.Random(seed), [0] * len(rows)
    for _ in range(draws):
        rates = [rng.betavariate(1 + r["hits"], 1 + r["shown"] - r["hits"]) for r in rows]
        wins[rates.index(max(rates))] += 1
    return [w / draws for w in wins]


def likely(hits, shown):
    """The range the true rate is probably in (95%, Wilson)."""
    if not shown:
        return 0, 1
    z, p = 1.96, hits / shown
    mid, half, d = p + z * z / (2 * shown), z * math.sqrt(p * (1 - p) / shown + z * z / (4 * shown * shown)), 1 + z * z / shown
    return max(0, (mid - half) / d), min(1, (mid + half) / d)


def needed(low, high, versions=2):
    """How many people each version must reach to spot this difference four times out of five. More versions need more people each."""
    z, others = NormalDist().inv_cdf, versions - 1
    return math.ceil((z(1 - .025 / others) + z(.8 ** (1 / others))) ** 2 * (low * (1 - low) + high * (1 - high)) / (high - low) ** 2)


def verdict(rows):
    best = chances(rows)
    order = sorted(range(len(rows)), key=lambda i: -rows[i]["hits"] / max(1, rows[i]["shown"]))
    a, b = rows[order[0]], rows[order[1]]
    ra, rb = (r["hits"] / max(1, r["shown"]) for r in (a, b))
    if a["hits"] + b["hits"] >= FEWEST and best[order[0]] >= SURE:
        return best, "winner", f'WINNER: {a["version"]}. The chance that it really is the best is {best[order[0]]:.0%}.' if best[order[0]] < .995 else f'WINNER: {a["version"]}. The chance that it really is the best is over 99%.'
    if a["hits"] + b["hits"] < FEWEST:
        return best, "early", f"TOO EARLY: only {a['hits'] + b['hits']} hits between the top two. Don't pick yet."
    if ra < rb * SMALL:
        return best, "tie", f'TIE: {a["version"]} and {b["version"]} did about the same. Use either, and test something bolder.'
    return best, "early", f'TOO EARLY: {a["version"]} is ahead of {b["version"]}, but it could be luck. Being sure of a gap this size takes about {needed(rb, ra, len(rows)):,} people for each version. If that is out of reach, test something bolder.'


def load(path):
    rows = []
    with open(path, newline="") as f:
        for n, r in enumerate(csv.DictReader(f), 2):
            r = {(k or "").strip().lower(): (v or "").strip() for k, v in r.items() if not isinstance(v, list)}
            try:
                row = {"version": r["version"], "shown": int(r["shown"].replace(",", "")), "hits": int(r["hits"].replace(",", ""))}
                row["spend"] = float(r["spend"].replace(",", "").lstrip("$")) if r.get("spend") else None
            except (KeyError, ValueError):
                sys.exit(f"Line {n}: need version, shown and hits, as whole numbers. Got: {r}")
            if not 0 <= row["hits"] <= row["shown"]:
                sys.exit(f"Line {n}: {row['version']} has {row['hits']} hits from {row['shown']} people. Check the columns.")
            rows.append(row)
    if len(rows) < 2:
        sys.exit("Need at least two versions to compare.")
    return rows


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("file", nargs="?")
    p.add_argument("--plan", action="store_true")
    p.add_argument("--rate", type=float, help="the rate we expect now, in percent")
    p.add_argument("--lift", type=float, help="the improvement worth finding, in percent")
    p.add_argument("--versions", type=int, default=2)
    a = p.parse_args()
    if a.plan:
        if not a.rate or not a.lift or a.rate * (1 + a.lift / 100) >= 100 or min(a.rate, a.lift) <= 0 or a.versions < 2:
            sys.exit("Plan needs --rate and --lift above 0 (in percent), a better rate that stays under 100%, and 2 or more versions.")
        n = needed(a.rate / 100, a.rate / 100 * (1 + a.lift / 100), a.versions)
        print(f"Each version needs about {n:,} people, {n * a.versions:,} in all, to tell {a.rate:g}% from {a.rate * (1 + a.lift / 100):g}%.")
        return
    if not a.file:
        p.print_help(); sys.exit(1)
    rows = load(a.file)
    best, _, words = verdict(rows)
    for r, c in sorted(zip(rows, best), key=lambda x: -x[0]["hits"] / max(1, x[0]["shown"])):
        low, high = likely(r["hits"], r["shown"])
        cost = f', ${r["spend"] / r["hits"]:,.2f} each' if r["spend"] is not None and r["hits"] else ""
        print(f'{r["version"]:<24} {r["hits"]:,} of {r["shown"]:,} = {r["hits"] / max(1, r["shown"]):.2%} (really {low:.2%} to {high:.2%}){cost}. Chance it\'s the best: {c:.0%}')
    print(words)


if __name__ == "__main__":
    main()
