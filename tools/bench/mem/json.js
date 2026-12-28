let o = []; for (let i = 0; i < 100000; i++) o.push({ id: i, name: "user" + i, tags: ["a", "b"], ok: true });
let s = JSON.stringify(o); let n = 0; for (let k = 0; k < 5; k++) n += JSON.parse(s).length; print(s.length, n)
