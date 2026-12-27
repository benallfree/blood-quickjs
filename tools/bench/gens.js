print((function(){ var n=0; function* g(a){ yield a; yield a+1 } for(var i=0;i<1000000;i++){ var it=g(i); n+=it.next().value; if(i&1) it.next() } return n })())
