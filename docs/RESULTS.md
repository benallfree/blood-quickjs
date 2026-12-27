# Test results

test262 at the revision QuickJS pins, `test262.conf` of QuickJS, strict and non-strict mode, both runners with the same settings (`tools/compare262.sh -a`). C is QuickJS at `a62efe5`.

| Date and time | Commit | Blood errors | C errors | Tests |
|---|---|---|---|---|
| 2026-12-27 03:16 | (from the cli agent's log) | 31,527 | 33 | 53,409 |
| 2026-12-27 03:29 | 146872a or older | 11,696 | 33 | 53,409 |
| 2026-12-27 03:31 | efbe4d2 | 7,832 | 33 | 53,409 |

At efbe4d2, 7,676 of the 7,799 tests that fail only in Blood are Temporal and Intl tests, not finished yet. The other 123 are almost all Atomics tests that need several threads sharing memory.

## QuickJS's own tests

The list of `make test`, `tools/own_tests.sh`. The C build passes all of them. `test_bjson` and `test_point` need shared libraries, which the C build does not make on macOS.

2026-12-27 03:34: 6 of 10 pass. Failures:

- `test_builtin`: `test_weak_ref` expects a `WeakRef` to be empty as soon as the last reference is gone. C frees by reference count; this engine frees when the collector runs. By design. With those two assertions removed in a scratch copy, the rest of the file passes.
- `test_worker`: sends a `SharedArrayBuffer` to a worker. To do.
- `test_rw_handler`: watches 100 pipes; our event loop watches 16 at a time and waits forever. To do.
- `test_intl`: DateTimeFormat is not finished.
