print((function(){var o={a:1,b:2,c:3},s=0; for(var i=0;i<15000000;i++){ s=s+o.a+o.c; o.b=i } return s+o.b})())
