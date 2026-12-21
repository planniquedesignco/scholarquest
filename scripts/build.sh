#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist/server public
node --input-type=module - <<'JS'
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const portal='const POSTER='+JSON.stringify(fs.readFileSync('public/assets/kenegaraan-poster.webp').toString('base64'))+';\nconst CERTIFICATE='+JSON.stringify(fs.readFileSync('public/assets/kenegaraan-certificate.webp').toString('base64'))+';\nconst KENEGARAAN='+JSON.stringify(JSON.parse(read('worker/kenegaraan.json')))+';\nconst HERO='+JSON.stringify(fs.readFileSync('public/assets/learning-hero.webp').toString('base64'))+';\nconst FAMILY='+JSON.stringify(fs.readFileSync('public/assets/family-learning.webp').toString('base64'))+';\nconst WORD_TEMPLATE='+JSON.stringify(fs.readFileSync('public/assets/quiz-word-template.docx').toString('base64'))+';\nconst PAGE='+JSON.stringify(read('worker/ui.html'))+';\nconst CSS='+JSON.stringify(read('worker/style.css'))+';\nconst APP='+JSON.stringify(read('worker/importer.js')+'\n'+read('worker/app.js'))+';\n'+read('worker/index.js');
fs.writeFileSync('dist/server/index.js',portal);
fs.writeFileSync('public/_worker.js',portal.replace('export default {async fetch(request,env={},ctx,principal=null)','const portal={async fetch(request,env={},ctx,principal=null)')+'\n'+read('worker/pages-gate.js'));
JS
echo "Built Cloudflare Pages output in public/"
