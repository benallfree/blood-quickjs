#!/usr/bin/env python3
"""Runs random programs with the C engine and with ours, and saves those that differ.
usage: tools/fuzz/run.py KIND [--seeds FROM:TO] [--count N] [--jobs N] [--timeout S] [--ours PROGRAM]
       tools/fuzz/run.py KIND --one SEED:INDEX    shows one program, its two outputs and their difference
KIND is a file in tools/fuzz: prog, builtin, regexp, text, syntax, mutate, ext (Temporal and Intl)."""
import argparse, collections, concurrent.futures, difflib, json, os, random, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); TOP = os.path.dirname(os.path.dirname(HERE))
a = argparse.ArgumentParser()
a.add_argument("kind"); a.add_argument("--seeds", default="1:20"); a.add_argument("--count", type=int, default=50)
a.add_argument("--jobs", type=int, default=3); a.add_argument("--timeout", type=float, help="seconds, default 8; with --stress 20")
a.add_argument("--ours", default=f"{TOP}/out/qjs"); a.add_argument("--one"); a.add_argument("--max", type=int, default=15)
a.add_argument("--show", type=int, default=6)
a.add_argument("--dirs", default="test262/test/language,test262/test/built-ins,tests", help="for mutate: directories of ref/quickjs")
a.add_argument("--experimental", action="store_true", help="with Temporal and Intl")
a.add_argument("--stress", action="store_true", help="collect at every step: uses out/fuzz (blood build fuzz.main -o out/fuzz)")
o = a.parse_args()
if o.timeout is None: o.timeout = 20 if o.stress else 8
if o.kind == "ext": o.experimental = True
if o.stress: o.ours = f"{TOP}/out/fuzz --stress"; os.environ["TZ"] = "UTC"
C = f"{TOP}/ref/quickjs/qjs"
TMP = f"{TOP}/logs/tmp/fuzz"; os.makedirs(TMP, exist_ok=True)

def corpus(seed):
    """Random files for mutate.js, with the harness files that they include."""
    global FILES
    ref = f"{TOP}/ref/quickjs"
    if not FILES:
        for d in o.dirs.split(","):
            for base, _, names in os.walk(f"{ref}/{d}"):
                FILES += [f"{base}/{n}" for n in names if n.endswith(".js") and "_FIXTURE" not in n]
        FILES.sort()
    rnd, res, harness = random.Random(seed), [], {}
    while len(res) < o.count:
        p = rnd.choice(FILES); src = open(p, encoding="utf8", errors="replace").read()
        if len(src) > 60000 or re.search(r"flags: \[[^\]]*module|\$262\.agent|^import |CanBlock", src, re.M): continue
        inc = ["sta.js", "assert.js"] + [x.strip() for m in re.findall(r"includes: \[([^\]]*)\]", src) for x in m.split(",") if x.strip()]
        for h in inc: harness[h] = open(f"{ref}/test262/harness/{h}", encoding="utf8").read()
        src = re.sub(r"/\*---.*?---\*/", "", src, flags=re.S)
        res.append([p[len(ref) + 1:], re.sub(r"^// (Copyright|This code).*\n", "", src, flags=re.M), inc])
    return f"var FILES = {json.dumps(res)}, HARNESS = {json.dumps(harness)};\n"

FILES = []
def script(seed, only=-1, dump=False, start=0):
    head = f"var SEED = {seed}, START = {start}, COUNT = {o.count}, ONLY = {only}, DUMP = {'true' if dump else 'false'};\n"
    if o.kind == "mutate": head += corpus(seed)
    path = f"{TMP}/{o.kind}-{seed}{'' if only < 0 else f'-{only}'}{'-dump' if dump else ''}.js"
    with open(path, "w") as f:
        f.write(head + open(f"{HERE}/common.js").read() + open(f"{HERE}/{o.kind}.js").read())
    return path

def execute(engine, path):
    try:
        r = subprocess.run(engine.split() + (["--experimental"] if o.experimental else []) + ["--script", path], capture_output=True, stdin=subprocess.DEVNULL, timeout=o.timeout)
        return r.stdout.decode("utf8", "replace"), r.stderr.decode("utf8", "replace"), r.returncode
    except subprocess.TimeoutExpired as e:
        return (e.stdout or b"").decode("utf8", "replace"), "", "timeout"

def sections(out):
    """Output by program."""
    res, cur = {}, "start"
    # docs/GAPS.md: C names a keyword token by a byte that is not UTF-8
    out = re.sub(r"(expecting '\\u005cufffd)'?", r"\1", out)
    for line in out.split("\n"):
        if re.fullmatch(r"#\d+", line): cur = line
        res.setdefault(cur, []).append(line)
    return res

def compare(seed, only=-1):
    bad, n, start = [], 0, 0
    while start < o.count:
        path = script(seed, only, start=start)
        c, b = execute(C, path), execute(o.ours, path)
        sc, sb = sections(c[0]), sections(b[0])
        n += len(sc) - (1 if "start" in sc else 0)
        diff = lambda x, y: "\n".join(list(difflib.unified_diff(x, y, "C", "ours", lineterm="", n=0))[2:2 + o.show])
        hung = c[2] == "timeout"
        if c[2] != b[2] and not (o.stress and (c[2], b[2]) == (1, 0)): bad.append(("exit", f"C {c[2]} ours {b[2]}, after {list(sb)[-1]}: {b[1][-300:]}"))
        elif c[1] != b[1] and not hung and not o.stress: bad.append(("stderr", diff(c[1].split("\n"), b[1].split("\n"))))
        last = list(sc)[-1]
        for k in sc:
            if k in sb and sc[k] != sb[k] and not (hung and k == last): bad.append((k, diff(sc[k], sb[k])))
        if not hung or last == "start" or only >= 0: break
        # a program that runs too long even in C: go on after it
        start = int(last[1:]) + 1
    if not bad and only < 0: os.remove(path)
    return seed, bad, n

if o.one:
    seed, idx = o.one.split(":")
    d = script(int(seed), int(idx), True)
    print(execute(C, d)[0][:12000])
    _, bad, _ = compare(int(seed), int(idx))
    for k, t in bad: print("==", k); print(t)
    sys.exit()
lo, hi = map(int, o.seeds.split(":"))
total = found = 0
with concurrent.futures.ThreadPoolExecutor(o.jobs) as ex:
    for seed, bad, n in ex.map(compare, range(lo, hi)):
        total += n
        for k, t in bad:
            found += 1
            if found <= o.max: print(f"-- {o.kind} {seed}:{k.lstrip('#')}\n" + "\n".join(x[:230] for x in t.split("\n")), flush=True)
print(f"{o.kind}: {total} programs, {found} differ")
