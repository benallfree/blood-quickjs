#!/usr/bin/env python3
"""Run every line of a file as a script in a process of its own, with limits, and list those that
trap, crash, hang or use too much memory.
usage: tools/hostile.py out/qjs tools/hostile.txt [FIRST [LAST]]   (use a release build)"""
import subprocess, sys, threading, time, os
from concurrent.futures import ThreadPoolExecutor
qjs, path = sys.argv[1:3]
lines = open(path).read().splitlines()
lo = int(sys.argv[3]) if len(sys.argv) > 3 else 1
hi = int(sys.argv[4]) if len(sys.argv) > 4 else len(lines)

def rss(pid):
    r = subprocess.run(["ps", "-o", "rss=", "-p", str(pid)], capture_output=True, text=True)
    return int(r.stdout.strip() or 0) // 1024

def run(n):
    src = lines[n - 1]
    t = time.time()
    p = subprocess.Popen([qjs, "--script", "--experimental", "--no-unhandled-rejection", "--memory-limit", "64M", "--time-limit", "1500", "-e", src],
                         stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    err = []
    rd = threading.Thread(target=lambda: err.append(p.stderr.read()))
    rd.start()
    peak, why = 0, ""
    while p.poll() is None:
        peak = max(peak, rss(p.pid))
        if peak > 1500: why = "MEMORY"; p.kill()
        elif time.time() - t > 12: why = "HANG"; p.kill()
        time.sleep(0.05)
    rd.join()
    text = err[0].decode("utf-8", "replace")
    if not why and (p.returncode not in (0, 1) or "trap" in text): why = f"CRASH {p.returncode}"
    if not why and time.time() - t > 4: why = "slow"
    if not why and peak > 200: why = "memory"
    return n, why, peak, time.time() - t, src, text
with ThreadPoolExecutor(3) as ex:
    for n, why, peak, secs, src, text in ex.map(run, range(lo, hi + 1)):
        if why: print(f"{n} {why} {peak} MB {secs:.1f} s: {src[:110]}\n      {text[:400].strip()}", flush=True)
print("done")
