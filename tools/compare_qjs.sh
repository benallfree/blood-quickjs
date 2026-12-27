#!/bin/bash
# Runs the same command lines with the C qjs and ours (out/qjs), and shows the differences.
# usage: tools/compare_qjs.sh
# Output: logs/compare_qjs/{c,ours}.txt, repl0.txt (C), repl1.txt (ours)
top=$(cd "$(dirname "$0")/.." && pwd); log=$top/logs/compare_qjs; mkdir -p "$log"
C=$top/ref/quickjs/qjs; O=$top/out/qjs
cd "$top/cli/compare" || exit 1
all() {
Q=$1
r() { echo "## $*"; timeout 10 "$Q" "$@" </dev/null 2>&1; echo "-> $?"; }
r --std std_os.js
r worker.js
r worker_shared.js
r worker_many.js
r worker_exit.js
r print.js
r -e 'print(/a\/[/]b/gi, /(?:)/, new RegExp("\n"))'
r -e 'throw new TypeError("x")'
r -e 'function f(){ null.x } f()'
r -e 'print(1'
r -e 'throw 5'
r nofile.js
r main.mjs a b
r main.js x
r -m bad.js
r --script main2.js
r -I inc.js -e 'print(inc)'
r --strict -e 'undef = 1'
r --std -e 'std.exit(7)'
r --std -e 'print("a"); std.exit("9")'
r -e 'print(scriptArgs)' p q
r --bogus
r --memory-limit 3q
r -q
r err.mjs
r miss.mjs
r --std -e 'os.setTimeout(()=>{throw new Error("in timer")},1); os.setTimeout(()=>print("later"),5)'
r --std -e 'var f=std.open("/tmp/qjs_cmp.txt","w"); f.puts("abc"); f.close(); f=std.open("/tmp/qjs_cmp.txt","a+"); f.puts("def"); f.seek(0,0); print(f.readAsString()); f.close(); print(std.loadFile("/tmp/qjs_cmp.txt")); f=std.open("/tmp/qjs_cmp.txt","r"); print(f.puts("x"), f.error(), f.readAsString(2)); os.remove("/tmp/qjs_cmp.txt")'
r --std -e 'print(std.__sprintObject({a:[1,2,{b:{c:1}}]}))'
echo "## stdin"; printf 'l1\nl2' | timeout 10 "$Q" --std -e 'print(std.in.getline(), std.in.getline(), std.in.getline(), std.in.eof())' 2>&1
echo "## handler"; printf 'zz' | timeout 10 "$Q" --std -e 'os.setReadHandler(0, () => { print("ready"); os.setReadHandler(0, null); })' 2>&1
}
all "$C" >"$log/c.txt"
all "$O" >"$log/ours.txt"
diff "$log/c.txt" "$log/ours.txt" && echo "command lines: same"
timeout 60 python3 repl.py "$log" "$C" "$O" </dev/null
cmp "$log/repl0.txt" "$log/repl1.txt" && echo "REPL: same"
