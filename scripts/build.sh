#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist/server public
node --input-type=module - <<'JS'
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const portal='const PAGE='+JSON.stringify(read('worker/ui.html'))+';\nconst CSS='+JSON.stringify(read('worker/style.css'))+';\nconst APP='+JSON.stringify(read('worker/app.js'))+';\n'+read('worker/index.js');
fs.writeFileSync('dist/server/index.js',portal);
fs.writeFileSync('public/_worker.js',portal.replace('export default {async fetch(request,env={})','const portal={async fetch(request,env={})')+'\n'+read('worker/pages-gate.js'));
JS
echo "Built Cloudflare Pages output in public/"
