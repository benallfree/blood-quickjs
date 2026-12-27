#!/bin/sh
# QuickJS's own tests (the list of `make test`), with the C build and with ours.
top=$(cd "$(dirname "$0")/.." && pwd); cd "$top/ref/quickjs" || exit 1
mkdir -p "$top/logs/own"
for t in "tests/test_closure.js" "tests/test_language.js" "--std tests/test_builtin.js" "tests/test_loop.js" "tests/test_bigint.js" \
  "tests/test_cyclic_import.js" "tests/test_worker.js" "tests/test_std.js" "tests/test_rw_handler.js" "--experimental tests/test_intl.js"; do
  n=$(basename "${t##* }" .js); r="$n"
  for e in c ours; do
    [ $e = c ] && q=./qjs || q="$top/out/qjs"
    timeout 60 $q $t >"$top/logs/own/$n.$e.txt" 2>&1 </dev/null; c=$?
    [ $c = 0 ] && r="$r  $e: pass" || r="$r  $e: FAIL($c)"
  done
  echo "$r"
done
