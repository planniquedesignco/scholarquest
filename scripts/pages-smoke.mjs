import fs from 'node:fs';
import assert from 'node:assert/strict';
import {localDatabase} from './local-db.mjs';
const w=(await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('public/_worker.js')).toString('base64'))).default;
const secret='example-test-only-password-5678',base='https://demo.example.test';
const env={DB:localDatabase(':memory:'),DEMO_ACCESS_CODE:secret};
const req=(p,opts={},e=env)=>w.fetch(new Request(base+p,opts),e);
const post=(p,b,c='',origin=base,e=env)=>req(p,{method:'POST',headers:{origin,cookie:c,'content-type':'application/json'},body:JSON.stringify(b)},e);
const data=async r=>{const d=await r.json();assert.equal(r.status,200,JSON.stringify(d));return d};
const logged=async (path,b)=>{const r=await post(path,b);assert.equal(r.status,200,await r.clone().text());const c=r.headers.get('set-cookie');assert(c.includes('HttpOnly')&&c.includes('Secure'));return c.split(';')[0]};
const get=(p,c='')=>req(p,{headers:{cookie:c}});
const action=async(c,b)=>data(await post('/api/action',b,c));
assert.equal((await req('/api/catalog',{},{})).status,503);
const pub=await data(await get('/api/catalog'));assert(pub.quizzes.length);assert(!JSON.stringify(pub).includes('"correct"'));assert(!JSON.stringify(pub).includes('"students"'));
assert.equal((await get('/api/state?mode=admin')).status,401);
assert.equal((await post('/api/auth/admin',{code:'wrong'})).status,403);
assert.equal((await post('/api/auth/admin',{code:secret},'','https://other.example.test')).status,403);
const owner=await logged('/api/auth/admin',{code:secret});
const student=await logged('/api/auth/register',{name:'Test learner',email:'test@example.test',password:'testpass123'});
const other=await logged('/api/auth/register',{name:'Other learner',email:'other@example.test',password:'testpass123'});
assert.equal((await post('/api/auth/login',{email:'test@example.test',password:'wrong'})).status,401);
const again=await logged('/api/auth/login',{email:'test@example.test',password:'testpass123'});
assert.equal((await get('/api/state?mode=admin',student)).status,403);
assert.equal((await get('/api/state?mode=student',owner)).status,403);
assert.equal((await post('/api/action',{action:'saveQuiz',quiz:{}},student)).status,403);
assert.equal((await post('/api/action',{action:'selectStudent',studentId:'aisha'},student)).status,403);
assert.equal((await get('/api/state?mode=student',student+'0')).status,401);
let own=await data(await get('/api/state?mode=student',again));assert.equal(own.student.name,'Test learner');assert.equal(own.attempts.length,0);assert(!own.students);assert(!JSON.stringify(own).includes('"correct"'));
let admin=await data(await get('/api/state?mode=admin',owner));assert(!admin.accounts);assert(admin.students.some(s=>s.name==='Test learner'));
const q=admin.quizzes.find(q=>q.id==='math');
let a=await action(student,{action:'start',quizId:q.id});const aid=a.result.attemptId;assert(!a.state.attempts[0].questions[0].hasOwnProperty('correct'));
assert.equal((await post('/api/action',{action:'answer',attemptId:aid,index:0,value:0},other)).status,404);
assert.equal((await post('/api/action',{action:'submit',attemptId:aid},student)).status,400);
for(let i=0;i<q.questions.length;i++)await action(student,{action:'answer',attemptId:aid,index:i,value:q.questions[i].correct});
a=await action(student,{action:'submit',attemptId:aid});assert.equal(a.state.attempts[0].score,q.questions.length);
assert.equal((await get('/api/result?id='+aid,other)).status,404);
const pdf=await get('/api/result?id='+aid,student);assert.equal(pdf.status,200);assert.equal(pdf.headers.get('content-type'),'application/pdf');
await action(owner,{action:'saveShipping',fields:[{id:'name',label:'Recipient',required:true},{id:'phone',label:'Telephone',required:true},{id:'address1',label:'Address',required:true},{id:'school',label:'School',required:true}]});
assert.equal((await post('/api/action',{action:'order',attemptId:aid,method:'FPX Online Banking',delivery:{name:'Test',phone:'0120000000',address1:'Test street'}},student)).status,400);
a=await action(student,{action:'order',attemptId:aid,method:'FPX Online Banking',delivery:{name:'Test',phone:'0120000000',address1:'Test street',school:'Example School'}});const oid=a.result.orderId;
assert.equal((await post('/api/action',{action:'simulatePayment',orderId:oid,outcome:'success'},other)).status,404);
a=await action(student,{action:'simulatePayment',orderId:oid,outcome:'success'});assert.equal(a.state.orders[0].payment,'Paid');
assert.equal((await get('/api/receipt?id='+oid,student)).status,200);assert.equal((await get('/api/receipt?id='+oid,other)).status,404);
await action(owner,{action:'ship',orderId:oid,status:'Shipped',tracking:'TEST123'});
own=await data(await get('/api/state?mode=student',student));assert.equal(own.orders[0].shippingStatus,'Shipped');assert.equal(own.outbox.length,2);assert(own.orders[0].address.includes('Example School'));
await data(await post('/api/contact',{name:'Demo',email:'demo@example.test',message:'Can I join?'}));admin=await data(await get('/api/state?mode=admin',owner));assert.equal(admin.enquiries.length,1);
assert.equal((await post('/api/action',{action:'start',quizId:'general'},student)).status,400);
assert.equal((await req('/api/billplz/callback',{method:'POST',body:'id=xyz'})).status,503);
assert.equal((await req('/api/google/start')).status,503);
assert.equal((await post('/api/auth/logout',{},student)).status,200);
console.log('PASS: public metadata; registration and sign-in; role separation; quiz attempts/results/PDF; configurable shipping; simulated checkout/receipt; shipping updates; notifications; enquiry; dates; unconfigured gateway/OAuth.');

// Exercise a configured Billplz adapter with a controlled fake sandbox response.
// No network requests or real funds are used by this test.
const origFetch=globalThis.fetch, sandbox={...env,BILLPLZ_SANDBOX_KEY:'mock-key',BILLPLZ_SANDBOX_COLLECTION_ID:'mock-collection',BILLPLZ_X_SIGNATURE_KEY:'mock-signature-secret',BILLPLZ_CALLBACK_URL:base+'/api/billplz/callback'};
let bill=null;
globalThis.fetch=async (url,opts)=>{
  assert(url.startsWith('https://www.billplz-sandbox.com/api/v3/bills'));
  assert.equal(opts.headers.Authorization,'Basic '+btoa('mock-key:'));
  if(opts.method==='POST'){const form=opts.body;assert.equal(form.get('collection_id'),'mock-collection');assert.equal(form.get('callback_url'),sandbox.BILLPLZ_CALLBACK_URL);bill={id:'mock-bill',url:'https://www.billplz-sandbox.com/bills/mock-bill',amount:Number(form.get('amount')),collection_id:'mock-collection',paid:false,paid_amount:0};return Response.json(bill)}
  return Response.json(bill)
};
try{
 const newQuiz={...q,id:'new',subject:'History',title:'History challenge',description:'Example challenge for owner test',start:q.start,end:q.end};
 let saved=await action(owner,{action:'saveQuiz',quiz:newQuiz});const qid=saved.result.quizId;
 let started=await action(student,{action:'start',quizId:qid});const aid2=started.result.attemptId;
 for(let i=0;i<q.questions.length;i++)await action(student,{action:'answer',attemptId:aid2,index:i,value:q.questions[i].correct});
 await action(student,{action:'submit',attemptId:aid2});
 const ordered=await data(await post('/api/action',{action:'order',attemptId:aid2,method:'FPX Online Banking',delivery:{name:'Test',phone:'0120000000',address1:'Test street',school:'Example School'},certificate:true},student,base,sandbox));const oid2=ordered.result.orderId;
 assert.equal(ordered.result.paymentUrl,bill.url);assert.equal(ordered.state.orders.find(o=>o.id===oid2).certificateFee,500);assert.equal(bill.amount,q.price+q.shipping+500);assert.equal(ordered.state.orders.find(o=>o.id===oid2).mode,'Billplz sandbox');
 assert.equal((await post('/api/action',{action:'simulatePayment',orderId:oid2,outcome:'success'},student,base,sandbox)).status,400);
 let r=await req('/api/billplz/callback',{method:'POST',body:'id=mock-bill&x_signature='+'0'.repeat(64)},sandbox);assert.equal(r.status,403);
 bill.paid=true;bill.paid_amount=bill.amount;
 const pairs=new URLSearchParams({id:bill.id,paid:'true',amount:String(bill.amount),paid_amount:String(bill.paid_amount),collection_id:bill.collection_id});
 const input=[...pairs].map(([k,v])=>k+v).sort((a,b)=>a.toLowerCase().localeCompare(b.toLowerCase())).join('|');
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(sandbox.BILLPLZ_X_SIGNATURE_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 pairs.set('x_signature',Buffer.from(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(input))).toString('hex'));
 r=await req('/api/billplz/callback',{method:'POST',body:pairs},sandbox);assert.equal(r.status,200,await r.text());
 own=await data(await get('/api/state?mode=student',student));assert.equal(own.orders.find(o=>o.id===oid2).payment,'Paid');
 assert.equal((await req('/api/billplz/callback',{method:'POST',body:pairs},sandbox)).status,200);
 console.log('PASS: configured sandbox request payload, hosted checkout URL, simulation blocked for gateway orders, signed callback, payment reconciliation, callback replay.');
}finally{globalThis.fetch=origFetch}

// Render frontend HTML in an isolated JS context (no browser dependencies).
import vm from 'node:vm';
const appNode={innerHTML:''};
const stub={document:{querySelector:s=>s==='#app'?appNode:null,addEventListener(){}},window:{addEventListener(){}},location:{hash:'#public/home',pathname:'/',search:''},URLSearchParams,Intl,Date,console,structuredClone,crypto,clearInterval(){},setInterval(){return 0},setTimeout(){return 0},clearTimeout(){}};
const ctx=vm.createContext(stub);
let source=fs.readFileSync('worker/app.js','utf8');source=source.slice(0,source.indexOf('window.addEventListener(\'hashchange\''));
vm.runInContext(source,ctx);
let catalogData=await data(await get('/api/catalog')), studentData=await data(await get('/api/state?mode=student',student)),adminData=await data(await get('/api/state?mode=admin',owner));
ctx.testPublic=catalogData;ctx.testStudent=studentData;ctx.testAdmin=adminData;
vm.runInContext('publicData=testPublic',ctx);
for(const page of ['home','quizzes','news','about','contact','login','register']){stub.location.hash='#public/'+page;vm.runInContext('renderPublic()',ctx);assert(appNode.innerHTML.length>500,page)}
vm.runInContext("renderAuth('admin','')",ctx);assert(appNode.innerHTML.includes('Owner login'));
vm.runInContext('state=testStudent',ctx);
for(const page of ['dashboard','quizzes','history','orders','account','result/'+aid,'checkout/'+aid,'order/'+oid]){stub.location.hash='#student/'+page;vm.runInContext('render()',ctx);assert(appNode.innerHTML.length>500,page)}
vm.runInContext('state=testAdmin',ctx);
for(const page of ['overview','quizzes','edit/new','students','student/'+studentData.student.id,'orders','order/'+oid,'settings','shipping','enquiries','emails']){stub.location.hash='#admin/'+page;vm.runInContext('render()',ctx);assert(appNode.innerHTML.length>500,page)}
console.log('PASS: frontend markup generation for 25 public, student and admin views.');

// v5: the supplied quiz is installed, grading uses server-side answers, policies applied to API/PDF.
const sourceQuiz=adminData.quizzes.find(q=>q.id==='kenegaraan-primary');
assert.equal(sourceQuiz.questions.length,50);
const publicQuiz=catalogData.quizzes.find(q=>q.id===sourceQuiz.id);
assert(publicQuiz&&publicQuiz.questionCount===50&&!('end' in publicQuiz)&&!('questions' in publicQuiz));
assert(!catalogData.quizzes.some(q=>q.published===false));
const c50=await logged('/api/auth/register',{name:'Kenegaraan Student',email:'kenegaraan@example.test',password:'testpass123'});
const configuredQuiz={...sourceQuiz,pointsPerCorrect:2,allowDownload:true,resultMode:'summary',published:true};
await action(owner,{action:'saveQuiz',quiz:configuredQuiz});
let started=await action(c50,{action:'start',quizId:configuredQuiz.id});const fullAid=started.result.attemptId;
for(let i=0;i<50;i++)await action(c50,{action:'answer',attemptId:fullAid,index:i,value:i<37?configuredQuiz.questions[i].correct:(configuredQuiz.questions[i].correct+1)%4});
const result50=await action(c50,{action:'submit',attemptId:fullAid});
let rec=result50.state.attempts.find(a=>a.id===fullAid);
assert.equal(rec.score,37);assert.equal(rec.points,74);assert.equal(rec.maxPoints,100);
assert.equal(rec.resultMode,'summary');assert(rec.questions.every(q=>!('correct' in q)));assert(!('end' in result50.state.quizzes.find(q=>q.id===sourceQuiz.id)));
const resultPDF=await get('/api/result?id='+fullAid,c50);assert.equal(resultPDF.status,200);
const pdfRaw=await resultPDF.text();const pdfText=[...pdfRaw.matchAll(/<([0-9a-f]+)> Tj/gi)].map(x=>Buffer.from(x[1],'hex').toString('latin1')).join('\n');
assert(pdfText.includes('Total marks: 74 / 100'));assert(pdfText.includes('Correct responses: 37 / 50'));assert(!pdfText.includes('Correct answer:'));
await action(owner,{action:'saveQuiz',quiz:{...configuredQuiz,allowDownload:false}});
assert.equal((await get('/api/result?id='+fullAid,c50)).status,403);
await action(owner,{action:'saveQuiz',quiz:{...configuredQuiz,resultMode:'full'}});
rec=(await data(await get('/api/state?mode=student',c50))).attempts.find(a=>a.id===fullAid);assert(rec.questions.every(q=>'correct' in q));
await action(owner,{action:'saveQuiz',quiz:{...configuredQuiz,resultMode:'summary',end:configuredQuiz.start}});
assert(!(await data(await get('/api/catalog'))).quizzes.some(q=>q.id===configuredQuiz.id));
assert.equal((await post('/api/action',{action:'start',quizId:configuredQuiz.id},other)).status,400);
assert.equal((await get('/api/result?id='+fullAid,c50)).status,200);
await action(owner,{action:'saveQuiz',quiz:{...configuredQuiz,published:false}});
assert(!(await data(await get('/api/catalog'))).quizzes.some(q=>q.id===configuredQuiz.id));
assert.equal((await post('/api/action',{action:'start',quizId:configuredQuiz.id},other)).status,400);
assert.equal((await post('/api/action',{action:'saveQuiz',quiz:{...configuredQuiz,questions:[{...configuredQuiz.questions[0],correct:null}]}},owner)).status,400);
await action(owner,{action:'saveQuiz',quiz:configuredQuiz});
const hero=await get('/assets/learning-hero.webp');assert.equal(hero.status,200);assert.equal(hero.headers.get('content-type'),'image/webp');assert((await hero.arrayBuffer()).byteLength>10000);
ctx.testResult50=await data(await get('/api/state?mode=student',c50));
vm.runInContext('state=testResult50',ctx);stub.location.hash='#student/result/'+fullAid;vm.runInContext('render()',ctx);
assert(appNode.innerHTML.includes('Total marks'));assert(appNode.innerHTML.includes('Correct responses'));assert(!appNode.innerHTML.includes('Correct answer'));assert(!appNode.innerHTML.includes('Review your answers'));assert(!/\bdemo\b/i.test(appNode.innerHTML.replace(/<[^>]+>/g,'')));
console.log('PASS: supplied 50-question quiz, 74/100 weighted score and 37/50 correct, no answer-key leakage through API/PDF, result visibility and PDF settings, draft and end-date privacy, existing history, image delivery.');
const legacyDb=localDatabase(':memory:');
const legacyState={students:[{id:'keep',name:'Existing Student',email:'old@example.test',provider:'Email'}],quizzes:[{...q,id:'existing-quiz'}],attempts:[],orders:[],outbox:[],accounts:[]};
await legacyDb.prepare('INSERT OR IGNORE INTO portal_state(owner,state,revision,updated_at) VALUES(?,?,0,?)').bind('private-demo',JSON.stringify(legacyState),new Date().toISOString()).run();
const legacyEnv={...env,DB:legacyDb};
const migrated=await data(await req('/api/catalog',{},legacyEnv));assert(migrated.quizzes.some(q=>q.id==='existing-quiz'));assert.equal(migrated.quizzes.filter(q=>q.id==='kenegaraan-primary').length,1);
const migrated2=await data(await req('/api/catalog',{},legacyEnv));assert.equal(migrated2.quizzes.filter(q=>q.id==='kenegaraan-primary').length,1);
const dbRecord=await legacyDb.prepare('SELECT state,revision FROM portal_state WHERE owner=?').bind('private-demo').first();
assert.equal(JSON.parse(dbRecord.state).students[0].name,'Existing Student');assert.equal(dbRecord.revision,1);
console.log('PASS: existing database migration preserves prior quizzes/student records and imports the supplied quiz only once.');

// V6: independently managed public content, draft protection and owner workflow.
const articleCatalog=await data(await get('/api/catalog'));
assert.equal(articleCatalog.articles.length,3);
const family=await get('/assets/family-learning.webp');assert.equal(family.status,200);assert.equal(family.headers.get('content-type'),'image/webp');assert((await family.arrayBuffer()).byteLength>10000);
const article={title:'Owner announcement',category:'Announcements',excerpt:'An actual owner-editable article',body:'A separate article.\n\nSecond paragraph.',published:false};
assert.equal((await post('/api/action',{action:'saveArticle',article},student)).status,403);
const draft=await action(owner,{action:'saveArticle',article});const articleId=draft.result.articleId;
assert(!((await data(await get('/api/catalog'))).articles.some(a=>a.id===articleId)));
await action(owner,{action:'saveArticle',article:{...article,id:articleId,published:true}});
assert((await data(await get('/api/catalog'))).articles.some(a=>a.id===articleId&&a.body===article.body));
await action(owner,{action:'saveArticle',article:{...article,id:articleId,published:false}});
assert(!((await data(await get('/api/catalog'))).articles.some(a=>a.id===articleId)));
await action(owner,{action:'deleteArticle',articleId});
assert(!(await data(await get('/api/state?mode=admin',owner))).articles.some(a=>a.id===articleId));
const dup=await action(owner,{action:'duplicateQuiz',quizId:q.id});
assert.equal(dup.state.quizzes.find(x=>x.id===dup.result.quizId).published,false);
assert.equal(dup.state.quizzes.find(x=>x.id===dup.result.quizId).questions.length,q.questions.length);
assert(!dup.state.attempts.some(a=>a.quizId===dup.result.quizId));
assert(!((await data(await get('/api/catalog'))).quizzes.some(q=>q.id===dup.result.quizId)));
assert.equal((await post('/api/action',{action:'duplicateQuiz',quizId:q.id},student)).status,403);
const enquiry=await data(await post('/api/contact',{name:'Parent',email:'parent@example.test',topic:'Quizzes & results',message:'Question about results'}));
const enquiryId=(await data(await get('/api/state?mode=admin',owner))).enquiries.find(x=>x.name==='Parent').id;
assert.equal((await post('/api/action',{action:'reviewEnquiry',enquiryId,reviewed:true},student)).status,403);
assert((await action(owner,{action:'reviewEnquiry',enquiryId,reviewed:true})).state.enquiries.find(x=>x.id===enquiryId).reviewed);
assert(!(await action(owner,{action:'reviewEnquiry',enquiryId,reviewed:false})).state.enquiries.find(x=>x.id===enquiryId).reviewed);
ctx.testPublic=await data(await get('/api/catalog'));vm.runInContext('publicData=testPublic;filter="All";search="";subjectFilter="All"',ctx);
for(const page of ['about','how-it-works','news','contact','article/first-challenge']){stub.location.hash='#public/'+page;vm.runInContext('renderPublic()',ctx);assert(!appNode.innerHTML.includes('class="public-quiz"'),page);assert(appNode.innerHTML.length>1500,page);}
stub.location.hash='#public/quiz-detail/math';vm.runInContext('renderPublic()',ctx);assert(appNode.innerHTML.includes('Log in to participate')&&appNode.innerHTML.includes('Challenge information'));assert(!appNode.innerHTML.includes('Correct answer:'));
stub.location.hash='#public/how-it-works';vm.runInContext('renderPublic()',ctx);assert(appNode.innerHTML.includes('Frequently asked questions')&&appNode.innerHTML.includes('<details>'));
ctx.testAdmin=await data(await get('/api/state?mode=admin',owner));vm.runInContext('state=testAdmin;filter="All";search=""',ctx);
for(const page of ['overview','results','news','article-edit/new','article-edit/first-challenge','enquiries']){stub.location.hash='#admin/'+page;vm.runInContext('render()',ctx);assert(appNode.innerHTML.length>1500,page);}
vm.runInContext('filter="Completed";reportQuiz="math";search="Test learner"',ctx);assert.equal(vm.runInContext('resultRows().length',ctx),1);
vm.runInContext('reportFrom="2099-01-01"',ctx);assert.equal(vm.runInContext('resultRows().length',ctx),0);
assert.equal(JSON.parse((await legacyDb.prepare('SELECT state,revision FROM portal_state WHERE owner=?').bind('private-demo').first()).state).version,6);
const v5Db=localDatabase(':memory:'),v5={...legacyState,version:5,quizzes:[{...q,id:'retained-only'}]};
await v5Db.prepare('INSERT OR IGNORE INTO portal_state(owner,state,revision,updated_at) VALUES(?,?,0,?)').bind('private-demo',JSON.stringify(v5),new Date().toISOString()).run();
const v5Catalog=await data(await req('/api/catalog',{}, {...env,DB:v5Db}));assert.equal(v5Catalog.articles.length,3);assert(!v5Catalog.quizzes.some(q=>q.id==='kenegaraan-primary'));assert(v5Catalog.quizzes.some(q=>q.id==='retained-only'));
console.log('PASS: V6 public content separation, news draft/publish/delete and role restriction, enquiry review, draft quiz duplication, quiz detail, filtered results, V5-to-V6 preservation and new image.');

// V7: an owner and student can use the same browser without replacing either session.
const testJar=new Map();
const cookieHeader=()=>[...testJar].map(([name,value])=>name+'='+value).join('; ');
function acceptCookies(response){
 const lines=response.headers.getSetCookie();
 for(const line of lines){
  const [name,...rest]=line.split(';')[0].split('=');
  if(/Max-Age=0(?:;|$)/i.test(line))testJar.delete(name);
  else testJar.set(name,rest.join('='));
 }
 return response;
}
await data(acceptCookies(await post('/api/auth/admin',{code:secret},cookieHeader())));
assert(testJar.has('sq_owner_session_v7'));assert(!testJar.has('sq_student_session_v7'));
const ownerOnlyCatalog=await data(await get('/api/catalog',cookieHeader()));
assert.equal(ownerOnlyCatalog.session,null);
assert.equal((await data(await get('/api/catalog?mode=admin',cookieHeader()))).session.role,'admin');
ctx.testOwnerPublic=ownerOnlyCatalog;vm.runInContext('publicData=testOwnerPublic;filter="All";search=""',ctx);
stub.location.hash='#public/home';vm.runInContext('renderPublic()',ctx);
assert(appNode.innerHTML.includes('>Log in<')&&appNode.innerHTML.includes('>Register<')&&!appNode.innerHTML.includes('>Owner dashboard<'));
stub.location.hash='#public/register';vm.runInContext('renderPublic()',ctx);
assert(appNode.innerHTML.includes('Create your account')&&appNode.innerHTML.includes('name="email"'));
const newAccount={name:'Same browser learner',email:'dual-session@example.test',password:'new-password-52'};
const savedOwnerCookie=testJar.get('sq_owner_session_v7');
await data(acceptCookies(await post('/api/auth/register',newAccount,cookieHeader())));
assert(testJar.has('sq_student_session_v7'));assert.equal(testJar.get('sq_owner_session_v7'),savedOwnerCookie);
assert.equal((await data(await get('/api/catalog',cookieHeader()))).session.role,'student');
assert.equal((await data(await get('/api/catalog?mode=admin',cookieHeader()))).session.role,'admin');
const dualStudent=await data(await get('/api/state?mode=student',cookieHeader()));
assert.equal(dualStudent.student.email,newAccount.email);assert(!dualStudent.students);
const dualOwner=await data(await get('/api/state?mode=admin',cookieHeader()));
assert(dualOwner.students.some(p=>p.email===newAccount.email));assert(!dualOwner.accounts);
assert.equal((await post('/api/auth/register',newAccount,cookieHeader())).status,409);
assert.equal((await post('/api/action?mode=student',{action:'saveArticle',article:{}},cookieHeader())).status,403);
assert.equal((await post('/api/action?mode=admin',{action:'start',quizId:'math'},cookieHeader())).status,403);
assert.equal((await post('/api/action',{action:'start',quizId:'math'},cookieHeader())).status,400);
const dualStart=await data(await post('/api/action?mode=student',{action:'start',quizId:'math',mode:'student'},cookieHeader()));
assert.equal(dualStart.state.student.email,newAccount.email);
const dualCopy=await data(await post('/api/action?mode=admin',{action:'duplicateQuiz',quizId:'math',mode:'admin'},cookieHeader()));
assert(dualCopy.state.quizzes.some(q=>q.id===dualCopy.result.quizId&&q.published===false));
ctx.testDualPublic=await data(await get('/api/catalog',cookieHeader()));vm.runInContext('publicData=testDualPublic',ctx);
stub.location.hash='#public/home';vm.runInContext('renderPublic()',ctx);assert(appNode.innerHTML.includes('>My account<')&&!appNode.innerHTML.includes('>Owner dashboard<'));
await data(acceptCookies(await post('/api/auth/logout',{mode:'student'},cookieHeader())));
assert(!testJar.has('sq_student_session_v7')&&testJar.has('sq_owner_session_v7'));
assert.equal((await data(await get('/api/catalog',cookieHeader()))).session,null);
assert.equal((await get('/api/state?mode=admin',cookieHeader())).status,200);
await data(acceptCookies(await post('/api/auth/login',{email:newAccount.email,password:newAccount.password},cookieHeader())));
const savedStudentCookie=testJar.get('sq_student_session_v7');
await data(acceptCookies(await post('/api/auth/logout',{mode:'admin'},cookieHeader())));
assert(!testJar.has('sq_owner_session_v7')&&testJar.get('sq_student_session_v7')===savedStudentCookie);
assert.equal((await get('/api/state?mode=admin',cookieHeader())).status,403);
assert.equal((await get('/api/state?mode=student',cookieHeader())).status,200);
// Copying a valid token to the other role's cookie name cannot escalate privileges.
assert.equal((await get('/api/state?mode=admin','sq_owner_session_v7='+savedStudentCookie)).status,401);
assert.equal((await get('/api/state?mode=student','sq_session_v4='+savedStudentCookie)).status,401);
console.log('PASS: V7 independent role cookies, owner-only public navigation, fresh student registration in the same browser, role-scoped actions, independent sign-out and sign-in, and role-token isolation.');
