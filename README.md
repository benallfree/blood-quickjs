# blood-quickjs

[QuickJS](https://bellard.org/quickjs/) by Fabrice Bellard and Charlie Gordon, ported to [Blood](https://github.com/anomalyco/blood), as the package `quickjs` for Blood 0.0.25. The engine has no access to files, the network or the clock. What it needs from outside, such as output and modules, it asks the program for through the service `quickjs.Host`.

## Use

```blood
deps: [
    Dep {
        name: "quickjs"
        source: .Git {
            url: "https://github.com/benallfree/blood-quickjs.git"
            rev: "COMMIT"
        }
        caps: []
    }
]
```

```blood
provide { quickjs.Host.Null } {
    let cx = quickjs.js_new_engine(quickjs.Limits {})
    let source = "[1, 2, 3].map(x => x * 2).join()"
    let value = quickjs.js_eval(mut cx, source, "a.js", 0)?
    let text = quickjs.js_to_text(mut cx, value)?
}
```

`quickjs.Host.Null` is a host that offers nothing. A program that wants `print`, modules or its own functions provides its own `quickjs.Host`: `host.blood` describes every function of it. `api.blood` and `embed.blood` have the functions for calls, handles, limits, jobs and host objects.

## Source

The files are generated from the engine of a larger repository that isn't published. The namespace was `js` until version 0.1.0 and is `quickjs` since 0.2.0.

## License

MIT, like QuickJS. See `LICENSE`.
