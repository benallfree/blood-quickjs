import * as os from "os"; let t = performance.now(), done = 0, N = 40;
for (let i = 0; i < N; i++) { let w = new os.Worker("./worker_echo_module.js"), k = 0; w.onmessage = (e) => { if (e.data != k) print("bad"); if (++k == 200) { w.postMessage(null); w.onmessage = null; if (++done == N) print("all", performance.now() - t < 5000); } else w.postMessage(k); }; w.postMessage(0); }
