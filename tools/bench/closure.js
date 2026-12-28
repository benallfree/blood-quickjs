print((function(){ var c=0; var inc=()=>{ c=c+1 }; for(let i=0;i<10000000;i++) inc(); return c })())
