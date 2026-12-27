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
