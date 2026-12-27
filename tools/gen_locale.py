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
    TAB(intl_supported_currencies, intl_supported_currencies_count);
    printf("}\n");
    return 0;
}
'''
