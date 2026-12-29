#!/bin/bash
# User CPU seconds of each script, the best of several interleaved runs: Blood, C, and Blood/C.
# usage: tools/bench/p.sh [-n RUNS] [-o OLD_QJS] [-s] [NAME...]
#   -o: also time another build of ours (new/old column).  -s: skip the build of out/qjs.
cd "$(dirname "$0")/../.." || exit 1
export PATH="$HOME/.plasma/bin:$HOME/.blood/bin:$PATH"
blood=blood; command -v plasma >/dev/null && blood=plasma
runs=5; old=; build=1
while getopts n:o:s o; do
  case $o in n) runs=$OPTARG;; o) old=$OPTARG;; s) build=;; *) exit 2;; esac
done
shift $((OPTIND - 1))
if [ -n "$build" ]; then
  timeout 300 "$blood" build qjs.main -o out/qjs </dev/null >logs/build_bench.log 2>&1 || { tail -20 logs/build_bench.log; exit 1; }
fi
[ $# -eq 0 ] && set -- empty loop fib float closure prop method array append typed str alloc push join sort iter map gens asy
TIMEFORMAT=%U
one() { { time timeout 60 "$@" >/dev/null 2>&1 </dev/null; } 2>&1; }
min() { echo "$1 $2" | awk '{print ($1 < $2) ? $1 : $2}'; }
printf '%-9s %7s %7s %6s' script blood C ratio; [ -n "$old" ] && printf ' %7s %7s' old new/old; echo
for f in "$@"; do
  s=tools/bench/$f.js; a=999; c=999; b=999
  for ((k = 0; k < runs; k++)); do
    a=$(min "$a" "$(one out/qjs $s)"); c=$(min "$c" "$(one ref/quickjs/qjs $s)")
    [ -n "$old" ] && b=$(min "$b" "$(one "$old" $s)")
  done
  echo "$f $a $c $b" | awk -v old="$old" '{ printf "%-9s %7.3f %7.3f %6.2f", $1, $2, $3, $2 / $3; if (old != "") printf " %7.3f %7.2f", $4, $2 / $4; print "" }'
done
