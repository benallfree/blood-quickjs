#!/usr/bin/env python3
"""Writes ext/gen_locale_data.blood from the tables of ref/quickjs/intl/locale-data.c.
usage: tools/gen_locale.py   (in the top directory; needs a C compiler)

A small C program linked with the tables prints them, so bit fields and string escapes are the
compiler's business. The output is a few large strings and number arrays: `|` ends a string,
`~` ends a record."""
import json, os, subprocess, sys, tempfile

DUMP = r'''
#include <stdio.h>
#include "intl_private.h"
#include "../temporal/timezone.h"
static void s(const char *p, int n) {
    int i;
    if (!p) { printf("null"); return; }
    putchar('"');
    for (i = 0; i < n; i++) {
        unsigned char c = p[i];
        if (c == '"' || c == '\\') printf("\\%c", c);
        else if (c < 32) printf("\\u%04x", c);
        else putchar(c);
    }
    putchar('"');
}
static void z(const char *p) { s(p, p ? (int)strlen(p) : 0); }
/* n strings in a row */
static void pool(const char *p, int n) {
    const char *e = p;
    int i;
    for (i = 0; i < n; i++) e += strlen(e) + 1;
    s(p, (int)(e - p));
}
/* until an empty key */
static void names(const char *p) {
    const char *e = p;
    if (!p) { printf("null"); return; }
    while (*e) { e += strlen(e) + 1; e += strlen(e) + 1; }
    s(p, (int)(e - p));
}
#define TAB(name, n) do { int k_; printf(",\n\"" #name "\": ["); for (k_ = 0; k_ < (n); k_++) { if (k_) putchar(','); z(name[k_]); } printf("]"); } while (0)
#define PREF(name, n) do { int k_; printf(",\n\"" #name "\": ["); for (k_ = 0; k_ < (n); k_++) { if (k_) putchar(','); putchar('['); z(name[k_].key); putchar(','); z(name[k_].value); putchar(']'); } printf("]"); } while (0)
int main(void) {
    int i, j;
    printf("{\"locales\": [");
    for (i = 0; i < locale_data_count; i++) {
        const LocaleData *d = &locale_data_table[i];
        const uint8_t *p = locale_currency_data + d->currency_offset;
        if (i) printf(",\n");
        printf("{\"name\":"); z(d->locale);
        printf(",\"compact\":[");
        for (j = 0; j < d->numCompactPatterns; j++) {
            const CompactDecimalPattern *c = &d->compactPatterns[j];
            printf("%s[%d,", j ? "," : "", c->scale_exp); z(c->shortPattern); putchar(','); z(c->longPattern); putchar(']');
        }
        printf("],\"text\":[");
#define T(x) z(x); putchar(',')
        T(NS_DECIMAL(d->symbols)); T(NS_GROUP(d->symbols)); T(NS_PLUS(d->symbols)); T(NS_MINUS(d->symbols));
        T(NS_PERCENT(d->symbols)); T(NS_INFINITY(d->symbols)); T(NS_NAN(d->symbols));
        T(NP_DEC_POS(d->patterns)); T(NP_DEC_NEG(d->patterns)); T(NP_CUR_POS(d->patterns)); T(NP_CUR_NEG(d->patterns));
        T(NP_ACC_POS(d->patterns)); T(NP_ACC_NEG(d->patterns)); T(NP_PCT_POS(d->patterns)); T(NP_PCT_NEG(d->patterns));
        T(date_pattern_tab[d->datePatternShort_idx]); T(date_pattern_tab[d->datePatternMedium_idx]);
        T(date_pattern_tab[d->datePatternLong_idx]); T(date_pattern_tab[d->datePatternFull_idx]);
        T(time_pattern_tab[d->timePatternShort_idx]); T(time_pattern_tab[d->timePatternMedium_idx]);
        T(time_pattern_tab[d->timePatternLong_idx]); T(time_pattern_tab[d->timePatternFull_idx]);
        T(combined_pattern_tab[d->combinedPatternShort_idx]); T(combined_pattern_tab[d->combinedPatternMedium_idx]);
        T(combined_pattern_tab[d->combinedPatternLong_idx]); z(combined_pattern_tab[d->combinedPatternFull_idx]);
        printf("],\"pools\":[");
        pool(month_long_tab[d->month_long_idx], 12); putchar(',');
        pool(month_short_tab[d->month_short_idx], 12); putchar(',');
        pool(month_narrow_tab[d->month_narrow_idx], 12); putchar(',');
        pool(weekday_long_tab[d->weekday_long_idx], 7); putchar(',');
        pool(weekday_short_tab[d->weekday_short_idx], 7); putchar(',');
        pool(weekday_narrow_tab[d->weekday_narrow_idx], 7); putchar(',');
        pool(era_tab[d->era_idx], 6); putchar(',');
        pool(ampm_tab[d->ampm_idx], 2); putchar(',');
        pool(dayperiod_tab[d->dayperiod_idx], DAYPERIODS); putchar(',');
        pool(dayperiod_narrow_tab[d->dayperiod_narrow_idx], DAYPERIODS);
        printf("],\"groups\":[%d,%d],\"currencies\":[", d->groupSize1, d->groupSize2);
        for (j = 0; j < d->num_currencies * 2; j++) {
            int v = 0, shift = 0;
            do { v |= (*p & 0x7f) << shift; shift += 7; } while (*p++ & 0x80);
            printf("%s%d", j ? "," : "", v);
        }
        printf("]}");
    }
    printf("]");
    TAB(currency_code_tab, CODES); TAB(currency_sym_tab, SYMS);
    printf(",\n\"display_names\": [");
    for (i = 0; i < display_names_count; i++) {
        const DisplayNamesData *d = &display_names_data[i];
        printf("%s[", i ? "," : ""); z(d->locale); putchar(',');
        names(d->languages); putchar(','); names(d->regions); putchar(','); names(d->regions_short); putchar(',');
        names(d->scripts); putchar(','); names(d->calendars); putchar(','); names(d->dateTimeFields); putchar(',');
        names(d->currencies); putchar(']');
    }
    printf("],\n\"likely\": [");
    for (i = 0; i < likely_subtags_count; i++) {
        const char *k = likely_subtags_tab[i];
        printf("%s[", i ? "," : ""); z(k); putchar(','); z(k + strlen(k) + 1); putchar(']');
    }
    printf("]");
    PREF(cal_pref_tab, cal_pref_count); PREF(time_data_tab, time_data_count); PREF(nu_pref_tab, nu_pref_count);
    printf(",\n\"weeks\": [");
    for (i = 0; i < week_data_count; i++) {
        printf("%s[", i ? "," : ""); z(week_data_tab[i].region);
        printf(",\"%d%d%d\"]", week_data_tab[i].firstDay, week_data_tab[i].weekendStart, week_data_tab[i].weekendEnd);
    }
    printf("],\n\"scripts\": [");
    for (i = 0; i < script_dir_count; i++) {
        printf("%s[", i ? "," : ""); z(script_dir_tab[i].script); printf(",\"%d\"]", script_dir_tab[i].dir);
    }
    printf("]");
    printf(",\n\"zones\": [");
    for (i = 0; i < ti_tz_zone_count; i++) { if (i) putchar(','); z(ti_tz_zone_data[i].canonical_name); }
    printf("],\n\"zone_regions\": [");
    for (i = 0; i < ti_tz_region_count; i++) {
        printf("%s[", i ? "," : ""); z(ti_tz_region_tab[i].region); putchar(','); z(ti_tz_region_tab[i].zones); putchar(']');
    }
    printf("]");
    TAB(intl_supported_currencies, intl_supported_currencies_count);
    printf("}\n");
    return 0;
}
'''

LD_TEXT = 27   # strings per layout row before the pools
POOLS = 10


def lit(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"').replace('$', '$$') + '"'


def numbers(name, ty, v, doc):
    lines = []
    line = '   '
    for x in v:
        t = ' %d,' % x
        if len(line) + len(t) > 160:
            lines.append(line)
            line = '   '
        line += t
    lines.append(line)
    return '%sconst %s: [%s; %d] = [\n%s\n]\n' % (doc, name, ty, len(v), '\n'.join(lines))


def main():
    top = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    src = os.path.join(top, 'ref/quickjs/intl')
    text = open(os.path.join(src, 'locale-data.c'), encoding='utf-8').read()

    def count(name):
        body = text.split('const char *%s[] = {' % name, 1)[1].split('\n};', 1)[0]
        return sum(1 for l in body.split('\n') if l.strip())
    with tempfile.TemporaryDirectory() as d:
        c = os.path.join(d, 'dump.c')
        open(c, 'w').write(DUMP)
        exe = os.path.join(d, 'dump')
        subprocess.run(['cc', '-O0', '-w', '-I' + src, '-DDAYPERIODS=5',
                        '-DCODES=%d' % count('currency_code_tab'), '-DSYMS=%d' % count('currency_sym_tab'),
                        c, os.path.join(src, 'locale-data.c'),
                        os.path.join(src, '../temporal/tzdata_generated.c'), '-o', exe], check=True)
        raw = subprocess.run([exe], check=True, capture_output=True).stdout
    t = json.loads(raw.decode('utf-8'))
    assert b'|' not in raw and b'~' not in raw

    # One text for all strings of the locale rows. A string or a pool is an offset.
    texts = {}
    parts = []
    size = 0

    def put(s):
        nonlocal size
        if s not in texts:
            texts[s] = size
            e = s.replace('\0', '|') + '|'
            parts.append(e)
            size += len(e.encode('utf-8'))
        return texts[s]

    # The lookup takes the shortest prefix that has a row; C takes the first one in its order.
    order = [r['name'] for r in t['locales']]
    for i, a in enumerate(order):
        assert not any(a.startswith(b + '-') for b in order[i:])
    t['locales'].sort(key=lambda r: r['name'])
    assert t['locales'][0]['name'] == order[0]
    layouts = {}
    layout_rows = []
    compacts = {}
    compact_rows = []
    money = {}
    money_parts = []
    money_size = 0
    index = []
    for r in t['locales']:
        assert len(r['text']) == LD_TEXT and len(r['pools']) == POOLS
        k = tuple((c[0], c[1], c[2]) for c in r['compact'])
        if k not in compacts:
            compacts[k] = len(compact_rows)
            for e, a, b in k:
                assert a != '' and b != ''
                compact_rows += [e, put(a or ''), put(b or '')]
        row = [put(s) for s in r['text']] + [put(s[:-1]) for s in r['pools']]
        row += [compacts[k], len(k) << 8 | r['groups'][0] << 4 | r['groups'][1]]
        row = tuple(row)
        if row not in layouts:
            layouts[row] = len(layouts)
            layout_rows += row
        # code and symbol numbers as characters
        m = ''.join(chr(v + 35 if v < 57 else v + 36 if v < 90 else v + 166) for v in r['currencies'])
        if m not in money:
            money[m] = money_size
            money_parts.append(m + '~')
            money_size += len(m.encode('utf-8')) + 1
        index += [layouts[row], money[m]]
    names = [r['name'] for r in t['locales']]
    assert max(layout_rows) < 65536 * 4

    def table(rows):
        keys = [r[0] for r in rows]
        assert keys == sorted(keys) and len(set(keys)) == len(keys)
        return '~' + ''.join('%s|%s~' % (a, b) for a, b in rows)

    likely = []
    for k, v in t['likely']:
        lang = k.split('-')[0]
        likely.append((k, v[len(lang):] if v.startswith(lang + '-') else v))
    out = ['// Generated by tools/gen_locale.py from QuickJS (see LICENSE). Do not edit.\n\nnamespace intl.data\n']

    def text_const(name, s, doc):
        out.append('\n/// %s\npub const %s: str = %s\n' % (doc, name, lit(s)))

    text_const('LOCALES', ''.join(names), 'Names of the locale rows, sorted.')
    at = [0]
    for x in names:
        at.append(at[-1] + len(x))
    out.append('\npub ' + numbers('LOCALE_AT', 'u16', at, ''))
    n = LD_TEXT + POOLS + 2
    out.append('\n/// Two numbers for each locale: its row in `LAYOUTS`, and an offset in `MONEY`.\npub ' + numbers('INDEX', 'u32', index, ''))
    out.append('\n/// Rows of %d numbers: offsets in `TEXT`, then the offset in `COMPACT` and the counts.\npub const LAYOUT_LEN: u32 = %d\npub ' % (n, n) + numbers('LAYOUTS', 'u32', layout_rows, ''))
    out.append('\n/// Compact patterns: power of ten, short and long pattern (offsets in `TEXT`; empty: none).\npub ' + numbers('COMPACT', 'u32', compact_rows, ''))
    text_const('TEXT', ''.join(parts), 'Strings, each ended by `|`.')
    text_const('MONEY', ''.join(money_parts), 'Lists of pairs of characters, currency code and symbol numbers (see `money_char`), ended by `~`.')
    text_const('CURRENCY_CODES', ''.join(t['currency_code_tab']), 'Three letters each.')
    assert all(len(c) == 3 for c in t['currency_code_tab'] + t['intl_supported_currencies'])
    off = []
    s = ''
    for x in t['currency_sym_tab']:
        off.append(len(s.encode('utf-8')))
        s += x + '|'
    text_const('CURRENCY_SYMBOLS', s, 'Each ended by `|`.')
    out.append('\npub ' + numbers('CURRENCY_SYMBOL_AT', 'u16', off, ''))
    text_const('SUPPORTED_CURRENCIES', ''.join(t['intl_supported_currencies']), 'Three letters each.')
    text_const('LIKELY_SUBTAGS', table(likely), 'Sorted `key|value` records. A value that starts with `-` begins with the language of the key.')
    text_const('CAL_PREF', table(t['cal_pref_tab']), 'Calendars by region.')
    text_const('TIME_DATA', table(t['time_data_tab']), 'Hour cycles by region or locale.')
    text_const('NU_PREF', table(t['nu_pref_tab']), 'Numbering systems by locale.')
    text_const('WEEK_DATA', table(t['weeks']), 'First day, weekend start and weekend end by region.')
    text_const('SCRIPT_DIR', table(sorted(t['scripts'])), '1: right to left.')
    text_const('TIME_ZONES', ' '.join(t['zones']), 'Names of the zones with data, separated by spaces.')
    text_const('REGION_ZONE', table(t['zone_regions']), 'The first zone of each region: Intl.Locale.prototype.getTimeZones returns only that one in C.')
    # Display names: `LOCALE` rows of offsets, each list `~code|name~code|name~`, first entry wins.
    dn = ''
    at = []
    for r in t['display_names']:
        for l in r[1:]:
            if l is None:
                at.append(0)
                continue
            f = l.split('\0')[:-1]
            at.append(len(dn.encode('utf-8')))
            dn += '~' + ''.join('%s|%s~' % (f[i], f[i + 1]) for i in range(0, len(f), 2))
            at.append(len(dn.encode('utf-8')))
    assert None not in [l for r in t['display_names'] for l in r]
    out.append('\npub const DISPLAY_LOCALES: [str; %d] = [%s]\n' % (len(t['display_names']), ', '.join(lit(r[0]) for r in t['display_names'])))
    text_const('DISPLAY_NAMES', dn, 'Lists of `code|name` records.')
    out.append('\n/// Start and end in `DISPLAY_NAMES` of the seven lists of each locale.\npub ' + numbers('DISPLAY_AT', 'u32', at, ''))
    s = ''.join(out)
    open(os.path.join(top, 'ext/gen_locale_data.blood'), 'w', encoding='utf-8').write(s)
    print('%d locales, %d layouts, %d compact, TEXT %d, MONEY %d, source %d bytes' % (
        len(names), len(layouts), len(compact_rows) // 3, size, money_size, len(s.encode('utf-8'))))
    return t


if __name__ == '__main__':
    main()
