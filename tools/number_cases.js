// Writes engine/numbers_tests.blood: hashes of generated number and BigInt operations as this
// engine computes them. usage: ref/quickjs/qjs tools/number_cases.js > engine/numbers_tests.blood
var st = 777;
function rnd() { st ^= st << 13; st ^= st >>> 17; st ^= st << 5; return st >>> 0; }
var dv = new DataView(new ArrayBuffer(8));
function bits(d) { dv.setFloat64(0, d); return [dv.getUint32(0), dv.getUint32(4)]; }
// k % 4: any bits, near 1, small integers over 16, moderate exponents
function rd(k) {
  var hi = rnd(), lo = rnd(), m = k % 4;
  if (m == 1) return (hi % 4000000) / 1000000 - 2;
  if (m == 2) return (hi % 2048) / 16 - 64;
  if (m == 3) hi = (hi & 0x800fffff) | ((0x3ff - 30 + lo % 60) << 20);
  dv.setUint32(0, hi); dv.setUint32(4, lo);
  var d = dv.getFloat64(0);
  return d != d ? 1.5 : d;
}
function hash(h, x) { return (Math.imul(h, 31) + x) >>> 0; }
function hstr(h, s) { for (var i = 0; i < s.length; i++) h = hash(h, s.charCodeAt(i)); return h; }
var out = {};
// Math functions: results as bits, one line per function.
var fs = ["sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "tanh", "asinh", "acosh", "atanh", "exp", "expm1", "log", "log1p", "log2", "log10", "cbrt"];
if (scriptArgs[1] == "math") {
  for (var k = 0; k < 4000; k++) {
    var a = rd(k), b = rd(k >> 2), r = [a, b];
    fs.forEach(function (f) { r.push(Math[f](a)); });
    r.push(Math.pow(a, b), Math.atan2(a, b), Math.hypot(a, b), a % b);
    print(r.map(function (x) { if (x != x) return "nan"; x = bits(x); return ((BigInt(x[0]) << 32n) | BigInt(x[1])).toString(); }).join(" "));
  }
} else {
  var fm = 0, big = [], parse = [];
  for (var k = 0; k < 20000; k++) { var a = rd(k), b = rd(k >> 2), r = a % b; if (r != r) r = 0; r = bits(r); fm = hash(hash(fm, r[0]), r[1]); }
  function rbig() { var n = rnd() % 9, r = 0n; for (var i = 0; i < n; i++) { var x = rnd(), m = rnd() % 4; r = (r << 32n) | BigInt(m == 0 ? 0 : m == 1 ? 0xffffffff : x); } return rnd() & 1 ? -r : r; }
  var h = 0;
  for (var k = 0; k < 4000; k++) {
    var a = rbig(), b = rbig(), s = BigInt(rnd() % 200), e = BigInt(rnd() % 12), d = rd(k);
    var l = [a + b, a - b, a * b, b ? a / b : 0n, b ? a % b : 0n, a & b, a | b, a ^ b, ~a, -a, a << s, a >> s, a ** e];
    l.forEach(function (v) { h = hstr(h, v.toString(16)); });
    h = hstr(h, a.toString(2 + rnd() % 35));
    h = hstr(h, String(Number(a)));
    h = hstr(h, String([a < b, a == b, a < d, a == Math.trunc(d), a > d]));
    if (Math.abs(d) < 1e60) h = hstr(h, BigInt(Math.trunc(d)).toString());
    if (k % 100 == 99) big.push(h);
  }
  var p = 0;
  for (var k = 0; k < 20000; k++) {
    var n = 1 + rnd() % 30, t = "";
    for (var i = 0; i < n; i++) t += rnd() % 10;
    if (rnd() & 1) t = t.slice(0, n >> 1) + "." + t.slice(n >> 1);
    if (rnd() & 1) t += "e" + (rnd() % 700 - 350);
    var r = bits(parseFloat(t)); p = hash(hash(p, r[0]), r[1]);
    var rx = 2 + rnd() % 35, u = "";
    for (var i = 0; i < n * 2; i++) u += (rnd() % rx).toString(rx);
    r = bits(parseInt(u, rx)); p = hash(hash(p, r[0]), r[1]);
    if (k % 500 == 499) parse.push(p);
  }
  print("namespace js\n\n// Written by tools/number_cases.js.\n");
  print("const WANT_FMOD: u32 = " + fm + "\nconst WANT_BIG: [u32; " + big.length + "] = [" + big.join(", ") + "]\nconst WANT_PARSE: [u32; " + parse.length + "] = [" + parse.join(", ") + "]");
}
