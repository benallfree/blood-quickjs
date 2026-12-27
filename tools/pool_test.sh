#!/bin/sh
# Tests the worker pool of run-test262 without the engine: crashes, exits, timeouts and failures
# are results of single tests, and the run goes on.
# usage: tools/pool_test.sh [out/run-test262]
cd "$(dirname "$0")/.." || exit 1
bin=${1:-out/run-test262}
d=out/pool
mkdir -p $d/test
for i in 1 2 3 4 5 6 7 8 9 10 11 12; do echo ok > $d/test/ok$i.js; done
echo trap > $d/test/a_trap.js
echo trap > $d/test/z_trap.js
echo hang > $d/test/hang.js
echo fail > $d/test/fail.js
printf '[config]\nstyle=new\nmode=default\nverbose=yes\ntestdir=test\n' > $d/pool.conf
timeout 30 "$bin" --fake-engine -c $d/pool.conf -T 3 --time-limit 500 --failures $d/failures.txt >$d/out.txt 2>&1 </dev/null
grep -q '^Result: 4/16 errors, 4 new\|^Result: 4/16 errors$' $d/out.txt || { echo "FAIL: result"; cat $d/out.txt; exit 1; }
grep -q '^Of the errors: 2 crashes, 1 timeouts$' $d/out.txt || { echo "FAIL: crashes"; cat $d/out.txt; exit 1; }
[ "$(cut -d: -f1 $d/failures.txt | tr '\n' ' ')" = "$d/test/a_trap.js $d/test/fail.js $d/test/hang.js $d/test/z_trap.js " ] || { echo "FAIL: failures file"; cat $d/failures.txt; exit 1; }
echo "ok: pool"
