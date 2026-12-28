import * as os from "os";
import * as std from "std";
let w = new os.Worker("./worker_module.js");
let sent = { a: [1, , "x", "\u20ac"], d: new Date(5), n: -7, f: 1.5, z: -0, b: -(1n << 70n), t: true, u: undefined, l: null, o: new Number(4), u8: new Uint8Array([1, 2, 3]).subarray(1) };
sent.self = sent; sent.buf = sent.u8.buffer;
for (let bad of [() => 1, Symbol("x"), { get a() { return 1 } }, /r/])
    try { w.postMessage(bad); print("sent") } catch (e) { print(e.name, e.message.replace(/ \(.*/, "")) }
print(w.onmessage, typeof os.Worker.prototype.postMessage, os.Worker.parent);
try { w.onmessage = 5 } catch (e) { print(e.name, e.message) }
let n = 0;
w.onmessage = function (e) {
    let m = e.data;
    if (m.type == "echo") {
        let v = m.v;
        print(v.self === v, v.buf === v.u8.buffer, v.a.length, v.a[1], v.a[3], v.d.getTime(), v.n, v.f, 1 / v.z, v.b, v.t, "u" in v, v.l, v.o + 1, v.u8.length, v.u8.byteOffset, v.u8[1]);
        for (let i = 0; i < 1000; i++) w.postMessage({ type: "add", i });
        w.postMessage({ type: "big", s: "x".repeat(3000000) });
        w.postMessage({ type: "end" });
    } else if (m.type == "count") {
        n++;
    } else if (m.type == "big") {
        print("big", m.n);
    } else {
        print("end", n, m.sum);
        w.onmessage = null;
    }
};
print("post");
w.postMessage({ type: "echo", v: sent });
