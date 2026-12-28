// Calls every built-in function with random receivers and arguments, many of them hostile.
var skip = /^(random|now|sin|cos|tan|asin|acos|atan|atan2|sinh|cosh|tanh|asinh|acosh|atanh|exp|expm1|log|log1p|log2|log10|cbrt|pow|hypot|wait|waitAsync|deref|register|unregister|print|gc|quit|load|evalScript|parse_internal)$/;
var FNS = [], seen = new Set(), NAMES = new Map();
function walk(o, path, d) {
    if ((typeof o !== "object" && typeof o !== "function") || o === null || seen.has(o) || d > 5) return;
    seen.add(o);
    for (var k of Reflect.ownKeys(o)) {
        var ks = String(k);
        if (skip.test(ks)) continue;
        var ds = Reflect.getOwnPropertyDescriptor(o, k), p = path + "." + ks;
        for (var f of [ds.value, ds.get, ds.set]) {
            if (typeof f === "function" && !NAMES.has(f)) { NAMES.set(f, p + (f === ds.get ? "@get" : f === ds.set ? "@set" : "")); FNS.push(f); }
        }
        walk(ds.value, p, d + 1);
    }
    walk(Reflect.getPrototypeOf(o), path + ".^", d + 1);
}
for (var top of ["Object", "Function", "Array", "Number", "Boolean", "String", "Symbol", "Math", "Reflect", "RegExp", "Date", "JSON", "Map", "Set", "WeakMap", "WeakSet", "Proxy", "Promise", "ArrayBuffer", "SharedArrayBuffer", "DataView", "Uint8Array", "Uint8ClampedArray", "Int16Array", "Float32Array", "Float16Array", "BigInt64Array", "Atomics", "BigInt", "Error", "AggregateError", "SuppressedError", "Iterator", "DisposableStack", "AsyncDisposableStack", "parseInt", "parseFloat", "isNaN", "isFinite", "encodeURIComponent", "decodeURIComponent", "decodeURI", "encodeURI", "escape", "unescape"]) {
    if (typeof G[top] === "function") { NAMES.set(G[top], top); FNS.push(G[top]); }
    walk(G[top], top, 0);
}
walk(function* () { }, "gen", 0); walk((function* () { })(), "genobj", 0); walk(async function* () { }, "agen", 0); walk((async function* () { })(), "agenobj", 0);
walk(async function () { }, "async", 0);
walk([].values(), "arrit", 0); walk(new Map().entries(), "mapit", 0); walk(new Set().values(), "setit", 0); walk(""[Symbol.iterator](), "strit", 0); walk("".matchAll(/a/g), "reit", 0); walk([1].values().map(x => x), "help", 0); walk(Iterator.from({ next() { } }), "wrap", 0);

var pool;
function num() { return pick([0, -0, 1, -1, 2, 3, 7, 8, 16, 0.5, -1.5, NaN, Infinity, -Infinity, 2147483647, 2147483648, -2147483648, -2147483649, 4294967295, 4294967296, 9007199254740991, 9007199254740992, 1e21, -1e21, 1e-7, 1e308, 65535, 65536, 255, 1114111, 1114112, 100, 101, 36, 37]); }
function str() { return pick(["", "a", "abc", "abcabcabc", "\ud83d\ude00", "\ud83d", "\ude00a", "0", "-1", "1e3", " 12 ", "0x1F", "length", "x", "constructor", "__proto__", "\u0130", "\u00df", "a,b", "g", "gimsuy", "utf-8", "base64", "%41%zz", "%F0%9F%98%80", "2020-01-02T03:04:05Z", "[1,{\"a\":2}]", "NaN", "\u0000", "long".repeat(50), "\u03a3", "e\u0301", "number", "string", "default", "strict", "10n", "1_0"]); }
function big() { return pick([0n, 1n, -1n, 255n, -256n, 1n << 63n, -(1n << 63n), (1n << 64n) - 1n, 1n << 100n, -(3n ** 90n)]); }
function hostile() {
    var log = pick(["toString", "valueOf", "prim"]), v = val(1), h = rnd(4);
    var act = () => { F(); T("conv", log); if (h === 0) mutate(pick(pool)); };
    if (log === "prim") return { [Symbol.toPrimitive](x) { T(x); act(); return v; } };
    return { [log]() { act(); return v; } };
}
function mutate(o) {
    try {
        switch (rnd(9)) {
        case 0: o.length = rnd(5); break;
        case 1: if (o.resize) o.resize(rnd(40)); else if (o.buffer) o.buffer.resize(rnd(40)); break;
        case 2: if (o.buffer) o.buffer.transfer(); else if (o.transfer) o.transfer(); break;
        case 3: if (o.clear) o.clear(); break;
        case 4: if (o.push) o.push(1, 2, 3); break;
        case 5: if (o.lastIndex !== undefined) o.lastIndex = num(); break;
        case 6: Object.freeze(o); break;
        case 7: delete o[rnd(3)]; break;
        case 8: if (o.add) o.add(rnd(9)); break;
        }
    } catch (e) { T("mutate", E(e)); }
}
function buf() { return chance(70) ? new ArrayBuffer(pick([0, 8, 16, 24]), { maxByteLength: 40 }) : chance(50) ? new ArrayBuffer(16) : new SharedArrayBuffer(16, chance(50) ? { maxByteLength: 32 } : undefined); }
function fun() {
    var r = val(1), k = rnd(6);
    return pick([
        function (a, b) { F(); if (k === 0) mutate(pick(pool)); return r; }, (a, b) => { F(); return a; }, (a, b) => { F(); return a - b; }, (a, b) => { F(); T("cb", a); return k < 3; },
        () => { F(); throw new RangeError("cb"); }, class { constructor(a) { this.a = a; } }, function* () { yield 1; yield r; }, async () => r, (() => 1).bind(null), Array, Map, Object, String, Uint8Array, Promise, Boolean]);
}
function obj() {
    return pick([
        () => ({}), () => ({ x: val(1), length: pick([0, 1, 2, 5, -1, NaN, "3", 2.5]) }), () => [val(1), , val(1)], () => [3, 1, 2], () => [], () => Object.freeze([1, 2]), () => ({ get x() { F(); T("get x"); return val(1); }, then: undefined }),
        () => new Map([[1, 2], ["a", "b"]]), () => new Set([1, "a", NaN]), () => new WeakMap(), () => new WeakSet(), () => new Date(pick([0, 1e12, NaN, -1e14])), () => new RegExp(pick(["a", "(?<n>.)|b", "", "[^]", "(a)?b"]), pick(["", "g", "y", "gu", "dg", "v"])),
        () => new Proxy([1, 2, 3], { get(t, k, r) { F(); T("trap", k); return Reflect.get(t, k, r); } }), () => new Proxy({}, {}), () => new Proxy(function () { }, { apply() { F(); return val(1); } }), () => { var r = Proxy.revocable([], {}); r.revoke(); return r.proxy; },
        () => buf(), () => new (pick([Uint8Array, Int16Array, Float32Array, Float64Array, Uint8ClampedArray, Float16Array, BigInt64Array, Int32Array]))(buf()), () => new Uint8Array([5, 3, 9, 1]), () => new Float64Array([1.5, NaN, -0]), () => { var b = buf(); return new Uint8Array(b, 8 > b.byteLength ? 0 : 8); }, () => new DataView(buf()),
        () => Promise.resolve(val(1)), () => (function* () { yield 1; yield val(1); return 3; })(), () => [1, 2, 3].values(), () => [1, 2, 3].values().map(x => { F(); return x; }), () => "abc"[Symbol.iterator](), () => new Error("m", { cause: 1 }), () => Object.create(null), () => new String("str"), () => new Number(5), () => Object(1n), () => Object(Symbol.iterator),
        () => ({ [Symbol.iterator]() { var i = 0; return { next() { F(); return { value: i, done: i++ > 3 }; }, return() { T("ret"); return {}; } }; } }), () => (function () { return arguments; })(1, 2, 3), () => new DisposableStack(), () => ({ size: num(), has() { F(); return true; }, keys() { return [1, 2].values(); } }), () => ({ maxByteLength: num() }), () => ({ value: val(1), writable: true }), () => ({ [Symbol.species]: Array, constructor: { [Symbol.species]: fun() } }),
        () => { var a = [1, 2, 3]; a.constructor = { [Symbol.species]: fun() }; return a; }])();
}
function val(d) {
    var r = rnd(100);
    if (r < 25) return num();
    if (r < 42) return str();
    if (r < 47) return big();
    if (r < 57) return pick([undefined, null, true, false]);
    if (r < 61) return pick([Symbol.iterator, Symbol.toPrimitive, Symbol("s"), Symbol.for("f")]);
    if (pool.length && r < 75) return pick(pool);
    if (d) return rnd(9);
    if (r < 82) return hostile();
    if (r < 90) return fun();
    return obj();
}
function fitting(path) {
    // A receiver that this function probably accepts.
    var m = /^(\w+)/.exec(path)[1], t = 0;
    if (chance(25)) return val(0);
    while (t++ < 30) {
        var o = obj();
        try {
            if (m === "Array" && Array.isArray(o)) return o;
            if (typeof G[m] === "function" && o instanceof G[m]) return o;
            if (/Array$/.test(m) && ArrayBuffer.isView(o)) return o;
        } catch (e) { }
    }
    return m === "String" ? str() : m === "Number" ? num() : m === "BigInt" ? big() : m === "genobj" ? (function* () { yield 1; })() : m === "help" ? [1, 2].values().map(x => x) : val(0);
}
/// Calls that may loop over 2^32 elements.
function heavy(p, t, a) { try { for (var x of [t, ...a]) if (typeof x === "object" && x !== null && !(x instanceof Proxy) && x.length > 100000) return true; } catch (e) { } return false; }
main("builtin", () => () => {
    pool = [];
    for (var i = 0; i < 4; i++) pool.push(obj());
    for (var j = 0; j < 12; j++) {
        var f = pick(FNS), p = NAMES.get(f), t = fitting(p), args = [], n = rnd(5);
        for (var k = 0; k < n; k++) args.push(val(0));
        if ((f === Date && !n) || heavy(p, t, args) || (/repeat|pad/.test(p) && args.some(x => x > 1e5 || typeof x === "object"))) continue;
        try {
            var r = f === Date || chance(12) ? Reflect.construct(f, args) : Reflect.apply(f, t, args);
            T(p, r);
            if (r && typeof r === "object") { if (chance(30)) pool[rnd(4)] = r; if (r instanceof Promise) r.then(v => T(p, "ok", v), e => T(p, "no", E(e))); }
        } catch (e) { T(p, E(e)); }
    }
    T(pool);
});
