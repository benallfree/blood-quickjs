// Random patterns with random flags on random strings.
var CH = ["a", "b", "ab", "A", "k", "\u212a", "s", "\u017f", "0", "_", " ", "-", "\n", "\u00e9", "\u00df", "\u0130", "\u{1F600}", "\ud83d", "\ude00", "\u2028", "", "a", "b"];
var ESC = ["\\d", "\\D", "\\w", "\\W", "\\s", "\\S", ".", "\\n", "\\u0061", "\\u{61}", "\\x62", "\\cA", "\\0", "\\u{1F600}", "\\ud83d\\ude00", "\\-", "\\/", "\\p{L}", "\\P{Lu}", "\\p{Script=Greek}", "\\p{ASCII}", "\\p{Emoji}", "\\p{RGI_Emoji}", "\\k<n>", "\\1", "\\2", "\\8", "\\c", "\\q"];
function lit() { return chance(60) ? pick(CH) : pick(ESC); }
function cls(d) {
    var o = "[" + (chance(25) ? "^" : ""), n = rnd(4);
    for (var i = 0; i < n; i++) {
        var r = rnd(10);
        o += r < 4 ? pick(CH) : r < 6 ? pick(["a-z", "A-Z", "0-9", "b-a", "\u0100-\u0200", "\\d-z", "\u{1F600}-\u{1F610}", "-", "a-"]) : r < 9 || d > 2 ? pick(ESC) : pick([cls(d + 1), "\\q{ab|a|}", "&&" + cls(d + 1), "--" + cls(d + 1), "[a-z]&&[aeiou]", "\\b", "()", "||"]);
    }
    return o + (chance(97) ? "]" : "");
}
function quant() {
    var q = pick(["*", "+", "?", "{2}", "{1,}", "{0,3}", "{1,2}", "{0}", "{2,1}", "{,3}", "{", "}"]);
    return q + (chance(30) ? "?" : "");
}
var names;
function atom(d) {
    var r = rnd(20);
    if (d > 3 || r < 8) return lit();
    if (r < 11) return cls(0);
    if (r < 13) return "(" + dis(d + 1) + ")";
    if (r < 14) return "(?:" + dis(d + 1) + ")";
    if (r < 15) return "(?<" + pick(["n", "m", "n", "$", "\u00e9", "\\u0061", "1"]) + ">" + dis(d + 1) + ")";
    if (r < 16) return pick(["(?=", "(?!"]) + dis(d + 1) + ")";
    if (r < 17) return pick(["(?<=", "(?<!"]) + dis(d + 1) + ")";
    if (r < 18) return pick(["(?i:", "(?-i:", "(?m-i:", "(?s:", "(?ims:", "(?i-i:", "(?-:"]) + dis(d + 1) + ")";
    return pick(["^", "$", "\\b", "\\B", "\\1", "\\2", "\\k<n>", "(", ")", "\\"]);
}
function seq(d) { var o = "", n = rnd(4) + (d ? 0 : 1); for (var i = 0; i < n; i++) o += atom(d) + (chance(30) ? quant() : ""); return o; }
function dis(d) { var o = seq(d); while (chance(20)) o += "|" + seq(d); return o; }
function subject() { var o = "", n = rnd(14); for (var i = 0; i < n; i++) o += pick(CH); return o; }
var REPL = ["$&", "[$1]", "$2$1", "$<n>", "$`", "$'", "$$", "$10", "$<", "$0", "x", ""];
main("regexp", () => () => {
    for (var k = 0; k < 6; k++) {
        var src = dis(0), fl = "", re;
        for (var c of "dgimsuvy") if (chance(c === "v" || c === "u" ? 18 : 25)) fl += c;
        try { re = new RegExp(src, fl); } catch (e) { T(src, fl, E(e)); continue; }
        T(src, fl, re.source, re.flags);
        for (var j = 0; j < 4; j++) {
            var s = subject();
            try {
                re.lastIndex = chance(30) ? rnd(6) : 0;
                var m = re.exec(s);
                T(s, m, m && m.groups, m && m.indices, re.lastIndex);
                re.lastIndex = 0;
                switch (rnd(6)) {
                case 0: T(s.replace(re, pick(REPL) + pick(REPL))); break;
                case 1: T(s.split(re, chance(20) ? rnd(4) : undefined)); break;
                case 2: T(s.match(re), s.search(re)); break;
                case 3: T(re.global ? [...s.matchAll(re)] : re.test(s)); break;
                case 4: T(s.replace(re, (...a) => S(a.length) + S(a[a.length - 1]))); break;
                default: T(RegExp.$1, RegExp.lastMatch, RegExp["$`"], RegExp["$'"], RegExp.lastParen, RegExp.input);
                }
            } catch (e) { T(s, E(e)); }
        }
    }
});
