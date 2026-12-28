print((function(){ var x=0.5,y=1.5; for(var i=0;i<20000000;i++){ x=x*1.0000001+y/3; y=y-x*0.0000001 } return x>y })())
