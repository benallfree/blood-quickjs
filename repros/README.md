# Blood limits, reproduced

- `thread_below_layer`: `std.sys.Thread.spawn` in code that a method of a layer with state calls is refused (`worker_violation: a dedicated thread cannot reach a layer with state`), although the thread's code uses only `std.sys.Clock` and a layer of its own. The error points at the first call of the service, not at the spawn. Workaround: a thread that `main` starts receives the requests from a `Channel` and starts the threads (`test262/agent.blood`). `cd repros/thread_below_layer && blood check`, Blood 0.0.26.
