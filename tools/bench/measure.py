#!/usr/bin/env python3
"""CPU time, peak memory, start-up time and size of our qjs next to C's.
usage: tools/bench/measure.py [runs]   (default 5; each number is the best run, alternating engines)"""
import glob, os, resource, shutil, subprocess, sys, tempfile
top = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
E = {"blood": top + "/out/qjs", "c": top + "/ref/quickjs/qjs"}
runs = int(sys.argv[1]) if len(sys.argv) > 1 else 5

def run(cmd):
    p = subprocess.Popen(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    out = p.stdout.read()
    _, st, ru = os.wait4(p.pid, 0)
    if st: sys.exit(f"{cmd}: status {st}\n{out.decode()[-500:]}")
    return ru.ru_utime + ru.ru_stime, ru.ru_maxrss / 1048576, out

def best(args):
    t = {e: 1e9 for e in E}; m = {e: 1e9 for e in E}; o = {}
    for _ in range(runs):
        for e in E:
            a, b, o[e] = run([E[e]] + args)
            t[e] = min(t[e], a); m[e] = min(m[e], b)
    return t, m, o["blood"] == o["c"]

print("| Program | Blood CPU s | C CPU s | Ratio | Blood peak MB | C peak MB | Ratio | Same output |\n|---|---|---|---|---|---|---|---|")
for f in sorted(glob.glob(top + "/tools/bench/*.js")) + sorted(glob.glob(top + "/tools/bench/mem/*.js")):
    n = os.path.basename(f)[:-3]
    if n.startswith("x"): continue
    t, m, same = best([f])
    print(f"| {n} | {t['blood']:.2f} | {t['c']:.2f} | {t['blood']/t['c']:.2f} | {m['blood']:.0f} | {m['c']:.0f} | {m['blood']/m['c']:.2f} | {'yes' if same else 'NO'} |", flush=True)
runs = 20
t, m, _ = best(["-e", "0"])
print(f"\nStart and exit: {t['blood']*1000:.1f} ms and {m['blood']:.1f} MB; C {t['c']*1000:.1f} ms and {m['c']:.1f} MB.")
for e, p in E.items():
    d = tempfile.mkdtemp(); q = shutil.copy(p, d); subprocess.run(["strip", q], stderr=subprocess.DEVNULL)
    print(f"Size of {e}: {os.path.getsize(p)/1e6:.2f} MB, stripped {os.path.getsize(q)/1e6:.2f} MB"); shutil.rmtree(d)
