// Files of test262 and of the QuickJS tests, with a few tokens changed. The driver puts them in
// FILES: [name, source, sources of the harness files].
var RE_TOK = /\s+|\/\/[^\n]*|\/\*[^]*?\*\/|"(?:\\[^]|[^"\\\n])*"|'(?:\\[^]|[^'\\\n])*'|`(?:\\[^]|[^`\\])*`|[\w$]+|=>|\.\.\.|[=!]==?|[<>]=|&&|\|\||\?\?|\+\+|--|\*\*|[^]/g;
var EXTRA = ["0", "-1", "1", "2**31", "2**32", "2**53", "NaN", "undefined", "null", "''", "'x'", "[]", "{}", "Symbol()", "Symbol.iterator", "1n", "-0", "1.5", "true", "async", "await", "yield", "static", "let", "var", "function*", "...", "?.", "=>", "??", "new", "delete", "typeof", "(", ")", "{", "}", "[", "]", ";", ",", "=", "+", "-", "*", "/", "!", "in", "of", "instanceof", "return", "throw 1;", "break", "continue", "Object", "Array", "Proxy", "Reflect.construct", "new Proxy([], {})", "() => { throw 7 }", "x => x", "function* () { yield 1 }", "arguments", "this", "super", "new.target", "class {}"];
var print = () => { }, $DONE = e => T("done", e), done = {};
main("mutate", i => {
    var f = FILES[i % FILES.length], toks = f[1].match(RE_TOK) || [], n = chance(30) ? 1 : 1 + rnd(4);
    var real = []; for (var j = 0; j < toks.length; j++) if (!/^(\s|\/\/|\/\*)/.test(toks[j])) real.push(j);
    while (n-- > 0 && real.length) {
        var k = pick(real), l = pick(real);
        switch (rnd(7)) {
        case 0: toks[k] = ""; break;
        case 1: toks[k] = toks[l]; break;
        case 2: toks[k] += " " + toks[l]; break;
        case 3: var t = toks[k]; toks[k] = toks[l]; toks[l] = t; break;
        case 4: toks[k] = pick(EXTRA); break;
        case 5: toks[k] += " " + pick(EXTRA); break;
        default: if (/^\d+$/.test(toks[k])) toks[k] = pick(EXTRA); else toks[k] = pick(EXTRA) + " ";
        }
    }
    var src = toks.join("");
    if (DUMP) P.print(src);
    return () => {
        for (var h of f[2]) if (!done[h]) { done[h] = 1; try { geval(HARNESS[h]); } catch (e) { T("harness", h, E(e)); } }
        try { T(f[0], geval(src)); }
        catch (e) { T(f[0], E(e), e instanceof P.Error ? P.str(P.desc(e, "stack")?.value ?? e.stack).replace(/\(?[^ (]*\/[^ ]*\.js/g, "f") : ""); }
    };
});
