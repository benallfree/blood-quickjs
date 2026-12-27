print((function(){ var a=[],n=0; for(var i=0;i<1000;i++) a.push(i&1?i:'k'+i); for(var j=0;j<3000;j++) n+=a.join(',').length; return n })())
