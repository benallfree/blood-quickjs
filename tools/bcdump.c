/* Compiles JavaScript files with the C QuickJS. The library is built with
   DUMP_BYTECODE and prints the bytecode of each function to stdout.
   usage: bcdump-c LIST    a line of LIST: "g FILE" (script), "m FILE" (module) or
   "x FILE" (script that is also run, for eval and Function) */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "quickjs.h"

int main(int argc, char **argv)
{
    char line[4096];
    FILE *l = fopen(argv[1], "r");
    if (!l)
        return 2;
    while (fgets(line, sizeof(line), l)) {
        line[strcspn(line, "\n")] = 0;
        printf("#### %s\n", line + 2);
        FILE *f = fopen(line + 2, "rb");
        if (!f)
            return 2;
        fseek(f, 0, SEEK_END);
        long n = ftell(f);
        rewind(f);
        char *buf = malloc(n + 1);
        n = fread(buf, 1, n, f);
        buf[n] = 0;
        fclose(f);
        JSRuntime *rt = JS_NewRuntime();
        JSContext *ctx = JS_NewContext(rt);
        JSValue v = JS_Eval(ctx, buf, n, line + 2, (line[0] == 'x' ? 0 : JS_EVAL_FLAG_COMPILE_ONLY) |
                            (line[0] == 'm' ? JS_EVAL_TYPE_MODULE : JS_EVAL_TYPE_GLOBAL));
        if (JS_IsException(v)) {
            JSValue e = JS_GetException(ctx);
            const char *s = JS_ToCString(ctx, e);
            printf("!!!! %s\n", s);
            JS_FreeCString(ctx, s);
            JSValue st = JS_GetPropertyStr(ctx, e, "stack");
            if (JS_IsString(st)) {
                s = JS_ToCString(ctx, st);
                printf("!!!! %s\n", s);
                JS_FreeCString(ctx, s);
            }
        }
        /* the process ends soon: nothing is freed */
        free(buf);
    }
    fclose(l);
    return 0;
}
