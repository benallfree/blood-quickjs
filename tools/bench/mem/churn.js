let s = 0; for (let i = 0; i < 5000000; i++) { let o = { a: i, b: [i] }; s += o.b[0] } print(s)
