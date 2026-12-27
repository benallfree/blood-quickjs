#!/bin/sh
# Runs the C test262 runner and ours on the same tests, and lists the tests that only ours fails.
# usage: tools/compare262.sh [-a] [-T threads] [-t seconds] [DIR]
#   DIR is relative to ref/quickjs, for example test262/test/built-ins/Array; default: all tests.
#   -a: strict and nostrict modes.  -t: time limit for each runner (default 100).
# Output: logs/compare262/{c,ours}.txt, only_ours.txt, only_c.txt, ours_failures.txt
top=$(cd "$(dirname "$0")/.." && pwd)
log=$top/logs/compare262
mode=; threads=6; limit=100
while getopts aT:t: o; do
  case $o in a) mode=-a;; T) threads=$OPTARG;; t) limit=$OPTARG;; *) exit 2;; esac
done
shift $((OPTIND - 1))
[ "$threads" -gt 6 ] && threads=6
# With one thread the C runner writes its report file into ref.
[ "$threads" -lt 2 ] && threads=2
dir=; [ -n "$1" ] && dir="-d $1"
bin=${RUN_TEST262:-$top/out/run-test262}
mkdir -p "$log"
cd "$top/ref/quickjs" || exit 1
echo "$(date +%T) C runner"
timeout "$limit" ./run-test262 -q $mode -c test262.conf -e /dev/null -T "$threads" $dir >"$log/c.txt" 2>&1 </dev/null
[ $? -eq 124 ] && echo "C runner stopped after $limit s"
echo "$(date +%T) our runner"
rm -f "$log/ours_failures.txt"
timeout "$limit" "$bin" -q $mode -c test262.conf -e /dev/null -T "$threads" --failures "$log/ours_failures.txt" $dir >"$log/ours.txt" 2>&1 </dev/null
[ $? -eq 124 ] && echo "our runner stopped after $limit s"
touch "$log/ours_failures.txt"
echo "C:    $(grep '^Result:' "$log/c.txt")"
echo "ours: $(grep '^Result:' "$log/ours.txt")"
grep -o '^test262/[^:]*\.js:' "$log/c.txt" | sort -u >"$log/c.names"
grep -o '^test262/[^:]*\.js:' "$log/ours_failures.txt" | sort -u >"$log/ours.names"
comm -13 "$log/c.names" "$log/ours.names" >"$log/only.names"
grep -F -f "$log/only.names" "$log/ours_failures.txt" >"$log/only_ours.txt"
comm -23 "$log/c.names" "$log/ours.names" >"$log/only_c.txt"
echo "$(wc -l <"$log/only_ours.txt" | tr -d ' ') tests fail only in ours ($log/only_ours.txt), $(wc -l <"$log/only_c.txt" | tr -d ' ') only in C"
head -50 "$log/only_ours.txt" | cut -c1-240
