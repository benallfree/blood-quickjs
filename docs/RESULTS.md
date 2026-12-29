# Test results

test262 at the revision QuickJS pins, `test262.conf` of QuickJS, strict and non-strict mode, both runners with the same settings (`tools/compare262.sh -a`). C is QuickJS at `a62efe5`.

| Date and time | Commit | Blood errors | C errors | Tests |
|---|---|---|---|---|
| 2026-12-27 03:16 | (from the cli agent's log) | 31,527 | 33 | 53,409 |
| 2026-12-27 03:29 | 146872a or older | 11,696 | 33 | 53,409 |
| 2026-12-27 03:31 | efbe4d2 | 7,832 | 33 | 53,409 |
| 2026-12-27 03:50 | 9384803 | 146 | 33 | 53,409 |
| 2026-12-27 04:05 | 5f659a9 | 34 | 33 | 53,409 |
| 2026-12-27 06:50 | 27beccd | 33 | 33 | 53,409 |

At 27beccd the same 33 tests fail in both engines.

2026-12-28, at 0773015, after the engine moved to the top of the repository: a part of test262 in the default mode, `language`, `annexB`, `intl402/NumberFormat` and from `built-ins` `Array`, `Atomics`, `Date`, `Object`, `Promise`, `Proxy`, `RegExp`, `String`, `Temporal/PlainDate` and `TypedArray`. The same 11 tests fail in both engines.

At 5f659a9, the 33 tests that fail in C fail here too, and one more: `import-bytes/bytes-from-png.js`.

At 9384803, every test that fails in C fails here too (33), and 113 more: 112 Atomics tests that need several threads (`$262.agent`), and `import-bytes/bytes-from-png.js` (a module that is not UTF-8). Both counts leave out the same 45 excluded and 654 skipped tests.

At efbe4d2, 7,676 of the 7,799 tests that fail only in Blood are Temporal and Intl tests, not finished yet. The other 123 are almost all Atomics tests that need several threads sharing memory.

Since then (2026-12-27 03:55), with agents as threads: `built-ins/Atomics` 0 errors of 398, as in C; `SharedArrayBuffer`, `ArrayBuffer`, `DataView` and `TypedArrayConstructors` also 0.

## QuickJS's own tests

The list of `make test`, `tools/own_tests.sh`. The C build passes all of them. `test_bjson` and `test_point` need shared libraries, which the C build does not make on macOS.

2026-12-27 06:52, at 27beccd: 9 of 10 pass. Failure:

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

## Last measurement

At b262717, compiled by Plasma 0.0.26, 2026-12-28, `tools/bench/measure.py 5`: the best of five interleaved runs on an Apple M1 Max that other work shares. CPU time is user and system time. The second `array` and the lines after it are the memory tests in `tools/bench/mem`.

| Program | Blood CPU s | C CPU s | Ratio | Blood peak MB | C peak MB | Ratio | Same output |
|---|---|---|---|---|---|---|---|
| alloc | 0.29 | 0.34 | 0.84 | 5 | 3 | 2.14 | yes |
| append | 0.13 | 0.13 | 0.99 | 8 | 4 | 1.86 | yes |
| array | 0.25 | 0.30 | 0.86 | 5 | 3 | 1.85 | yes |
| asy | 0.19 | 0.21 | 0.90 | 6 | 3 | 2.15 | yes |
| closure | 0.20 | 0.21 | 0.94 | 5 | 3 | 1.83 | yes |
| empty | 0.52 | 0.50 | 1.05 | 5 | 2 | 1.82 | yes |
| fib | 0.39 | 0.41 | 0.96 | 5 | 3 | 1.80 | yes |
| float | 0.81 | 0.83 | 0.98 | 5 | 3 | 1.83 | yes |
| gens | 0.35 | 0.33 | 1.05 | 6 | 3 | 2.21 | yes |
| iter | 0.25 | 0.19 | 1.29 | 5 | 3 | 2.06 | yes |
| join | 0.08 | 0.09 | 0.88 | 5 | 3 | 2.02 | yes |
| loop | 0.36 | 1.04 | 0.35 | 5 | 3 | 1.84 | yes |
| map | 0.28 | 0.28 | 1.02 | 5 | 3 | 1.72 | yes |
| method | 0.42 | 0.42 | 1.01 | 5 | 3 | 2.09 | yes |
| prepend | 0.11 | 0.12 | 0.93 | 6 | 3 | 2.19 | yes |
| prepend_long | 0.09 | 0.10 | 0.92 | 6 | 3 | 2.04 | yes |
| prop | 0.23 | 0.29 | 0.82 | 5 | 3 | 1.81 | yes |
| push | 0.20 | 0.32 | 0.64 | 7 | 4 | 1.68 | yes |
| sort | 0.28 | 0.29 | 0.96 | 10 | 7 | 1.42 | yes |
| str | 0.25 | 0.36 | 0.69 | 5 | 3 | 1.83 | yes |
| typed | 0.49 | 0.61 | 0.79 | 5 | 3 | 1.82 | yes |
| array | 0.12 | 0.16 | 0.76 | 52 | 42 | 1.23 | yes |
| churn | 0.55 | 0.52 | 1.07 | 5 | 3 | 2.13 | yes |
| json | 0.30 | 0.43 | 0.68 | 115 | 78 | 1.48 | yes |
| strings | 0.04 | 0.05 | 0.78 | 32 | 27 | 1.15 | yes |
| tree | 0.09 | 0.19 | 0.48 | 78 | 109 | 0.71 | yes |

Start and exit: 3.2 ms and 4.3 MB; C 2.8 ms and 2.5 MB.
Size of blood: 3.75 MB, stripped 3.75 MB
Size of c: 2.48 MB, stripped 2.14 MB

Geometric means of Blood/C over the 26 programs: CPU time 0.84 (0.94 at acf74b1, compiled by Blood 0.0.25), peak memory 1.75 (1.75 at acf74b1). A second measurement right after gave 0.85 and 1.76. Its CPU time ratios differ by at most 7 % from these, except for `join`, 14 %.

test262 in the default mode: 33 errors in 53,409 tests in both engines, the same tests.

## Measurement at acf74b1

Compiled by Blood 0.0.25, 2026-12-28, `tools/bench/measure.py 5`: the best of five interleaved runs on an Apple M1 Max that other work shares. CPU time is user and system time. The second `array` and the lines after it are the memory tests in `tools/bench/mem`.

| Program | Blood CPU s | C CPU s | Ratio | Blood peak MB | C peak MB | Ratio | Same output |
|---|---|---|---|---|---|---|---|
| alloc | 0.31 | 0.36 | 0.86 | 6 | 3 | 2.21 | yes |
| append | 0.16 | 0.14 | 1.19 | 9 | 5 | 1.72 | yes |
| array | 0.41 | 0.32 | 1.28 | 5 | 3 | 1.85 | yes |
| asy | 0.20 | 0.23 | 0.87 | 6 | 3 | 2.16 | yes |
| closure | 0.26 | 0.22 | 1.15 | 5 | 3 | 1.84 | yes |
| empty | 0.51 | 0.50 | 1.02 | 5 | 2 | 1.84 | yes |
| fib | 0.47 | 0.42 | 1.12 | 5 | 3 | 1.79 | yes |
| float | 0.86 | 0.86 | 1.00 | 5 | 3 | 1.85 | yes |
| gens | 0.26 | 0.23 | 1.17 | 6 | 3 | 2.14 | yes |
| iter | 0.19 | 0.14 | 1.33 | 5 | 3 | 2.08 | yes |
| join | 0.06 | 0.08 | 0.79 | 5 | 3 | 2.01 | yes |
| loop | 0.50 | 1.08 | 0.46 | 5 | 3 | 1.86 | yes |
| map | 0.31 | 0.29 | 1.09 | 5 | 3 | 1.71 | yes |
| method | 0.45 | 0.43 | 1.04 | 5 | 3 | 2.09 | yes |
| prepend | 0.12 | 0.12 | 1.01 | 6 | 3 | 2.18 | yes |
| prepend_long | 0.10 | 0.10 | 0.92 | 6 | 3 | 2.03 | yes |
| prop | 0.33 | 0.29 | 1.13 | 5 | 3 | 1.85 | yes |
| push | 0.23 | 0.33 | 0.72 | 8 | 4 | 1.88 | yes |
| sort | 0.30 | 0.30 | 0.97 | 10 | 8 | 1.28 | yes |
| str | 0.28 | 0.38 | 0.75 | 5 | 3 | 1.81 | yes |
| typed | 0.73 | 0.65 | 1.12 | 5 | 3 | 1.82 | yes |
| array | 0.15 | 0.16 | 0.90 | 52 | 42 | 1.23 | yes |
| churn | 0.67 | 0.56 | 1.20 | 5 | 3 | 2.12 | yes |
| json | 0.33 | 0.46 | 0.71 | 116 | 78 | 1.49 | yes |
| strings | 0.04 | 0.05 | 0.82 | 32 | 27 | 1.15 | yes |
| tree | 0.11 | 0.21 | 0.51 | 78 | 109 | 0.71 | yes |

Start and exit: 3.8 ms and 4.4 MB; C 3.1 ms and 2.5 MB.
Size of blood: 3.76 MB, stripped 3.76 MB
Size of c: 2.48 MB, stripped 2.14 MB

Geometric means of Blood/C over the 26 programs: CPU time 0.94 (0.99 at 27beccd), peak memory 1.75 (2.08 at 27beccd).

All 71 tests of `microbench.js`, one run each, four parts at the same time: geometric mean of Blood/C 1.13, and 0.94 of the time of 864c48c. Most improved against 864c48c: `array_length_decr` 0.55, `array_for_in` 0.64, `regexp_utf16` 0.68. `array_slice` takes 1.83 times as long as at 864c48c, because the collector runs more often; it is 0.87 times C. The slowest against C: `string_concat` 1.87, `prop_delete` 1.84, `string_template` 1.74, `float_toFixed` 1.69.

test262 in the default mode: 33 errors in 53,409 tests in both engines, the same tests.

## Measurement at 27beccd

`tools/bench/measure.py 5`: the best of five interleaved runs on an Apple M1 Max that other work shares. CPU time is user and system time. The second `array` and the lines after it are the memory tests in `tools/bench/mem`.

| Program | Blood CPU s | C CPU s | Ratio | Blood peak MB | C peak MB | Ratio | Same output |
|---|---|---|---|---|---|---|---|
| alloc | 0.28 | 0.32 | 0.88 | 8 | 3 | 3.12 | yes |
| append | 0.14 | 0.13 | 1.09 | 9 | 4 | 2.56 | yes |
| array | 0.35 | 0.28 | 1.26 | 5 | 3 | 1.84 | yes |
| asy | 0.17 | 0.20 | 0.85 | 8 | 3 | 3.01 | yes |
| closure | 0.23 | 0.20 | 1.14 | 5 | 3 | 1.86 | yes |
| empty | 0.44 | 0.44 | 0.99 | 5 | 2 | 1.83 | yes |
| fib | 0.41 | 0.37 | 1.10 | 5 | 3 | 1.83 | yes |
| float | 0.75 | 0.78 | 0.97 | 5 | 3 | 1.85 | yes |
| gens | 0.23 | 0.21 | 1.09 | 7 | 3 | 2.85 | yes |
| iter | 0.17 | 0.13 | 1.35 | 6 | 3 | 2.27 | yes |
| join | 0.05 | 0.07 | 0.82 | 7 | 3 | 2.64 | yes |
| loop | 0.44 | 0.96 | 0.46 | 5 | 3 | 1.85 | yes |
| map | 0.28 | 0.26 | 1.08 | 5 | 3 | 1.73 | yes |
| method | 0.40 | 0.39 | 1.02 | 9 | 3 | 3.32 | yes |
| prepend | 0.15 | 0.11 | 1.39 | 7 | 3 | 2.84 | yes |
| prepend_long | 0.11 | 0.09 | 1.21 | 8 | 3 | 2.64 | yes |
| prop | 0.33 | 0.27 | 1.25 | 5 | 3 | 1.85 | yes |
| push | 0.21 | 0.30 | 0.71 | 9 | 4 | 2.10 | yes |
| sort | 0.27 | 0.27 | 1.00 | 9 | 6 | 1.47 | yes |
| str | 0.36 | 0.34 | 1.05 | 5 | 3 | 1.85 | yes |
| typed | 0.64 | 0.59 | 1.09 | 5 | 3 | 1.86 | yes |
| array | 0.13 | 0.15 | 0.86 | 52 | 42 | 1.23 | yes |
| churn | 0.62 | 0.49 | 1.28 | 8 | 3 | 3.31 | yes |
| json | 0.29 | 0.40 | 0.73 | 135 | 77 | 1.76 | yes |
| strings | 0.06 | 0.04 | 1.36 | 39 | 27 | 1.42 | yes |
| tree | 0.08 | 0.15 | 0.50 | 142 | 109 | 1.30 | yes |

Start and exit: 2.5 ms and 4.3 MB; C 2.2 ms and 2.5 MB.
Size of blood: 3.78 MB, stripped 3.78 MB
Size of c: 2.48 MB, stripped 2.14 MB

`tools/bench/micro.sh -n 2`: geometric mean of 75 tests 1.22 times C. The slowest: `array_length_decr` 2.27, `regexp_utf16` 2.26, `float_toFixed` 2.13, `array_for_in` 2.04, `string_build1` 2.00.
