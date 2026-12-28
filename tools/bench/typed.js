print((function(){ var a=new Uint8Array(1024),b=new Float64Array(64),n=0; for(var i=0;i<10000000;i++){ a[i&1023]=i; b[i&63]=n; n+=a[(i*7)&1023]+(b[3]>5?1:0) } return n })())
