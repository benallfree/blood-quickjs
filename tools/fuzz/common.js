// Shared by all fuzzers: seeded random numbers, a printer for any value, and the loop over programs.
// The driver prepends `var SEED = .., START = .., COUNT = .., ONLY = .., DUMP = ..;`.
"use strict";
var G = globalThis;
var P = {
    keys: Reflect.ownKeys, desc: Reflect.getOwnPropertyDescriptor, proto: Reflect.getPrototypeOf, str: String,
    json: JSON.stringify, isArray: Array.isArray, is: Object.is, print: print, apply: Reflect.apply,
    ots: Object.prototype.toString, Error: Error, defp: Object.defineProperty, has: Object.prototype.hasOwnProperty,
    push: Function.prototype.call.bind(Array.prototype.push), join: Function.prototype.call.bind(Array.prototype.join),
    slice: Function.prototype.call.bind(String.prototype.slice), cca: Function.prototype.call.bind(String.prototype.charCodeAt),
    imul: Math.imul, floor: Math.floor, hex: Function.prototype.call.bind(Number.prototype.toString),
    stress: (f => on => { if (f) f(on); })(G.stress),
    bigstr: Function.prototype.call.bind(BigInt.prototype.toString), iter: Array.prototype[Symbol.iterator],
};
// The programs can list the global object, so all engines have to show them the same one.
["console", "performance", "scriptArgs", "__loadScript", "stress"].forEach(k => { delete G[k]; });
var __s = 0, __fuel = 0, __lines = 0, __depth = 0;
function srand(n) { __s = (P.imul(n, 0x9E3779B1) ^ 0x5bd1e995) >>> 0; for (var i = 0; i < 4; i++) rnd(1); }
function rnd(n) {
    __s = (__s + 0x6D2B79F5) >>> 0;
    var t = P.imul(__s ^ (__s >>> 15), 1 | __s);
    t = (t + P.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return P.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n);
}
function pick(a) { return a[rnd(a.length)]; }
function chance(p) { return rnd(100) < p; }
/// Escapes everything outside printable ASCII.
function quote(s) {
    var o = '"', n = s.length;
    for (var i = 0; i < n && i < 300; i++) {
        var c = P.cca(s, i);
        if (c >= 32 && c < 127 && c !== 34 && c !== 92) o += s[i];
        else o += "\\u" + P.slice("000" + P.hex(c, 16), -4);
    }
    return o + (n > 300 ? '"..' + n : '"');
}
/// Text of any value. Runs getters and proxy traps, a limited number of them.
function S(v, d) {
    d = d || 0;
    switch (typeof v) {
    case "string": return quote(v);
    case "number": return P.is(v, -0) ? "-0" : "" + v;
    case "bigint": var b = P.bigstr(v); return (b.length > 200 ? P.slice(b, 0, 200) + ".." + b.length : b) + "n";
    case "symbol": return quote(P.str(v));
    case "undefined": case "boolean": return "" + v;
    }
    if (v === null) return "null";
    try {
        if (v === G) return "global";
        if (typeof v === "function") { var nd = P.desc(v, "name"); return "function " + (nd ? S(nd.value, 3) : "?"); }
        if (d > 2) return "{..}";
        var t = P.apply(P.ots, v, []);
        if (v instanceof P.Error) return t + S(v.name, 3) + ":" + S(v.message, 3) + (v.cause !== undefined ? S(v.cause, d + 1) : "") + (v.errors !== undefined ? S(v.errors, d + 1) : "");
        var keys = P.keys(v), o = [], i;
        for (i = 0; i < keys.length && i < 24; i++) {
            var k = keys[i], ds = P.desc(v, k);
            if (!ds) { P.push(o, S(k) + "?"); continue; }
            var f = (ds.enumerable ? "" : "~") + (ds.configurable ? "" : "!");
            if (ds.get || ds.set) P.push(o, S(k) + f + (ds.get ? "get" : "") + (ds.set ? "set" : ""));
            else P.push(o, S(k) + f + (ds.writable ? "" : "=") + ":" + S(ds.value, d + 1));
        }
        if (keys.length > 24) P.push(o, "..." + keys.length);
        if (t === "[object Date]") t += +v;
        if (t === "[object RegExp]") t += quote(P.str(v));
        return t + "{" + P.join(o, ",") + "}";
    } catch (e) { return "<" + E(e) + ">"; }
}
/// Text of a caught value.
function E(e) {
    try {
        if (e !== null && typeof e === "object" && e instanceof P.Error) return S(e.name, 3) + ":" + S(e.message, 3);
    } catch (x) { return "<?>"; }
    return "thrown " + S(e, 1);
}
var __out = [];
function flush() { if (__out.length) { P.print(P.join(__out, "\n")); __out = []; } }
function T() {
    if (++__lines > 300) { if (__lines === 301) P.push(__out, "too many lines"); return; }
    var o = "";
    for (var i = 0; i < arguments.length; i++) o += (i ? " " : "") + (typeof arguments[i] === "string" ? quote(arguments[i]) : S(arguments[i]));
    P.push(__out, o);
}
class Fuel extends Error { }
/// Called by every loop and function: ends programs that run too long.
function F() { if (++__fuel > 3000) throw new Fuel("fuel"); return true; }
var geval = eval;
/// Runs COUNT programs that `gen(i)` makes: source text, or a function to call.
async function main(kind, gen) {
    // Set by fuzz/main.blood, which runs the programs itself.
    if ("one" in G) {
        one = i => { srand(SEED * 1000 + i); var src = gen(i); __fuel = 0; __lines = 0; __depth = 0; __out = []; return typeof src === "string" ? () => geval(src) : src; };
        return;
    }
    for (var i = START; i < COUNT; i++) {
        if (ONLY >= 0 && i !== ONLY) continue;
        srand(SEED * 1000 + i);
        var src = gen(i);
        if (DUMP) P.print(typeof src === "string" ? src : "// no source");
        P.print("#" + i);
        __fuel = 0; __lines = 0; __depth = 0;
        P.stress(true);
        try {
            var r = typeof src === "string" ? geval(src) : src();
            T("result", r);
        } catch (e) { T("throws", E(e)); }
        for (var k = 0; k < 40; k++) await 0;
        P.stress(false);
        flush();
    }
}
