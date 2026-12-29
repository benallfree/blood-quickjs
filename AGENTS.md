# Working on quickjs

The engine is the package `quickjs` at the top of the repository. `ext/`, `cli/`, `test262/`, `bcdump/`, `embed/` and `fuzz/` are packages that use it.

Read `docs/DESIGN.md` first, then the kernel files it names. Load the `blood` skill before writing Blood.

## Porting rules

- Port the C code, function by function, in the same order. Do not redesign, and do not write from memory of the spec: error messages, evaluation order and edge cases come from the C code.
- Names: the C name in snake case. `JS_ToInt32` is `js_to_int32`; `js_array_push` keeps its name. Drop `Free` variants and all reference counting (`JS_DupValue`, `JS_FreeValue`, `JS_FreeAtom`).
- Signatures: `JSContext *ctx` is `mut cx: Rt`; `JSValue` is `Val`; `JSAtom` is `u32`; `JSObject *` is a `u32` handle; `BOOL` is `bool`; `int`/`uint32_t`/`int64_t` are `i32`/`u32`/`i64`. A C function that returns -1 or `JS_EXCEPTION` on error is `fails { Throw }`, and its result is what is left: nothing, a `bool`, a `Val`. Out parameters become the result, or a tuple in the order of the parameters. `(int argc, JSValueConst *argv)` in a helper is `args: [Val]`.
- Anything that can run JavaScript needs `needs { Host }`.
- `cx.objs[h]` where C has `p->`. Read a field again after a call that can change it.
- In the parser, `JSParseState *s` is `mut s: Parser`, after `mut cx: Rt` where that is needed. `JSFunctionDef *fd` is an index, `fd: u64`, into `s.fds`. Emit helpers that cannot fail take only `mut s: Parser`. A source pointer is a `u32` offset. `*pp` cursors become `s.at` or a returned offset.
- Doc comments say what a function does when the name does not. No history, no "ported from".
- No `Unsafe`, no FFI, no new dependencies in the engine.
- Arithmetic that wraps in C needs `@overflow(wrap)` in Blood; everything else traps. A trap is a crash of the embedder: JavaScript input must never cause one.

## Tests

- Never weaken, skip or special-case a test to raise a pass count. Record what fails.
- The workspace needs Blood 0.0.26, or [Plasma](https://github.com/bloodhq/plasma) 0.0.26. With Plasma, run `plasma` where a command here says `blood`. The scripts use `plasma` if it is installed.
- `tools/t.sh NAME SECONDS ARGS...` runs `blood` with a time limit and logs to `logs/NAME.log`.
- Compare with the C build: `ref/quickjs/qjs`, which `tools/fetch_ref.sh` makes. In another worktree, copy `ref/quickjs` (`cp -Rc` on a Mac): Blood 0.0.26 refuses a symbolic link in a package.
- test262: `tools/compare262.sh test262/test/built-ins/Array` builds our runner, runs the C one and ours on that directory of `ref/quickjs`, and prints both result lines, the most frequent messages and the tests that only ours fails. All of them: `logs/compare262/only_ours.txt`. Every test: `nohup tools/compare262.sh -t 1500 >logs/compare262.log 2>&1 </dev/null &`.
- One test with its output: `cd ref/quickjs && ../../out/run-test262 -c test262.conf -v -f test262/test/built-ins/Array/length.js`.
- A script: `blood build --dev qjs.main -o out/qjs`, then `out/qjs FILE`.
- Random programs: `tools/fuzz/run.py KIND --seeds 1:101` compares `out/qjs` with C; KIND is `prog` (whole programs), `builtin` (calls of every built-in), `regexp`, `text` (numbers, dates, JSON, strings), `syntax` `mutate` (changed test262 files) or `ext` (Temporal and Intl). `--one SEED:INDEX` shows one program. With `--stress`, `out/fuzz` (`blood build fuzz.main -o out/fuzz`) collects at every step. `out/fuzz --limits FILE` runs the programs of a generated file (`logs/tmp/fuzz/`) with small limits and checks that the runtime works afterwards; `out/fuzz --repeat 1000 FILE` shows what a runtime holds.
- Hostile scripts: `python3 tools/hostile.py out/qjs tools/hostile.txt`, and `tools/hostile_ext.txt` for Temporal and Intl. It prints those that trap, hang or use much memory.
- A Blood bug or limit: a minimal reproduction in `repros/<name>/` with a README line, then a workaround.
