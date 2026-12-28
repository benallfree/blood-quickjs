var OPT=Object.prototype.toString;Object.getPrototypeOf([]).join=function(s){var r='';for(var i=0;i<this.length;i++)r+=(i?(s===undefined?',':s):'')+this[i];return r};
function each(a,f){for(var i=0;i<a.length;i++)f(a[i])}
function tr(f){ try{ var r=f(); print(show(r)) }catch(e){ print(e.name+': '+e.message) } }
function show(r){ if(Object.is(r,-0))return '-0'; if(r===null||typeof r!=='object')return typeof r==='bigint'?r+'n':String(r);
 if(ArrayBuffer.isView(r)&&!(r instanceof DataView)){var s=OPT.call(r).slice(8,-1)+'[';for(var i=0;i<r.length;i++)s+=(i?',':'')+show(r[i]);return s+']'} if(r instanceof ArrayBuffer)return 'AB'+show(new Uint8Array(r)); return JSON.stringify(r)}
var T=[Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float16Array,Float32Array,Float64Array];
var B=[BigInt64Array,BigUint64Array];
for(var i=0;i<T.length;i++){var C=T[i];
 tr(()=>C.name+C.length+C.BYTES_PER_ELEMENT+C.prototype.BYTES_PER_ELEMENT);
 var vals=[0,-1,1.5,2.5,300,-129,65536,1e10,-1e10,NaN,Infinity,-Infinity,-0,0.1,'7','x',null,undefined,true];
 tr(()=>{var a=new C(vals.length);for(var j=0;j<vals.length;j++)a[j]=vals[j];return a});
 tr(()=>{var a=new C(5);a[0]=3;a[1]=-0;a[2]=NaN;a[3]=1;a[4]=-5;return a.sort()});
 tr(()=>{var a=new C(5);a[0]=3;a[1]=9;a[2]=NaN;a[3]=1;a[4]=5;return a.sort((x,y)=>y-x)});
 tr(()=>{var a=new C(4);a[1]=NaN;a[2]=2;a[3]=2;return [a.indexOf(2),a.lastIndexOf(2),a.indexOf(NaN),a.includes(NaN),a.indexOf(-0),a.indexOf(2.5),a.lastIndexOf(2,-2),a.includes(undefined),a.indexOf('2'),a.indexOf(300)]});
 tr(()=>{var a=new C([1,2,3,4,5]);return a.fill(9,1,-1)});
 tr(()=>new C([1,2,3,4,5]).copyWithin(1,0,3));
 tr(()=>new C([1,2,3,4,5]).reverse());
 tr(()=>new C([1,2,3,4,5]).toReversed());
 tr(()=>new C([5,2,3,4,1]).toSorted());
 tr(()=>new C([1,2,3,4,5]).with(-1,7));
 tr(()=>new C([1,2,3,4,5]).with(9,7));
 tr(()=>new C([1,2,3,4,5]).slice(1,-1));
 tr(()=>new C([1,2,3,4,5]).subarray(1,3));
 tr(()=>new C([1,2,3,4,5]).subarray(1,3).byteOffset);
 tr(()=>new C([1,2,3,4,5]).map(x=>x*2));
 tr(()=>new C([1,2,3,4,5]).filter(x=>x&1));
 tr(()=>new C([1,2,3,4,5]).reduce((a,b)=>a+b));
 tr(()=>new C([1,2,3,4,5]).reduceRight((a,b)=>a+'-'+b,'s'));
 tr(()=>{var a=new C(6);a.set([1,2,3],2);a.set(new Float64Array([7,8]));return a});
 tr(()=>{var a=new C(6);a.set([1,2,3],4)});
 tr(()=>new C(new Int16Array([1,-2,300])));
 tr(()=>new C(new ArrayBuffer(9)));
 tr(()=>new C(new ArrayBuffer(16),1).length);
 tr(()=>new C(new ArrayBuffer(16),8).length);
 tr(()=>new C(new ArrayBuffer(16),8,100).length);
 tr(()=>C.of(1,2,3)); tr(()=>C.from({length:2,0:5,1:6},x=>x+1));
 tr(()=>[new C([1,2,3]).at(-1),new C([1,2,3]).at(5),new C([1,2,3]).find(x=>x>1),new C([1,2,3]).findLastIndex(x=>x>5),new C([4,5]).findLast(x=>x>1),new C([4,5]).findIndex(x=>x>4)].map?1:1);
 tr(()=>new C([1,2,3]).every(x=>x>0)+','+new C([1,2,3]).some(x=>x>5));
 tr(()=>new C([1.5,2,3]).join('|')+new C([1000,2,3]).toLocaleString()+OPT.call(new C));
}
for(var i=0;i<2;i++){ let C=B[i];
 tr(()=>{var a=new C(6);a[0]=5n;a[1]=-1n;a[2]=2n**63n;a[3]=2n**64n+3n;a[4]=-(2n**63n);return a});
 tr(()=>{var a=new C(6);a[0]=5n;a[1]=-1n;a[2]=2n**63n;return a.sort()});
 tr(()=>{var a=new C(6);a[0]=5n;a[1]=-1n;a[2]=2n**63n;return a.sort((x,y)=>x<y?1:x>y?-1:0)});
 tr(()=>{var a=new C(3);a[1]=-1n;a[2]=2n**63n;return ''+a.indexOf(-1n)+a.indexOf(2n**63n)+a.indexOf(-(2n**63n))+a.indexOf(2n**64n-1n)+a.indexOf(2n**64n)+a.indexOf(0)+a.indexOf(0n)+a.indexOf(-(2n**70n))});
 tr(()=>{new C(2)[0]=1}); tr(()=>new C([1])); tr(()=>new C(new Int8Array(2))); tr(()=>new Int8Array(new C(2))); tr(()=>new C(2).set(new Int8Array(1)));
 tr(()=>new C(2).fill(7n)); tr(()=>new C(2).fill(7));
 tr(()=>new C([1n,2n]).with(0,5n));
}
tr(()=>Int8Array()); tr(()=>new (Object.getPrototypeOf(Int8Array))); tr(()=>new Int8Array(-1)); tr(()=>new Int8Array(2**53)); tr(()=>new Int8Array(2**40)); tr(()=>new Float64Array(2**29));
tr(()=>Int8Array.prototype.length); tr(()=>Int8Array.prototype.fill.call([],1)); 
tr(()=>Object.getPrototypeOf(Int8Array).name+Object.getPrototypeOf(Int8Array).length);

tr(()=>Object.getOwnPropertyNames(Object.getPrototypeOf(Int8Array.prototype)).join?.());
tr(()=>JSON.stringify(Object.getOwnPropertyNames(Object.getPrototypeOf(Int8Array.prototype))));
tr(()=>JSON.stringify([Object.getOwnPropertyNames(Uint8Array),Object.getOwnPropertyNames(Uint8Array.prototype),Object.getOwnPropertyNames(DataView.prototype),Object.getOwnPropertyNames(ArrayBuffer.prototype),Object.getOwnPropertyNames(SharedArrayBuffer.prototype),Object.getOwnPropertyNames(ArrayBuffer),Object.getOwnPropertyNames(Atomics)]));
