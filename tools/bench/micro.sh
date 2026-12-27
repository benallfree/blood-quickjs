#!/bin/bash
# ref/quickjs/tests/microbench.js: nanoseconds per operation, the best of RUNS interleaved runs.
# usage: tools/bench/micro.sh [-n RUNS] [-o OLD_QJS] [TEST...]     (uses out/qjs as it is)
# The time is wall clock, but each test already keeps its shortest span.
cd "$(dirname "$0")/../.." || exit 1
runs=2; old=
while getopts n:o: o; do case $o in n) runs=$OPTARG;; o) old=$OPTARG;; *) exit 2;; esac; done
shift $((OPTIND - 1))
mkdir -p logs/tmp/micro
files=(); top=$PWD
# The benchmark writes a file into the current directory.
run() { (cd logs/tmp/micro && timeout 200 "$top/$2" --std "$top/ref/quickjs/tests/microbench.js" "${@:3}" >"$1.txt" 2>&1 </dev/null); files+=("logs/tmp/micro/$1.txt"); }
for ((k = 0; k < runs; k++)); do
  run blood.$k out/qjs "$@"
  run c.$k ref/quickjs/qjs "$@"
  [ -n "$old" ] && run old.$k "$old" "$@"
done
awk -v old="$old" '
  FNR == 1 { split(FILENAME, p, "/"); w = p[4]; sub(/\..*/, "", w) }
  $2 ~ /^[0-9]+$/ && $3 ~ /^[0-9.]+$/ {
    if (!($1 in seen)) { seen[$1] = 1; name[++n] = $1 }
    if (!((w, $1) in t) || $3 < t[w, $1]) t[w, $1] = $3
  }
  END {
    head = "    new/old"; if (old == "") head = ""
    printf "%-24s %10s %10s %6s%s\n", "test", "blood", "C", "ratio", head
    for (i = 1; i <= n; i++) {
      x = name[i]; b = t["blood", x]; c = t["c", x]; if (!b || !c) continue
      r = b / c; s += log(r); m++
      printf "%-24s %10.2f %10.2f %6.2f", x, b, c, r
      if (old != "" && t["old", x]) { printf " %10.2f", b / t["old", x]; q += log(b / t["old", x]) }
      print ""
    }
    printf "geometric mean of %d: %.2f", m, exp(s / m); if (old != "") printf ", new/old %.2f", exp(q / m); print ""
  }' "${files[@]}"
