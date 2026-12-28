print((function(){ var n=0,r; for(var j=0;j<100;j++){ r=''; for(var i=0;i<20000;i++) r='abcdef'+r; n+=r.length } return n+r.charCodeAt(7) })())
