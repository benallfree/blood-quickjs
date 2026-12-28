#!/bin/sh
# usage: tools/cmpjs.sh FILE...   Runs scripts with C's `qjs --experimental` and out/qjs, and shows where the output differs.
cd "$(dirname "$0")/.." && mkdir -p logs/tmp
for f in "$@"; do
    timeout 30 ref/quickjs/qjs --experimental "$f" >logs/tmp/cmp_c.txt 2>&1 </dev/null
    timeout 30 out/qjs --experimental "$f" >logs/tmp/cmp_ours.txt 2>&1 </dev/null
    if cmp -s logs/tmp/cmp_c.txt logs/tmp/cmp_ours.txt; then echo "same: $f ($(wc -l <logs/tmp/cmp_c.txt) lines)"
    else echo "DIFFERENT: $f"; diff logs/tmp/cmp_c.txt logs/tmp/cmp_ours.txt | cut -c1-220 | head -${LINES_MAX:-30}; fi
done
