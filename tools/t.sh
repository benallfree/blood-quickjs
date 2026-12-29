#!/bin/sh
# Run `blood ARGS`, or `plasma ARGS` if Plasma is installed, with a time limit, output in
# logs/<name>.log, and show the first part.
# usage: tools/t.sh NAME SECONDS ARGS...
export PATH="$HOME/.plasma/bin:$HOME/.blood/bin:$PATH"
blood=blood; command -v plasma >/dev/null && blood=plasma
name=$1; secs=$2; shift 2
start=$(date +%s)
timeout "$secs" "$blood" "$@" > "logs/$name.log" 2>&1 </dev/null
rc=$?
echo "exit $rc in $(( $(date +%s) - start )) s; full output: $(pwd)/logs/$name.log"
head -c "${SHOW:-5000}" "logs/$name.log"
