print((function(){ var n=0; for(var j=0;j<50;j++){ var a=[]; for(var i=0;i<100000;i++) a.push(i); while(a.length) n+=a.pop() } return n })())
