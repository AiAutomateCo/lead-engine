#!/usr/bin/env python3
"""Is the ad money safe today? Says keep, look or pause, and why.

  python3 marketing/numbers/spend.py marketing/private/spend.csv --limit 300 --start 2027-01-11 --end 2027-01-24 --lead 60

  The file has one line per ad, with the totals so far: ad,spend,leads and, if you have them, reached and clicks.
  --limit   the most the owner agreed to spend in total       --lead   the most we'd pay for one lead
  --start, --end   the first and last day it runs              --today  only for checking an earlier day

It only gives advice. Pausing needs the owner's yes, or a stop rule they already said yes to. Keep the file and the numbers out of git.
"""
import argparse, csv, math, sys
from datetime import date

UNLUCKY = .02   # call it "losing money" only if results this poor would happen by bad luck less than 1 time in 50
FAST = 1.15     # spending this much ahead of an even pace is worth a look


def bad_luck(leads, spend, most):
    """The chance of this few leads if each one really cost the most we'd pay."""
    expect = spend / most
    return sum(math.exp(-expect + k * math.log(expect) - math.lgamma(k + 1)) for k in range(leads + 1)) if expect else 1


def load(path):
    rows = []
    with open(path, newline="") as f:
        for n, r in enumerate(csv.DictReader(f), 2):
            r = {(k or "").strip().lower(): (v or "").strip().replace(",", "").lstrip("$") for k, v in r.items() if not isinstance(v, list)}
            try:
                row = {"ad": r["ad"], "spend": float(r["spend"]), "leads": int(r["leads"])}
                row.update({k: int(r[k]) if r.get(k) else None for k in ("reached", "clicks")})
            except (KeyError, ValueError):
                sys.exit(f"Line {n}: need ad, spend and leads as numbers. Got: {r}")
            if row["spend"] < 0 or row["leads"] < 0:
                sys.exit(f"Line {n}: {row['ad']} has a number below zero.")
            rows.append(row)
    if not rows:
        sys.exit("The file has no ads in it.")
    return rows


def judge(rows, limit, start, end, today, most=None):
    """A list of (how bad, words). How bad: 0 fine, 1 look, 2 pause."""
    out, spent, leads = [], sum(r["spend"] for r in rows), sum(r["leads"] for r in rows)
    days, gone = (end - start).days + 1, min(max((today - start).days + 1, 0), (end - start).days + 1)
    even = limit * gone / days
    if spent > limit:
        out.append((2, f"Over the limit: ${spent:,.2f} spent, ${limit:,.2f} agreed."))
    elif today > end and spent:
        out.append((1, "The end date has passed. Check in Meta that it has really stopped."))
    elif gone and spent > even * FAST and spent - even > limit / days:
        out.append((1, f"Spending too fast: ${spent:,.2f} so far, about ${even:,.2f} expected by now. It would run out early."))
    if spent and not gone:
        out.append((2, "Money is being spent before the start date."))
    for r in rows:
        if r["reached"] == 0 and r["spend"]:
            out.append((1, f"{r['ad']}: money spent, but nobody reached. Check the numbers."))
        if r["clicks"] and r["clicks"] >= 50 and not leads:
            out.append((1, f"{r['ad']}: {r['clicks']} clicks and no leads from any ad. Test the page and the form yourself."))
    if most:
        luck = bad_luck(leads, spent, most)
        if luck < UNLUCKY:
            out.append((2, f"Losing money: {leads} lead{'s' * (leads != 1)} for ${spent:,.2f}, and we'd pay ${most:,.2f} at most for one. Bad luck alone would rarely do this."))
        else:   # the total can look fine while one ad wastes money, so check each ad too
            for r in rows if len(rows) > 1 else []:
                if bad_luck(r["leads"], r["spend"], most) < UNLUCKY:
                    out.append((2, f"{r['ad']} is losing money: {r['leads']} lead{'s' * (r['leads'] != 1)} for ${r['spend']:,.2f}. Pause this one, not the others. In a fair test, pause all or none."))
        if luck >= UNLUCKY and leads and spent / leads > most:
            out.append((1, f"Each lead costs ${spent / leads:,.2f}, over the ${most:,.2f} we'd pay. Too few so far to be sure."))
    else:
        out.append((1, "Nobody has said the most we'd pay for a lead, so I can't tell whether it's losing money."))
    return out or [(0, "On plan.")]


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("file")
    p.add_argument("--limit", type=float, required=True)
    p.add_argument("--start", type=date.fromisoformat, required=True)
    p.add_argument("--end", type=date.fromisoformat, required=True)
    p.add_argument("--lead", type=float)
    p.add_argument("--today", type=date.fromisoformat, default=date.today())
    a = p.parse_args()
    if a.limit <= 0 or a.end < a.start or (a.lead is not None and a.lead <= 0):
        sys.exit("The limit and the price of a lead must be above 0, and the end can't come before the start.")
    rows = load(a.file)
    for r in sorted(rows, key=lambda r: -r["spend"]):
        print(f"{r['ad']:<28} ${r['spend']:>9,.2f}   {r['leads']} lead{'s' * (r['leads'] != 1)}" + (f", ${r['spend'] / r['leads']:,.2f} each" if r["leads"] else ""))
    print(f"{'All ads':<28} ${sum(r['spend'] for r in rows):>9,.2f}   of ${a.limit:,.2f} agreed")
    found = judge(rows, a.limit, a.start, a.end, a.today, a.lead)
    for _, words in found:
        print("- " + words)
    print(("KEEP", "LOOK", "PAUSE: ask the owner, unless they already said yes to this stop rule")[max(f[0] for f in found)])


if __name__ == "__main__":
    main()
