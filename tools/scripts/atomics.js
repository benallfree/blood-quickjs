var OPT=Object.prototype.toString;Object.getPrototypeOf([]).join=function(s){var r='';for(var i=0;i<this.length;i++)r+=(i?(s===undefined?',':s):'')+this[i];return r};
function each(a,f){for(var i=0;i<a.length;i++)f(a[i])}
function tr(f){ try{ var r=f(); print(show(r)) }catch(e){ print(e.name+': '+e.message) } }
function show(r){ if(Object.is(r,-0))return '-0'; if(r===null||typeof r!=='object')return typeof r==='bigint'?r+'n':String(r);
 if(ArrayBuffer.isView(r)&&!(r instanceof DataView)){var s=OPT.call(r).slice(8,-1)+'[';for(var i=0;i<r.length;i++)s+=(i?',':'')+show(r[i]);return s+']'} if(r instanceof ArrayBuffer)return 'AB'+show(new Uint8Array(r)); return JSON.stringify(r)}
var I=new Int32Array(new SharedArrayBuffer(16)), N=new Int8Array(4), G=new BigInt64Array(new SharedArrayBuffer(16));
each(['add','and','or','sub','xor','exchange','store'],op=>{{ tr(()=>Atomics[op](I,1,2**31+5.5)); tr(()=>Atomics[op](N,1,200)); tr(()=>Atomics[op](G,1,-5n)); tr(()=>Atomics[op](N,4,200)); tr(()=>Atomics[op](G,1,5)); tr(()=>I); tr(()=>N); tr(()=>G)}})
tr(()=>Atomics.compareExchange(N,1,-56,3)); tr(()=>Atomics.compareExchange(N,1,200,3)); tr(()=>N); tr(()=>Atomics.compareExchange(G,1,-5n,7n)); tr(()=>G); tr(()=>Atomics.load(N,1)); tr(()=>Atomics.load(new Float32Array(1),0)); tr(()=>Atomics.load(new Uint8ClampedArray(1),0)); tr(()=>Atomics.load({},0)); tr(()=>Atomics.isLockFree(4)); tr(()=>Atomics.isLockFree(3)); tr(()=>Atomics.pause()); tr(()=>Atomics.pause(1.5)); tr(()=>Atomics.pause(1)); tr(()=>Atomics.store(I,0,-0)); 
tr(()=>Atomics.notify(I,0)); tr(()=>Atomics.notify(N,0)); tr(()=>Atomics.notify(new Int32Array(4),0)); tr(()=>Atomics.waitAsync(new Int32Array(4),0,0)); tr(()=>JSON.stringify(Atomics.waitAsync(I,0,5))); tr(()=>JSON.stringify(Atomics.waitAsync(I,0,0,0)));
tr(()=>Atomics+''); tr(()=>typeof Atomics.waitAsync);
{ var p=Atomics.waitAsync(I,0,Atomics.load(I,0)); p.value.then(x=>print('n',x)); tr(()=>Atomics.notify(I,0,1)); }
