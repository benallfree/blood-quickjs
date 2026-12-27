import * as os from "os";
var w = new os.Worker("./worker_shared_module.js"), a = new Int32Array(new SharedArrayBuffer(8, { maxByteLength: 16 })), n = 0;
w.onmessage = (e) => { print(JSON.stringify(e.data)); if (n++ == 0) { w.postMessage(a); os.sleep(50); a[1] = 7; Atomics.store(a, 0, 1); print(Atomics.notify(a, 0)); } else w.onmessage = null; };
