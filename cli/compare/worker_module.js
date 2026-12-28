import * as os from "os";
let parent = os.Worker.parent, sum = 0;
try { new os.Worker("./worker_module.js") } catch (e) { print(e.name, e.message) }
print("worker", typeof parent, import.meta.url === undefined);
parent.onmessage = function (e) {
    let m = e.data;
    if (m.type == "echo") { print("echo"); parent.postMessage(m); }
    else if (m.type == "add") { sum += m.i; parent.postMessage({ type: "count" }); }
    else if (m.type == "big") parent.postMessage({ type: "big", n: m.s.length });
    else { parent.postMessage({ type: "end", sum }); parent.onmessage = null; }
};
