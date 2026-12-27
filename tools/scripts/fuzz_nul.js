for (var s of ["\0", "a\0", "1 \0", "\ud800", "\x01", "é", "(\0", "x=\0;", "'\0", "\u2028", "\ufeff"]) for (var f of [eval, JSON.parse, s=>new RegExp("["+s), s => new RegExp("(?<"+s+">)"), s=>new Function(s, "")]) try { print(JSON.stringify(String(f(s)))) } catch (e) { print(JSON.stringify(s), JSON.stringify(e.message)) }

for (let k of ["a\0b", "\0", "x".repeat(300) + "\0", "é".repeat(80)]) for (let f of [() => undefined[k], () => { null[k] = 1 }, () => { "use strict"; Object.freeze({ [k]: 1 })[k] = 2 }]) try { f(); print("ok") } catch (e) { print(JSON.stringify(e.message)) }
