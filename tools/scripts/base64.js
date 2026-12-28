var OPT=Object.prototype.toString;Object.getPrototypeOf([]).join=function(s){var r='';for(var i=0;i<this.length;i++)r+=(i?(s===undefined?',':s):'')+this[i];return r};
function each(a,f){for(var i=0;i<a.length;i++)f(a[i])}
function tr(f){ try{ var r=f(); print(show(r)) }catch(e){ print(e.name+': '+e.message) } }
function show(r){ if(Object.is(r,-0))return '-0'; if(r===null||typeof r!=='object')return typeof r==='bigint'?r+'n':String(r);
 if(ArrayBuffer.isView(r)&&!(r instanceof DataView)){var s=OPT.call(r).slice(8,-1)+'[';for(var i=0;i<r.length;i++)s+=(i?',':'')+show(r[i]);return s+']'} if(r instanceof ArrayBuffer)return 'AB'+show(new Uint8Array(r)); return JSON.stringify(r)}
each([undefined,{alphabet:'base64url'},{omitPadding:true},{alphabet:'x'},{alphabet:1},5],o=>{for(let n=0;n<8;n++) tr(()=>new Uint8Array([255,254,253,252,0,1,2]).slice(0,n).toBase64(o));})
each(['loose','strict','stop-before-partial','zz'],l=>each(['base64','base64url'],a=>each(['','A','AA','AAA','AAAA','AAAA A','AA=','AA==','AAA=','AB==','AAB=','AA==A','AA = = ','A=','=','====','+/+/','-_-_','AAAAAA==AA','é','\u0100','A\tB\nC\fD\r',' AAAA','AAAA ','QUJDRA','A A A A A','AAAA='],t=>{ tr(()=>Uint8Array.fromBase64(t,{lastChunkHandling:l,alphabet:a}));
 each([0,1,2,3,5],k=>tr(()=>{var x=new Uint8Array(k).fill(7);var r;try{r=JSON.stringify(x.setFromBase64(t,{lastChunkHandling:l,alphabet:a}))}catch(z){r=z.name}return r+show(x)}))})))
each(['','0','00','0aFf','zz','00zz','é0','0 '],t=>{{ tr(()=>Uint8Array.fromHex(t)); tr(()=>{var x=new Uint8Array(1);var r;try{r=JSON.stringify(x.setFromHex(t))}catch(z){r=z.message}return r+show(x)})}})
tr(()=>Uint8Array.fromHex(5)); tr(()=>new Uint8Array([1,171]).toHex()); tr(()=>Uint8Array.prototype.toHex.call(new Int8Array)); tr(()=>Uint8Array.fromBase64(5));
