(async function(){ var n=0; async function f(a){ await a; return a } for(var i=0;i<300000;i++) n+=await f(i); print(n) })()
