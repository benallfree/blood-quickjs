#!/bin/sh
# Clone and build the reference QuickJS in ref/quickjs, with its pinned test262.
set -e
cd "$(dirname "$0")/.."
mkdir -p ref logs
[ -d ref/quickjs/.git ] || git clone https://github.com/bellard/quickjs ref/quickjs
cd ref/quickjs
git checkout a62efe500e6c9c59db8448b1c2976c25c8c95316
make -j4 qjs run-test262
[ -d test262/test ] || make test2-bootstrap
