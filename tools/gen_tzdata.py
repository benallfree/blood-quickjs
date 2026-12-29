#!/usr/bin/env python3
"""Writes ext/gen_tzdata.blood from ref/quickjs/temporal/tzdata_generated.c and the alias table of timezone.c."""
import os, re
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
c = os.path.join(root, "ref/quickjs/temporal")
src = open(os.path.join(c, "tzdata_generated.c")).read()
tz_c = open(os.path.join(c, "timezone.c")).read()

def block(s, head):
    s = s[s.index(head):]
    return s[s.index("{") + 1:s.index("\n};")]

trans = {}
for m in re.finditer(r"static const TZTransition (\w+)\[\] = \{(.*?)\n\};", src, re.S):
    rows = re.findall(r"\{\s*(INT64_MIN|-?\d+(?:LL)?),\s*(-?\d+)\s*\}", m[2])
    trans[m[1]] = [(-2**63 if a == "INT64_MIN" else int(a.rstrip("L")), int(b)) for a, b in rows]

zones = re.findall(r'\{\s*"([^"]+)",\s*(\w+),\s*(\d+)\s*\}', block(src, "const TZData ti_tz_zone_data"))
aliases = re.findall(r'\{\s*"([^"]+)",\s*(\d+)\s*\}', block(src, "const TZAlias ti_tz_aliases"))
names = re.findall(r'"([^"]+)"', block(src, "const char * const ti_tz_names"))
regions = re.findall(r'\{\s*"([^"]+)",\s*((?:"[^"]*"\s*)+)\}', block(src, "const TiTzRegion ti_tz_region_tab"))
links = re.findall(r'\{\s*"([^"]+)",\s*"([^"]+)"\s*\}', block(tz_c, "static const char * const tz_aliases"))

# The transition database merges zones with matching offsets. Preserve
# distinct primary identifiers when computing Temporal equality.
targets = dict(links)
with open(os.path.join(root, "tools/tz_links.txt")) as extra:
    for line in extra:
        if line.strip() and not line.startswith("#"):
            alias, target = line.split()
            targets[alias] = target
links = sorted(targets.items())

starts, offsets, zrows = [], [], []
for name, t, n in zones:
    rows = trans[t]
    assert len(rows) == int(n) and rows[0][0] == -2**63, name
    zrows.append((name, len(starts), len(rows)))
    starts += [r[0] for r in rows]
    offsets += [r[1] for r in rows]

out = ["// Written by tools/gen_tzdata.py from tzdata_generated.c and timezone.c. Do not edit.", "namespace temporal", ""]

def table(doc, name, ty, v, per):
    out.append(f"/// {doc}")
    out.append(f"pub const {name}: [{ty}; {len(v)}] = [")
    for i in range(0, len(v), per):
        out.append("    " + ", ".join(v[i:i + per]) + ",")
    out.append("]")

def s(x):
    return '"' + x + '"'

out += ["/// A zone: its transitions are `count` entries of the two tables below, from `first`.",
        "pub struct TZData {", "    pub canonical_name: str", "    pub first: u32", "    pub count: u32", "}",
        "pub struct TZAlias {", "    pub alias: str", "    pub canonical_id: i32", "}",
        "pub struct TiTzRegion {", "    pub region_code: str", "    /// Zone names, zero separated, sorted.", "    pub zones: str", "}"]
table("Seconds since 1970 at which an offset starts; the first of each zone is the least i64.", "TZ_START_SEC", "i64",
      ["std.i64.MIN" if x == -2**63 else str(x) for x in starts], 10)
table("Local time minus UTC in seconds, from the same entry of `TZ_START_SEC`.", "TZ_OFFSET_SEC", "i32", [str(x) for x in offsets], 16)
table("The primary time zones; the index is the zone's id.", "TI_TZ_ZONE_DATA", "TZData",
      [f"TZData {{ canonical_name: {s(n)}, first: {f}, count: {k} }}" for n, f, k in zrows], 1)
table("Other names of these zones.", "TI_TZ_ALIASES", "TZAlias", [f"TZAlias {{ alias: {s(a)}, canonical_id: {i} }}" for a, i in aliases], 1)
table("All available named time zone identifiers.", "TI_TZ_NAMES", "str", [s(n) for n in names], 4)
table("Zones commonly used in each region.", "TI_TZ_REGION_TAB", "TiTzRegion",
      [f"TiTzRegion {{ region_code: {s(r)}, zones: {s(''.join(re.findall(chr(34) + '([^' + chr(34) + ']*)' + chr(34), z)).replace(chr(92) + '000', chr(92) + '0'))} }}" for r, z in regions], 1)
table("Link names (even entries) and the zone each one stands for.", "TZ_ALIAS_PAIRS", "str", [s(x) for p in links for x in p], 2)
text = "\n".join(out) + "\n"
open(os.path.join(root, "ext/gen_tzdata.blood"), "w").write(text)
print(len(starts), len(zones), len(aliases), len(names), len(regions), len(links))
