# Benchmarks

`speed-*.svg` and `memory-*.svg` compare the `qjs` of this repository with the `qjs` that QuickJS builds from C, on 26 small JavaScript programs. The programs are in `tools/bench/`; those whose names start with `mem/` are the memory tests in `tools/bench/mem/`.

`results.csv` has the measurements: commit `b262717` compiled by [Plasma](https://github.com/bloodhq/plasma) 0.0.26, 2026-12-28, the best of five runs on an Apple M1 Max that was also doing other work. CPU time is user and system time. The ratios are Blood divided by C, from unrounded numbers. The speed chart shows the inverse of the CPU time ratio.

`python3 benchmarks/charts.py` draws the charts from `results.csv`.

To measure again, build both programs and copy the numbers of the table that `measure.py` prints into `results.csv`:

```bash
tools/fetch_ref.sh
plasma build qjs.main -o out/qjs
tools/bench/measure.py 5
```

`docs/RESULTS.md` has the earlier measurements and the QuickJS microbenchmarks.
