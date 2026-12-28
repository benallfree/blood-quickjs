#!/bin/sh
# Compiles JavaScript files with C QuickJS and with ours and compares the bytecode.
# usage: tools/bcdiff.sh [-n] FILE...    or    tools/bcdiff.sh [-n] -l LIST
#   LIST has a line for each file: "g FILE" (script), "m FILE" (module) or
#   "x FILE" (script that is also run, for eval and Function).
#   -n: do not rebuild.
# Output in logs/bcdiff: c.txt and ours.txt (dumps), report.txt (all differences).
top=$(cd "$(dirname "$0")/.." && pwd)
log=$top/logs/bcdiff
mkdir -p "$log" "$top/out"
build=1; [ "$1" = -n ] && { build=; shift; }
if [ "$1" = -l ]; then cp "$2" "$log/list"; 
else for f; do grep -Eq '^(import|export) ' "$f" && echo "m $f" || echo "g $f"; done > "$log/list"; fi
cd "$top" || exit 1
if [ -n "$build" ]; then
    d=ref/quickjs-dump
    [ out/bcdump-c -nt tools/bcdump.c ] || clang -O1 -I$d tools/bcdump.c $d/.obj/[cdl]*.o $d/.obj/quickjs.o $d/.obj/intl/*.o $d/.obj/temporal/*.o -lm -o out/bcdump-c || exit 1
    SHOW=3000 tools/t.sh bcdump-build 115 build bcdump.main -o out/bcdump
    grep -q '^ok: built' logs/bcdump-build.log || exit 1
fi
python3 tools/bcdiff.py "$log"
