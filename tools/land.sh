#!/bin/sh
# Commit, rebase on main, check, test, and fast-forward main; repeats while main moves.
# usage: tools/land.sh "message"
cd "$(dirname "$0")/.." || exit 1
[ -n "$1" ] && git add -A && git commit -qm "$1"
main=$(git worktree list --porcelain | sed -n "1s/^worktree //p")
for i in 1 2 3 4 5; do
    timeout 60 git rebase -q main || exit 1
    SHOW=6000 tools/t.sh check 60 check --all-errors
    grep -q '^ok: check' logs/check.log || exit 1
    SHOW=1 tools/t.sh test 100 test --timeout 60
    tail -1 logs/test.log
    grep -q 'failed=0 ' logs/test.log || { grep -A3 fail logs/test.log | head -40; exit 1; }
    git -C "$main" merge --ff-only "$(git branch --show-current)" 2>/dev/null | tail -1 && \
      [ "$(git rev-parse main)" = "$(git rev-parse HEAD)" ] && echo "merged" && exit 0
done
exit 1
