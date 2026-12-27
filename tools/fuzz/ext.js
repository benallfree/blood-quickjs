// Calls of Temporal and Intl with random arguments; run with --experimental.
var UNITS = ["year", "month", "week", "day", "hour", "minute", "second", "millisecond", "microsecond", "nanosecond"];
var CALS = ["iso8601", "gregory", "hebrew", "chinese", "dangi", "coptic", "ethiopic", "ethioaa", "indian", "persian", "islamic-civil", "islamic-tbla", "islamic-umalqura", "roc", "buddhist", "japanese", "HEBREW", "islamic", "x"];
var ZONES = ["UTC", "America/New_York", "Europe/London", "Asia/Tehran", "Asia/Kathmandu", "Africa/Casablanca", "+01:30", "-08", "+23:59", "Pacific/Apia", "Etc/GMT+5", "america/new_york", "X/Y", "+24:00", "Europe/Dublin"];
var LOCS = ["en", "de", "fr", "es", "ar", "ja", "zh-Hant-TW", "en-GB", "pl", "ru", "tr", "he", "th", "hi", "en-u-nu-arab-ca-hebrew", "de-u-co-phonebk", "x", "en-US-x-a", "EN_us", "i-klingon", "", "sr-Latn-RS", "pt-BR", "ko", "sv"];
var NUMS = [0, -0, 1, -1, 2, 5, 12, 13, 28, 29, 30, 31, 32, 59, 60, 100, 366, 999, 1000, 1.5, NaN, Infinity, -271821, 275760, 275761, 4294967295, 4294967296, 2147483648, -2147483649, 9007199254740991, 1e21, "7", "x", null, undefined];
var p2 = n => ("0" + n).slice(-2);
function n0(n) { return chance(88) ? rnd(n) : pick(NUMS); }
function year() { return chance(80) ? 1900 + rnd(200) : pick([0, -1, 1, -271821, 275760, 9999, 10000, 1582, 1972, -999999, 300000]); }
function datestr() {
    var y = year(), s = (y < 0 ? "-" + ("00000" + -y).slice(-6) : y > 9999 ? "+" + ("00000" + y).slice(-6) : ("000" + y).slice(-4)), dash = chance(92) ? "-" : "";
    s += dash + p2(rnd(12) + 1 + (chance(3) ? 1 : 0)) + dash + p2(rnd(28) + 1 + rnd(5));
    if (chance(60)) { s += pick(["T", "T", " ", "t"]) + p2(rnd(24)) + ":" + p2(rnd(60)); if (chance(70)) s += ":" + p2(rnd(61)); if (chance(40)) s += pick([".", ","]) + "123456789".slice(rnd(9)); }
    if (chance(35)) s += pick(["Z", "+01:00", "-08:00", "+05:45", "+00:00:01.5", "-0330"]);
    if (chance(45)) s += "[" + (chance(10) ? "!" : "") + pick(ZONES) + "]";
    if (chance(35)) s += "[" + pick(["", "", "!"]) + "u-ca=" + pick(CALS) + "]";
    return chance(4) ? s + pick(["x", " ", "[a=b]", "[!a=b]", "["]) : s;
}
function durstr() { return pick(["", "-", "+", "\u2212"]) + "P" + (chance(50) ? rnd(9) + "Y" : "") + (chance(50) ? rnd(30) + "M" : "") + (chance(30) ? rnd(9) + "W" : "") + (chance(50) ? rnd(99) + "D" : "") + (chance(60) ? "T" + (chance(60) ? rnd(99) + "H" : "") + (chance(50) ? rnd(99) + pick(["", ".5"]) + "M" : "") + (chance(50) ? rnd(99) + "." + rnd(1e9) + "S" : "") : ""); }
function durbag() { var o = {}, sg = chance(50) ? 1 : -1; for (var u of UNITS) if (chance(30)) o[u + "s"] = chance(94) ? sg * rnd(u === "year" ? 90 : 400) : pick(NUMS); return o; }
function datebag() {
    var o = {};
    if (chance(90)) o.year = year(); if (chance(70)) o.month = n0(14); if (chance(40)) o.monthCode = pick(["M", "M", "M", "m"]) + p2(rnd(14)) + pick(["", "", "", "L"]); if (chance(92)) o.day = n0(33);
    if (chance(50)) o.calendar = pick(CALS); if (chance(12)) { o.era = pick(["ce", "bce", "am", "ah", "bh", "reiwa", "showa", "ap", "roc", "broc", "x"]); o.eraYear = n0(200); }
    if (chance(40)) { o.hour = n0(25); o.minute = n0(61); o.second = n0(61); o.nanosecond = n0(1000); } if (chance(30)) o.timeZone = pick(ZONES); if (chance(10)) o.offset = pick(["+01:00", "Z", "-05:00", "x"]);
    return o;
}
function opts() {
    var o = {}, u = () => pick(UNITS) + (chance(40) ? "s" : "");
    if (chance(45)) o.largestUnit = chance(15) ? "auto" : u(); if (chance(45)) o.smallestUnit = u(); if (chance(35)) o.roundingIncrement = pick([1, 2, 5, 10, 15, 30, 100, 500, 7, 0, 1e9, NaN, 2.7]);
    if (chance(35)) o.roundingMode = pick(["ceil", "floor", "expand", "trunc", "halfCeil", "halfFloor", "halfExpand", "halfTrunc", "halfEven", "x"]);
    if (chance(20)) o.overflow = pick(["reject", "constrain", "x"]); if (chance(15)) o.disambiguation = pick(["earlier", "later", "compatible", "reject"]); if (chance(15)) o.offset = pick(["use", "prefer", "ignore", "reject"]);
    if (chance(25)) o.fractionalSecondDigits = pick([0, 3, 9, "auto", 10, -1, 2.5]); if (chance(20)) o.calendarName = pick(["auto", "always", "never", "critical"]); if (chance(15)) o.timeZoneName = pick(["auto", "never", "critical"]);
    if (chance(40)) o.relativeTo = chance(50) ? datestr() : temporal(); if (chance(20)) o.unit = u();
    return o;
}
var TY = ["PlainDate", "PlainDateTime", "PlainTime", "PlainYearMonth", "PlainMonthDay", "ZonedDateTime", "Instant", "Duration"];
function temporal(ty) {
    ty = ty || pick(TY);
    for (var i = 0; i < 6; i++) try { return Temporal[ty].from(ty === "Duration" ? pick([durstr, durbag])() : ty === "Instant" ? datestr().replace(/\[.*/, "") + "Z" : i > 3 ? datestr() + "[UTC]" : pick([datestr, datebag])()); } catch (e) { }
    return new Temporal.Instant(0n);
}
function arg() { var r = rnd(20); return r < 5 ? temporal() : r < 8 ? datestr() : r < 10 ? durstr() : r < 12 ? durbag() : r < 14 ? datebag() : r < 17 ? opts() : r < 18 ? pick(NUMS) : r < 19 ? pick([pick(UNITS), pick(CALS), pick(ZONES)]) : BigInt(rnd(4e9)) * 10000000000n; }
function show(v) { try { return v !== null && typeof v === "object" && Object.prototype.toString.call(v).includes("Temporal") ? v.toString() : v; } catch (e) { return E(e); } }
function call() {
    var ty = pick(TY), C = Temporal[ty], x, name;
    if (chance(20)) { var a = []; for (var i = rnd(5) + 1; i-- > 0;) a.push(chance(60) ? rnd(30) : arg()); if (chance(50)) { T(ty, "from", show(a[0]), show(C.from(a[0], opts()))); } else T("new", ty, show(new C(...a))); return; }
    if (chance(12)) { T(ty, "compare", C.compare ? C.compare(temporal(ty), temporal(ty)) : 0); return; }
    x = temporal(ty); name = pick(Reflect.ownKeys(C.prototype).filter(k => typeof k === "string" && k !== "constructor" && k !== "toLocaleString"));
    var ds = Reflect.getOwnPropertyDescriptor(C.prototype, name);
    if (ds.get) { T(ty, show(x), name, x[name]); return; }
    var a1 = /^(until|since|equals)$/.test(name) ? temporal(ty) : /^(add|subtract)$/.test(name) ? pick([durbag, durstr, () => temporal("Duration")])() : /^(round|toString|total)$/.test(name) ? (chance(70) ? opts() : pick(UNITS)) : name === "with" ? (() => { var b = chance(50) && ty !== "Duration" ? datebag() : durbag(); if (chance(80)) { delete b.calendar; delete b.timeZone; } return b; })() : arg();
    T(ty, show(x), name, show(a1)); T(show(x[name](a1, opts())));
}
var STY = ["narrow", "short", "long", "x"], NS = ["numeric", "2-digit"];
function nf() {
    var o = {}; if (chance(60)) o.style = pick(["decimal", "percent", "currency", "unit"]); if (chance(80)) { o.currency = pick(["USD", "EUR", "JPY", "KWD", "xyz", "U"]); o.unit = pick(["meter", "kilometer-per-hour", "liter", "byte", "celsius", "x"]); }
    if (chance(30)) o.notation = pick(["standard", "scientific", "engineering", "compact"]); if (chance(20)) o.compactDisplay = pick(["short", "long"]); if (chance(30)) o.signDisplay = pick(["auto", "always", "never", "exceptZero", "negative"]);
    if (chance(30)) o.useGrouping = pick([true, false, "always", "auto", "min2"]); if (chance(30)) o.minimumFractionDigits = rnd(8); if (chance(30)) o.maximumFractionDigits = rnd(22); if (chance(20)) o.minimumSignificantDigits = rnd(8); if (chance(20)) o.maximumSignificantDigits = rnd(23); if (chance(20)) o.minimumIntegerDigits = rnd(23);
    if (chance(20)) o.roundingMode = pick(["ceil", "floor", "expand", "trunc", "halfEven", "halfTrunc"]); if (chance(12)) o.roundingIncrement = pick([1, 5, 25, 100, 3]); if (chance(15)) o.roundingPriority = pick(["auto", "morePrecision", "lessPrecision"]); if (chance(15)) o.trailingZeroDisplay = "stripIfInteger"; if (chance(20)) o.currencyDisplay = pick(["code", "symbol", "narrowSymbol", "name"]); if (chance(10)) o.currencySign = "accounting"; if (chance(15)) o.unitDisplay = pick(STY); if (chance(10)) o.numberingSystem = pick(["arab", "deva", "latn", "hanidec", "x"]);
    return o;
}
function nv() { return pick([0, -0, 1, -1, 0.5, 1.005, 1234.5, 999999.5, -1234567.891, 1e21, 1e-7, NaN, Infinity, -Infinity, 123456789012345678901234567890n, "0.1234567890123456789", "1e400", 5e-324, 1500, 1e6, rnd(1e9) / 1000]); }
function dtf() {
    var o = {}; if (chance(45)) { if (chance(80)) o.dateStyle = pick(["full", "long", "medium", "short"]); if (chance(60)) o.timeStyle = pick(["full", "long", "medium", "short"]); }
    else { if (chance(30)) o.weekday = pick(STY); if (chance(20)) o.era = pick(STY); if (chance(60)) o.year = pick(NS); if (chance(60)) o.month = pick([...NS, ...STY]); if (chance(60)) o.day = pick(NS); if (chance(20)) o.dayPeriod = pick(STY); if (chance(50)) o.hour = pick(NS); if (chance(50)) o.minute = pick(NS); if (chance(40)) o.second = pick(NS); if (chance(20)) o.fractionalSecondDigits = rnd(5); if (chance(20)) o.timeZoneName = pick(["short", "long", "shortOffset", "longOffset", "shortGeneric"]); }
    if (chance(70)) o.timeZone = pick(ZONES); else o.timeZone = "UTC"; if (chance(25)) o.hour12 = chance(50); if (chance(20)) o.hourCycle = pick(["h11", "h12", "h23", "h24"]); if (chance(30)) o.calendar = pick(CALS); return o;
}
function intl() {
    var l = pick(LOCS), f, t = () => chance(80) ? rnd(4e9) * 1000 - 1e12 : pick([0, -1, 8.64e15, -8.64e15, NaN, 8.65e15]);
    switch (rnd(11)) {
    case 0: case 1: f = new Intl.NumberFormat(l, nf()); var a = nv(), b = nv(); T(l, f.resolvedOptions()); T(a, f.format(a), f.formatToParts(a)); T(f.formatRange(a, b)); break;
    case 2: case 3: f = new Intl.DateTimeFormat(l, dtf()); var x = t(), y = t(); T(l, f.resolvedOptions()); T(x, f.format(x), f.formatToParts(x)); T(f.formatRange(x, y)); T(f.format(temporal())); break;
    case 4: f = new Intl.PluralRules(l, { type: pick(["cardinal", "ordinal"]), ...(chance(50) ? nf() : {}) }); T(l, f.resolvedOptions(), f.select(nv()), f.select(rnd(120))); break;
    case 5: f = new Intl.RelativeTimeFormat(l, { numeric: pick(["always", "auto"]), style: pick(["long", "short", "narrow"]) }); T(l, f.format(nv(), pick(UNITS)), f.formatToParts(rnd(9) - 4, pick(UNITS.slice(0, 7)))); break;
    case 6: f = new Intl.ListFormat(l, { type: pick(["conjunction", "disjunction", "unit"]), style: pick(["long", "short", "narrow"]) }); var li = ["a", "b", "\u00e9", ""].slice(0, rnd(5)); T(l, f.format(li), f.formatToParts(li)); break;
    case 7: f = new Intl.Segmenter(l, { granularity: pick(["grapheme", "word", "sentence"]) }); var s = ""; for (var i = rnd(9); i-- > 0;) s += pick(["a", "b ", "\u0301", "\u{1F468}\u200d", "\u{1F1E9}", "\uac00", "\u11a8", ". ", "1.5", "\ud83d", "\r\n", "-"]); T(s, [...f.segment(s)], f.segment(s).containing(rnd(6))); break;
    case 8: f = new Intl.Locale(l, { ...(chance(40) ? { language: pick(["en", "x", "sr"]) } : {}), ...(chance(40) ? { region: pick(["US", "419", "x"]), script: pick(["Latn", "x"]) } : {}), ...(chance(30) ? { calendar: "hebrew", numeric: true, hourCycle: pick(["h12", "x"]) } : {}) }); T(l, f.toString(), f.maximize().toString(), f.minimize().toString(), f.calendar, f.numeric); for (var m of ["getCalendars", "getCollations", "getHourCycles", "getNumberingSystems", "getTextInfo", "getTimeZones", "getWeekInfo"]) T(m, f[m] && f[m]()); break;
    case 9: f = new Intl.DisplayNames(l, { type: pick(["language", "region", "script", "currency", "calendar", "dateTimeField"]), style: pick(["long", "short", "narrow"]), fallback: pick(["code", "none"]) }); T(l, f.resolvedOptions(), f.of(pick(["en", "US", "Latn", "USD", "gregory", "year", "de-AT", "zz", "x", ""]))); break;
    default: f = new Intl.DurationFormat(l, { style: pick(["long", "short", "narrow", "digital"]), ...(chance(40) ? { hours: pick(["2-digit", "numeric", "long"]), fractionalDigits: rnd(11) } : {}) }); var d = durbag(); T(l, d, f.format(d), f.formatToParts(d)); f = new Intl.Collator(l, { numeric: chance(50), sensitivity: pick(["base", "accent", "case", "variant"]), ignorePunctuation: chance(30), caseFirst: pick(["upper", "lower", "false"]) }); T(f.resolvedOptions(), ["a", "B", "\u00e4", "10", "9", "a-b", "", "z", "A", "\u00df", "ss"].sort(f.compare)); T((1234.5).toLocaleString(l), "I\u0130i".toLocaleLowerCase(l), "i\u0131".toLocaleUpperCase(l), "a".localeCompare("B", l)); break;
    }
}
main("ext", () => () => { for (var i = 0; i < 8; i++) try { if (chance(65)) call(); else intl(); } catch (e) { T(E(e)); } });
