import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx=vm.createContext({crypto,TextDecoder,Uint8Array,DataView,Blob,DecompressionStream});
vm.runInContext(fs.readFileSync('worker/importer.js','utf8'),ctx);
const paragraph=(text,marked='')=>{const i=marked?text.indexOf(marked):-1;return{text,bold:Array.from({length:text.length},(_,j)=>i>=0&&j>=i&&j<i+marked.length)}};
ctx.paras=[
 paragraph('Chapter one'),
 paragraph('How many days in a week? A. Five B. Six C. Seven D. Eight','Seven'),
 paragraph('Which is a primary colour?'),
 paragraph('A. Blue','Blue'),paragraph('B. Brown'),paragraph('C. Black'),paragraph('D. White'),
 paragraph('Choose a number. A. One B. Two C. Three D. Four')
];
const result=vm.runInContext('parseWordQuestions(paras)',ctx);
assert.equal(result.questions.length,3);assert.equal(result.questions[0].correct,2);assert.equal(result.questions[1].correct,0);assert.equal(result.questions[2].correct,null);
assert.equal(result.questions[1].text,'Which is a primary colour?');
console.log('PASS: Word question formats, automatic bold-answer selection and manual review of unmarked answers.');
ctx.paras=[paragraph('1. Two choices?'),paragraph('A. True','True'),paragraph('B. False'),paragraph('2. Five choices?'),paragraph('A. One'),paragraph('B. Two'),paragraph('C. Three'),paragraph('D. Four'),paragraph('E. Five','Five'),paragraph('3. Which number is correct? A. One B. Two C. Three D. Four E. Five F. Six G. Seven H. Eight','Eight')];
const variable=vm.runInContext('parseWordQuestions(paras)',ctx);
assert.equal(variable.questions.length,3);
assert.deepEqual(Array.from(variable.questions,q=>q.options.length),[2,5,8]);
assert.deepEqual(Array.from(variable.questions,q=>q.correct),[0,4,7]);
console.log('PASS: Word parser accepts variable-length A–H answer groups.');
