function f(a, b) { let c = 3; const d = 4; var e = 5; { let g = 6; eval("a + b + c + e + g + arguments.length"); eval("var h = 1; let k = 2; function m() { return a + h + k + zz }") } return h }
f(1, 2);
function f2(a, b = eval("var q = a; q")) { "x"; var a; return q }
f2(1);
function f3(a) { "use strict"; return eval("var z = a; (() => z + this)()") }
f3(1);
var o = { m() { return eval("super.x; () => super.y") } }; o.m();
class A { #p = 1; constructor() { this.x = 1 } t() { return eval("this.#p") } }
new A().t();
class B extends A { constructor() { eval("super()"); eval("this.x") } }
new B();
(function g3() { eval("g3 = 1; g3") })();
with ({ w: 1 }) { eval("w + 1; var w2 = w; w = 3") }
for (let i = 0; i < 2; i++) { eval("i++; () => i") }
(0, eval)("var gl = 1; let gm = 2; function gf() {}");
try { throw 1 } catch (ex) { eval("var ex = 2") }
