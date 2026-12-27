# Known differences from C QuickJS

- Nesting: the parser reports "stack overflow" at 400 levels (`cx.max_depth`). C goes to about 700 nested brackets and about 13,000 unary operators. A chain of more than 400 `a ? b : c ? d : ..` branches compiles in C and fails here. To do: raise the limit, or count only what uses the native stack.
- Math: `sin`, `tan`, `acosh` and others differ from the macOS C library by at most 2 units in the last place.
- `expecting '..'` syntax errors for keyword tokens print a broken byte in C (marked unfinished there) and `U+FFFD` here.
- Locale callbacks (`JS_SetLocaleCallbacks`) are not ported.
