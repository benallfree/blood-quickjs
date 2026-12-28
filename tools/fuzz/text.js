// Numbers, dates, JSON and strings: text in and out.
var DIG = "0123456789";
function digits(n) { var o = ""; n = rnd(n) + 1; for (var i = 0; i < n; i++) o += DIG[rnd(10)]; return o; }
function numtext() {
    var o = pick(["", "", "-", "+"]) + pick([digits(3), digits(25), "0", "", "0x" + digits(20), "0b101", "0o17", "9007199254740993", "179769313486231580793728971405301", "Infinity"]);
    if (chance(50)) o += "." + (chance(85) ? digits(25) : "");
    if (chance(40)) o += pick(["e", "E"]) + pick(["", "-", "+"]) + pick(["", digits(1), digits(3), "308", "324", "323", "21", "7"]);
    if (chance(15)) o += pick(["n", " ", "\u00a0", "x", "_0", "\ufeff", "\0", "e", "."]);
    return o;
}
function number() {
    if (chance(30)) return new Float64Array(new Uint32Array([rnd(4294967296), rnd(4294967296)]).buffer)[0];
    if (chance(30)) return +(digits(18) + "e" + (rnd(60) - 40));
    return pick([0, -0, NaN, Infinity, -Infinity, 1e21, 1e-7, 123.456, 0.5, 1.5, 2.5, 1.005, 5e-324, 1.7976931348623157e308, 4294967296, -2147483648, 1e20, 0.000001, 123456789012345680000, 8.64e15, 0.1, 25, 1e23]);
}
var MON = ["Jan", "Feb", "march", "DEC", "Sept", "Foo", "May"], DAY = ["Mon", "Tuesday", "Fri,", "xyz", ""];
function datetext() {
    var p = (n, w) => ("0000000" + rnd(n)).slice(-w);
    if (chance(55)) {
        var o = pick(["", "", "", "+", "-"]) ; o = o ? o + p(300000, 6) : p(3000, 4);
        if (chance(90)) o += "-" + p(14, 2); if (chance(85)) o += "-" + p(33, 2);
        if (chance(70)) { o += pick(["T", "T", " ", "t"]) + p(26, 2) + ":" + p(62, 2); if (chance(70)) o += ":" + p(62, 2); if (chance(40)) o += pick([".", ","]) + digits(10); if (chance(60)) o += pick(["Z", "z", "+01:30", "-0800", "+24:00", "+1", " GMT", "+00:00"]); }
        return o + pick(["", "", "", " ", "x"]);
    }
    var parts = [pick(DAY), pick(MON), rnd(33), rnd(chance(50) ? 100 : 2100), p(26, 2) + ":" + p(62, 2) + pick(["", ":" + p(62, 2), " PM", " am"]), pick(["", "GMT", "UTC", "EST", "PDT", "GMT+0200", "+0130", "(comment)", "Z", "(a", "GMT-1"])];
    if (chance(30)) parts.reverse(); if (chance(20)) parts[rnd(6)] = pick(MON); if (chance(20)) parts[1] = rnd(14) + "/" + rnd(33) + "/" + rnd(2100);
    return parts.join(pick([" ", " ", " ", "  ", "-", ", "]));
}
function jsontext(d) {
    var r = rnd(12);
    if (chance(3)) return pick(["", "undefined", "'a'", "01", "1.", ".5", "+1", "NaN", "\"\\x41\"", "\"\n\"", "[1,]", "{a:1}", "{\"a\":1,}", "tru", "\"\\ud83d\"", "\"abc", "[", "{\"a\"", "{\"a\":", "nul\0", "//", "\u00a01", "-", "1e", "\"\\u12\""]);
    if (d > 3 || r < 5) return pick(["1", "-0", "1.5e3", "true", "false", "null", "\"a\"", "\"\\u0061\\n\\/\"", "\"\u00e9\u{1F600}\"", "\"\\ud83d\\ude00\"", "123456789012345678901234567890", "1E400", "\"\u2028\"", "\"__proto__\""]);
    var o = [], n = rnd(4), sp = pick(["", "", " ", "\n\t"]);
    for (var i = 0; i < n; i++) o.push((r < 8 ? "" : pick(["\"a\"", "\"b\"", "\"1\"", "\"__proto__\"", "\"toJSON\"", "\"\"", "\"length\""]) + sp + ":") + sp + jsontext(d + 1));
    return (r < 8 ? "[" : "{") + sp + o.join(sp + ",") + sp + (r < 8 ? "]" : "}") + (d ? "" : pick(["", "", "", " ", "x", ","]));
}
var CS = ["a", "B", "\u00df", "\u0130", "\u0131", "\u03a3", "\u03c3", "\ufb01", "\u1e9e", "\u0345", "\ud83d", "\ude00", "\u{1F600}", " ", "\0", "\u0301", "e\u0301", "\u00e9", "\uac00", "\u1100\u1161", "\u{10400}", "\n", "\ufeff", "%", "%41", "%C3%A9", "%F0%9F%98%80", "%ff", "%u0041", "&", "<", "\"", "\\", "-", ","];
function str() { var o = "", n = rnd(9); for (var i = 0; i < n; i++) o += pick(CS); return chance(15) ? o.repeat(rnd(6)) : o; }
var SM = ["toUpperCase", "toLowerCase", "normalize", "trim", "trimStart", "trimEnd", "isWellFormed", "toWellFormed", "toLocaleUpperCase", "big", "length"];
var one1 = {
    num() { var t = numtext(); T(t, +t, parseFloat(t), parseInt(t, pick([undefined, 10, 16, 2, 36, 1, 37])), Number(t) | 0); try { T(BigInt(t)); } catch (e) { T(E(e)); } },
    src() { var t = numtext(); try { T(t, geval(t)); } catch (e) { T(t, E(e)); } },
    fmt() { var n = number(), d = rnd(103) - 1; T(n, "" + n); for (var m of ["toFixed", "toPrecision", "toExponential"]) try { T(m, d, n[m](d), n[m](chance(50) ? undefined : rnd(22))); } catch (e) { T(E(e)); } var r = rnd(38); try { T(r, n.toString(r)); } catch (e) { T(E(e)); } },
    ints() { var n = number(); T(n, n | 0, n >>> 0, n << 3, ~n, n % 7, n % 0.3, Math.fround(n), Math.round(n), Math.trunc(n), Math.clz32(n), Math.imul(n, 3), Math.f16round(n), new Uint8ClampedArray([n]), new Int16Array([n])); },
    big() {
        var a = BigInt(pick(["", "-"]) + digits(pick([3, 20, 60, 200]))), b = BigInt(pick(["", "-"]) + digits(pick([2, 20, 60, 120]))), k = BigInt(rnd(200) - 100);
        T(a, b, a + b, a - b, a * b, a & b, a | b, a ^ b, ~a, a << k, a >> k, BigInt.asIntN(rnd(140), a), BigInt.asUintN(rnd(140), a), a.toString(rnd(35) + 2), Number(a), a < b, a == Number(a), a < number());
        try { T(a / b, a % b, a ** BigInt(rnd(12))); } catch (e) { T(E(e)); }
        try { T(BigInt(number())); } catch (e) { T(E(e)); }
    },
    date() { var t = datetext(), d = new Date(t); T(t, +d); if (!isNaN(d)) T(d.toISOString(), d.toString(), d.toUTCString(), d.toLocaleString(), d.toLocaleDateString(), d.getDay(), d.getTimezoneOffset(), JSON.stringify(d)); },
    dset() { var d = new Date(pick([0, 1e12, 8.64e15, -8.64e15, -62198755200000, 951782400000, 1710054000000, NaN])), m = pick(["Month", "Date", "Hours", "Minutes", "Seconds", "Milliseconds", "FullYear", "UTCMonth", "UTCDate", "UTCHours", "UTCFullYear", "Year", "Time"]); T(m, d["set" + m](pick([rnd(100) - 50, number()]), pick([1, rnd(1000), 1])), +d, d.toString()); T(Date.UTC(rnd(300), rnd(30) - 9, rnd(60) - 9, rnd(50)), +new Date(rnd(3000), rnd(14), rnd(40), rnd(30), rnd(70))); },
    json() { var t = jsontext(0), v; try { v = JSON.parse(t); T(t, v, JSON.stringify(v), JSON.stringify(v, null, pick([1, 20, "--", "", "01234567890"]))); T(JSON.parse(t, function (k, x, c) { return typeof x === "number" ? S(c) : x; })); } catch (e) { T(t, E(e)); } },
    jstr() { var s = str(); T(JSON.stringify(s), JSON.stringify({ [s]: s, u: undefined, f() { }, d: new Date(rnd(1e9)), n: [NaN, undefined, new Number(3), Object("x")] }, chance(50) ? [s, "u", "n", 1] : undefined, rnd(3))); },
    str() { var s = str(), m = pick(SM); T(s, m, m === "length" ? s.length : s[m](), s.normalize(pick(["NFC", "NFD", "NFKC", "NFKD"]))); },
    uri() { var s = str(); for (var f of [encodeURI, encodeURIComponent, decodeURI, decodeURIComponent, escape, unescape]) try { T(f.name, s, f(s)); } catch (e) { T(f.name, s, E(e)); } },
    sub() { var s = str(), t = str(), a = rnd(12) - 3, b = rnd(12) - 3; T(s, t, s.slice(a, b), s.substring(a, b), s.substr(a, b), s.at(a), s.codePointAt(a), s.indexOf(t, a), s.lastIndexOf(t, b), s.lastIndexOf(t), s.includes(t), s.startsWith(t, a), s.endsWith(t, b), s.localeCompare(t), s < t, s.split(t), s.split("", 5), [...s], s.replaceAll(t, "$&$`$'$$"), s.replace(t, "[$&]"), s.padStart(a + 9, t), s.padEnd(b + 9), s.concat(t, a)); },
    sort() { var a = []; for (var i = rnd(30); i-- > 0;) a.push(pick([number(), str(), undefined, null, rnd(20)])); T(a.toSorted(), a.filter(x => typeof x === "number").toSorted((x, y) => x - y)); if (chance(30)) delete a[rnd(5)]; T(a.sort((x, y) => { F(); return rnd(3) - 1; })); },
};
var KINDS = P.keys(one1);
main("text", () => () => { for (var i = 0; i < 6; i++) { var k = pick(KINDS); try { one1[k](); } catch (e) { T(k, E(e)); } } });
