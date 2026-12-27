import * as os from "os"; var p = os.Worker.parent; p.onmessage = (e) => { if (e.data === null) p.onmessage = null; else p.postMessage(e.data); };
