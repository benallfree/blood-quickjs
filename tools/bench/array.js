print((function(){var a=[1,2,3,4,5,6,7,8],s=0; for(var i=0;i<15000000;i++){ s+=a[i%8]; a[3]=i } return s+a.length})())
