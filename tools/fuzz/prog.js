// Random whole programs.
var uid = 0, scope = [], fn = null, labels = [], loopDepth = 0, strict = false, priv = [], budget = 0;
var NUMS = ["0", "-0", "1", "-1", "2", "3", "5", "7", "10", "0.5", "-1.5", "NaN", "Infinity", "-Infinity", "2147483647", "2147483648", "-2147483648", "-2147483649", "4294967295", "4294967296", "9007199254740991", "9007199254740993", "1e21", "1e-7", "5e-324", "1.7976931348623157e308", "255", "256", "0x7f", "0b101", "0o17", "1_000"];
var STRS = ["''", "'a'", "'abc'", "'abcabc'", "'\\ud83d\\ude00x'", "'\\ud83d'", "'\\ude00\\ud83d'", "'0'", "'1'", "'-0'", "'1e3'", "' 12 '", "'0x1F'", "'length'", "'x'", "'y'", "'constructor'", "'__proto__'", "'\\u0130i\\u00df'", "'a,b,,c'", "'$1$&$`$\\''", "'foo bar'", "'\\n'", "'12n'", "'\\u03a3\\u03c3\\u03c2'", "'e\\u0301'", "'Infinity'", "'toString'", "'4294967295'", "'01'", "'aXbxc'"];
var BIGS = ["0n", "1n", "-1n", "2n", "10n", "255n", "4294967296n", "-9223372036854775808n", "18446744073709551615n", "123456789012345678901234567890n", "-0x1_0000_0000_0000_0000n", "1n<<200n", "-(1n<<63n)"];
var PROPS = ["x", "y", "z", "a", "b", "length", "0", "1", "2", "constructor", "toString", "valueOf", "name", "then", "next", "value", "done", "return", "foo", "message", "prototype", "__proto__", "index", "lastIndex", "size"];
var DOTS = PROPS.filter(p => !/^\d/.test(p));
var SYMS = ["Symbol.iterator", "Symbol.asyncIterator", "Symbol.toPrimitive", "Symbol.toStringTag", "Symbol.hasInstance", "Symbol.species", "Symbol.isConcatSpreadable", "Symbol.unscopables", "Symbol.match", "Symbol.replace", "Symbol.split", "Symbol('q')", "Symbol.for('r')"];
var BIN = ["+", "-", "*", "/", "%", "**", "&", "|", "^", "<<", ">>", ">>>", "<", ">", "<=", ">=", "==", "!=", "===", "!==", "&&", "||", ",", "instanceof", "in"];
var ASG = ["=", "+=", "-=", "*=", "/=", "%=", "**=", "&=", "|=", "^=", "<<=", ">>=", ">>>=", "&&=", "||=", "??="];
var TAS = ["Int8Array", "Uint8Array", "Uint8ClampedArray", "Int16Array", "Uint16Array", "Int32Array", "Uint32Array", "Float32Array", "Float64Array", "BigInt64Array", "BigUint64Array", "Float16Array"];
var ERRS = ["Error", "TypeError", "RangeError", "SyntaxError", "ReferenceError", "EvalError", "URIError"];

// Methods by receiver, with the kinds of their arguments; `?` starts the optional ones.
var M_ARR = ["push:any,?any,any", "pop", "shift", "unshift:any,?any", "splice:int,?int,any,any", "slice:?int,int", "concat:any,?arr,any", "join:?str", "reverse", "indexOf:any,?int", "lastIndexOf:any,?int", "includes:any,?int", "forEach:cb", "map:cb", "filter:cb", "some:cb", "every:cb", "reduce:cb4,?any", "reduceRight:cb4,?any", "find:cb", "findIndex:cb", "findLast:cb", "findLastIndex:cb", "fill:any,?int,int", "copyWithin:int,int,?int", "flat:?int", "flatMap:cb", "sort:?cmp", "toSorted:?cmp", "toReversed", "toSpliced:int,?int,any", "with:int,any", "at:int", "keys", "values", "entries", "toString"];
var M_STR = ["charAt:int", "charCodeAt:int", "codePointAt:int", "at:int", "indexOf:str,?int", "lastIndexOf:str,?int", "includes:str,?int", "startsWith:str,?int", "endsWith:str,?int", "slice:int,?int", "substring:int,?int", "substr:int,?int", "split:pat,?int", "replace:pat,rep", "replaceAll:pat,rep", "match:pat", "matchAll:pat", "search:pat", "padStart:small,?str", "padEnd:small,?str", "repeat:small", "trim", "trimStart", "trimEnd", "toUpperCase", "toLowerCase", "normalize:?nf", "concat:any,?any", "localeCompare:str", "isWellFormed", "toWellFormed", "anchor:str", "at:int"];
var M_NUM = ["toString:?radix", "toFixed:small", "toPrecision:small", "toExponential:small", "valueOf"];
var M_TA = ["set:arr,?int", "subarray:int,?int", "slice:int,?int", "fill:any,?int,int", "map:cb", "filter:cb", "forEach:cb", "reduce:cb4,?any", "indexOf:any,?int", "lastIndexOf:any", "includes:any", "join:?str", "sort:?cmp", "toSorted:?cmp", "toReversed", "with:int,any", "copyWithin:int,int,?int", "reverse", "at:int", "find:cb", "findLast:cb", "every:cb", "some:cb", "entries", "keys", "values"];
var M_MAP = ["get:any", "set:any,any", "has:any", "delete:any", "clear", "forEach:cb", "keys", "values", "entries", "getOrInsert:any,any", "getOrInsertComputed:any,cb"];
var M_SET = ["add:any", "has:any", "delete:any", "clear", "forEach:cb", "union:set", "intersection:set", "difference:set", "symmetricDifference:set", "isSubsetOf:set", "isSupersetOf:set", "isDisjointFrom:set", "values", "entries"];
var M_RE = ["exec:str", "test:str", "toString", "compile:str,?flags"];
var M_ITER = ["next:?any", "return:?any", "map:cb", "filter:cb", "take:int", "drop:int", "flatMap:cb", "reduce:cb4,?any", "toArray", "forEach:cb", "some:cb", "every:cb", "find:cb"];
var M_DATE = ["getTime", "toISOString", "toString", "toUTCString", "toJSON", "getDay", "getTimezoneOffset", "setMonth:int,?int", "setDate:int", "setHours:int,?int,int,int", "setFullYear:int,?int,int", "setTime:any", "getFullYear", "toLocaleDateString", "setUTCMinutes:int", "getYear", "setYear:int"];
var STATICS = ["Object.keys(@obj)", "Object.values(@obj)", "Object.entries(@obj)", "Object.assign(@obj,@obj,@any)", "Object.freeze(@obj)", "Object.seal(@obj)", "Object.preventExtensions(@obj)", "Object.isFrozen(@any)", "Object.isSealed(@any)", "Object.getPrototypeOf(@any)", "Object.setPrototypeOf(@obj,@proto)", "Object.create(@proto,@descs)", "Object.create(@proto)", "Object.defineProperty(@obj,@key,@desc)", "Object.defineProperties(@obj,@descs)", "Object.getOwnPropertyDescriptor(@obj,@key)", "Object.getOwnPropertyDescriptors(@obj)", "Object.getOwnPropertyNames(@obj)", "Object.getOwnPropertySymbols(@obj)", "Object.fromEntries(@iter)", "Object.groupBy(@iter,@cb)", "Object.is(@any,@any)", "Object.hasOwn(@obj,@key)", "Map.groupBy(@iter,@cb)",
    "Array.from(@iter)", "Array.from(@any,@cb)", "Array.of(@any,@any)", "Array.isArray(@any)", "Array(@small)", "new Array(@any,@any)", "Reflect.ownKeys(@obj)", "Reflect.get(@obj,@key,@any)", "Reflect.set(@obj,@key,@any,@any)", "Reflect.has(@obj,@key)", "Reflect.deleteProperty(@obj,@key)", "Reflect.apply(@fun,@any,@arr)", "Reflect.construct(@fun,@arr)", "Reflect.construct(@fun,@arr,@fun)", "Reflect.defineProperty(@obj,@key,@desc)", "Reflect.getPrototypeOf(@obj)", "Reflect.setPrototypeOf(@obj,@proto)", "Reflect.isExtensible(@obj)",
    "JSON.stringify(@any)", "JSON.stringify(@any,@cb,@any)", "JSON.stringify(@any,@arr,@small)", "JSON.parse(@json)", "JSON.parse(@json,@cb)", "JSON.rawJSON(@any)", "String(@any)", "Number(@any)", "Boolean(@any)", "BigInt(@any)", "Symbol(@any)", "Object(@any)", "parseInt(@any,@radix)", "parseFloat(@any)", "isNaN(@any)", "Number.isInteger(@any)", "Number.isSafeInteger(@any)", "BigInt.asIntN(@small,@any)", "BigInt.asUintN(@small,@any)", "Math.max(@any,@any)", "Math.min(@any,@any)", "Math.round(@any)", "Math.sign(@any)", "Math.trunc(@any)", "Math.clz32(@any)", "Math.imul(@any,@any)", "Math.fround(@any)", "Math.hypot(@int,@int)", "Math.f16round(@any)", "Math.sumPrecise(@iter)", "String.raw(@obj,@any)", "String.fromCharCode(@any,@any)", "String.fromCodePoint(@int)", "encodeURIComponent(@str)", "decodeURIComponent(@str)", "encodeURI(@str)", "escape(@str)", "unescape(@str)", "Date.UTC(@int,@int,@int)", "new Date(@int,@int,@int)", "Date.parse(@str)", "Symbol.for(@any)", "Symbol.keyFor(@any)", "Iterator.from(@any)", "Iterator.concat(@iter,@iter)", "Error.isError(@any)", "new AggregateError(@iter,@any)", "RegExp.escape(@str)", "new RegExp(@any,@flags)", "structuredCloneX", "Function.prototype.toString.call(@any)", "Object.prototype.toString.call(@any)", "Function.prototype.bind.call(@fun,@any,@any)", "new Proxy(@obj,@handler)", "Proxy.revocable(@obj,@handler)", "new ArrayBuffer(@small,{maxByteLength:@small})", "new DataView(@buf,@int)", "ArrayBuffer.isView(@any)", "new WeakMap(@iter)", "new WeakSet(@iter)", "new Boolean(@any)", "new Number(@any)", "new String(@any)"];

function name(k) { return k + (uid++); }
function vars(f) { return scope.filter(f || (v => true)); }
function useVar() { return scope.length && chance(90) ? pick(scope).n : pick(["g0", "g1", "g2", "undefined", "undeclared", "globalThis", "arguments"].slice(0, fn && !fn.arrow ? 7 : 6)); }
/// A variable that probably holds a value of kind `t`.
function varOf(t) { var v = scope.filter(v => v.t === t); return v.length && chance(85) ? pick(v).n : useVar(); }
function int() { return chance(70) ? pick(["0", "1", "2", "3", "-1", "-2", "4"]) : chance(50) ? pick(NUMS) : any(1); }
function list(n, f) { var o = []; for (var i = 0; i < n; i++) o.push(f(i)); return o.join(", "); }
function key() { return chance(75) ? "'" + pick(PROPS) + "'" : chance(50) ? pick(SYMS) : any(1); }
function trace() { return "T(" + pick(STRS) + ", " + useVar() + ")"; }
function side() {
    // An effect inside a callback: often on the object being iterated.
    return pick([() => trace(), () => useVar() + ".length = " + rnd(6), () => useVar() + ".push?.(" + any(1) + ")", () => "delete " + useVar() + "[" + rnd(4) + "]", () => useVar() + ".shift?.()", () => useVar() + "[" + rnd(5) + "] = " + any(1), () => useVar() + ".resize?.(" + rnd(20) + ")", () => useVar() + ".buffer?.resize?.(" + rnd(20) + ")", () => useVar() + ".splice?.(" + rnd(3) + ", 1)", () => "Object.defineProperty(" + useVar() + ", " + key() + ", " + desc() + ")", () => useVar() + ".clear?.()", () => useVar() + ".delete?.(" + any(1) + ")", () => "throw " + any(1), () => useVar() + ".lastIndex = " + rnd(5), () => useVar() + " = " + any(1), () => "Object.setPrototypeOf(" + useVar() + ", " + proto() + ")", () => useVar() + ".transfer?.()"])();
}
function cbBody(ps, ret) {
    var s = "";
    if (chance(35)) s += "T(" + ps.slice(0, 2).join(", ") + "); ";
    if (chance(30)) { var x = side(); s += (chance(60) ? "if (" + ps[0] + " == " + any(1) + ") " : "") + x + "; "; }
    return "{ F(); " + s + "return " + ret + "; }";
}
function withParams(ps, f) {
    var old = scope;
    scope = scope.concat(ps.map(n => ({ n, k: "let" })));
    var r = f();
    scope = old;
    return r;
}
function cb() {
    if (chance(8)) return any(1);
    var ps = [name("p"), name("p"), name("p")].slice(0, 1 + rnd(3));
    return withParams(ps, () => {
        if (chance(30)) return "function (" + ps.join(", ") + ") " + inFn({}, () => cbBody(ps, any(1)));
        return "(" + ps.join(", ") + ") => " + (chance(30) ? "(F(), " + any(2) + ")" : cbBody(ps, any(1)));
    });
}
function inFn(f, g) {
    var o = [fn, labels, loopDepth];
    fn = f; labels = []; loopDepth = 0;
    var r = g();
    fn = o[0]; labels = o[1]; loopDepth = o[2];
    return r;
}
function cmp() { return pick([() => "(a, b) => a - b", () => "(a, b) => (F(), a < b ? -1 : a > b ? 1 : 0)", () => "(a, b) => (F(), T(a, b), 0)", () => "() => " + int(), () => "(a, b) => { F(); " + side() + "; return b - a; }", () => "(a, b) => (F(), String(b) < String(a))", () => "undefined", () => any(1)])(); }
var RES = ["/a/", "/b*/g", "/(.)(x)?/gu", "/[a-c]+/gi", "/(?<n>a)|(?<m>b)/dg", "/^|$/gm", "/(?=(a))/y", "/(?<=a)b/g", "/\\ud83d/g", "/\\ud83d/gu", "/./gsu", "/(a)|b/g", "/(?:)/g", "/\\b/g", "/,/", "/\\p{L}/gu", "/[\\p{L}--[a-b]]/v", "/(\\w)\\1?/g"];
function pat() { return chance(50) ? pick(RES) : chance(80) ? pick(STRS) : any(1); }
function rep() { return chance(50) ? pick(["'[$&]'", "'$1$2$$'", "'$<n>-$`'", "\"$'\"", "'$01$10'", "''"]) : chance(80) ? "(...a) => (F(), T(...a), " + any(1) + ")" : any(1); }
function getter(body) { return "get " + body; }
function desc() {
    return pick([() => "{ value: " + any(1) + " }", () => "{ value: " + any(1) + ", writable: true, enumerable: true, configurable: true }", () => "{ get() { F(); " + trace() + "; return " + any(1) + "; }, configurable: " + (chance(70)) + ", enumerable: true }", () => "{ set(v) { T('set', v); } }", () => "{ writable: false }", () => "{ enumerable: false }", () => any(1), () => "{ get: undefined, configurable: true }", () => "{ get: 1 }", () => "{ value: 1, get() {} }"])();
}
function proto() { return pick([() => "null", () => "Array.prototype", () => obj(1), () => useVar(), () => proxy(), () => "Object.prototype", () => any(1)])(); }
var TRAPS = { get: "t, k, r", set: "t, k, v, r", has: "t, k", deleteProperty: "t, k", ownKeys: "t", getOwnPropertyDescriptor: "t, k", defineProperty: "t, k, d", getPrototypeOf: "t", setPrototypeOf: "t, p", isExtensible: "t", preventExtensions: "t", apply: "t, h, a", construct: "t, a, n" };
function handler() {
    if (chance(10)) return any(1);
    var o = [], names = Object.keys(TRAPS);
    for (var i = 0, n = rnd(5); i < n; i++) {
        var k = pick(names);
        var r = chance(75) ? "Reflect." + k + "(" + TRAPS[k] + ")" : any(1);
        o.push(k + "(" + TRAPS[k] + ") { F(); " + (chance(60) ? "T('" + k + "'" + (TRAPS[k].startsWith("t, k") ? ", k" : "") + "); " : "") + (chance(12) ? side() + "; " : "") + "return " + r + "; }");
    }
    return "{ " + o.join(", ") + " }";
}
function proxy() { return "new Proxy(" + pick([() => obj(1), arr, () => "function () { return " + any(1) + "; }", useVar])() + ", " + handler() + ")"; }
function arr() {
    return "[" + list(rnd(6), () => chance(12) ? "" : chance(12) ? "..." + iter() : any(1)) + (chance(8) ? ",," : "") + "]";
}
function iter() { return pick([arr, arr, () => pick(STRS), useVar, () => "new Set(" + arr() + ")", () => "new Map([[" + any(1) + ", " + any(1) + "]])", () => customIter(), () => arr() + ".entries()", () => "(function* () { try { " + list(rnd(3) + 1, () => "yield " + any(1)).replace(/, yield/g, "; yield") + "; } finally { T('closed'); } })()", () => any(1)])(); }
function customIter() {
    return "{ [Symbol.iterator]() { let i = 0; return { next() { F(); " + (chance(15) ? "if (i == " + rnd(3) + ") throw " + any(1) + "; " : "") + "return " + (chance(10) ? any(1) : "{ value: i++, done: i > " + rnd(6) + " }") + "; }" + (chance(60) ? ", return(v) { T('return', v); return " + (chance(75) ? "{}" : any(1)) + "; }" : "") + " }; } }";
}
function propName(d) { return chance(70) ? pick(["x", "y", "z", "a", "b", "foo", "0", "1", "then", "valueOf", "toString", "'q r'", "length", "name", "1.5", "__proto__"]) : "[" + (chance(50) ? pick(SYMS) : any(d)) + "]"; }
function obj(d) {
    var o = [];
    for (var i = 0, n = rnd(5); i < n; i++) {
        var r = rnd(100);
        if (r < 50) o.push(propName(0) + ": " + any(d - 1));
        else if (r < 60) o.push("get " + propName(0) + "() { F(); " + (chance(40) ? side() + "; " : "") + "return " + any(1) + "; }");
        else if (r < 66) o.push("set " + propName(0) + "(v) { F(); T('setter', v); }");
        else if (r < 80) o.push((chance(20) ? "*" : chance(10) ? "async " : "") + propName(0) + "(" + "a, b" + ") { F(); return " + any(1) + "; }");
        else if (r < 86) o.push("..." + any(1));
        else if (r < 93) o.push("[Symbol.toPrimitive](h) { F(); T('prim', h); return " + any(1) + "; }");
        else { var v = vars(); if (v.length) o.push(pick(v).n); }
    }
    return "{ " + o.join(", ") + " }";
}
function call(recv, table) {
    var m = pick(table).split(":"), args = [];
    if (m[1]) {
        var opt = false;
        for (var a of m[1].split(",")) {
            if (a[0] === "?") { opt = true; a = a.slice(1); }
            if (opt && chance(50)) break;
            args.push(argOf(a));
        }
    }
    return recv + (chance(5) ? "?." : ".") + m[0] + "(" + args.join(", ") + ")";
}
function argOf(a) {
    switch (a) {
    case "any": return any(1);
    case "int": return int();
    case "small": return chance(85) ? "" + rnd(24) : any(1);
    case "radix": return chance(85) ? "" + (2 + rnd(35)) : any(1);
    case "cb": return cb();
    case "cb4": return "(a, b, i) => { F(); " + (chance(30) ? side() + "; " : "") + "return " + withParams(["a", "b"], () => any(1)) + "; }";
    case "cmp": return cmp();
    case "str": return chance(80) ? pick(STRS) : any(1);
    case "pat": return pat();
    case "rep": return rep();
    case "arr": return chance(80) ? arr() : any(1);
    case "set": return chance(60) ? "new Set(" + arr() + ")" : chance(50) ? "{ size: " + int() + ", has(v) { F(); T('has', v); return " + any(1) + "; }, keys() { return " + iter() + "[Symbol.iterator](); } }" : any(1);
    case "nf": return pick(["'NFC'", "'NFD'", "'NFKC'", "'NFKD'", "'x'"]);
    case "flags": return pick(["''", "'g'", "'gi'", "'u'", "'v'", "'y'", "'dgimsuy'", "'gg'", "undefined"]);
    case "obj": return chance(50) ? useVar() : chance(60) ? obj(1) : chance(50) ? arr() : chance(50) ? proxy() : any(1);
    case "proto": return proto();
    case "key": return key();
    case "desc": return desc();
    case "descs": return "{ " + list(rnd(3) + 1, () => propName(0) + ": " + desc()) + " }";
    case "iter": return iter();
    case "fun": return chance(50) ? cb() : varOf(chance(50) ? "cls" : "fn");
    case "handler": return handler();
    case "buf": return "new ArrayBuffer(" + rnd(20) + ", { maxByteLength: 24 })";
    case "json": return pick(["'[1,2,{\"a\":null}]'", "'{\"a\":1,\"a\":2,\"__proto__\":3,\"0\":1}'", "'[1,]'", "' 1e5 '", "'\"\\\\ud800\"'", "'{\"x\":[[],{}]}'", "'nul'", "'-'", "''", "'[1 2]'", "'{a:1}'", "'01'", "'\"\\t\"'"]);
    }
    return "undefined";
}
function stat() { return pick(STATICS).replace(/@(\w+)/g, (m, a) => argOf(a)); }
function any(d) {
    if (--budget < 0) d = 0;
    if (d <= 0) return chance(45) ? useVar() : chance(40) ? pick(NUMS) : chance(50) ? pick(STRS) : chance(40) ? pick(BIGS) : pick(["null", "undefined", "true", "false", "[]", "{}", "this", "Symbol.iterator"].slice(0, 7)).replace("{}", "({})");
    var r = rnd(100);
    if (r < 25) return any(0);
    if (r < 33) return "(" + any(d - 1) + " " + pick(BIN) + " " + any(d - 1) + ")";
    if (r < 36) return "(" + pick(["-", "+", "!", "~", "typeof ", "void ", "delete "]) + (chance(60) || strict ? useVar() + "[" + key() + "]" : any(d - 1)) + ")";
    if (r < 40) return "(" + any(d - 1) + " ? " + any(d - 1) + " : " + any(d - 1) + ")";
    if (r < 44) return arr();
    if (r < 49) return "(" + obj(d) + ")";
    if (r < 53) return useVar() + (chance(20) ? "?." : "") + "[" + key() + "]";
    if (r < 56) return useVar() + (chance(20) ? "?." : ".") + pick(DOTS);
    if (r < 62) return "(" + target() + " " + pick(ASG) + " " + any(d - 1) + ")";
    if (r < 64) return "(" + (chance(50) ? pick(["++", "--"]) + target() : target() + pick(["++", "--"])) + ")";
    if (r < 69) return call(chance(70) ? varOf("arr") : "(" + arr() + ")", M_ARR);
    if (r < 74) return call(chance(40) ? varOf("str") : "(" + pick(STRS) + ")", M_STR);
    if (r < 76) return call(chance(40) ? useVar() : "(" + pick(NUMS) + ")", M_NUM);
    if (r < 78) return ta();
    if (r < 80) return call(chance(60) ? varOf("ta") : ta(), M_TA);
    if (r < 82) return call(chance(60) ? varOf("map") : "new Map([[" + any(0) + ", " + any(0) + "]])", M_MAP);
    if (r < 84) return call(chance(60) ? varOf("set") : "new Set(" + arr() + ")", M_SET);
    if (r < 85) return call(chance(50) ? varOf("re") : pick(RES), M_RE);
    if (r < 87) return call(chance(50) ? varOf("it") : "Iterator.from(" + iter() + ")", M_ITER);
    if (r < 88) return call("new Date(" + pick(["0", "1e12", "2020, 1, 29", "NaN", "'2021-03-04T05:06:07Z'"]) + ")", M_DATE);
    if (r < 95) return stat();
    if (r < 96) return "`a${" + any(d - 1) + "}b${" + any(d - 1) + "}`";
    if (r < 97) return "((s, ...v) => (T(s, s.raw, v), s))`x${" + any(d - 1) + "}\\u0041\\n${" + any(d - 1) + "}`";
    if (r < 98) return funcExpr();
    if (r < 99) return varOf("fn") + (chance(30) ? "?." : "") + "(" + list(rnd(3), () => chance(15) ? "..." + iter() : any(d - 1)) + ")";
    return chance(50) ? proxy() : "new " + varOf(chance(60) ? "cls" : "fn") + "(" + any(d - 1) + ")";
}
function ta() { var t = pick(TAS); return "new " + t + "(" + pick([() => rnd(9), arr, () => "new ArrayBuffer(16, { maxByteLength: 32 })", () => "new ArrayBuffer(16, { maxByteLength: 32 }), " + 8 * rnd(3) + (chance(50) ? ", " + rnd(3) : "")])() + ")"; }
function target() { return chance(60) ? useVar() : chance(50) ? useVar() + "." + pick(DOTS) : priv.length && chance(50) ? "this." + pick(priv) : useVar() + "[" + key() + "]"; }
/// A binding or assignment pattern; `bind` collects the declared names.
function pattern(d, bind) {
    var leaf = () => bind ? (() => { var n = name("d"); bind.push(n); return n; })() : target();
    var elem = () => (d > 0 && chance(25) ? pattern(d - 1, bind) : leaf()) + (chance(30) ? " = " + (chance(20) ? "(() => { T('default'); return " + any(0) + "; })()" : any(1)) : "");
    if (chance(50)) return "[" + list(rnd(4), () => chance(10) ? "" : elem()) + (chance(25) ? (rnd(2) ? ", " : ",, ") + "..." + leaf() : "") + "]";
    var props = list(rnd(4), () => (chance(80) ? pick(PROPS).replace("0", "'0'") : "[" + key() + "]") + ": " + elem()) + "";
    return "{ " + props + (chance(20) ? (props ? ", " : "") + "..." + leaf() : "") + " }";
}
function params(bind) {
    var o = [];
    for (var i = 0, n = rnd(4); i < n; i++) {
        var r = rnd(100);
        if (r < 65) { var p = name("a"); bind.push(p); o.push(p); }
        else if (r < 80) { var q = name("a"); o.push(q + " = " + any(1)); bind.push(q); }
        else if (r < 92) o.push(pattern(1, bind));
        else { var s = name("a"); bind.push(s); o.push("..." + s); break; }
    }
    return o.join(", ");
}
/// Parameters and body of a function: "(..) {..}".
function funcRest(f, arrow) {
    var old = scope, bind = [], op = priv;
    var s = inFn({ ...f, arrow }, () => {
        // yield and await are not allowed in parameters
        var keep = fn; fn = { arrow };
        var ps = params(bind);
        fn = keep;
        scope = scope.concat(bind.map(n => ({ n, k: "let" })));
        var simple = !/[={\[.]/.test(ps);
        var us = simple && chance(8), os = strict;
        strict = strict || us;
        var body = stmts(1 + rnd(4), 2);
        strict = os;
        return "(" + ps + ") " + (arrow ? "=> " : "") + "{ " + (us ? "'use strict'; " : "") + "F(); if (__depth > 25) return; __depth++; try { " + body + " } finally { __depth--; } }";
    });
    scope = old;
    return s;
}
function funcExpr() {
    if (budget < 0) return "(() => 1)";
    switch (rnd(6)) {
    case 0: return "(function " + name("f") + funcRest({}) + ")";
    case 1: return "(function* " + funcRest({ gen: true }) + ")";
    case 2: return "(async function " + funcRest({ async: true }) + ")";
    case 3: return "(async " + funcRest({ async: true }, true) + ")";
    case 4: return "(async function* " + funcRest({ gen: true, async: true }) + ")";
    }
    return "(" + funcRest(fn && fn.sup ? { sup: true } : {}, true) + ")";
}
function classBody(ext) {
    var o = [], op = priv, mine = [], os = strict;
    strict = true;
    for (var i = 0; i < rnd(3); i++) mine.push("#p" + i);
    priv = mine.length ? mine : priv;
    for (var p of mine) {
        var r = rnd(5), st = chance(15) ? "static " : "";
        o.push(st + (r < 3 ? p + " = " + any(1) + ";" : r === 3 ? "get " + p + "() { return " + any(1) + "; }" + (chance(50) ? " " + st + "set " + p + "(v) { T('priv', v); }" : "") : p + funcRest({ sup: true })));
    }
    var n = rnd(5);
    for (var j = 0; j < n; j++) {
        var s = chance(30) ? "static " : "", k = chance(75) ? pick(["x", "y", "foo", "toString", "0", "'z'", "name", "length", "valueOf"]) : "[" + key() + "]";
        switch (rnd(7)) {
        case 0: o.push(s + k + " = " + any(1) + ";"); break;
        case 1: o.push(s + "get " + k + "() { F(); return " + (chance(50) && priv.length ? "this." + pick(priv) : any(1)) + "; }"); break;
        case 2: o.push(s + "set " + k + "(v) { F(); " + (chance(50) && priv.length ? "this." + pick(priv) + " = v" : "T(v)") + "; }"); break;
        case 3: o.push(s + "*" + k + funcRest({ gen: true, sup: true })); break;
        case 4: o.push(s + "async " + k + funcRest({ async: true, sup: true })); break;
        case 5: o.push("static { " + inFn({ sup: true }, () => "T('static', this); " + (chance(50) ? expr() + ";" : "")) + " }"); break;
        default: o.push(s + k + funcRest({ sup: true }));
        }
    }
    if (chance(40)) o.push("constructor(a) { " + (ext && chance(90) ? "F(); " + (chance(15) ? "T(1); " : "") + "super(" + (chance(50) ? "a" : any(1)) + "); " : "") + inFn({}, () => chance(60) ? "this.q = " + any(1) + "; " : "") + (chance(12) ? "return " + any(1) + "; " : "") + "}");
    if (priv.length && chance(40)) o.push("static has(o) { return " + pick(priv) + " in o; }");
    priv = op; strict = os;
    return "{ " + o.join(" ") + " }";
}
function expr() {
    if (fn && fn.gen && chance(25)) return chance(75) ? "(yield " + any(1) + ")" : "(yield* " + iter() + ")";
    if (fn && fn.async && chance(30)) return "(await " + pick([() => any(1), () => "Promise.reject(" + any(1) + ")", () => "Promise.resolve(" + any(1) + ")", () => pick(["Promise.all", "Promise.allSettled", "Promise.any", "Promise.race"]) + "(" + iter() + ")", () => "{ then(r, j) { T('then'); r(" + any(0) + "); } }"])() + ")";
    if (fn && fn.sup && chance(10)) return "super." + pick(DOTS) + (chance(40) ? "(" + any(1) + ")" : chance(20) ? " = " + any(1) : "");
    if (priv.length && chance(8)) return useVar() + "." + pick(priv);
    return any(2);
}
function block(n, d) { var old = scope; var s = "{ " + stmts(n, d) + " }"; scope = old; return s; }
function stmts(n, d) { var o = [], old = scope; for (var i = 0; i < n; i++) o.push(stmt(d)); scope = old; return o.join(" "); }
function declare(kw) {
    if (chance(25)) {
        var b = [], p = pattern(2, b), s = kw + " " + p + " = " + (chance(60) ? iter() : any(2)) + ";";
        for (var x of b) scope = scope.concat({ n: x, k: kw });
        return s;
    }
    var t = pick(["", "", "arr", "arr", "obj", "ta", "fn", "gen", "px", "map", "set", "re", "str", "it", "cls", "inst"]), n = name("v"), e;
    switch (t) {
    case "arr": e = arr(); break;
    case "obj": e = obj(2); break;
    case "ta": e = ta(); break;
    case "fn": e = funcExpr(); break;
    case "gen": e = "(" + (chance(25) ? "async " : "") + "function* " + funcRest({ gen: true }) + ")"; break;
    case "px": e = proxy(); break;
    case "map": e = "new Map([[" + any(1) + ", " + any(1) + "], [" + any(1) + ", " + any(1) + "]])"; break;
    case "set": e = "new Set(" + arr() + ")"; break;
    case "re": e = pick(RES); break;
    case "str": e = pick(STRS); break;
    case "it": e = chance(50) ? customIter() : varOf("gen") + "()"; break;
    case "cls": e = "class " + classBody(false); break;
    case "inst": e = "new " + varOf("cls") + "(" + any(1) + ")"; break;
    default: e = expr();
    }
    scope = scope.concat({ n, k: kw, t });
    return kw + " " + n + " = " + e + ";";
}
function loopBody(d, ps) {
    var old = scope; scope = scope.concat((ps || []).map(n => ({ n, k: "let" })));
    loopDepth++;
    var s = "{ F(); " + stmts(1 + rnd(3), d) + (chance(30) && ps && ps.length ? " fns.push(() => " + pick(ps) + "); " : "") + (chance(25) ? " if (" + any(1) + ") " + jump() : "") + " }";
    loopDepth--; scope = old;
    return s;
}
function jump() {
    var o = [];
    if (loopDepth) o.push("break;", "continue;");
    for (var l of labels) { o.push("break " + l.n + ";"); if (l.loop) o.push("continue " + l.n + ";"); }
    if (fn && !fn.top) o.push("return " + any(1) + ";");
    return o.length ? pick(o) : "T('no jump');";
}
function stmt(d) {
    if (--budget < 0 || d <= 0) return chance(30) ? declare(pick(["let", "const"])) : chance(50) ? expr() .replace(/^(\{|function|class|let|async)/, "0, $1") + ";" : trace() + ";";
    var r = rnd(100), a, b, c, n;
    if (r < 24) return declare(pick(["let", "const", "var", "let"]));
    if (r < 36) return ";" + expr().replace(/^\{/, "0, {") + ";";
    if (r < 42) return "T(" + expr() + ");";
    if (r < 47) return "if (" + any(1) + ") " + block(2, d - 1) + (chance(40) ? " else " + block(2, d - 1) : "");
    if (r < 60) return tryStmt(d);
    if (r < 64) { a = name("i"); return lab(l => l + "for (" + pick(["let ", "var "]) + a + " = 0; " + a + " < " + (1 + rnd(5)) + "; " + a + "++) " + loopBody(d - 1, [a])); }
    if (r < 69) {
        a = name("e"); b = [];
        c = chance(65) ? (b.push(a), pick(["let ", "const ", "var "]) + a) : chance(60) ? "let " + pattern(1, b) : (b = [], target());
        if (/^(let|async)\b/.test(c) && !b.length) c = "g0";
        n = fn && fn.async && chance(40) ? "for await (" : "for (";
        return lab(l => l + n + c + " of " + iter() + ") " + loopBody(d - 1, b));
    }
    if (r < 72) { a = name("k"); return lab(l => l + "for (" + pick(["let ", "const ", "var "]) + a + " in " + any(1) + ") " + loopBody(d - 1, [a])); }
    if (r < 74) return lab(l => l + "while (F() && " + any(1) + ") " + loopBody(d - 1).replace(/\}$/, chance(70) && loopDepth === 0 ? "break; }" : "}"));
    if (r < 75) return lab(l => l + "do " + loopBody(d - 1) + " while (" + any(0) + ");");
    if (r < 78) return lab(l => l + block(3, d - 1), true);
    if (r < 82) {
        loopDepth++;
        var old = scope, s = "switch (" + any(1) + ") { " ;
        for (var i = 0, m = rnd(4); i < m; i++) s += (chance(20) && s.indexOf("default") < 0 ? "default: " : "case " + any(1) + ": ") + stmts(1, d - 1) + (chance(50) ? " break; " : " ");
        loopDepth--; scope = old;
        // `continue` belongs to an outer loop
        return loopDepth ? s + "}" : s.replace(/continue;/g, "break;") + "}";
    }
    if (r < 86) { n = name("f"); c = chance(50) ? {} : pick([{ gen: true }, { async: true }, { gen: true, async: true }]); a = (c.async ? "async " : "") + "function" + (c.gen ? "* " : " ") + n; scope = scope.concat({ n, k: "fn", t: c.gen ? "gen" : "fn" }); return a + funcRest(c); }
    if (r < 90) { n = name("C"); b = chance(45); a = b ? " extends " + (chance(60) ? varOf("cls") : chance(70) ? pick(["Array", "Map", "Promise", "Error", "Object", "null", "RegExp", "Uint8Array", "Function", "Set", "String", "Date"]) : "(" + any(1) + ")") : ""; a = "class " + n + a + " " + classBody(b); scope = scope.concat({ n, k: "cls", t: "cls" }); return a; }
    if (r < 92) { n = pick(["next", "return", "throw"]); a = name("g"); b = "const " + a + " = " + varOf("gen") + "(" + any(1) + ");"; scope = scope.concat({ n: a, k: "let", t: "it" }); return b + " T(" + a + ".next?.(" + any(0) + ")); T(" + a + "." + n + "?.(" + any(0) + ")); T(" + a + ".next?.());"; }
    if (r < 94 && !strict) return "with (" + any(1) + ") " + block(2, d - 1);
    if (r < 96) { b = block(2, d - 1).replace(/(break|continue|return)\b[^;]*;/g, ";").replace(/yield\*?|await/g, "").replace(/super\b/g, "this"); return "T(eval(" + JSON.stringify(b) + "));"; }
    if (r < 97) return "Promise.resolve(" + any(1) + ").then(" + cb() + ", " + cb() + ").finally(() => T('fin'));";
    if (r < 98) return "throw " + any(1) + ";";
    return jump();
}
function lab(f, blockOnly) {
    if (!blockOnly && chance(60)) return f("");
    var n = name("L"); labels.push({ n, loop: !blockOnly });
    var s = f(n + ": ");
    labels.pop();
    return s;
}
function tryStmt(d) {
    var s = "try " + block(1 + rnd(3), d - 1), r = rnd(10), e = name("x"), b;
    if (r < 8) {
        if (chance(85)) { var old = scope; scope = scope.concat({ n: e, k: "let" }); s += " catch (" + e + ") { T('caught', E(" + e + ")); " + stmts(1, d - 1) + " }"; scope = old; }
        else { b = []; s += " catch (" + pattern(1, b) + ") { T(" + (b.join(", ") || "0") + "); }"; }
    }
    if (r >= 5) s += " finally { T('finally'); " + stmts(1, d - 1) + (chance(12) ? " " + jump() : "") + " }";
    return s;
}
function program() {
    uid = 0; scope = []; labels = []; loopDepth = 0; priv = []; budget = 60 + rnd(300);
    strict = chance(25);
    fn = { top: true };
    var head = (strict ? "'use strict'; " : "") + "var fns = [], g0 = " + pick(["[1, 2, 3]", "{ x: 1 }", "'str'", "5", "[3, , 1]"]) + ", g1 = [1, , 'b', 2.5], g2 = { x: 1, y: [2], z() { return this; } };\n";
    scope = [{ n: "g0", k: "var" }, { n: "g1", k: "var", t: "arr" }, { n: "g2", k: "var", t: "obj" }];
    var o = ["try { g1 = " + arr() + "; } catch (e) { T(E(e)); }", "try { g2 = " + obj(2) + "; } catch (e) { T(E(e)); }"];
    for (var i = 0, n = 3 + rnd(8); i < n; i++) {
        var mode = rnd(10), s;
        if (mode < 2) s = "(async () => { " + inFn({ async: true }, () => stmts(3, 2)) + " })().then(v => T('async', v), e => T('rejected', E(e)));";
        else if (mode < 3) { fn = {}; s = "try { T((function () { " + inFn({}, () => stmts(3, 2)) + " })()); } catch (e) { T(E(e)); }"; fn = { top: true }; }
        else if (mode < 6) { var d = chance(50) ? declare("var") : null; s = d ? "try { " + d + " } catch (e) { T(E(e)); }" : stmt(3).replace(/^throw/, "0,"); if (!d) s = "try { " + s + " } catch (e) { T(E(e)); }"; }
        else s = "try { " + stmt(3) + " } catch (e) { T(E(e)); }";
        // Checks each statement alone, so that one syntax error does not end the program.
        try { new Function(strict ? "'use strict'; " + s : s); } catch (e) { P.print("bad " + E(e) + (DUMP ? "\n" + s : "")); s = "0;"; }
        // what a block declares is not visible outside of it, except var
        scope = scope.filter(v => v.k === "var");
        o.push(s);
    }
    o.push("for (const f of fns.slice(0, 20)) try { T(f()); } catch (e) { T(E(e)); }");
    o.push("T(g0, g1, g2);");
    // block scoped so that programs do not see each other's declarations
    return "(function () { " + head + o.join("\n") + "\n}).call({ me: 1 });";
}
main("prog", program);
