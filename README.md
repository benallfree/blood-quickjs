# quickjs-blood

A JavaScript engine written in [Blood](https://github.com/anomalyco/blood). It is a port of [QuickJS](https://github.com/bellard/quickjs) by Fabrice Bellard and Charlie Gordon, not a binding: no C code is linked in.

Status: in progress. `docs/DESIGN.md` describes the engine.

- `engine/`: the engine, a Blood package named `quickjs` with no host access of its own.
- `cli/`: the `qjs` command.
- `test262/`: the test262 runner.
- `tools/`: table generators and scripts.

## Source

Ported from QuickJS commit `a62efe500e6c9c59db8448b1c2976c25c8c95316` (version 2026-06-04). `tools/fetch_ref.sh` clones it into `ref/`, which is not committed, along with test262 at the revision QuickJS pins.

Blood 0.0.25 is pinned in `workspace.blood`.

## License

MIT, with QuickJS's copyright notice: see `LICENSE`. The Unicode tables come from the Unicode Character Database through QuickJS's generated tables (Unicode License).
