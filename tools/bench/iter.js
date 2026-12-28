print((function(){ var a=[],n=0; for(var i=0;i<1000;i++) a.push(i); for(var j=0;j<1500;j++){ n+=a.values().map(x=>x+1).filter(x=>x&1).reduce((p,q)=>p+q,0); for(var x of a) n+=x } return n })())
