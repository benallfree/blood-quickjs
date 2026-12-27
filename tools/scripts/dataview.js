var OPT=Object.prototype.toString;Object.getPrototypeOf([]).join=function(s){var r='';for(var i=0;i<this.length;i++)r+=(i?(s===undefined?',':s):'')+this[i];return r};
function each(a,f){for(var i=0;i<a.length;i++)f(a[i])}
function tr(f){ try{ var r=f(); print(show(r)) }catch(e){ print(e.name+': '+e.message) } }
function show(r){ if(Object.is(r,-0))return '-0'; if(r===null||typeof r!=='object')return typeof r==='bigint'?r+'n':String(r);
 if(ArrayBuffer.isView(r)&&!(r instanceof DataView)){var s=OPT.call(r).slice(8,-1)+'[';for(var i=0;i<r.length;i++)s+=(i?',':'')+show(r[i]);return s+']'} if(r instanceof ArrayBuffer)return 'AB'+show(new Uint8Array(r)); return JSON.stringify(r)}
var q=new DataView(new ArrayBuffer(16));
each(['Int8','Uint8','Int16','Uint16','Int32','Uint32','Float16','Float32','Float64','BigInt64','BigUint64'],n=>{ tr(()=>q['set'+n](1,n[0]=='B'?-3n:-3.7)); tr(()=>q['get'+n](1)); tr(()=>q['get'+n](1,true)); tr(()=>q['set'+n](1,n[0]=='B'?-3n:300.7,true)); tr(()=>new Uint8Array(q.buffer)); tr(()=>q['get'+n](16)); tr(()=>q['get'+n](-1)); tr(()=>q['set'+n](15,n[0]=='B'?1:1n)); tr(()=>q['set'+n].length+q['set'+n].name)})
tr(()=>DataView.prototype.getInt8.call({},0)); tr(()=>new DataView({})); tr(()=>new DataView(new ArrayBuffer(3),4)); tr(()=>new DataView(new ArrayBuffer(3),1,3)); tr(()=>DataView(new ArrayBuffer(1))); tr(()=>DataView.prototype.byteLength); tr(()=>q+'');
