import pty,os,sys,time,select,struct,fcntl,termios,signal
def run(q):
    pid,fd=pty.fork()
    if pid==0:
        os.environ["TERM"]="xterm"; os.execv(q,[q])
    fcntl.ioctl(fd,termios.TIOCSWINSZ,struct.pack("HHHH",24,80,0,0))
    out=b""
    def rd(t):
        nonlocal out
        end=time.time()+t
        while time.time()<end:
            r,_,_=select.select([fd],[],[],0.05)
            if r:
                try: d=os.read(fd,65536)
                except OSError: return False
                if not d: return False
                out+=d
        return True
    rd(1.0)
    for k,t in ((b"1+1\r",.4),(b"var ab = [1,'x',/r/]\r",.4),(b"ab\r",.4),(b"abx\x7f\r",.4),(b"\x1b[A\r",.4),(b"null.x\r",.4),(b"for(;;);\r",.5),(b"\x03",.8),(b"let {\r",.3),(b"q} = {q:7}\r",.4),(b"q\r",.4),(b"'\xc3\xa9'\r",.4),(b"Ma\t",.4),(b"\x01\x0b\\q\r",.8)):
        try: os.write(fd,k)
        except OSError: break
        if not rd(t): break
    st=None
    for i in range(20):
        p,s=os.waitpid(pid,os.WNOHANG)
        if p: st=s; break
        time.sleep(.1)
    if st is None: os.kill(pid,signal.SIGKILL); os.waitpid(pid,0); st="killed"
    return out,st
out_dir=sys.argv[1]
for i,q in enumerate(sys.argv[2:]):
    o,s=run(q); open(f"{out_dir}/repl{i}.txt","wb").write(o); print(q,"status",s,len(o))
