// offsets around the changes of daylight saving time, in the zone of the environment
let out = [];
for (let y of [1600, 1700, 1850, 1900, 1950, 1970, 2000, 2024, 2036, 2037, 2038, 2039, 2100, 2200, 2236, 2237, 2238, 2239, 2254, 2255, 2256, 2262, 2263, 2300, 2399, 2400, 2401, 3000, 9999, 100000, 275759]) {
    let last = null, r = [];
    for (let h = 0; h < 366 * 24; h++) {
        let t = Date.UTC(2000, 0, 1) + 0; t = new Date(0).setUTCFullYear(y) + h * 3600000;
        let o = new Date(t).getTimezoneOffset();
        if (o !== last) { r.push(h + ":" + o); last = o; }
    }
    out.push(y + " " + r.join(" "));
}
print(out.join("\n"));
