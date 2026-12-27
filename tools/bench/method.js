class P{ constructor(x){ this.x=x } add(n){ this.x+=n; return this } get v(){ return this.x } }
print((function(){ var p=new P(1); for(var i=0;i<8000000;i++){ p.add(i) } for(var i=0;i<1000000;i++) p=new P(p.v); return p.v })())
