// Random token sequences: is it a syntax error, which one, and where.
var TOK = ("var let const function function* async async* await yield class extends super static get set new new.target import import.meta import( export default return if else for for( while do switch case default: break continue throw try catch finally with debugger " +
    "typeof void delete in of instanceof this null true false eval arguments enum implements interface package private protected public undefined using accessor " +
    "a b x a b x #p #x a: L: \"use strict\" \"s\" 'a\\u{61}' '\\08' `t` `a${ }` ${ ` /re/g /(/ /[/ 0 1 1n 08 0x 1_0 1__0 .5 1.e 5..x \\u0061 \\u{62} v\\u0061r @ # \\ " +
    "( ) { } [ ] ( ) { } ; ; , . ?. ... => = == === != !== < > <= >= << >> >>> + - * / % ** ++ -- & | ^ ! ~ && || ?? ? : += **= &&= ??= >>>= <!-- --> // /* */").split(" ");
TOK.push("\n", "\n", "\u2028", "\u00a0", "\0", "\u00e9", "\u{1F600}", "'\n'", "/*\n*/");
var EXP = ["a", "(a, b)", "a => x", "async a => await x", "[a, ...b]", "{ a, b: x, ...c }", "{ a = 1 }", "a ?? b", "a.b", "a?.[b]", "f(...a)", "function () { @ }", "async function* g() { @ }", "class A extends B { @m }", "`x${ @e }y`", "new a.b(x)", "(@e)", "@e + @e", "@e ? @e : @e", "@e, @e", "[@e] = @e", "({ @o } = @e)", "({ @o })", "yield @e", "await @e", "delete @e", "super.x", "super()", "new.target", "#p in a", "this.#p", "a = @e", "@t"];
var STM = ["@e;", "var @b = @e;", "let @b = @e;", "const @b = @e;", "let @b;", "if (@e) @s else @s", "for (var @b of @e) @s", "for (let @b in @e) @s", "for (let i = 0, @b; ;) { @s }", "for await (x of @e) @s", "while (@e) @s", "do @s while (@e)", "{ @ }", "L: @s", "a: b: @s", "break;", "break L;", "continue L;", "return @e;", "throw @e;", "try { @ } catch (@b) { @ }", "try { @ } catch { @ } finally { @ }", "switch (@e) { case @e: @ default: @ }", "function a(@b) { @ }", "function* a(@b) { @ }", "async function a(@b) { @ }", "class A { @m @m }", "with (@e) @s", "'use strict'; @", ";", "import x from 'y';", "export @s", "import { a as b } from 'y'", "@t @t"];
var BND = ["a", "b", "x", "{ a, b }", "[a, b]", "{ a: { b } }", "[a = @e]", "{ a = @e, ...b }", "[...a]", "...a", "a, b", "a = @e", "yield", "await", "let", "eval", "arguments", "static", "\\u0061", "@t"];
var MEM = ["a() { @ }", "get a() { @ }", "set a(x) { @ }", "static a = @e;", "#p = @e;", "#p;", "static #p() { @ }", "static { @ }", "constructor(@b) { @ }", "constructor() { super(); }", "async *[@e](@b) { @ }", "'constructor'() { }", "get #x() { @ }", "set #x(v) { @ }", "static prototype() { }", "a", "static async\nb() { }", "@t"];
var OBJ = ["a", "a: @e", "[@e]: @e", "get a() { @ }", "set a(@b) { @ }", "...@e", "async a() { @ }", "*a() { @ }", "'s': 1", "1: 1", "a = 1", "__proto__: a, __proto__: b", "#p: 1", "@t"];
var left;
function expand(t) {
    return t.replace(/@[a-z]?/g, m => {
        if (left-- < 0) return m === "@b" ? "a" : m === "@e" ? "x" : m === "@s" ? ";" : "";
        switch (m) {
        case "@e": return expand(pick(EXP)); case "@b": return expand(pick(chance(60) ? BND.slice(0, 9) : BND)); case "@m": return expand(pick(MEM));
        case "@o": return expand(pick(OBJ)) + (chance(40) ? ", " + expand(pick(OBJ)) : ""); case "@t": return chance(10) ? pick(TOK) : "a"; case "@s": return expand(pick(STM));
        }
        return expand(pick(STM)) + pick([" ", "\n"]) + (chance(40) ? expand(pick(STM)) : "");
    });
}
function where(e) { try { return e instanceof SyntaxError ? P.str(e.stack).split("\n")[0].replace(/\(?[^ (]*\/[^ ]*\.js/, "f") : ""; } catch (x) { return "?"; } }
function attempt(name, f) { try { var r = f(); T(name, "ok", typeof r === "function" ? r.toString().length : typeof r); } catch (e) { T(name, E(e), where(e)); } }
main("syntax", () => () => {
    for (var i = 0; i < 12; i++) {
        var s = "";
        if (chance(25)) { for (var n = rnd(8) + 1; n-- > 0;) s += pick(TOK) + pick([" ", " ", "", "\n"]); }
        else {
            left = 14; s = expand("@");
            // a change of one token
            if (chance(45)) { var ps = s.split(/(\s+|[(){}\[\];,])/), k = rnd(ps.length); switch (rnd(4)) { case 0: ps.splice(k, 1); break; case 1: ps.splice(k, 0, pick(TOK)); break; case 2: ps[k] = pick(TOK); break; default: ps.length = k + 1; } s = ps.join(""); }
        }
        T(s);
        attempt("function", () => new Function(s));
        attempt("strict", () => new Function("'use strict';" + s));
        attempt("async generator", () => new (async function* () { }).constructor("a", s));
        // compiled, but not run
        attempt("eval", () => geval("if (0) {" + s + "\n}"));
        attempt("field", () => geval("(class extends Object { #p; constructor() { super(); " + s + "\n} })"));
        attempt("args", () => new Function(s, ""));
    }
});
