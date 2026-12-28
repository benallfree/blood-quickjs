function tag(s, ...v) { return s === tag.last ? "same" : (tag.last = s, s.raw.join("|") + Object.isFrozen(s) + Object.isFrozen(s.raw) + v) }
function t() { return tag`a\n${1}b${2}` }
print(t(), t());
class A { #p = 1; static s = "st"; static #q() { return 7 } constructor(x) { this.x = x } get p() { return this.#p } set p(v) { this.#p = v } static q() { return A.#q() } has(o) { return #p in o } }
class B extends A { constructor() { super(5); this.y = super.p } m() { return () => super.has(this) } ["c" + 1]() { return new.target } }
var b = new B; b.p = 9; print(b.x, b.y, b.p, A.s, A.q(), b.m()(), b.c1());
print(A.toString().length, t.toString(), b.m.toString());
function* g(n) { try { for (let i = 0; i < n; i++) { let r = yield i; if (r) print("r" + r) } } finally { print("fin") } }
var it = g(5); it.next(); it.next("x"); print(JSON.stringify(it.return(3)), [...g(3)].join());
var fs = []; for (let i = 0; i < 3; i++) { fs.push(() => i++) } print(fs[0]() + fs[0]() + fs[1](), fs[2]());
function ev(a) { let k = 2; var r = eval("var z = a + k; let q = () => k++; q(); z + k"); return r + z + k } print(ev(1));
function args() { arguments[0] = 5; return arguments.length } print(args(1, 2), (function (a) { arguments[0] = 9; return a })(1), (function (a) { "use strict"; arguments[0] = 9; return a })(1));
const { x: dx, ...rest } = { x: 1, y: 2, "z z": 3 }; print(dx, JSON.stringify(rest)); let [d1, , d3 = 8] = "ab"; print(d1, d3);
print(/a(?<n>b+)c/i.exec("xABBc").groups.n, String(123456789012345678901234567890n * 3n), 1.5e300, -0 === 0, "\u1234\u{1f600}".length, "caf\u00e9");
l1: for (var i = 0; i < 3; i++) for (;;) { if (i == 1) break l1; continue l1 } print(i);
switch (3) { case 1: print("no"); case 3: print("three"); default: print("def") }
try { null.foo } catch (e) { print(e.message, e.stack.split("\n")[0].trim().replace(/^.*:(\d+:\d+).*$/, "$1")) }
try { undefinedName } catch ({ name, message }) { print(name, message) }
var o = { a: 1, get b() { return this.a + 1 }, async c() { return await 4 }, *d() { yield* [1, 2] }, async *e() { yield 1; yield 2 }, __proto__: { inherited: 1 } };
print(o.b, [...o.d()].join(), o.inherited, Object.keys(o).join());
(async () => { print(await o.c()); for await (const v of o.e()) print("e" + v); try { await Promise.reject(new Error("rej")) } catch (e) { print(e.message) } })();
with ({ wx: 1 }) { print(wx); var f2 = () => wx++ } f2(); print(f2());
print(typeof undefined_thing, delete o.a, "b" in o, o?.zz?.y, o.zz ?? "nn", 2 ** 10, 7 % 3, -7 >> 1, -7 >>> 28, void 0);
{ function hoisted() { return "h" } } print(hoisted()); var { length } = "four"; print(length); globalThis.g1 = 3; print(g1, new Function("a", "b", "return a*b")(3, 4));
