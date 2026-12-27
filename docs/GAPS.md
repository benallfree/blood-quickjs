# Known differences from C QuickJS

- Nesting: the parser reports "stack overflow" at 400 levels (`cx.max_depth`). C goes to about 700 nested brackets and about 13,000 unary operators. A chain of more than 400 `a ? b : c ? d : ..` branches compiles in C and fails here. To do: raise the limit, or count only what uses the native stack.
- Math: `sin`, `tan`, `acosh` and others differ from the macOS C library by at most 2 units in the last place.
- `expecting '..'` syntax errors for keyword tokens print a broken byte in C (marked unfinished there) and `U+FFFD` here.
- Locale callbacks (`JS_SetLocaleCallbacks`) are not ported.
- A module that cannot be read gives "could not load module filename '..'", the message of the C `qjs` loader; the C engine without a loader says "could not load module '..'".
- Modules with `type: "bytes"` come from `Host.module_source`, which is a `str`: only UTF-8 files are exact.
- JSON: `JSON.parse` and `JSON.stringify` report "stack overflow" at 3,200 nested levels (8 levels count as one of `cx.max_depth`). C's limit depends on its stack size.
- Regular expressions: a pattern with more than 1,000 nested groups is a "stack overflow" syntax error. C's limit depends on its stack size.
- Stack traces have an extra `at <anonymous> (native)` line for functions of class `C_FUNCTION_DATA` (promise reactions of modules, for example). In C those calls, and the calls of other classes with a `call` method, push no stack frame. To do: skip them in `build_backtrace`.
- Proxies of proxies: each level counts as a call, so an operation on more than `cx.max_depth` levels is a "stack overflow". C's limit depends on its stack size.
- WeakRef and FinalizationRegistry: a target dies at the next collection. In C it dies with its last reference, or at the next cycle collection.
- A SharedArrayBuffer cannot be shared between threads (`docs/DESIGN.md`, Shared memory). Workers and test262 agents need that.
