function make(d) { return d ? { l: make(d - 1), r: make(d - 1) } : { v: 1 } }
let t = make(19); print(t.l.r.l !== undefined)
