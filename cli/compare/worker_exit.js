import * as os from "os"; print("start"); new os.Worker("./worker_exit_module.js"); os.setTimeout(() => print("never"), 2000);
