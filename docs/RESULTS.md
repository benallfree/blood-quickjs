# Test results

test262 at the revision QuickJS pins, `test262.conf` of QuickJS, strict and non-strict mode, both runners with the same settings (`tools/compare262.sh -a`). C is QuickJS at `a62efe5`.

| Date and time | Commit | Blood errors | C errors | Tests |
|---|---|---|---|---|
| 2026-12-27 03:16 | (from the cli agent's log) | 31,527 | 33 | 53,409 |
| 2026-12-27 03:29 | 146872a or older | 11,696 | 33 | 53,409 |
| 2026-12-27 03:31 | efbe4d2 | 7,832 | 33 | 53,409 |
| 2026-12-27 03:50 | 9384803 | 146 | 33 | 53,409 |
| 2026-12-27 04:05 | 5f659a9 | 34 | 33 | 53,409 |

At 5f659a9, the 33 tests that fail in C fail here too, and one more: `import-bytes/bytes-from-png.js`.

At 9384803, every test that fails in C fails here too (33), and 113 more: 112 Atomics tests that need several threads (`$262.agent`), and `import-bytes/bytes-from-png.js` (a module that is not UTF-8). Both counts leave out the same 45 excluded and 654 skipped tests.

At efbe4d2, 7,676 of the 7,799 tests that fail only in Blood are Temporal and Intl tests, not finished yet. The other 123 are almost all Atomics tests that need several threads sharing memory.

Since then (2026-12-27 03:55), with agents as threads: `built-ins/Atomics` 0 errors of 398, as in C; `SharedArrayBuffer`, `ArrayBuffer`, `DataView` and `TypedArrayConstructors` also 0.

## QuickJS's own tests

The list of `make test`, `tools/own_tests.sh`. The C build passes all of them. `test_bjson` and `test_point` need shared libraries, which the C build does not make on macOS.

2026-12-27 04:05: 9 of 10 pass. Failure:

- `test_builtin`: `test_weak_ref` expects a `WeakRef` to be empty as soon as the last reference is gone. C frees by reference count; this engine frees when the collector runs. By design. With those two assertions removed in a scratch copy, the rest of the file passes.

## Speed

`tools/bench/p.sh`: user CPU time in seconds, the best of three interleaved runs, on an Apple M1 Max that other work shares. C is `ref/quickjs/qjs`. "Before" is 63c1220, measured the same way earlier the same day; "after" is d79259f, 2026-12-27.

| Script | Blood | C | Blood/C after | Blood/C before |
|---|---|---|---|---|
| empty | 0.441 | 0.443 | 1.00 | 1.29 |
| loop | 0.443 | 0.960 | 0.46 | 0.44 |
| fib | 0.423 | 0.378 | 1.12 | 1.37 |
| float | 0.752 | 0.776 | 0.97 | 1.05 |
| closure | 0.225 | 0.197 | 1.14 | 1.70 |
| prop | 0.337 | 0.267 | 1.26 | 1.62 |
| method | 0.400 | 0.385 | 1.04 | 1.56 |
| array | 0.341 | 0.275 | 1.24 | 1.58 |
| append | 0.136 | 0.125 | 1.09 | 1.30 |
| typed | 0.626 | 0.578 | 1.08 | 1.23 |
| str | 0.350 | 0.334 | 1.05 | 1.12 |
| alloc | 0.275 | 0.321 | 0.86 | 1.06 |
| push | 0.206 | 0.292 | 0.71 | 1.66 |
| join | 0.074 | 0.066 | 1.12 | 2.23 |
| sort | 0.276 | 0.266 | 1.04 | 1.99 |
| iter | 0.179 | 0.127 | 1.41 | 2.33 |
| map | 0.272 | 0.254 | 1.07 | 1.73 |
| gens | 0.231 | 0.206 | 1.12 | 1.56 |
| asy | 0.173 | 0.200 | 0.86 | 1.89 |

`tools/bench/micro.sh` (`microbench.js` of QuickJS, 75 tests), geometric mean of Blood/C: 1.65 before, 1.28 after (one run each, the second one commit of documents earlier). The highest now: `string_build_large2` 2.93, `array_length_decr` 2.40, `array_for_in` 2.32, `regexp_utf16` 2.26, `string_build3` 2.21.

What is left above 1.3 in the first table is `iter`, iterator helpers. Its profile has no single hot place: every item goes from native code into a JavaScript callback and back, and through a native frame for each helper, which stack traces show.

A build with a profile (`blood build qjs.main --pgo generate=DIR`, a run, `xcrun llvm-profdata merge`, `--pgo use=FILE`) was 8 to 17 % faster on `iter`, `sort`, `loop`, `alloc`, `prop` and `fib`, and 6 to 9 % slower on `push` and `float`. This was measured before the last changes. It is not the default.

## Memory and size

`tools/bench/measure.py 3`, 2026-12-27: peak memory in MB and CPU time in seconds. "Before" is 0d191eb.

| Script | Blood before | Blood | C | Blood/C | CPU before | CPU | CPU of C |
|---|---|---|---|---|---|---|---|
| mem/json | 501 | 135 | 77 | 1.76 | 0.60 | 0.30 | 0.39 |
| mem/strings | 135 | 39 | 27 | 1.42 | 0.09 | 0.05 | 0.04 |
| mem/tree | 196 | 142 | 109 | 1.30 | 0.09 | 0.08 | 0.16 |
| mem/array | 107 | 52 | 42 | 1.23 | 0.13 | 0.13 | 0.14 |
| mem/churn | 20 | 8 | 3 | 3.25 | 0.62 | 0.61 | 0.48 |
| join | 24 | 7 | 3 | 2.61 | 0.08 | 0.05 | 0.07 |
| alloc | 19 | 8 | 3 | 3.12 | 0.27 | 0.28 | 0.32 |
| push | 15 | 9 | 4 | 2.54 | 0.21 | 0.21 | 0.29 |
| empty | 5 | 5 | 2 | 1.81 | 0.44 | 0.44 | 0.44 |

`qjs` is 3.78 MB (before: 4.96 MB; C, stripped: 2.14 MB). `blood build --opt 2` makes it 0.2 MB smaller, with the same times in the six benchmarks that were compared. About 0.4 MB of it are strings, mostly the locale tables of Intl.

`tools/bench/micro.sh -n 2` after this work, 2026-12-27: geometric mean of Blood/C 1.21, and 0.95 of the time of 0d191eb. The slowest test against 0d191eb is `sort_bench` at 1.07. `string_build3` is 1.33 times C, `string_build_large2` 1.17, `array_slice` 0.51.
