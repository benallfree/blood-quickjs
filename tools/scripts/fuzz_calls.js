// The first line is not used: the test puts text before it.
function* g(){ null.x; }
try { g().next() } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
try { [...g()] } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
try { for (var a of g()); } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
try { var [x]=g(); } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
try { new Set(g()) } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
try { g().map(x=>x).next() } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
try { g().map(x=>x).toArray() } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
try { for (var a of g().map(x=>x)); } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
try { Array.from(g()) } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
try { (function*(){ yield* g() })().next() } catch(e) { print(e.stack.replace(/ \(.*js:\d+:/g, " (:")) }
