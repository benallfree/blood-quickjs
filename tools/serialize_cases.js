// Prints serialization cases with the results of the C engine, for engine/serialize_tests.blood.
// Needs the C test module next to this file's copy:
//   cc -shared -undefined dynamic_lookup -fPIC -DJS_SHARED_LIBRARY -I ref/quickjs ref/quickjs/tests/bjson.c -o logs/tmp/bjson.so
//   cp tools/serialize_cases.js logs/tmp/ && ref/quickjs/qjs logs/tmp/serialize_cases.js [mutations per value]
// Lines: `w` or `r`, 1 with references, the expression or the bytes, the bytes or the error.
import * as bjson from "./bjson.so";
const exprs = [
  "null", "undefined", "true", "false", "0", "-1", "64", "-65", "2147483647", "-2147483648", "1.5", "-0", "NaN", "Infinity", "4294967296",
  "''", "'abc'", "'\\u00e9'", "'a\\u1234'", "'\\ud800x'", "'x'.repeat(200)", "'ab'.repeat(5000).slice(0, 9)", "'a' + 'b'.repeat(9000) + String.fromCharCode(300)",
  "0n", "1n", "-1n", "127n", "128n", "-128n", "-129n", "255n", "65535n", "2n**31n", "-(2n**31n)", "2n**32n-1n", "2n**63n", "-(2n**63n)", "2n**64n", "-(2n**64n)", "3n**100n", "-(3n**101n)",
  "[]", "[1,2,3]", "[1,,3]", "new Array(3)", "[[[]]]", "[1,'a',{b:[null,undefined]}]", "Object.freeze([1])",
  "(()=>{var a=[1,2];a.x=5;return a})()", "(()=>{var a=[1];a[5]=6;return a})()", "Object.defineProperty([1,2],0,{get(){return 1}})", "Object.defineProperty([1,2],0,{enumerable:false})",
  "({})", "({a:1})", "({a:1,b:{c:'x'},7:2,1:1})", "({if:1,length:2,'':3,'\\u1234':4,abc:5})", "({[Symbol.iterator]:1,x:2})", "({get a(){return 1}})", "Object.defineProperty({a:1},'b',{get(){return 1}})", "({['__proto__']:1})", "Object.create({z:1},{y:{value:2,enumerable:true}})", "Object.create(null)",
  "new Date(5)", "new Date(NaN)", "new Date(1.5e12)", "new Number(3)", "new Number(1.5)", "new String('s')", "new Boolean(false)", "Object(5n)", "Object(Symbol())",
  "new ArrayBuffer(3)", "new ArrayBuffer(2,{maxByteLength:9})", "new Uint8Array([1,2,3])", "new Float64Array([1.5,-2])", "new Uint16Array(new ArrayBuffer(8),2,2)", "new Uint8Array(new ArrayBuffer(4,{maxByteLength:8}),1)", "new BigInt64Array([5n])", "new Float16Array([1.5])", "new Uint8ClampedArray(2)", "(()=>{var b=new ArrayBuffer(8);b.transfer();return b})()", "(()=>{var b=new Uint8Array(8);b.buffer.transfer();return b})()", "new DataView(new ArrayBuffer(2))", "new SharedArrayBuffer(4)",
  "Symbol('a')", "()=>1", "new Map", "/a/", "new Error('x')", "new Proxy({},{})", "[Symbol.iterator]", "(function(){return arguments})(1)", "Promise.resolve()",
  "(()=>{var a=[];a[0]=a;return a})()", "(()=>{var a={};a.x={y:a};return a})()", "(()=>{var a={q:1};return [a,a,{a}]})()", "(()=>{var b=new ArrayBuffer(4);return [new Uint8Array(b),new Uint8Array(b,2),b]})()", "(()=>{var d=new Date(1);return [d,d]})()", "(()=>{var d=new String('x');return {d,e:d,f:[d]}})()",
];
// Damaged input with a redundant form: C keeps an empty UTF-16 string, a BigInt with too many bytes
// and a UTF-16 property name as they are; we write the normal form.
const redundant = ["05000701236263", "05000a09000000000400030600", "050102050801020504"];
const hex = (b) => new Uint8Array(b).toHex();
const run = (f) => { try { return f() } catch (e) { return e.name + ": " + e.message } };
const reread = (h, ref) => { const b = Uint8Array.fromHex(h).buffer; return hex(bjson.write(bjson.read(b, 0, b.byteLength, ref), ref)) };
let seed = 12345;
const rnd = (n) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n };
const tries = +(scriptArgs[1] ?? 6);
for (const ref of [false, true]) {
  for (const e of exprs) {
    const v = (0, eval)("(" + e + ")");
    const h = run(() => hex(bjson.write(v, ref)));
    print(["w", +ref, e, h].join("\t"));
    if (h.includes(":")) continue;
    const seen = {};
    const one = (x) => { if (!seen[x] && x.length < 600 && !redundant.includes(x)) { seen[x] = 1; print(["r", +ref, x, run(() => reread(x, ref))].join("\t")) } };
    one(h);
    for (let i = 0; i < tries; i++) {
      const b = Uint8Array.fromHex(h);
      const k = rnd(4);
      if (k == 0) { one(hex(b.slice(0, rnd(b.length)).buffer)); continue }
      for (let j = 0; j < k; j++) b[1 + rnd(b.length - 1)] = rnd(3) ? rnd(24) : rnd(256);
      one(hex(b.buffer));
    }
  }
}
