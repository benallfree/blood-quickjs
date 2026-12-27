#!/bin/sh
# Commit, rebase on main, check, test, and fast-forward main. usage: tools/land.sh "message"
cd "$(dirname "$0")/.." || exit 1
[ -n "$1" ] && git add -A && git commit -qm "$1"
timeout 60 git rebase -q main || exit 1
tools/t.sh check 110 check --all-errors || exit 1
grep -q '^ok: check' logs/check.log || exit 1
SHOW=0 tools/t.sh test 118 test --timeout 60
tail -3 logs/test.log
grep -q 'failed=0 ' logs/test.log || { grep -A3 fail logs/test.log | head -40; exit 1; }
git -C /Volumes/Code/repos/quickjs-blood merge --ff-only "$(git branch --show-current)" | tail -1
