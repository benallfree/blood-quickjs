#!/usr/bin/env python3
"""Runs out/bcdump-c and out/bcdump on LOG/list and compares the dumps (see bcdiff.sh).

The documented differences from C are removed first: `_ref` opcodes, short forms, jump sizes and
offsets, and inc_loc, dec_loc and add_loc, which ours does not use for captured variables."""
import re, subprocess, sys, time
from collections import Counter

log = sys.argv[1]
files = [l.rstrip('\n') for l in open(log + '/list') if len(l) > 2]


def run(exe, out, limit=250):
    """{file: text}; a crash or a time-out ends one file's text, and the next run goes on after it."""
    res, i, start = {}, 0, time.time()
    with open(out, 'w') as o:
        while i < len(files) and time.time() - start < limit:
            open(out + '.list', 'w').write('\n'.join(files[i:]) + '\n')
            try:
                p = subprocess.run([exe, out + '.list'], stdin=subprocess.DEVNULL, capture_output=True, timeout=60)
                t, err, rc = p.stdout, p.stderr, p.returncode
            except subprocess.TimeoutExpired as e:
                t, err, rc = e.stdout or b'', b'time-out', 1
            t = t.decode('utf-8', 'replace')
            o.write(t)
            parts = re.split(r'^#### (.*)\n', t, flags=re.M)
            for k in range(1, len(parts), 2):
                res[parts[k]] = parts[k + 1]
            n = len(parts) // 2
            if rc == 0:
                break
            res[parts[-2]] += '!!!! CRASH ' + err.decode('utf-8', 'replace').strip()[:400] + '\n'
            i += max(n, 1)
    return res


JUMP = {'goto8': 'goto', 'goto16': 'goto', 'if_false8': 'if_false', 'if_true8': 'if_true'}
LABEL_OPS = {'goto', 'if_false', 'if_true', 'catch', 'gosub'}


def normalize(text):
    """[(function header, lines, stack_size, used an inc_loc)]"""
    funcs, cur = [], None
    for l in text.split('\n'):
        if re.match(r'^ *\d+: +\w+ +\d+ +-?\d+$', l):
            continue  # stack trace of the C dump
        if l == '!!!! ':
            continue
        if l.startswith('!!!!'):
            l = l.replace('module filename', 'module')
            funcs.append([re.sub(r'^!!!! \w*Error: ', '!!!! ', l), [], 0, False])
            cur = None
            continue
        if re.match(r'^(\S.*:\d+:\d+: )?function: ', l) and not l.startswith(';;'):
            cur = [l, [], 0, False]
            funcs.append(cur)
            in_ops = False
            continue
        if cur is None:
            if l.strip() and funcs and funcs[-1][0].startswith('!!!!'):
                funcs[-1][0] += '\n' + l
            continue
        if l.startswith('  opcodes:'):
            in_ops = True
            continue
        if l.startswith('  stack_size:'):
            cur[2] = int(l.split()[1])
            continue
        cur[1].append((in_ops, l))
    for f in funcs:
        out, labels, n = [], {}, 0
        for in_ops, l in f[1]:
            m = re.match(r'^(?: *(\d+):  |        )(\w+)(?: (.*))?$', l, re.S) if in_ops else None
            if not m:
                if l.strip():
                    out.append(l)
                continue
            pc, op, arg = m.group(1), m.group(2), m.group(3) or ''
            if pc:
                out.append(('L', pc))
            op = JUMP.get(op, op)
            op = re.sub(r'^((?:get|put|set)_(?:loc|arg|var_ref))[0-9]$', r'\1', op)
            op = re.sub(r'^((?:get|put|set)_(?:loc|arg)(?:_\w+)?|set_loc_uninitialized)_ref$', r'\1', op)
            m = re.match(r'^(inc|dec)_loc$', op)
            if m:
                f[3] = True
                out += ['get_loc ' + arg, m.group(1), 'put_loc ' + arg]
                continue
            if op == 'add_loc':
                f[3] = True
                k = len(out) - 1
                while not isinstance(out[k], str) or out[k].startswith(';;'):
                    k -= 1
                out.insert(k, 'get_loc ' + arg)
                out += ['add', 'put_loc ' + arg]
                continue
            m = re.match(r'^set_(loc|arg|var_ref|loc_check|var_ref_check)$', op)
            if m:
                out += ['put_%s %s' % (m.group(1), arg), 'get_%s %s' % (m.group(1), arg)]
                continue
            if op in LABEL_OPS:
                out.append(('J', op, arg))
            elif op.startswith('with_'):
                a, lab, w = arg.rsplit(',', 2)
                out.append(('J', op + ' ' + a + ',' + w, lab))
            else:
                out.append((op + ' ' + arg).rstrip())
        # number the labels in order
        for x in out:
            if isinstance(x, tuple) and x[0] == 'L':
                labels[x[1]] = 'L%d' % len(labels)
        f[1] = [x if isinstance(x, str) else labels[x[1]] + ':' if x[0] == 'L' else x[1] + ' ' + labels.get(x[2], '?')
                for x in out]
    return funcs


t0 = time.time()
c, ours = run('out/bcdump-c', log + '/c.txt'), run('out/bcdump', log + '/ours.txt')
same, nfun, kinds = 0, 0, Counter()
rep = open(log + '/report.txt', 'w')
for l in files:
    name = l[2:]
    if name not in ours or name not in c:
        kinds['not run'] += 1
        continue
    a, b = normalize(c[name]), normalize(ours[name])
    nfun += len(a)
    if a and b and a[-1][0].startswith('!!!!') and b[-1][0].startswith('!!!!'):
        # ours has dropped the source by the time of the dump
        for f in a + b:
            f[1] = [x for x in f[1] if not x.startswith(';;')]
    bad = None
    if b and b[-1][0] == '!!!! js_compile_regexp':
        kinds['regexp not compiled'] += 1
        continue
    if len(a) == len(b) + 1 and a[-1][0].startswith('!!!!     at ') and b and b[-1][0].startswith('!!!!'):
        kinds['no error position (ignored)'] += 1
        a.pop()
    for i in range(max(len(a), len(b))):
        if i >= len(a) or i >= len(b):
            bad = ('function count', a[i][0] if i < len(a) else 'nothing', b[i][0] if i < len(b) else 'nothing', '')
            break
        x, y = a[i], b[i]
        if x[0] != y[0]:
            bad = ('header', x[0], y[0], '')
        elif x[1] != y[1]:
            k = 0
            while k < len(x[1]) and k < len(y[1]) and x[1][k] == y[1][k]:
                k += 1
            bad = ('code', '\n'.join(x[1][k:k + 6]), '\n'.join(y[1][k:k + 6]), x[0] + '\n' + '\n'.join(x[1][max(0, k - 5):k]))
        elif x[2] != y[2] and not (x[3] and y[2] >= x[2]):
            bad = ('stack_size', str(x[2]), str(y[2]), x[0])
        if bad:
            break
    if not bad:
        same += 1
        continue
    kinds[bad[0]] += 1
    rep.write('==== %s: %s\n%s\n---- C\n%s\n---- ours\n%s\n\n' % (name, bad[0], bad[3], bad[1], bad[2]))
rep.close()
print('%d of %d files equal, %d functions, %.0f s; differences: %s; %s/report.txt' %
      (same, len(files), nfun, time.time() - t0, dict(kinds), log))
