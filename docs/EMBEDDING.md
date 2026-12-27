# Embedding API: requirements

What a long-running host application needs from the engine. This is the checklist for the embedding API; tick a line when it is implemented and tested.

- [ ] One runtime and realm that live for the whole process, with global state kept between calls.
- [ ] Evaluate a script with a file name; stack traces give file and line.
- [ ] ES modules with a host-supplied loader, and top-level await.
- [ ] Host functions that carry host data, and can throw a JavaScript error.
- [ ] Promises that the host creates and settles later; reading a promise's state and result; running pending jobs one at a time or until none is left.
- [ ] Host classes: objects with a host handle, a prototype, a finalizer, and host-defined get, set, has, delete and own keys.
- [ ] Calling a JavaScript function from the host, and nested calls (JavaScript, host, JavaScript).
- [ ] Suspending a JavaScript call while its host call waits, running other calls in the same realm meanwhile, and resuming it with a result or an exception. Possible when no native frame lies between the entry and the host call: the frame and stack region are copied out as for generators.
- [ ] Limits: a memory cap that gives a catchable out-of-memory error, an interrupt check for CPU and wall time, and a stack depth limit.
- [ ] No script may cause a Blood trap: a trap ends the host process.
- [ ] Values both ways: strings with embedded zero characters, ArrayBuffer and typed arrays, arrays, plain objects, integers and doubles, JSON parse and stringify.
- [ ] Memory use reporting and an explicit collection.
