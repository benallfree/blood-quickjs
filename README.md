# quickjs

[QuickJS](https://bellard.org/quickjs/) by Fabrice Bellard and Charlie Gordon, ported to [Blood](https://github.com/anomalyco/blood), as the package `quickjs` for Blood 0.0.26. The engine has no access to files, the network or the clock. What it needs from outside, such as output and modules, it asks the program for through the service `quickjs.Host`.

## Install

### Command line

```bash
blood pkg add github:bloodhq/quickjs@v0.2.0
```

This adds the package to `package.blood` and records the exact commit in `package.lock`.

### By hand

Add this to `package.blood`:

```blood
deps: [
    Dep {
        name: "quickjs"
        source: .Git {
            url: "https://github.com/bloodhq/quickjs.git"
            tag: "v0.2.0"
        }
    }
]
```

Then run `blood pkg lock`.

## Use

```blood
provide { quickjs.Host.Null } {
    let cx = quickjs.js_new_engine(quickjs.Limits {})
    let source = "[1, 2, 3].map(x => x * 2).join()"
    let value = quickjs.js_eval(mut cx, source, "a.js", 0)?
    let text = quickjs.js_to_text(mut cx, value)?
}
```

`quickjs.Host.Null` is a host that offers nothing. A program that wants `print`, modules or its own functions provides its own `quickjs.Host`: `host.blood` describes every function of it. `api.blood` and `embed.blood` have the functions for calls, handles, limits, jobs and host objects.

`docs/EMBEDDING.md` explains these functions with examples, and `embed/` is a complete program with tests.

## What is in this repository

The engine is the package at the top, so that other projects can name this repository as its source. A project that depends on `quickjs` builds only this package. These folders are packages of their own:

- `ext/`: Temporal and Intl, the package `quickjs_ext`. Blood 0.0.26 refuses it as a `.Git` dependency, because the engine it needs is not in a subfolder of this repository.
- `cli/`: the `qjs` command, with the `std` and `os` modules.
- `embed/`: an example of a program that embeds the engine.
- `test262/`: runs the ECMAScript conformance tests.
- `bcdump/`: prints the bytecode of a script, to compare it with the C build.
- `fuzz/`: runs generated scripts with a collection at every step, with small limits, or many times in one runtime.

`tools/` has the table generators and test scripts, and `benchmarks/` the speed and memory charts.

`docs/DESIGN.md` describes the design, `docs/GAPS.md` the known differences from the C engine, and `docs/RESULTS.md` the test and speed results next to it.

## Speed and memory

On 26 small programs, this engine is faster than the C build of QuickJS on 20 and slower on 6. Its speed is 0.78 to 2.86 times that of C, and its peak memory is 0.71 to 2.21 times that of C. Measured on an Apple M1 Max on 2026-12-28, with the engine compiled by [Plasma](https://github.com/bloodhq/plasma) 0.0.26. Plasma is a fork of Blood that compiles interpreter loops to faster code; with Blood 0.0.25 the engine took about 14% more CPU cycles on 17 of these programs.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="benchmarks/speed-dark.svg">
  <img alt="Speed of each program compared with C QuickJS, from 2.86 times for loop to 0.78 times for iter" src="benchmarks/speed-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="benchmarks/memory-dark.svg">
  <img alt="Peak memory of each program compared with C QuickJS, from 0.71 times for mem/tree to 2.21 times for gens" src="benchmarks/memory-light.svg">
</picture>

[`benchmarks/`](benchmarks/README.md) has the measurements, the script that draws the charts, and how to run them again.

## The `qjs` command

```bash
blood build qjs.main -o out/qjs
out/qjs file.js        # run a file
out/qjs -e 'print(1)'  # run an expression
out/qjs                # REPL
out/qjs --help
```

`qjs --experimental` turns on Temporal and Intl, as in C.

## Source

Ported from QuickJS commit `a62efe500e6c9c59db8448b1c2976c25c8c95316` (version 2026-06-04). No C code is linked in. `tools/fetch_ref.sh` clones it into `ref/`, which is not committed, along with test262 at the revision QuickJS pins.

The namespace was `js` until version 0.1.0 and is `quickjs` since 0.2.0.

## License

MIT, like QuickJS. See `LICENSE`. The Unicode tables come from the Unicode Character Database through QuickJS's generated tables (Unicode License).
