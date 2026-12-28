var OPT=Object.prototype.toString;Object.getPrototypeOf([]).join=function(s){var r='';for(var i=0;i<this.length;i++)r+=(i?(s===undefined?',':s):'')+this[i];return r};
function each(a,f){for(var i=0;i<a.length;i++)f(a[i])}
function tr(f){ try{ var r=f(); print(show(r)) }catch(e){ print(e.name+': '+e.message) } }
function show(r){ if(Object.is(r,-0))return '-0'; if(r===null||typeof r!=='object')return typeof r==='bigint'?r+'n':String(r);
 if(ArrayBuffer.isView(r)&&!(r instanceof DataView)){var s=OPT.call(r).slice(8,-1)+'[';for(var i=0;i<r.length;i++)s+=(i?',':'')+show(r[i]);return s+']'} if(r instanceof ArrayBuffer)return 'AB'+show(new Uint8Array(r)); return JSON.stringify(r)}
var ab=new ArrayBuffer(8,{maxByteLength:16}); var u=new Uint8Array(ab), v=new Uint8Array(ab,4), w=new Uint8Array(ab,4,4), f=new Float64Array(ab), d=new DataView(ab,2), e=new DataView(ab,2,6);
function st(){ return [ab.byteLength,ab.maxByteLength,ab.resizable,ab.detached,u.length,v.length,v.byteOffset,w.length,w.byteLength,w.byteOffset,f.length].join() }
function dv(){ tr(()=>d.byteLength); tr(()=>d.byteOffset); tr(()=>e.byteLength); tr(()=>e.getInt8(0)); tr(()=>e.getInt8(6)); tr(()=>d.getInt8(9)); }
tr(st); dv(); for(var i=0;i<8;i++)u[i]=i+1;
each([12,16,7,5,3,1,0,8],n=>{ tr(()=>ab.resize(n)); tr(st); dv(); tr(()=>u); tr(()=>v); tr(()=>w); tr(()=>w.fill(1)); tr(()=>w.at(0)); tr(()=>v.slice(1)); tr(()=>v.join()); tr(()=>v.subarray(1).length); tr(()=>JSON.stringify(Object.keys(w))); tr(()=>0 in w); tr(()=>delete w[0]); tr(()=>w[0]=5)})
tr(()=>ab.resize(17)); tr(()=>ab.resize(-1)); tr(()=>new ArrayBuffer(8).resize(8)); tr(()=>new ArrayBuffer(8,{maxByteLength:4}));
tr(()=>{var a=new Uint8Array([1,2,3,4]); a.fill({valueOf(){a.buffer.transfer();return 1}})});
tr(()=>{var a=new Uint8Array(new ArrayBuffer(8,{maxByteLength:8})); a.fill(3,0,{valueOf(){a.buffer.resize(4);return 8}}); return a});
tr(()=>{var a=new Uint8Array(new ArrayBuffer(8,{maxByteLength:8})); for(var i=0;i<8;i++)a[i]=i; a.copyWithin(0,2,{valueOf(){a.buffer.resize(5);return 8}}); return a});
tr(()=>{var a=new Uint8Array(new ArrayBuffer(8,{maxByteLength:8})); for(var i=0;i<8;i++)a[i]=i; return a.slice({valueOf(){a.buffer.resize(5);return 2}})});
tr(()=>{var a=new Uint8Array(new ArrayBuffer(8,{maxByteLength:8})); for(var i=0;i<8;i++)a[i]=8-i; return a.sort((x,y)=>{a.buffer.resize(5);return x-y})});
tr(()=>{var a=new Uint8Array(new ArrayBuffer(4,{maxByteLength:8})); return a.join({toString(){a.buffer.resize(2);return '-'}})});
tr(()=>{var a=new Uint8Array(new ArrayBuffer(4,{maxByteLength:8})); return a.includes(undefined,{valueOf(){a.buffer.resize(2);return 0}})});
tr(()=>{var a=new Uint8Array(new ArrayBuffer(4,{maxByteLength:8})); return a.with({valueOf(){a.buffer.resize(2);return 0}},4)});
tr(()=>{var a=new Uint8Array(4); a[1]={valueOf(){a.buffer.transfer();return 5}}; return a});
tr(()=>{var b=new ArrayBuffer(8);var c=b.transfer(4);return [b.detached,b.byteLength,c.byteLength].join()});
tr(()=>{var b=new ArrayBuffer(8,{maxByteLength:10});var c=b.transfer(4),g=c.transferToFixedLength();return [c.resizable,g.resizable,g.byteLength,b.maxByteLength].join()});
tr(()=>new ArrayBuffer(4).slice(1,3)); tr(()=>new Uint8Array([1,2,3,4]).buffer.slice(-3,-1)); tr(()=>ArrayBuffer(3));tr(()=>new ArrayBuffer(2**53)); tr(()=>new ArrayBuffer(2**40));
tr(()=>{var b=new ArrayBuffer(8);var x=new Uint8Array(b);b.transfer();return [x.length,x.byteLength,x.byteOffset,x[0]].join()});
tr(()=>{var b=new ArrayBuffer(8);b.transfer();return new Uint8Array(b)}); tr(()=>{var b=new ArrayBuffer(8);b.transfer();return new DataView(b)}); tr(()=>{var b=new ArrayBuffer(8);b.transfer();return b.slice()});
tr(()=>{var b=new ArrayBuffer(8);b.transfer();return b.transfer()});
if(ArrayBuffer.prototype.transferToImmutable){ tr(()=>{var b=new ArrayBuffer(8).transferToImmutable(); var x=new Uint8Array(b); x[0]=5; return [b.immutable,x[0]].join()});
 tr(()=>{var b=new ArrayBuffer(8).transferToImmutable(); new Uint8Array(b).fill(1)}); tr(()=>{'use strict';var b=new ArrayBuffer(8).transferToImmutable(); new Uint8Array(b)[0]=1}); tr(()=>new DataView(new ArrayBuffer(8).transferToImmutable()).setInt8(0,1)); tr(()=>new ArrayBuffer(8).transferToImmutable().transfer()); tr(()=>JSON.stringify(Object.getOwnPropertyDescriptor(new Uint8Array(new ArrayBuffer(8).transferToImmutable()),0))); tr(()=>JSON.stringify(new Uint8Array(new ArrayBuffer(8).sliceToImmutable(1,3)))); }
var s=new SharedArrayBuffer(8,{maxByteLength:16}); tr(()=>s.growable); tr(()=>s.grow(12)); tr(()=>s.byteLength); tr(()=>s.grow(8)); tr(()=>s.slice(2).byteLength); tr(()=>Object.prototype.toString.call(s)); tr(()=>ArrayBuffer.prototype.slice.call(s)); tr(()=>s.maxByteLength);
