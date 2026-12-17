import fs from 'node:fs';
import assert from 'node:assert/strict';
for(const file of ['public/_worker.js','dist/server/index.js']){
 const w=(await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(file)).toString('base64'))).default;
 assert.equal(typeof w.fetch,'function');
}
assert(fs.existsSync('public/index.html'));
console.log('Validated Pages advanced-mode Worker, fallback HTML and local backend.');
