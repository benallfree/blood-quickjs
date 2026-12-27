# Working on quickjs-blood

Read `docs/DESIGN.md` first, then the kernel files it names. Load the `blood` skill before writing Blood.

## Porting rules

- Port the C code, function by function, in the same order. Do not redesign, and do not write from memory of the spec: error messages, evaluation order and edge cases come from the C code.
- Names: the C name in snake case. `JS_ToInt32` is `js_to_int32`; `js_array_push` keeps its name. Drop `Free` variants and all reference counting (`JS_DupValue`, `JS_FreeValue`, `JS_FreeAtom`).
- Signatures: `JSContext *ctx` is `mut cx: Rt`; `JSValue` is `Val`; `JSAtom` is `u32`; `JSObject *` is a `u32` handle; `BOOL` is `bool`; `int`/`uint32_t`/`int64_t` are `i32`/`u32`/`i64`. A C function that returns -1 or `JS_EXCEPTION` on error is `fails { Throw }`, and its result is what is left: nothing, a `bool`, a `Val`. Out parameters become the result, or a tuple in the order of the parameters. `(int argc, JSValueConst *argv)` in a helper is `args: [Val]`.
- Anything that can run JavaScript needs `needs { Host }`.
- `cx.objs[h]` where C has `p->`. Read a field again after a call that can change it.
- In the parser, `JSParseState *s` is `mut s: Parser`, after `mut cx: Rt` where that is needed. `JSFunctionDef *fd` is an index, `fd: u64`, into `s.fds`. Emit helpers that cannot fail take only `mut s: Parser`. A source pointer is a `u32` offset. `*pp` cursors become `s.at` or a returned offset.
- Doc comments say what a function does when the name does not. No history, no "ported from".
- No `Unsafe`, no FFI, no new packages in `engine/`.
- Arithmetic that wraps in C needs `@overflow(wrap)` in Blood; everything else traps. A trap is a crash of the embedder: JavaScript input must never cause one.

## Shared files

`runtime.blood`, `gc.blood`, `native.blood`, `call.blood` and `docs/DESIGN.md` are shared. Add lines; do not reorganize. Everything else has one owner at a time. If you need a function another file will own and it does not exist yet, call it by the name and signature these rules give, and put a stub in your own `stubs_<topic>.blood`; delete the stub when the real one lands.

## Tests

- Never weaken, skip or special-case a test to raise a pass count. Record what fails.
- `tools/t.sh NAME SECONDS ARGS...` runs `blood` with a time limit and logs to `logs/NAME.log`.
- Compare with the C build: `/Volumes/Code/repos/quickjs-blood/ref/quickjs/qjs`.
- test262: `tools/compare262.sh test262/test/built-ins/Array` builds our runner, runs the C one and ours on that directory of `ref/quickjs`, and prints both result lines, the most frequent messages and the tests that only ours fails. All of them: `logs/compare262/only_ours.txt`. Every test: `nohup tools/compare262.sh -t 1500 >logs/compare262.log 2>&1 </dev/null &`.
- One test with its output: `cd ref/quickjs && ../../out/run-test262 -c test262.conf -v -f test262/test/built-ins/Array/length.js` (in a worktree, use the full path of `out/run-test262`: `ref` is a link).
- A script: `blood build --dev qjs.main -o out/qjs`, then `out/qjs FILE`.
- Random programs: `tools/fuzz/run.py KIND --seeds 1:101` compares `out/qjs` with C; KIND is `prog` (whole programs), `builtin` (calls of every built-in), `regexp`, `text` (numbers, dates, JSON, strings), `syntax` `mutate` (changed test262 files) or `ext` (Temporal and Intl). `--one SEED:INDEX` shows one program. With `--stress`, `out/fuzz` (`blood build fuzz.main -o out/fuzz`) collects at every step. `out/fuzz --limits FILE` runs the programs of a generated file (`logs/tmp/fuzz/`) with small limits and checks that the runtime works afterwards; `out/fuzz --repeat 1000 FILE` shows what a runtime holds.
- Hostile scripts: `python3 tools/hostile.py out/qjs tools/hostile.txt`, and `tools/hostile_ext.txt` for Temporal and Intl. It prints those that trap, hang or use much memory.
- A Blood bug or limit: a minimal reproduction in `repros/<name>/` with a README line, then a workaround.

## Never get stuck

- Every command has a time limit (`timeout 60 ...`), at most 2 minutes in the foreground. Longer runs go to the background with output in a log file.
- Never leave a command waiting for input: add `</dev/null`.
- Never `pkill` or `killall`. Stop only what you started, by PID.
- At most one Blood build or test run at a time per agent. The Mac is shared and overloaded: run the test262 directories of your part only (`-t` is for the lead), and use `-k` for single tests while you work.
- Commit every working piece on your branch, at least after each finished group of functions.
- After each commit, append one line to `/Volumes/Code/repos/quickjs-blood/logs/progress/<topic>.md`: time, what is done, what is next.
- Stuck on one problem for more than 3 attempts: write it in the progress file, work around it or skip to the next piece.

## Worktrees and merging

- Work only in your own worktree and branch, `/Volumes/Code/repos/worktrees/quickjs-blood-<topic>`. `ref` in it is a link to the shared C sources: read and run them, never change them. `ref/quickjs-dump/qjs` prints the bytecode it compiles.
- Merge often: at every point where `blood check --all-errors` and `blood test` pass. Commit, `git rebase main`, run both again, then `git -C /Volumes/Code/repos/quickjs-blood merge --ff-only <branch>`. If main moved, repeat. Resolve conflicts by keeping both sides. Never stash, reset, or touch another branch, and never edit files in the main checkout.
- `tools/land.sh "message"` in your worktree does all of this: commit, rebase, check, test, merge. Do not keep a private copy.
- Temporary files go in `logs/tmp/` of your own worktree. The session's scratchpad directory is shared by all agents: do not use it.
- Never push, and never open issues or pull requests.
- Commit messages: one plain line, no attribution lines.
- Start no schedules and no other agents. Use no browser.
