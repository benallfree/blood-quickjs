print(new Uint8Array([1, 2, 255]), new Float32Array([1.5, -0, NaN]), new BigInt64Array([-5n]), new BigUint64Array([1n << 63n]), new Uint8Array(200), new Float64Array(0));
print(new Date(0), new Date(1e12 + 7), new Date(-1), new Date(-62198755200000), new Date(8.64e15), new Date(-8.64e15), new Date(NaN), new Date(951782400000));
print(new ArrayBuffer(3), new DataView(new ArrayBuffer(3)), [new Date(5)], { a: new Uint8Array(2) });
let e = new TypeError("boom"); print(e); print([e.name, new Error("")]);
class A { #p = 1; x = 2; static s = 3 } print(new A, A, class { }, () => 1, Symbol("q"), Object.create(null));
let c = { a: 1 }; c.c = c; print(c, [[[[1]]]], { get g() { return 1 }, set g(v) { }, get h() { return 1 }, set i(v) { }, "a b": 1, 5: 6 });
print("s", ["it's", 'q"q', "\n\t\x01\u20ac", "x".repeat(2000)], [1, , , 4, ,], new Array(300).fill(7), 1e21, 1.5, [undefined, null, true]);
print(new String("abc"), new Number(5), new Boolean(false), Object(1n), Object(Symbol("z")), globalThis === this, function* gen() { }(), new Proxy({ a: 1 }, {}), new Proxy(() => 1, {}));
print(Promise.resolve(1), /a/g, Math, JSON, (function () { return arguments })(1, 2));
