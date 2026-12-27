# Test results

test262 at the revision QuickJS pins, `test262.conf` of QuickJS, strict and non-strict mode, both runners with the same settings (`tools/compare262.sh -a`). C is QuickJS at `a62efe5`.

| Date and time | Commit | Blood errors | C errors | Tests |
|---|---|---|---|---|
| 2026-12-27 03:16 | (from the cli agent's log) | 31,527 | 33 | 53,409 |
| 2026-12-27 03:29 | 146872a or older | 11,696 | 33 | 53,409 |
| 2026-12-27 03:31 | efbe4d2 | 7,832 | 33 | 53,409 |

At efbe4d2, 7,676 of the 7,799 tests that fail only in Blood are Temporal and Intl tests, not finished yet. The other 123 are almost all Atomics tests that need several threads sharing memory.
