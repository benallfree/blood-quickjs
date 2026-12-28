#!/usr/bin/env python3
"""Writes ext/gen_calendar.blood, the tables of ref/quickjs/temporal/calendar.c."""
import os, re
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
src = open(os.path.join(root, "ref/quickjs/temporal/calendar.c")).read()

def body(name):
    s = src[src.index(name):]
    s = s[s.index("=") + 1:s.index("};")]
    return re.sub(r"/\*.*?\*/", "", s, flags=re.S)

def nums(name):
    return [int(x, 0) for x in re.findall(r"0[xX][0-9a-fA-F]+|\d+", body(name))]

out = ["// Written by tools/gen_calendar.py from calendar.c. Do not edit.", "namespace temporal", ""]

def table(doc, name, ty, v):
    out.append(f"/// {doc}")
    out.append(f"const {name}: [{ty}; {len(v)}] = [")
    for i in range(0, len(v), 16):
        out.append("    " + ", ".join(map(str, v[i:i + 16])) + ",")
    out.append("]")

for c, n in (("chinese_calendar_data[]", "CHINESE_CALENDAR_DATA"), ("dangi_calendar_data[]", "DANGI_CALENDAR_DATA")):
    b = nums(c)
    assert len(b) % 3 == 0
    table("One year each from 1800: the three bytes of the C entry, the first one lowest.", n, "u32",
          [b[i] | b[i + 1] << 8 | b[i + 2] << 16 for i in range(0, len(b), 3)])
y = nums("umalqura_year_lengths[301]")
assert len(y) == 301
table("The months of a year from 1300, month 1 in bit 11; set for 30 days.", "UMALQURA_YEAR_LENGTHS", "u16", y)
y = nums("umalqura_year_starts[302]")
assert len(y) == 302, len(y)
table("Days from the civil epoch to the first day of a year from 1300.", "UMALQURA_YEAR_STARTS", "i32", y)
open(os.path.join(root, "ext/gen_calendar.blood"), "w").write("\n".join(out) + "\n")
