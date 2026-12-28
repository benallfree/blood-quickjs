# Design

The engine is a port of QuickJS (`ref/quickjs/quickjs.c`, 66,000 lines, and its libraries). It keeps QuickJS's algorithms, bytecode and three-pass compiler. It changes what depends on C: pointers, reference counts, `goto` and NULL.

## Values

`Val` is a NaN-boxed `u64` (`val.blood`). Doubles are stored as they are; NaN is always `NAN_BITS`. Other values have a tag in the top 16 bits and a 32-bit payload: int32, constants (undefined, null, booleans, `UNINIT`), object, string, symbol, BigInt, and cells. A cell is an engine-internal reference (variable, getter/setter pair, function bytecode, module, catch offset); JavaScript never sees one.

A handle is a `u32` index into a pool in `Rt`. Handle 0 is never valid and stands for C's NULL.

## The runtime

`Rt` (`runtime.blood`) owns everything. Every function takes `mut cx: Rt` first. There is one `Rt` where C has `JSRuntime` and `JSContext`; C's context is a realm, `cx.realms[cx.realm]`.

- `objs`: objects, 48 bytes each. `shape` is the hidden class. Property values are in a shared slab, `cx.slots`, at `obj.slots`. `vals` holds a fast array's elements, a function's variable references, or the internal values of other classes. The collector always traces `vals`.
- `shapes`: as in QuickJS, hashed and shared, with a reference count so that an unshared shape is changed in place. A property is found with `find_own_property(cx, o, atom)`, which gives an index or `NO_PROP`.
- `strs`: Latin-1 bytes, UTF-16 little-endian units, or a rope. `cx.flat(v)` flattens in place and must run before `cx.sv(v)`.
- `atoms`: property keys. Bit 31 set means an array index. Predefined atoms are `A_*` constants. `Symbol.iterator` is `A_Symbol_iterator`.
- `funcs`: compiled functions. All bytecode is in one array, `cx.code`.
- `vrefs`: variables shared between a frame and closures.

What the object fields hold, by class (add a line when you add one):

| Class | `a` | `b` | `vals` |
|---|---|---|---|
| ARRAY, ARGUMENTS | | | elements, when `OF_FAST_ARRAY` |
| MAPPED_ARGUMENTS | | | `CELL_VREF` cells, when `OF_FAST_ARRAY` |
| BYTECODE_FUNCTION, GENERATOR_FUNCTION, ASYNC_FUNCTION, ASYNC_GENERATOR_FUNCTION | `funcs` index | home object handle | variable references |
| C_FUNCTION | `nats` index | | |
| C_FUNCTION_DATA | `nats` index | | the data values |
| BOUND_FUNCTION | | | target, this, arguments |
| NUMBER, STRING, BOOLEAN, SYMBOL, BIG_INT, DATE | | | the primitive value |
| ARRAY_ITERATOR | next index, low 32 bits | kind, and the high bits of the index times 4 | the object, undefined when done |
| STRING_ITERATOR | next index | kind | the string, undefined when done |
| ARRAY_FROM_ASYNC | state | flags | see `b_array.blood` |
| FOR_IN_ITERATOR | next index | `FI_*` flags | the object, then each key and whether it is enumerable; with `FI_ARRAY` only the element count |
| ITERATOR_WRAP | | | the iterator, its `next` |
| ITERATOR_CONCAT, ITERATOR_ZIP, ITERATOR_HELPER | see `b_iterator.blood` | | |
| MAP, SET, WEAKMAP, WEAKSET | content (`Rt.ext.map.states`) | | |
| MAP_ITERATOR, SET_ITERATOR | place in the map's `iters` | kind, and the map's `states` index times 4 | the map, undefined when done |
| WEAK_REF | target's handle | `WEAKREF_*`, 0 when it is gone | |
| FINALIZATION_REGISTRY | registrations (`Rt.ext.map.finrecs`) | | the callback |
| PROXY | 1: callable | | target, handler |
| REGEXP | realm | 1: legacy features enabled | pattern, bytecode (a string) |
| REGEXP_STRING_ITERATOR | | `RSI_*` flags | regexp, string |
| ERROR | | | the stack string |
| GENERATOR, ASYNC_GENERATOR | saved frame (`Rt.ext.gen.states`) | state | the frame's `CELL_ASYNC`; then the request queue |
| ASYNC_FUNCTION_RESOLVE, ASYNC_FUNCTION_REJECT | saved frame | | the frame's `CELL_ASYNC` |
| PROMISE | `PROMISE_*` state | 1: has a handler | the result; then four values for each reaction |
| PROMISE_RESOLVE_FUNCTION, PROMISE_REJECT_FUNCTION | | | the promise, the shared "already resolved" `CELL_VREF` |
| ASYNC_FROM_SYNC_ITERATOR | | | the iterator, its `next` |
| DISPOSABLE_STACK, ASYNC_DISPOSABLE_STACK | 1: disposed | | value, method and hint of each resource |
| ARRAY_BUFFER, SHARED_ARRAY_BUFFER | `ext.buf.bufs` index | | |
| typed arrays, DATAVIEW | `ext.buf.views` index | buffer object handle | |
| HOST_OBJECT | the host's handle | `ext.embed.classes` index | values the host stored |
| GLOBAL_OBJECT | | | the object that holds the references to variables that are used but not defined |

Array `length` is always property 0 of an array.

## Memory

The collector is mark and sweep (`gc.blood`), not reference counting. It runs only at safepoints, which are between two opcodes of a bytecode function: at loop back-edges, and after an opcode that allocated much. Allocation never collects. So native code that does not call JavaScript needs no care at all. `cx.alloc` counts the bytes allocated since the last collection. The first collection comes after 512 KB. After that the next one comes when half as many bytes as are alive have been allocated, or as many as are alive for a heap under 32 MB that kept more than three quarters of its bytes; never before 512 KB.

Native code that calls JavaScript, directly or through a getter, a proxy or a conversion, must keep its values alive. The rule: every function that makes or fetches a value pushes it on `cx.tmp`, the temporary root stack. `new_obj`, `new_str`, `js_call` and `js_get_property` do. The native call dispatcher truncates `cx.tmp` when the native function returns. A value read straight out of a pool (`cx.slots[..]`, `cx.objs[o].vals[i]`) is not on `tmp`: use `cx.keep(v)` when it must survive a call into JavaScript.

A native loop that can run many times wraps its body in `let m = cx.mark()` and `cx.release(m)`.

A native function must read arguments again after JavaScript has run only if it needs the new value: arguments stay on the VM stack and are roots.

Weak references: the value of a WeakMap entry is marked when the entry's map and key both are (`gc_trace_map`; it waits in a list until its key is marked, so each entry is visited once). After marking, `gc_clear_weak` removes entries with dead keys, clears WeakRefs, and queues the callbacks of FinalizationRegistry objects as jobs. A class that holds something weakly must not have it in `vals`.

`cx.gc_stress = true` collects at every safepoint. Tests of anything that calls back into JavaScript run with it.

Strings: a `Str` is 24 bytes. Its text is a run of bytes in a block of `cx.texts`: short texts share blocks of 64 KB, one longer than `TEXT_LONG` has a block of its own. Text is added at the end of a block and never changed, so strings can overlap: a substring of a short text is a part of the same bytes (of a wide one only when it has a unit above 255), and `a + b` writes `b` behind `a` when `a` is the last text in its block. When something is put in front of a string that was itself made that way, `str_join` leaves free room in front of the copy, and `str_prepend` writes the next ones there (`cx.pre_text`, `pre_at`, `pre_lo`; a collection forgets them). `js_concat_str` makes a rope (`a`, `b` are its halves) of long strings. Read text with `cx.flat(v)` and then `cx.sv(v)`. After marking, `gc_sweep_texts` frees or reuses blocks without live strings, cuts dead text off long ones, and moves the strings out of shared blocks that are mostly dead. So a block number and offset are good only until the next safepoint; an `SV` cannot outlive one, because it borrows `cx`.

Pools (`objs`, `strs`, `slots`) grow with `pool_grow`: eight times the size at once from 16,384 entries, 32 times from 131,072. The elements of one array grow with `vals_grow`, at most eight times, because a program can have many arrays. Untouched memory costs nothing, and each move to a larger block would leave the old one behind.

A freed BigInt entry keeps its buffer when it is small, and `big_buf` hands it to the next result.

## Exceptions

Functions that can throw are `fails { Throw }`. The value is in `cx.exc`. Throw with `fail cx.type_error("...")`, `cx.range_error`, `cx.syntax_error`, `cx.reference_error`, `cx.internal_error`, or `fail cx.throw(v)`. Catch with `try { .. } catch { Throw {} => .. }` and `cx.take_exc()`. An interrupt sets `exc_uncatchable`: code that catches must check it and fail again.

C's `goto exception` cleanup is mostly gone, since nothing is freed by hand.

## Calls

One value stack, `cx.stack`, and one frame list, `cx.frames`. A call from bytecode to bytecode pushes a frame and stays in the same `js_run` loop.

`js_loop` in `interp.blood` runs the simple cases of the common opcodes, and the calls and returns of bytecode functions, also those with captured variables. It holds the VM stack and the bytecode in local variables, so nothing that it calls may use `cx.stack` or `cx.xcode`, throw or run JavaScript. For anything else it leaves with the opcode, before the operands: `js_run` puts the stack back, `js_run_general` has the general case of the opcodes that `js_loop` knows, and `js_run_slow` in `interp_slow.blood` all others.

`js_loop` tries `native_leaf` (`leaf.blood`) before it calls a native function: `push`, `pop`, `charCodeAt`, `Map.prototype.get`, `Math.floor` and the like, without a frame. A case there is for arguments with which the function cannot throw or run JavaScript; for all others it returns UNINIT before it changes anything, and the call is done in full.

### Quickened bytecode

`cx.code` is the bytecode as compiled. `js_loop` runs `cx.xcode` (`quicken.blood`), which has the same instructions at the same offsets, so a pc is good for both, but:

- opcodes that `js_loop` does not know are `XOP_slow`;
- the operand of a property access is the number of its inline cache in `cx.ics`, not an atom;
- common sequences, such as `i < n` or `a[i]` on variables, are one superinstruction, unless something jumps into them.

To add a fast case for an opcode: set its entry in `XOP_FAST` to 1 and add an arm to `js_loop` that leaves with `break`, before it changes anything, when the case is not simple. Every arm costs all others a little, because the compiler has the registers of one large function to share: measure with `tools/bench/p.sh -o OLD` and keep it only if it is small and helps.

### Inline caches

A cache (`Ic`) holds the shape and the slot of the last lookup at its place, for an own property, one of a prototype (`holder`), or one that a write adds (`next`). It is checked by the shape number alone, so a shape that a cache knows must not change its contents. Bits in `Shape.ic` say what caches rely on:

| Bit | Caches rely on | When it is about to change |
|---|---|---|
| `IC_OWN` | the index and flags of a property | `js_shape_prepare_update` gives the object another shape number |
| `IC_ABSENT` | a property not being there | the same, also in `add_property` |
| `IC_PROTO` | this object as a prototype on the way to `holder` | `ic_new_epoch`: every cache with a `holder` or `next` is stale |

So code that changes a shape in place calls `js_shape_prepare_update` first, as in C. After a collection `gc_clear_ics` empties the caches of freed shapes, whose numbers are used again. Accessors, variable references and exotic objects are never cached. Tests: `quicken_tests.blood`.

`js_call(mut cx, f, this, [args])` is the call from native code. A native function is

    fn js_array_push(mut cx: Rt, this: Val, args: Args) -> Val needs { Host } fails { Throw }

with arguments from `cx.arg(args, i)`, which is `undefined` past the end. `args.nt` is new.target, `args.magic` the magic number, and `args.func` the function object. For constructors `this` is new.target, as in C.

Native functions are called by number, because Blood function pointers cannot fail or need services. A number is `module << 16 | index`. Each built-in file has a definition table (`[Def; N]`) and one `match` from index to function. `native_dispatch` in `native.blood` picks the module.

### Built-in files

A built-in file `b_x.blood` has

    const M_X: u32 = MOD_X << 16
    const X_FUNCS: [Def; N] = [Def { name: "keys", len: 1, id: M_X | 1 }, ..]
    pub fn b_x_init(mut cx: Rt)
    pub fn b_x_call(mut cx: Rt, i: u32, this: Val, args: Args) -> Val needs { Host } fails { Throw }

`b_x_init` defines the objects in the current realm, `cx.realm`. It cannot fail or run JavaScript. It uses `js_new_cconstructor`, `js_set_property_function_list`, `js_new_object_proto_list`, `js_init_property` and `js_init_getset`. `b_x_call` is one `match` on the index. `js_new_context` in `realm.blood` calls every `b_x_init`, and `native_dispatch` every `b_x_call`: a new file is added in both places.

`js_init_property` adds or replaces a property without checks, for objects that native code has just made. `js_define_property_value` is the checked one. A property of the global object is always a variable reference (`PF_VARREF`): never `add_property` a plain value to it.

| Module | Number | `init` functions |
|---|---|---|
| object | 1 | `b_object_init` |
| function | 2 | `b_function_init` |
| error | 3 | `b_error_init` |
| array | 4 | `b_array_init` (constructor and prototype, before any other built-in but Error) |
| iterator | 5 | `b_iterator_init` (Iterator, its helpers, array iterators) |
| number | 6 | `b_number_init` (Number, Boolean) |
| string | 7 | `b_string_init` (String, string iterators) |
| math | 8 | `b_math_init` |
| date | 9 | `b_date_init` |
| regexp | 10 | `b_regexp_init` |
| json | 11 | `b_json_init` |
| reflect | 12 | `b_reflect_init`, `b_symbol_init`, `b_proxy_init` |
| map | 13 | `b_map_init`, `b_weakref_init` |
| generator | 14 | `b_generator_init`, `b_disposable_stack_init` |
| promise | 15 | `b_promise_init` (with async functions and generators) |
| global | 16 | `b_global_init` (parseInt, eval, URI functions, NaN, ..) |
| bigint | 17 | `b_bigint_init` |
| typed_array | 18 | `b_typed_array_init` |
| atomics | 19 | `b_atomics_init` |
| module | 20 | |
| interpreter helpers | 21 | |
| temporal | 30 | |
| intl | 31 | |
| std, os | 40 | |
| host functions | 255 | |

An iterator's `next` (C's `JS_CFUNC_iterator_next`) has kind `CF_ITERATOR_NEXT`. It returns the bare value and sets `cx.iter_done` to `ITER_VALUE`, `ITER_DONE` or `ITER_RESULT`. The dispatcher builds the `{value, done}` object when JavaScript calls it; `js_iterator_next` does not need one.

A native function with data (`js_new_cfunction_data`) reads it with `cx.func_data(args, i)`.

`js_iterator_close(mut cx, iter, true)?` throws the pending exception again.

Variables captured by a closure live in a `VarRef` from function entry on. The compiler emits `*_ref` variants of the local and argument opcodes for them (`get_loc_ref`, ...), whose slot holds a `CELL_VREF`. `set_loc_uninitialized_ref` writes into the existing `VarRef`, as C does: function declarations are created before it runs, and their closures already hold that `VarRef`. The fresh `VarRef` of each loop turn comes from `close_loc`. `close_loc` replaces the `VarRef` by a fresh one with the same value. So a generator's frame can be copied out of the stack and back.

Which form an access gets is decided in one place, `put_short_code` in `compile_labels.blood`, once every capture is known: children are compiled before their parent, `eval` marks captures in `resolve_variables`, and a mapped `arguments` object captures all arguments before the first opcode is emitted.

- Captured: always the `_ref` opcode with a 16-bit index, also for the checked variants and for the stores at the start of the function. Never `inc_loc`, `dec_loc` or `add_loc`.
- `close_loc`, `make_loc_ref` and `make_arg_ref` only name captured variables.
- `using_dispose` and `using_dispose_async` have no `_ref` form: they name a variable and the one after it, and either may be captured, so they look at whether the slot holds a `CELL_VREF`.
- `FuncB.captured` lists the captured variables as `vardefs` indexes, in order.

## Typed arrays

The bytes of an ArrayBuffer are an `ABuf` in `cx.ext.buf.bufs`. A typed array or DataView has a `View` in `cx.ext.buf.views`, with its byte offset and `count`, the number of elements in range now: 0 when the buffer is detached or too short. `js_array_buffer_update_typed_arrays` sets `count` again after every detach and resize, so an index check against `count` is the only check an element read needs.

For the interpreter's fast paths, when `is_typed_array_class(cx.objs[o].class)` and the index is an int that is not negative:

- `typed_array_get_fast(cx, o, idx)`: the element, or `UNINIT` when `idx` is out of range or the elements are BigInts. No call, no allocation.
- `typed_array_set_fast(mut cx, o, idx, v)`: false when nothing was done: out of range, immutable, or a value that needs a conversion.

Both are inlined. After `UNINIT` or false, take the general path.

Buffer bytes count towards `cx.mem_limit`. A size over the limit, or one that cannot be allocated, is a RangeError or an "out of memory" error.

### Shared memory

Each thread has its own `Rt`. The memory of SharedArrayBuffers that several threads use is outside of it, in blocks of `std.sync.Atomic<u64>` words that a `SharedMemory` holds (`shared.blood`). `std.sync.Shared` is linear, so it cannot be a field of `Rt`. The engine reaches the blocks through three operations of `Host`: `shared` (one request: create, free, access an element, send to another runtime, wait, notify), `shared_load` and `shared_store` (runs of bytes).

- An embedder with threads makes a `SharedMemory.new()` for its first runtime and `m.share()` for each other one, and its `Host` layer passes the three operations on to it. Without that, the defaults answer 0 and a SharedArrayBuffer is an ordinary buffer shared inside one `Rt`.
- `ABuf.shm` is the block's slot in the runtime's `SharedMemory`, or 0. Then `data` is empty, `shm_len` is the byte length, and `View.count` stays 0, so the fast paths of typed arrays never see such a buffer and cost nothing extra. Use `abuf_len` and `js_typed_array_count` for lengths, and `buffer_load`, `buffer_store`, `buffer_bytes` and `buffer_put` for the contents.
- An access inside a word is one atomic operation; elements of 1, 2 and 4 bytes use compare-and-exchange on their word. Ordinary loads and stores are relaxed, those of `Atomics` sequentially consistent. Only a DataView can cross words, and it goes byte by byte.
- `js_write_object` with `WRITE_OBJ_SAB` puts a ticket for the block in the bytes. A ticket is good for one read. `js_shared_buffer_send` and `js_shared_buffer_receive` do the same for one buffer.
- A growable buffer has its maximum size from the start. As in C, `grow` changes the length only for the runtime that calls it.
- The collector has no `Host`, so the slots of dead buffers wait in `cx.ext.buf.shm_free` until the next buffer is made.
- Waiters are in one list under one lock. A blocked `Atomics.wait` sleeps on a semaphore of its thread, in slices, and polls for interrupts. After `Atomics.notify`, `SharedMemory.take_wakes` has the threads whose `Atomics.waitAsync` is done: the embedder wakes their event loops.

`Atomics.wait` throws unless the embedder calls `js_set_can_block(mut cx, true)`. An embedder that uses `Atomics.waitAsync` calls `js_atomics_poll_waiters` in its event loop.

`$262.agent` of the test262 runner (`test262/agent.blood`) starts each agent as a thread with its own `Rt`. A trap or an endless loop in an agent ends the worker process, which counts as a failure of that test only.

`os.Worker` of `qjs` (`cli/worker.blood`) is a thread too, with its own `Rt` and `CliState`. Messages are the bytes of `js_write_object`, in mailboxes that all threads share (`Mail`); a pipe for each thread ends its `poll` when a message or an `Atomics.notify` for it arrives.

The script of `qjs` itself runs on a thread that is made the same way (`script_func`), and the main thread serves both (`serve_main`): it waits for signals and puts them in `Mail`, starts the workers, and answers `ThreadLink.ask` for the terminal. Two reasons:

- Blood compiles a function once for each set of layers that it runs below. When the main thread and the workers had different layers, the whole engine was in the program twice (1.1 MB). So everything that runs JavaScript in one program should run below the same layers.
- Blood does not let code below a layer with state start a thread, and all native functions run below the `quickjs.Host` layer (`repros/thread_below_layer`). `Signals` and `Tty` cannot go to another thread at all.

In the test262 runner a thread made at the start of the program receives requests from a `Channel` and starts the agents.

## Serialization

`js_write_object(mut cx, v, flags)` gives the bytes of a value, and `js_read_object(mut cx, bytes, flags)` the value (`serialize.blood`). For values the format is that of C. With `WRITE_OBJ_BYTECODE` it also takes what `js_eval` returns for `EVAL_COMPILE_ONLY`. The bytecode differs from C's, so each engine reads only its own. To run what was read, call `js_eval_function`, and for a module `js_resolve_module` first.

Damaged data gives an exception. Damaged bytecode is only checked as far as reading it needs, as in C: read code only from a trusted source.

## Jobs

`js_enqueue_job(mut cx, id, args)` queues a call of a native function by number, in the current realm. The embedder runs jobs one at a time with `js_execute_pending_job`, which gives false when there is none and throws what the job throws; `js_pending_job_count` counts them. A promise that the host settles is `js_new_promise_capability(mut cx, UNDEFINED)`: the promise and the two functions to call. `js_promise_state` and `js_promise_result` read it.

## Host

The engine cannot reach the outside world. It asks the `Host` service (`host.blood`), which the embedder provides. Embedder functions are made with `js_new_host_function(id, ..)` and arrive in `Host.call`.

Limits are fields of `Rt`: `mem_limit`, `deadline`, `max_stack`, `max_frames`, `max_depth`, and `interrupted`.

- The collector runs at function entry (calls from native code included), at loop back-edges, and in `js_poll_native`. Native code that calls JavaScript or polls keeps its values in `cx.tmp`.
- `js_check_memory` compares `live_bytes + alloc` with `mem_limit`. After a failure the program gets a quarter more, so that a handler can run.
- A native loop whose length JavaScript decides calls `js_poll_native`; one that appends to a `StrBuf` calls `js_poll_strbuf` or, for each unit, `js_poll_units`; the parser and compiler call `js_poll_work`. A native function that makes one large value calls `js_poll_native(mut cx, bytes)` before.
- `max_depth` counts what uses the native stack. A new way to recurse in native code has to count there.

### Host objects and waiting calls

`embed.blood` has the mechanism, `api.blood` the functions for the embedder, `docs/EMBEDDING.md` the description, and the package `embed/` an example with tests.

- CL_HOST_OBJECT is exotic: `object.blood` asks `Host.object_get`, `object_has`, `object_set`, `object_delete` and `object_keys` for a property that the object does not have itself. The collector puts the handle of a dead object in `ext.embed.freed`.
- A host function that returns `SUSPENDED` leaves the interpreter loop as an exception does, with `ext.embed.leaving` set. `js_exec_from` then moves the frames from the entry on, and their part of the VM stack, into a `Continuation` (`js_detach`). `js_resume` puts them back at the present top of the stack and goes on. It works only when no `FR_NATIVE` or inner `FR_ENTRY` frame is in between, because those have Blood frames on the native stack.
- The collector marks the continuations that wait.

## Extensions

Temporal (namespace `temporal`, module 30) and Intl (namespace `intl`, module 31) are in the package `quickjs_ext` (`ext/`), so an embedder that does not want them does not link their data. They use the engine's public functions as `quickjs.name`. A program that wants them adds their intrinsics to a realm and forwards `Host.extension` to `intl.extension_call`. The engine's `Rt` has no field for them: their objects keep their state in `obj.vals` (numbers, strings, and arrays of values), which the collector traces.

Temporal (`ext/temporal_*.blood`):

- Classes are `CL_*` in `temporal_core.blood` (80 to 87; C makes them with JS_NewClassID). The state of an object is in `obj.vals`. `get_<class>(cx, v)` returns it as a struct, or none for a value of another class (JS_GetOpaque); `new_<class>(mut cx, new_target, data)` makes an object (JS_CreateFromConstructor, then JS_SetOpaque; undefined as `new_target` means the class prototype). For JS_GetOpaque2: `let .Some(d) = get_instant(cx, this) else { fail not_a(mut cx, "Instant") }`.

| Class | `vals` |
|---|---|
| Instant | seconds, nanoseconds |
| PlainTime | hour to nanosecond |
| PlainDate, PlainYearMonth, PlainMonthDay | ISO year, month, day, `CAL_*` |
| PlainDateTime | ISO year to nanosecond, `CAL_*` |
| ZonedDateTime | seconds, nanoseconds, time zone string, `CAL_*` |
| Duration | years to nanoseconds, as doubles |

- A function's id is `FN_<class> + i`. `native_call` calls `<class>_call(mut cx, i, this, args)`, which is in the class's file, as is `js_add_<class>(mut cx, temporal_obj)`.
- Enums are `i32` constants. Runs of year, month, ..., nanosecond parameters are one `PlainDateTimeData`. 128-bit integers are `I128` (`temporal_i128.blood`).
- `gen_tzdata.blood` and `gen_calendar.blood` are written by `tools/gen_tzdata.py` and `tools/gen_calendar.py`.
