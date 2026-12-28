# Embedding API

What a long-running host application needs from the engine. The functions are in `api.blood`, the service that the host provides in `host.blood`. The package `embed/` is a complete example: `app.blood` has the host's side, `main.blood` runs two handlers at once (`blood run embed.main`), and the tests cover every line of this list. The examples below are from there.

- [x] One runtime and realm that live for the whole process, with global state kept between calls.
- [x] Evaluate a script with a file name; stack traces give file and line.
- [x] ES modules with a host-supplied loader, and top-level await.
- [x] Host functions that carry host data, and can throw a JavaScript error.
- [x] Promises that the host creates and settles later; reading a promise's state and result; running pending jobs one at a time or until none is left.
- [x] Host classes: objects with a host handle, a prototype, a finalizer, and host-defined get, set, has, delete and own keys.
- [x] Calling a JavaScript function from the host, and nested calls (JavaScript, host, JavaScript).
- [x] Suspending a JavaScript call while its host call waits, running other calls in the same realm meanwhile, and resuming it with a result or an exception. Possible when no native frame lies between the entry and the host call: the frame and stack region are copied out as for generators.
- [x] Limits: a memory cap that gives a catchable out-of-memory error, an interrupt check for CPU and wall time, and a stack depth limit.
- [x] No script may cause a Blood trap: a trap ends the host process. Tested with the scripts in `embed/limits_tests.blood`; see "Limits" for the native stack.
- [x] Values both ways: strings with embedded zero characters, ArrayBuffer and typed arrays, arrays, plain objects, integers and doubles, JSON parse and stringify.
- [x] Memory use reporting and an explicit collection.

## Start

```blood
let cx = quickjs.js_new_engine(quickjs.Limits { memory: 64 << 20 })
let _ = quickjs.js_eval(mut cx, HANDLERS, "handlers.js", 0)?
```

`cx` is the runtime with its realm. Everything that can run JavaScript needs the `Host` service, so the host puts its code in `provide { AppHost(st) } { .. }`. A layer cannot change its own fields: the example keeps the host's state in a `Mutex` that the layer has a view of.

A function that fails with `Throw` leaves the exception in `cx`:

```blood
let e = quickjs.js_take_error(mut cx)
std.sys.Stdio.eprintln(quickjs.js_error_text(mut cx, e))
```

`js_error_text` is the message and the stack trace, with file, line and column. `js_error_is_interrupt(cx)`, asked before `js_take_error`, tells whether a time limit or an interrupt ended the call.

## How long a value lives

A `Val` is a plain number to Blood; the collector does not see the ones that Blood variables hold. It runs only while JavaScript runs, or in `js_run_gc`.

- Inside a host function: arguments and everything the engine returned stay alive until the function returns.
- Outside: everything the engine returned stays alive until the host lets go of it with `cx.release`. A host that never does this keeps everything.

```blood
let scope = cx.mark()
// calls; their results are good until here
cx.release(scope)
```

`cx.release(0)` after each request lets go of all of it. For a value that has to live longer, take a handle:

```blood
let handle = quickjs.js_new_handle(mut cx, quickjs.js_get_property_str(mut cx, global, "handle")?)
cx.release(0)
let r = quickjs.js_call(mut cx, quickjs.js_handle_value(cx, handle), quickjs.UNDEFINED, [arg])?
quickjs.js_free_handle(mut cx, handle)
```

A freed handle gives `UNDEFINED`, also after its place went to another one.

## Host functions

```blood
let v = quickjs.js_new_host_function(mut cx, F_LOG, "log", 1)
let _ = quickjs.js_set_property_str(mut cx, global, "log", v)?
```

The number is the host's own, below 65536. Calls arrive in `Host.call(mut cx, id, this, args)`:

```blood
F_FAIL => {
    let s = quickjs.js_to_text(mut cx, a0)?
    fail cx.range_error(s)
},
F_CALL_BACK => quickjs.js_call(mut cx, a0, quickjs.UNDEFINED, [cx.arg(args, 1)])?,
```

`js_new_host_function_data` attaches values, which `cx.func_data(args, i)` reads. A host function can call JavaScript, which can call the host again.

## Promises and jobs

```blood
let d = quickjs.js_new_deferred(mut cx)?
st.with { mut a => a.promised.push(d) }
quickjs.js_deferred_promise(cx, d)
```

Later, once, `js_resolve(mut cx, d, v)` or `js_reject(mut cx, d, reason)`; a second time has no effect. The engine runs no job by itself: call `js_run_jobs(mut cx)` after each call into JavaScript, or `js_run_job` for one at a time. Both throw what a job throws. `js_promise_status(cx, p)` is `.Pending`, `.Fulfilled(v)`, `.Rejected(e)` or `.NotPromise`. After `js_track_rejections`, `js_take_rejections` gives the reasons of rejected promises that nothing handled.

## Modules

`js_eval_module(mut cx, src, filename)` and `js_import(mut cx, name)` return a promise. Imports come from `Host.module_name` (resolve a name against the importing module) and `Host.module_source`; `Host.module_bytes` gives the content of a `type: "bytes"` module, and by default the bytes of the source text.

## Calls that wait

A host function can leave its caller waiting, without a promise and without blocking the thread:

```blood
F_WAIT => {
    let n = quickjs.js_to_int32(mut cx, a0)?
    let call = quickjs.js_suspend_call(mut cx)?
    st.with { mut a => a.waiting.push(Waiting { call, n }) }
    quickjs.SUSPENDED
},
```

The JavaScript has to be started with `js_call_start` or `js_eval_start`. They return `.Done(v)`, or `.Suspended(s)` when a host function waits. Then other calls can run in the same realm. When the answer is there:

```blood
match quickjs.js_resume(mut cx, w.call, quickjs.mk_int(w.n * 100))? {
    .Done(v) => quickjs.js_to_text(mut cx, v)?,
    .Suspended(_) => "waiting",
}
```

- `js_resume` makes the host function return the value, `js_resume_throw` makes it throw. A suspension can be resumed once; the call can wait again, with a new one.
- `js_drop_suspension` frees a call that will never go on. Nothing in it runs, not even `finally`.
- In an async function, only that function waits: its caller gets the promise as usual, and `js_resume` returns `.Done(undefined)`. This also works in jobs, after an `await`.
- Waiting is not possible when a built-in function, a getter or a conversion is between the start and the host function, as in `[1].map(wait)`, nor in generators, direct `eval`, modules before their first `await`, and code started with `js_eval` or `js_call`. `js_suspend_call` then throws a TypeError that says so.

## Host classes

```blood
let class = quickjs.js_new_host_class(mut cx, quickjs.HostClassDef { name: "Doc", intercept: true, finalize: true })
let proto = quickjs.js_host_class_proto(cx, class)
let ctor = quickjs.js_new_host_constructor(mut cx, class, F_DOC, "Doc", 0)
```

An object has a `u32` handle, for example an index in a table of the host. `js_new_host_object(mut cx, class, handle)` makes one; in a constructor, `js_new_host_object_for(mut cx, class, handle, this)` also gets subclasses right. `js_host_handle(mut cx, v, class)` reads the handle, or throws a TypeError for another value: use it in methods. `js_host_object_store` keeps JavaScript values in an object, as long as it lives.

With `intercept`, the engine asks the host about each property that the object does not have itself: `Host.object_get`, `object_has`, `object_set`, `object_delete` and `object_keys`. The defaults have no properties. Returning false from `object_set` makes an ordinary property. Keys are strings or symbols. A property of the host is always writable, enumerable and configurable.

With `finalize`, the engine notes the handle when the object is collected. The host asks for the list, because a finalizer cannot run in the middle of a collection:

```blood
for f in quickjs.js_take_freed(mut cx) { st.with { mut a => a.docs[f.handle] = Doc { open: false } } }
```

## Values

| JavaScript | to JavaScript | from JavaScript |
|---|---|---|
| number | `quickjs.mk_int`, `quickjs.mk_f64`, `quickjs.mk_i64` | `js_to_int32`, `js_to_float64` |
| string | `cx.str` | `js_to_text`; unpaired surrogates become U+FFFD |
| string, exact code units | `js_new_string16` | `js_string_units` |
| array | `js_create_array` | `js_array_values` |
| object | `js_new_object`, `js_set_property_str` | `js_get_property_str`, `js_object_keys` |
| JSON text | `js_parse_json` | `js_to_json`; none for `undefined` and functions |
| Uint8Array | `js_new_bytes` | `js_to_bytes`, also for other typed arrays and ArrayBuffer |

## Limits

`quickjs.Limits` has the memory, the size of the VM stack, and the call depths. `js_set_limits` changes them.

- Memory: an InternalError "out of memory" that JavaScript can catch. The count is an estimate of what the program holds; the process can use several times as much, because tables grow by doubling and are not given back. After a failure the program gets a quarter more, so that its handler can run. After that every check fails until something is let go.
- Time: `js_set_deadline(mut cx, ns)` stops JavaScript when `Host.now_ns()` reaches `ns`, and `Host.interrupted()` stops it when it returns true. JavaScript cannot catch this, and `finally` does not run. The engine asks after some thousands of steps, in built-in functions and in the compiler too. Set the deadline again before each call and before `js_resume`. An async function that is stopped leaves its promise pending.
- Depth: an InternalError "stack overflow" that JavaScript can catch. `Limits.depth` protects the stack of the host's thread. The default, 1200, was enough in tests with 2 MB in a release build. A build with `--dev` needs more than 8 MB for some scripts: use a lower depth there, and for threads with a small stack.

After any of these the runtime can be used again.

`js_memory_usage(cx)` reports the bytes and the number of objects, strings, functions, handles, waiting calls and jobs. `js_run_gc(mut cx)` collects now. Call it only outside of host functions, or when every value that is still needed is on the scope or in a handle.
