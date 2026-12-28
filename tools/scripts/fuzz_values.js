var b=new ArrayBuffer(16,{maxByteLength:40}); var u=new Uint8Array(b,8), f=new Float64Array(b), fx=new Uint8Array(b,8,8);
function sh(){ print(b.byteLength, u.byteLength,u.length,u.byteOffset,f.byteLength,f.length,fx.byteLength,fx.length,fx.byteOffset) }
sh(); for (var n of [4,8,16,15,40,0,8,9]) { b.resize(n); sh(); }
b.transfer(); sh();
var b=new ArrayBuffer(16), u=new Uint8Array(b,8),f=new Float64Array(b), fx=new Uint8Array(b,8,8);sh(); b.transfer(); sh();
var b=new SharedArrayBuffer(16,{maxByteLength:40}), u=new Uint8Array(b,8),f=new Float64Array(b), fx=new Uint8Array(b,8,8);sh(); b.grow(33); sh();
function big(v){ try { print(String(new Uint8Array(4).toSorted(()=>v))) } catch(e) {print(String(e))} }
big(1n); big(-1n); big(NaN); big(1); big("x"); big({valueOf(){throw 5}});
for (var cmp of [() => 1, () => -1, (a, b) => { print(a, b); return 0; }, (a, b) => b - a])
    print(String(new Int16Array([5, 3, 9, 1, 7, 7, 2]).sort(cmp)), String([5, 3, 9, 1, 7, 7, 2].sort(cmp)));
