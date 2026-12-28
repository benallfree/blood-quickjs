import * as os from "os"; import * as std from "std";
var p = os.Worker.parent; var out = [];
try { new os.Worker("./worker_module.js"); } catch (e) { out.push(String(e)); }
try { os.signal(os.SIGINT, () => 0); } catch (e) { out.push(String(e)); }
out.push(String(std.getenv("HOME") !== undefined), typeof os.getcwd()[0]);
p.onmessage = (e) => { let a = e.data; p.postMessage({ r: Atomics.wait(a, 0, 0), v: a[1], g: a.buffer.growable }); p.onmessage = null; };
p.postMessage(out);
