#!/usr/bin/env python3
"""Extend the existing upstream transition table using a pinned IANA TZif tree.

The existing C-derived rows remain byte-for-byte equivalent. Missing named
zones receive real TZif offsets from zic -b fat. No host database at runtime.
This preserves the upstream table's finite transition horizon; POSIX footer
rules after the final explicit TZif transition are not expanded.
"""
import argparse, pathlib, re, struct

def read_tzif(path):
    data = path.read_bytes()
    def header(at):
        assert data[at:at+4] == b'TZif'
        return struct.unpack_from('>6I', data, at+20)
    a,b,leap,n,types,chars=header(0)
    second=44+4*n+n+6*types+chars+8*leap+a+b
    if data[4:5] not in (b'2',b'3',b'4'):
        raise ValueError('Expected TZif v2 or later')
    a,b,leap,n,types,chars=header(second)
    at=second+44
    times=struct.unpack_from('>'+str(n)+'q', data, at)
    at+=8*n
    indices=data[at:at+n];at+=n
    offsets=[struct.unpack_from('>i',data,at+6*i)[0] for i in range(types)]
    out=[('std.i64.MIN',offsets[0])]
    for t,i in zip(times,indices):
        offset=offsets[i]
        if offset!=out[-1][1]:
            out.append((str(t),offset))
    return out

def main():
    args=argparse.ArgumentParser()
    args.add_argument('tzif_root',type=pathlib.Path)
    args.add_argument('--file',type=pathlib.Path,default=pathlib.Path('ext/gen_tzdata.blood'))
    a=args.parse_args()
    text=a.file.read_text()
    def block(name):
        return text.split('pub const '+name+':',1)[1].split('= [',1)[1].split('\n]',1)[0]
    names=re.findall(r'"([^"]+)"',block('TI_TZ_NAMES'))
    aliases=dict(re.findall(r'alias: "([^"]+)", canonical_id: (\d+)',block('TI_TZ_ALIASES')))
    zones=set(re.findall(r'canonical_name: "([^"]+)"',block('TI_TZ_ZONE_DATA')))
    v=re.findall(r'"([^"]+)"',block('TZ_ALIAS_PAIRS'));links=dict(zip(v[::2],v[1::2]))
    targets=sorted({links.get(name,name) for name in names}-zones-aliases.keys())
    starts=re.findall(r'std.i64.MIN|-?\d+',block('TZ_START_SEC'))
    offsets=re.findall(r'-?\d+',block('TZ_OFFSET_SEC'))
    assert len(starts)==len(offsets)
    extra=[]
    for name in targets:
        path=a.tzif_root/name
        if not path.is_file():
            raise ValueError('Missing TZif: '+name)
        rows=read_tzif(path);first=len(starts)
        starts.extend(t for t,_ in rows);offsets.extend(str(o) for _,o in rows)
        extra.append(f'    TZData {{ canonical_name: "{name}", first: {first}, count: {len(rows)} }},')
    def replace(name,ty,rows):
        nonlocal text
        pattern=rf'pub const {name}: \[.*?; \d+\] = \[.*?\n\]'
        text,n=re.subn(pattern,lambda _:f'pub const {name}: [{ty}; {len(rows)}] = [\n'+''.join('    '+', '.join(rows[i:i+10])+',\n' for i in range(0,len(rows),10))+']',text,flags=re.S)
        assert n==1
    replace('TZ_START_SEC','i64',starts);replace('TZ_OFFSET_SEC','i32',offsets)
    old=block('TI_TZ_ZONE_DATA')
    # block() closes over text; its original zone rows remain untouched.
    pattern=r'pub const TI_TZ_ZONE_DATA: \[TZData; \d+\] = \[.*?\n\]'
    text,n=re.subn(pattern,lambda _:f'pub const TI_TZ_ZONE_DATA: [TZData; {len(zones)+len(extra)}] = ['+old+'\n'+'\n'.join(extra)+'\n]',text,flags=re.S)
    assert n==1
    a.file.write_text(text)
    print(f'{len(extra)} additional transition tables, {len(starts)} rows total')
if __name__=='__main__':main()
