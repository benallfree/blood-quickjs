print((function(){ var s='abcdefghij',n=0; for(var i=0;i<10000000;i++){ if(s[i%10]==='c') n++ } return n })())
