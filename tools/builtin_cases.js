// Writes engine/builtins_tests.blood: calls of built-in functions with the results of this engine.
// usage: ref/quickjs/qjs tools/builtin_cases.js > engine/builtins_tests.blood
var seed = 99;
function rnd(n) { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) % n; }
function quote(s) {
  var r = '"';
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    if (c < 32 || c > 126 || c == 34 || c == 92 || c == 36) r += "\\u" + (c + 0x10000).toString(16).slice(1);
    else r += s[i];
  }
  return r + '"';
}
function show(v) {
  if (typeof v == "string") return quote(v);
  if (typeof v == "bigint") return v + "n";
  if (Object.is(v, -0)) return "-0";
  if (Array.isArray(v)) return "[" + v.map(show).join(",") + "]";
  if (typeof v == "object" && v) return "{" + show(v.valueOf()) + "}";
  return String(v);
}
var lines = [];
function add(path, self, args) {
  var f = globalThis, r;
  path.split(".").forEach(function (k) { f = f[k]; });
  try { r = show(f.apply(self, args)); } catch (e) { r = e.name + ": " + e.message; }
  lines.push([path, show(self)].concat(args.map(show)).join("\t") + "\t=> " + r);
}
var strs = ["", "a", "abc", "Hello, World", "  pad\t\n", "aaaa", "h\u00e9llo", "\u20ac\u{1f600}x", "\ud800", "x\udc00y", "\u00df\u0130\u01c5", "\u039f\u0394\u039f\u03a3", "\u03a3a \u03a3.",
  "%41%zz", "%E2%82%AC", "%F0%9F%98%80%2f", "%C3", "a b&c=d/e?", "12px", "0x1F", " -0b101", "1e3", ".5.", "-Infinityx", "1_000", "e\u0301\u1e9b\u0323", "\ufb01\u00c5", "$1$&$$", "ab,cd,,e", "\0nul"];
var nums = [0, -0, 1, -1, 2, 3, 5, 7.5, -2.5, 0.5, -0.5, 1.5, 0.1, 100, 255, 1e21, 1.23e-7, 123456.789, NaN, Infinity, -Infinity, 4294967296, 2147483648, -2147483649, 1e300, 5e-324, 0.49999999999999994, 4503599627370495.5];
var bigs = [0n, 1n, -1n, 255n, 2147483647n, -2147483648n, 2147483648n, 1n << 63n, -(1n << 63n), (1n << 64n) - 1n, 1n << 64n, -(1n << 100n) - 12345n, 10n ** 30n];
var misc = [undefined, null, true, false];
var all = misc.concat(strs, nums, bigs);
function pick(a) { return a[rnd(a.length)]; }
var small = [undefined, 0, 1, 2, 3, 5, -1, -2, 1.7, NaN, Infinity, "1", 20];
var i, j, k;
["at", "charAt", "charCodeAt", "codePointAt"].forEach(function (m) { for (i = 0; i < 40; i++) add("String.prototype." + m, pick(strs), [pick(small)]); });
["substring", "substr", "slice"].forEach(function (m) { for (i = 0; i < 60; i++) add("String.prototype." + m, pick(strs), [pick(small), pick(small)]); });
["padStart", "padEnd"].forEach(function (m) { for (i = 0; i < 40; i++) add("String.prototype." + m, pick(strs), [pick(small), pick([undefined, "", "-", "xyz", "\u20ac"])]); });
["repeat"].forEach(function (m) { for (i = 0; i < 40; i++) add("String.prototype." + m, pick(strs), [pick(small)]); });
["trim", "trimStart", "trimEnd", "toLowerCase", "toUpperCase", "toLocaleUpperCase", "isWellFormed", "toWellFormed", "toString", "valueOf", "bold", "italics"].forEach(function (m) { strs.forEach(function (s) { add("String.prototype." + m, s, []); }); add("String.prototype." + m, null, []); add("String.prototype." + m, 5, []); });
["indexOf", "lastIndexOf", "includes", "startsWith", "endsWith"].forEach(function (m) {
  for (i = 0; i < 60; i++) { var s = pick(strs), a = rnd(s.length + 1), t = s.slice(a, a + rnd(4)); add("String.prototype." + m, s, rnd(2) ? [t] : [t, pick(small)]); }
});
["split"].forEach(function (m) { for (i = 0; i < 60; i++) add("String.prototype." + m, pick(strs), [pick([undefined, "", "a", ",", "l", "ab", "aa"]), pick([undefined, undefined, 0, 1, 2, 3])]); });
["replace", "replaceAll"].forEach(function (m) { for (i = 0; i < 60; i++) add("String.prototype." + m, pick(strs), [pick(["", "a", "l", "aa", ",", "zz"]), pick(["", "x", "[$&]", "$`|$'", "$$", "$1", "$<a>", "$", "$0"])]); });
["concat"].forEach(function (m) { for (i = 0; i < 30; i++) add("String.prototype." + m, pick(strs), [pick(all), pick(all)].slice(0, rnd(3))); });
["NFC", "NFD", "NFKC", "NFKD", "x", undefined].forEach(function (f) { strs.forEach(function (s) { add("String.prototype.normalize", s, [f]); }); });
for (i = 0; i < 40; i++) add("String.prototype.localeCompare", pick(strs), [pick(strs)]);
["anchor", "link", "fontsize", "fontcolor", "sup"].forEach(function (m) { add("String.prototype." + m, 'a"b', ['q"<\u20ac']); });
all.forEach(function (v) {
  ["String", "Number", "Boolean", "BigInt", "parseFloat", "isNaN", "isFinite", "Number.isInteger", "Number.isSafeInteger", "Number.isNaN", "Number.isFinite", "String.fromCharCode", "String.fromCodePoint", "Math.clz32", "escape", "unescape", "encodeURI", "encodeURIComponent", "decodeURI", "decodeURIComponent",
   "Math.abs", "Math.floor", "Math.ceil", "Math.round", "Math.trunc", "Math.sign", "Math.sqrt", "Math.fround", "Math.f16round"].forEach(function (f) { add(f, undefined, [v]); });
  add("parseInt", undefined, [v]);
  add("parseInt", undefined, [v, pick([undefined, 2, 8, 10, 16, 36, 37, 1])]);
  add("Number.prototype.toString", v, []); add("Boolean.prototype.toString", v, []); add("BigInt.prototype.toString", v, [pick([undefined, 2, 7, 16, 32, 36, 40])]);
  add("BigInt.asIntN", undefined, [pick([0, 1, 8, 31, 32, 33, 63, 64, 65, 100, 101, 200]), v]);
  add("BigInt.asUintN", undefined, [pick([0, 1, 8, 31, 32, 33, 63, 64, 65, 100, 101, 200, 9007199254740991, -1]), v]);
  add("Math.min", undefined, [v, pick(nums), pick(nums)]); add("Math.max", undefined, [pick(nums), v]);
  add("Math.imul", undefined, [v, pick(nums)]); add("Math.hypot", undefined, [v]);
});
add("Math.min", undefined, []); add("Math.max", undefined, []); add("Math.hypot", undefined, []); add("String", undefined, []); add("Number", undefined, []); add("BigInt", undefined, []);
nums.forEach(function (d) { [undefined, 0, 1, 2, 20, 100, 101, -1].forEach(function (n) { ["toFixed", "toExponential", "toPrecision"].forEach(function (m) { add("Number.prototype." + m, d, [n]); }); }); [2, 3, 16, 36].forEach(function (r) { add("Number.prototype.toString", d, [r]); }); });
print("namespace js\n");
print("// Written by tools/builtin_cases.js.\n");
print("/// function, this, arguments, result\npriv const BUILTIN_CASES: str = r#\"" + lines.join("\n") + "\"#\n");
print('test "built-in functions match the C engine" { assert test_cases(BUILTIN_CASES) == "" }');
