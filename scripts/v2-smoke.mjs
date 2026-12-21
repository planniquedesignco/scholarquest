import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {localDatabase} from './local-db.mjs';
import worker from '../public/_worker.js';
const env={DB:localDatabase(':memory:'),DEMO_ACCESS_CODE:'test-v2-owner-password'};
const base='https://test.example';
async function req(path,body,cookie=''){return worker.fetch(new Request(base+path,{method:body?'POST':'GET',headers:{cookie,origin:base,'content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);}
const auth=await req('/api/auth/admin',{code:env.DEMO_ACCESS_CODE});assert.equal(auth.status,200);const cookie=auth.headers.get('set-cookie').split(';')[0];
const action=b=>req('/api/action',b,cookie);
let admin=await (await req('/api/state?mode=admin',null,cookie)).json();
const q=admin.quizzes.find(q=>q.id==='kenegaraan-primary');
const papers=['Sekolah Rendah','Sekolah Menengah'].map((schoolCategory,i)=>({...q,id:'new',schoolCategory,title:'Ujian V2 '+schoolCategory,competitionName:'Ujian V2',questions:[{text:'Soalan '+i,options:['A','B'],correct:i}],published:true}));
let r=await action({action:'saveCompetition',group:'v2-test',papers});assert.equal(r.status,200,await r.clone().text());let result=await r.json();assert.equal(result.result.quizIds.length,2);assert.notEqual(result.result.quizIds[0],result.result.quizIds[1]);assert.equal(result.state.quizzes.filter(x=>x.competitionGroup==='v2-test').length,2);
r=await action({action:'saveCompetition',group:'should-not-save',papers:[papers[0],{...papers[1],questions:[]}]});assert.equal(r.status,400);
r=await action({action:'saveCompetition',group:'v3-incomplete',papers:[{...papers[0],competitionName:'Incomplete draft',published:false,questions:[{text:'',options:['',''],correct:null}]}]});assert.equal(r.status,200,await r.clone().text());const draftId=(await r.json()).result.quizIds[0];
r=await action({action:'saveCompetition',group:'v3-incomplete',papers:[{...papers[0],id:draftId,published:true,questions:[{text:'',options:['',''],correct:null}]}]});assert.equal(r.status,400);
admin=await (await req('/api/state?mode=admin',null,cookie)).json();assert(!admin.quizzes.some(x=>x.competitionGroup==='should-not-save'));
const catalog=await (await req('/api/catalog')).json();assert.equal(catalog.competitions.filter(x=>x.competitionGroup==='v2-test').length,2);
const node={innerHTML:''};const stub={document:{querySelector:s=>s==='#app'?node:null,addEventListener(){}},window:{addEventListener(){}},location:{hash:'#public/home',pathname:'/',search:''},URLSearchParams,Intl,Date,console,structuredClone,crypto,clearInterval(){},setInterval(){return 0},setTimeout(){return 0},clearTimeout(){}};
const ctx=vm.createContext(stub);let src=fs.readFileSync('worker/app.js','utf8');src=src.slice(0,src.indexOf("window.addEventListener('hashchange'"));vm.runInContext(src,ctx);ctx.catalog=catalog;ctx.admin=admin;vm.runInContext('publicData=catalog;state=admin',ctx);
for(const page of ['home','quizzes','about','how-it-works','news','contact','login','register','quiz-detail/kenegaraan-primary']){stub.location.pathname='/';stub.location.hash='#public/'+page;vm.runInContext('renderPublic()',ctx);assert(node.innerHTML.length>500,page);}
stub.location.pathname='/admin';stub.location.hash='#admin/edit/new';
vm.runInContext('render()',ctx);assert(node.innerHTML.includes('Create competition'));
vm.runInContext("wizard.papers['Sekolah Menengah']=wizardNew('Sekolah Menengah');wizard.step=2;render()",ctx);assert(node.innerHTML.includes('Secondary School')&&node.innerHTML.includes('quiz-import'));
for(let step=1;step<=3;step++){vm.runInContext('wizard.step='+step+';render()',ctx);assert(node.innerHTML.length>500);}
// Verify shared schedule, independent overrides and a single card per grouped competition.
vm.runInContext("wizard.step=1;wizard.separate=false;editor=wizard.papers['Sekolah Rendah'];editor.minutes=95;wizardSync()",ctx);
assert.equal(vm.runInContext("wizard.papers['Sekolah Menengah'].minutes",ctx),95);
vm.runInContext("wizard.separate=true;editor.minutes=90;wizardSync()",ctx);
assert.equal(vm.runInContext("wizard.papers['Sekolah Menengah'].minutes",ctx),95);
stub.location.hash='#admin/quizzes';vm.runInContext('render()',ctx);assert.equal((node.innerHTML.match(/<h2>Ujian V2<\/h2>/g)||[]).length,1);
const old=admin.quizzes.find(q=>!q.schoolCategory||q.schoolCategory==='Both');
if(old){stub.location.hash='#admin/edit/'+old.id;vm.runInContext('render()',ctx);assert(node.innerHTML.includes('Step 1 of 3')&&node.innerHTML.includes('General / all schools'));}
for(const page of ['reports','shipments','quizzes','orders','students','settings','emails']){stub.location.hash='#admin/'+page;vm.runInContext('render()',ctx);assert(node.innerHTML.length>500,page);}
console.log('PASS: atomic two-category creation, distinct question papers, failed save rollback, public catalogue, three-step editor, shared and independent schedules, grouped competition list, reporting and shipping HTML rendering.');
