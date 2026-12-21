const now=()=>new Date().toISOString();
const dateOffset=(n)=>{let d=new Date(Date.now()+n*86400000+8*3600000);return d.toISOString().slice(0,10)};
const id=()=>crypto.randomUUID().slice(0,12);
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
const fail=(m,status=400)=>{throw Object.assign(new Error(m),{status})};
const q=(text,options,correct)=>({id:id(),text,options,correct});
function suppliedQuiz(){return{id:'kenegaraan-primary',subject:'Kenegaraan',title:'Kuiz Kenegaraan Online – Sekolah Rendah',description:'Uji pengetahuan tentang Rukun Negara, Jalur Gemilang, sejarah dan identiti Malaysia.',theme:'blue',icon:'globe',start:dateOffset(-1),end:dateOffset(30),minutes:120,price:2500,certificatePrice:500,shipping:800,questions:structuredClone(KENEGARAAN),published:true,resultMode:'summary',pointsPerCorrect:1,allowDownload:true}}
const articleCategories=['Announcements','Learning guides','Parent resources'];
const enquiryTopics=['General enquiry','Registration & account','Quizzes & results','Medal orders & delivery'];
function starterArticles(){return [
 {id:'first-challenge',category:'Learning guides',title:'Getting ready for your first challenge',excerpt:'A few simple ways to prepare, stay focused and enjoy your next academic challenge.',body:'Choose a subject that interests you and read its quiz information before you begin. Find a quiet spot, have a comfortable seat and make sure your internet connection is stable.\n\nRead each question carefully. You can move between questions and review your selections before submitting. Your answers are saved as you go.\n\nWhen you finish, visit your quiz history to see your results. Make a note of what you would like to practise next.',published:true,publishedAt:now(),updated:now()},
 {id:'understanding-results',category:'Learning guides',title:'Understanding your quiz results',excerpt:'Learn what your marks, correct responses and completion record tell you about your progress.',body:'After submitting a quiz, you can see your total marks and number of correct responses. Marks may be weighted differently depending on the challenge.\n\nIf the organiser enables downloads, you can save your result as a PDF from your account. Some quizzes allow detailed answer review; others provide a score summary only.\n\nYour result is a record of your own learning. Take time to reflect, then explore another subject when you are ready.',published:true,publishedAt:now(),updated:now()},
 {id:'parent-guide',category:'Parent resources',title:'Supporting independent learning at home',excerpt:'Helpful ways for parents and guardians to encourage confidence and curiosity.',body:'Let your child select a subject they are interested in and set aside a calm time for learning. Encourage them to attempt the questions independently rather than providing answers.\n\nCelebrate effort and progress, not only the final score. Talk about a new fact they discovered or a problem they enjoyed solving.\n\nA medal or certificate purchase is optional. You can support your child by reviewing their quiz history together and helping them keep their login details secure.',published:true,publishedAt:now(),updated:now()}
]}
function publishedArticles(s){return (s.articles||[]).filter(a=>a.published).sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt))}
const articleExtensions={
 'first-challenge':'\n\n### Before the challenge\nStart by choosing a subject that matches your interests and available time. Prepare a quiet place with a charged device and a reliable connection. Read the challenge information, including the number of questions and the time limit. A familiar subject is a good starting point, but choosing something new can be a rewarding way to discover another interest.\n\n### While answering\nTake one question at a time. Read the entire question and each available option before making a selection. If a question feels difficult, leave it temporarily and return using the question navigator. Check your progress regularly rather than rushing. You may leave and return before your deadline. The timer continues while you are away.\n\n### Reflect on your progress\nAfter submitting, look at the overall marks and correct-response count. Think about what you understood confidently and what you might like to practise next. Keep a record of completed challenges in your account. A medal is an optional way to celebrate, not a requirement for learning. Set a small goal for your next challenge, such as reading every question carefully or exploring a different subject.',
 'understanding-results':'\n\n### What the different numbers mean\nThe correct-response count shows how many questions you answered correctly out of the total. Marks are calculated using the challenge’s configured points per correct response, so a challenge with two marks per correct answer may have a different maximum from another with the same number of questions. The percentage expresses the proportion of correct responses. These measures help you reflect on your own work; they are not a comparison with other students.\n\n### Keep a learning record\nYour quiz history holds your completed challenges. Where downloads are enabled, save a result PDF for your own records or share it with a parent or teacher. The organiser decides whether individual answers can be reviewed. Even when only a score summary is available, you can consider the topics that felt unfamiliar and revisit those areas independently.\n\n### Plan the next step\nCelebrate completing the challenge, regardless of the score. Try writing down one topic you enjoyed and one concept you would like to understand better. Choose a suitable learning resource or an open challenge when you are ready. Learning is built through consistent effort, not one single result.',
 'parent-guide':'\n\n### Create the right learning environment\nFind a quiet, comfortable place for your child to work. Let them choose a subject that interests them and agree on a reasonable time to participate. Before beginning, explain how to navigate between questions and where saved results can be found. Encourage breaks when needed rather than treating the challenge as a race.\n\n### Encourage independence\nWhen your child encounters a difficult question, resist the temptation to supply the answer. Encourage them to read it again, consider the choices and decide independently. After the challenge, ask open questions such as what surprised them, what they enjoyed or what they would like to explore further. These conversations help build confidence beyond the score.\n\n### Support healthy study habits\nReview quiz history together when your child wants to share it. Notice progress over time and acknowledge the effort involved in completing a challenge. Keep account details private, and help with contact or delivery information only if an optional keepsake is ordered.\n\n### Celebrate effort\nA meaningful achievement can be as simple as trying a new subject or returning to a challenge after a break. A medal or certificate is an optional keepsake. The most important part of the experience is curiosity, practice and confidence in independent learning.'
};
function upgrade(s){let changed=false;if(!(s.version>=5)){s.quizzes=s.quizzes||[];if(!s.quizzes.some(q=>q.id==='kenegaraan-primary'))s.quizzes.unshift(suppliedQuiz());
 // Keep all existing records. Normalize only old bundled labels, not operator-entered data.
 for(const p of s.students||[])if(p.provider==='Demo email'||p.provider==='Demo Google')p.provider=p.provider==='Demo email'?'Email':'Google';
 for(const o of s.orders||[]){if(['SQ-DEMO01','SQ-DEMO02'].includes(o.id)){const old=o.id;o.id=old.replace('DEMO','SAMPLE');for(const n of s.outbox||[])if(n.orderId===old){n.orderId=o.id;n.subject=String(n.subject).replace(old,o.id);n.body=String(n.body).replace(old,o.id)}}if(o.tracking==='DEMO12345')o.tracking='SAMPLE12345'}
 s.version=5;changed=true;}
 if(!(s.version>=6)){s.articles=s.articles||starterArticles();s.version=6;changed=true;}
 if(!(s.version>=8)){
   s.subjects=[...new Set((s.quizzes||[]).map(q=>q.subject).filter(Boolean))].sort();
   const originals=starterArticles();for(const a of s.articles||[]){const old=originals.find(x=>x.id===a.id);if(old&&a.body===old.body)a.body+=articleExtensions[a.id]||'';}
   for(const a of s.attempts||[]){if(!a.completed){a.elapsedMs=Number.isFinite(a.elapsedMs)?a.elapsedMs:0;a.activeSince=null;}}
   s.version=8;changed=true;
 }
 if(!(s.version>=9)){
  s.enrolments=s.enrolments||[];s.shipmentBatches=s.shipmentBatches||[];
  for(const quiz of s.quizzes){quiz.startTime=quiz.startTime||'00:00';quiz.endTime=quiz.endTime||'23:59';if(quiz.id==='kenegaraan-primary'){quiz.minutes=120;quiz.competitionEnabled=true;quiz.schoolCategory='Sekolah Rendah';quiz.competitionGroup='kenegaraan';quiz.poster='asset:poster';quiz.certificateImage='asset:certificate';}}
  // Existing unfinished attempts receive their remaining original duration from migration time.
  for(const a of s.attempts){if(!a.completed&&!a.withdrawn&&!a.deadlineAt){const q=s.quizzes.find(q=>q.id===a.quizId);const remaining=Math.max(0,(q?.minutes||30)*60000-(a.elapsedMs||0));a.deadlineAt=new Date(Math.min(Date.now()+remaining,q?endAt(q):Infinity)).toISOString();a.timedStart=new Date(Date.now()-(a.elapsedMs||0)).toISOString();a.activeSince=null;}}
  s.version=9;changed=true;
 }
 if(!(s.version>=10)){
  s.enrolments=s.enrolments||[];s.shipmentBatches=s.shipmentBatches||[];
  for(const q of s.quizzes){q.competitionGroup=q.competitionGroup||q.competition||q.id;if(q.id==='kenegaraan-primary'){q.competitionGroup='kenegaraan';q.competitionName=q.competitionName||'Kuiz Kenegaraan dan Patriotisme';q.schoolCategory='Sekolah Rendah';q.minutes=120;q.competitionEnabled=true;q.poster=q.poster||'asset:poster';q.certificateImage=q.certificateImage||'asset:certificate';}q.announcements=q.announcements??q.notices??'';}
  for(const a of s.attempts){if(!a.completed&&!a.withdrawn&&!a.deadlineAt){const q=s.quizzes.find(q=>q.id===a.quizId);const remaining=Math.max(0,(q?.minutes||30)*60000-(a.elapsedMs||0));a.deadlineAt=a.deadline||new Date(Math.min(Date.now()+remaining,q?endAt(q):Infinity)).toISOString();a.timedStart=a.deadline?a.started:new Date(Date.now()-(a.elapsedMs||0)).toISOString();}}
  s.version=10;changed=true;
 }
 if(!(s.version>=11)){
 const originals=starterArticles(), translated={"first-challenge": ["Persediaan untuk pertandingan pertama", "Cara mudah membuat persediaan, kekal fokus dan menikmati pertandingan akademik.", "Pilih subjek yang diminati dan baca maklumat pertandingan sebelum bermula. Sediakan tempat yang tenang, tempat duduk yang selesa dan sambungan internet yang stabil.\n\nBaca setiap soalan dengan teliti. Anda boleh bergerak antara soalan dan menyemak pilihan sebelum menghantar. Jawapan disimpan secara automatik.\n\nSelepas selesai, buka sejarah kuiz untuk melihat keputusan dan catat perkara yang ingin dilatih seterusnya.\n\n### Sebelum pertandingan\nSediakan peranti yang dicas. Semak bilangan soalan dan had masa. Pilih subjek yang sesuai dengan minat dan masa yang tersedia.\n\n### Semasa menjawab\nJawab satu soalan pada satu masa. Baca semua pilihan. Jika soalan sukar, kembali kepadanya melalui navigasi soalan. Masa terus berjalan walaupun anda meninggalkan halaman.\n\n### Semak kemajuan\nLihat jumlah markah dan bilangan jawapan betul. Kenal pasti perkara yang ingin dipelajari seterusnya. Pingat merupakan pilihan, bukan syarat pembelajaran."], "understanding-results": ["Memahami keputusan kuiz", "Ketahui maksud markah, bilangan jawapan betul dan rekod penyelesaian.", "Selepas menghantar kuiz, anda boleh melihat jumlah markah dan bilangan jawapan betul. Markah mungkin berbeza mengikut tetapan pertandingan.\n\nJika penganjur membenarkan muat turun, simpan keputusan PDF daripada akaun. Sesetengah kuiz membenarkan semakan jawapan terperinci, manakala yang lain hanya memaparkan ringkasan.\n\n### Maksud angka keputusan\nBilangan jawapan betul menunjukkan jumlah soalan yang dijawab dengan betul. Markah dikira menggunakan markah bagi setiap jawapan betul. Peratus menunjukkan bahagian jawapan yang betul. Gunakan keputusan untuk memahami pembelajaran sendiri, bukan membandingkan diri dengan pelajar lain.\n\n### Simpan rekod pembelajaran\nSejarah kuiz menyimpan pertandingan yang telah selesai. Jika dibenarkan, muat turun PDF untuk rekod sendiri atau dikongsi bersama ibu bapa dan guru.\n\n### Rancang langkah seterusnya\nRaikan usaha menamatkan pertandingan. Catat satu topik yang disukai dan satu konsep yang ingin difahami dengan lebih baik."], "parent-guide": ["Menyokong pembelajaran berdikari di rumah", "Panduan untuk ibu bapa dan penjaga dalam membina keyakinan dan minat belajar.", "Benarkan anak memilih subjek yang diminati dan menyediakan masa yang tenang untuk belajar. Galakkan mereka menjawab secara berdikari.\n\nRaikan usaha dan kemajuan, bukan hanya markah akhir. Bincangkan pengetahuan baharu yang diperoleh. Pembelian pingat atau sijil adalah pilihan.\n\n### Persekitaran pembelajaran yang sesuai\nSediakan tempat belajar yang selesa. Terangkan cara bergerak antara soalan serta tempat melihat keputusan. Pastikan anak memahami had masa kuiz.\n\n### Galakkan pemikiran berdikari\nApabila anak menghadapi soalan sukar, galakkan mereka membaca semula dan mempertimbangkan pilihan sendiri. Selepas pertandingan, tanyakan perkara yang dipelajari atau ingin diterokai.\n\n### Sokong tabiat belajar yang sihat\nSemak sejarah kuiz bersama dengan kebenaran anak. Hargai usaha dan jaga keselamatan butiran akaun. Bantu dengan alamat penghantaran hanya jika membuat pesanan fizikal.\n\n### Raikan usaha\nPencapaian boleh bermula dengan mencuba subjek baharu. Pingat dan sijil ialah kenangan pilihan. Perkara terpenting adalah minat, latihan dan keyakinan untuk belajar."]};
 for(const a of s.articles||[]){const o=originals.find(x=>x.id===a.id),m=translated[a.id];if(o&&m&&a.title===o.title&&a.excerpt===o.excerpt&&(a.body===o.body||a.body===o.body+(articleExtensions[a.id]||''))){[a.title,a.excerpt,a.body]=m;}}
 s.version=11;changed=true;
 }
 if(!(s.version>=12)){
 const originals=starterArticles(),translated={"first-challenge": ["Persediaan untuk pertandingan pertama", "Cara mudah membuat persediaan, kekal fokus dan menikmati pertandingan akademik.", "Pilih subjek yang diminati dan baca maklumat pertandingan sebelum bermula. Sediakan tempat yang tenang, tempat duduk yang selesa dan sambungan internet yang stabil.\n\nBaca setiap soalan dengan teliti. Anda boleh bergerak antara soalan dan menyemak pilihan sebelum menghantar. Jawapan disimpan secara automatik.\n\nSelepas selesai, buka sejarah kuiz untuk melihat keputusan dan catat perkara yang ingin dilatih seterusnya.\n\n### Sebelum pertandingan\nSediakan peranti yang dicas. Semak bilangan soalan dan had masa. Pilih subjek yang sesuai dengan minat dan masa yang tersedia.\n\n### Semasa menjawab\nJawab satu soalan pada satu masa. Baca semua pilihan. Jika soalan sukar, kembali kepadanya melalui navigasi soalan. Masa terus berjalan walaupun anda meninggalkan halaman.\n\n### Semak kemajuan\nLihat jumlah markah dan bilangan jawapan betul. Kenal pasti perkara yang ingin dipelajari seterusnya. Pingat merupakan pilihan, bukan syarat pembelajaran."], "understanding-results": ["Memahami keputusan kuiz", "Ketahui maksud markah, bilangan jawapan betul dan rekod penyelesaian.", "Selepas menghantar kuiz, anda boleh melihat jumlah markah dan bilangan jawapan betul. Markah mungkin berbeza mengikut tetapan pertandingan.\n\nJika penganjur membenarkan muat turun, simpan keputusan PDF daripada akaun. Sesetengah kuiz membenarkan semakan jawapan terperinci, manakala yang lain hanya memaparkan ringkasan.\n\n### Maksud angka keputusan\nBilangan jawapan betul menunjukkan jumlah soalan yang dijawab dengan betul. Markah dikira menggunakan markah bagi setiap jawapan betul. Peratus menunjukkan bahagian jawapan yang betul. Gunakan keputusan untuk memahami pembelajaran sendiri, bukan membandingkan diri dengan pelajar lain.\n\n### Simpan rekod pembelajaran\nSejarah kuiz menyimpan pertandingan yang telah selesai. Jika dibenarkan, muat turun PDF untuk rekod sendiri atau dikongsi bersama ibu bapa dan guru.\n\n### Rancang langkah seterusnya\nRaikan usaha menamatkan pertandingan. Catat satu topik yang disukai dan satu konsep yang ingin difahami dengan lebih baik."], "parent-guide": ["Menyokong pembelajaran berdikari di rumah", "Panduan untuk ibu bapa dan penjaga dalam membina keyakinan dan minat belajar.", "Benarkan anak memilih subjek yang diminati dan menyediakan masa yang tenang untuk belajar. Galakkan mereka menjawab secara berdikari.\n\nRaikan usaha dan kemajuan, bukan hanya markah akhir. Bincangkan pengetahuan baharu yang diperoleh. Pembelian pingat atau sijil adalah pilihan.\n\n### Persekitaran pembelajaran yang sesuai\nSediakan tempat belajar yang selesa. Terangkan cara bergerak antara soalan serta tempat melihat keputusan. Pastikan anak memahami had masa kuiz.\n\n### Galakkan pemikiran berdikari\nApabila anak menghadapi soalan sukar, galakkan mereka membaca semula dan mempertimbangkan pilihan sendiri. Selepas pertandingan, tanyakan perkara yang dipelajari atau ingin diterokai.\n\n### Sokong tabiat belajar yang sihat\nSemak sejarah kuiz bersama dengan kebenaran anak. Hargai usaha dan jaga keselamatan butiran akaun. Bantu dengan alamat penghantaran hanya jika membuat pesanan fizikal.\n\n### Raikan usaha\nPencapaian boleh bermula dengan mencuba subjek baharu. Pingat dan sijil ialah kenangan pilihan. Perkara terpenting adalah minat, latihan dan keyakinan untuk belajar."]};
 for(const a of s.articles||[]){const o=originals.find(x=>x.id===a.id),m=translated[a.id];if(o&&m&&[a.title,a.excerpt,a.body].every((v,i)=>v===m[i])){a.title=o.title;a.excerpt=o.excerpt;a.body=o.body+(articleExtensions[a.id]||'');}}
 s.version=12;changed=true;
 }
 if(!(s.version>=13)){s.quizTitles=[...new Set(s.quizzes.map(q=>q.competitionName||q.title).filter(Boolean))].sort();for(const q of s.quizzes){q.competitionGroup=q.id;q.startTime="00:00";q.endTime="23:59";q.competitionEnabled=false;}s.version=13;changed=true;}
 if(!(s.version>=14)){
 const title='Kuiz Kenegaraan dan Patriotisme';
 const primary=s.quizzes.find(q=>q.id==='kenegaraan-primary')||s.quizzes.find(q=>q.subject==='Kenegaraan'&&q.schoolCategory==='Sekolah Rendah')||suppliedQuiz();
 if(!s.quizzes.includes(primary))s.quizzes.push(primary);
 Object.assign(primary,{title,competitionName:title,schoolCategory:'Sekolah Rendah',minutes:120,archived:false});
 let secondary=s.quizzes.find(q=>q.subject==='Kenegaraan'&&q.schoolCategory==='Sekolah Menengah'&&!q.archived);
 if(!secondary){secondary={...structuredClone(primary),id:'kenegaraan-secondary',questions:[],published:false,schoolCategory:'Sekolah Menengah',competitionGroup:'kenegaraan-secondary'};s.quizzes.push(secondary);}
 Object.assign(secondary,{title,competitionName:title,minutes:120,archived:false});
 for(const q of s.quizzes)if(q!==primary&&q!==secondary){q.archived=true;q.published=false;}
 s.quizTitles=[title];s.version=14;changed=true;
 }
 return changed;
}
const seed=()=>{
 const quizzes=[
 {id:'math',subject:'Mathematics',title:'Mathematics Challenge',description:'Test your number sense, reasoning and problem-solving skills.',theme:'green',icon:'calculator',start:dateOffset(-6),end:dateOffset(24),minutes:15,price:2500,shipping:800,questions:[q('What is 24 × 6?',['124','144','164','184'],1),q('What is three quarters of 80?',['20','40','60','75'],2),q('Which number is a prime number?',['9','15','21','23'],3),q('A rectangle measures 7 cm by 4 cm. What is its area?',['11 cm²','22 cm²','28 cm²','32 cm²'],2),q('What is the next number in the pattern: 2, 4, 8, 16, ...?',['18','24','30','32'],3)]},
 {id:'science',subject:'Science',title:'Science Explorers',description:'Discover the wonders of nature, energy and our world.',theme:'blue',icon:'flask',start:dateOffset(-3),end:dateOffset(20),minutes:15,price:2500,shipping:800,questions:[q('Which part of a plant absorbs water from the soil?',['Leaf','Stem','Roots','Flower'],2),q('Which planet is known as the Red Planet?',['Venus','Mars','Jupiter','Saturn'],1),q('What is the name of the process in which liquid water becomes water vapour?',['Freezing','Condensation','Evaporation','Melting'],2),q('Which organ pumps blood around the body?',['Brain','Lungs','Heart','Stomach'],2),q('Which of these is a renewable energy source?',['Coal','Petroleum','Natural gas','Sunlight'],3)]},
 {id:'english',subject:'English',title:'English Language Quest',description:'Challenge your vocabulary, grammar and comprehension.',theme:'amber',icon:'book',start:dateOffset(-1),end:dateOffset(29),minutes:12,price:2500,shipping:800,questions:[q('Choose the correct sentence.',['She go to school.','She goes to school.','She going to school.','She gone to school.'],1),q('Which word is a synonym of “happy”?',['Sad','Joyful','Tired','Angry'],1),q('Choose the opposite of “ancient”.',['Old','Historic','Modern','Early'],2),q('Which word is a noun?',['Quickly','Beautiful','Run','Mountain'],3),q('Complete the sentence: I _____ reading a book now.',['am','is','are','be'],0)]},
 {id:'general',subject:'General Knowledge',title:'World of Knowledge',description:'Explore geography, culture and everyday knowledge.',theme:'plum',icon:'globe',start:dateOffset(12),end:dateOffset(40),minutes:15,price:2500,shipping:800,questions:[q('Which is the largest ocean on Earth?',['Atlantic','Indian','Pacific','Arctic'],2),q('How many continents are there?',['Five','Six','Seven','Eight'],2),q('What is the capital of Malaysia?',['Johor Bahru','Kuala Lumpur','Kuching','Ipoh'],1),q('Which instrument has keys, strings and pedals?',['Flute','Violin','Piano','Trumpet'],2),q('How many days are in a leap year?',['364','365','366','367'],2)]},
 {id:'logic',subject:'Logical Reasoning',title:'Think & Solve',description:'Put your patterns and problem-solving skills to the test.',theme:'green',icon:'brain',start:dateOffset(26),end:dateOffset(54),minutes:15,price:2500,shipping:800,questions:[q('Which shape has four equal sides and four right angles?',['Circle','Triangle','Square','Oval'],2),q('What comes next: A, C, E, G?',['H','I','J','K'],1),q('If all cats are mammals, then a cat is a…',['Reptile','Bird','Mammal','Fish'],2),q('Which number is different?',['2','4','8','9'],3),q('Which object is usually used to tell time?',['Clock','Ruler','Cup','Spoon'],0)]}];
 const students=[],attempts=[],orders=[];
 const s={students,quizzes,attempts,orders,outbox:[],currentStudent:null};upgrade(s);return s;
};
const fallback=new Map();
async function readState(env,owner){if(!env.DB){if(!fallback.has(owner))fallback.set(owner,{state:seed(),rev:0});const row=fallback.get(owner);if(expireAttempts(row.state))row.rev++;return structuredClone(row)}
 let row=await env.DB.prepare('SELECT state,revision FROM portal_state WHERE owner=?').bind(owner).first();
 if(!row){const s=seed();await env.DB.prepare('INSERT OR IGNORE INTO portal_state(owner,state,revision,updated_at) VALUES(?,?,0,?)').bind(owner,JSON.stringify(s),now()).run();row=await env.DB.prepare('SELECT state,revision FROM portal_state WHERE owner=?').bind(owner).first()}
 let state=JSON.parse(row.state),rev=row.revision;
 if(upgrade(state)|expireAttempts(state)){if(await saveState(env,owner,state,rev))rev++;else return readState(env,owner);}
 return {state,rev};
}
async function saveState(env,owner,state,rev){if(!env.DB){if(fallback.get(owner)?.rev!==rev)return false;fallback.set(owner,{state,rev:rev+1});return true}const r=await env.DB.prepare('UPDATE portal_state SET state=?,revision=revision+1,updated_at=? WHERE owner=? AND revision=?').bind(JSON.stringify(state),now(),owner,rev).run();return r.meta.changes===1}
function atMY(date,time){return Date.parse(date+'T'+time+':00+08:00')}
function startAt(q){return atMY(q.start,'00:00')}
function endAt(q){return atMY(q.end,'23:59')+60000}
function active(q){return q.published!==false&&Date.now()>=startAt(q)&&Date.now()<endAt(q)}
function finishAttempt(a,at=Date.now(),reason='submitted'){a.completed=new Date(at).toISOString();a.activeSince=null;a.duration=Math.max(0,Math.round((at-Date.parse(a.timedStart||a.started))/1000));a.elapsedMs=a.duration*1000;a.score=a.questions.filter((q,i)=>q.correct===a.answers[i]).length;a.completionReason=reason;}
function expireAttempts(s){let changed=false;for(const a of s.attempts||[]){if(!a.completed&&!a.withdrawn&&a.deadlineAt&&Date.now()>=Date.parse(a.deadlineAt)){finishAttempt(a,Date.parse(a.deadlineAt),'time-expired');changed=true}}return changed;}
const schoolCategories=['Sekolah Rendah','Sekolah Menengah'];
const competitionFields=['poster','certificateImage','medalImage','notificationDoc','recognitionDoc'];

function student(s){const p=s.students.find(x=>x.id===s.currentStudent);if(!p)fail('Create a student account first.',401);return p}
function ownAttempt(s,aid){const a=s.attempts.find(x=>x.id===aid&&x.studentId===s.currentStudent);if(!a)fail('Quiz attempt not found.',404);return a}
function ownOrder(s,oid){const o=s.orders.find(x=>x.id===oid&&x.studentId===s.currentStudent);if(!o)fail('Order not found.',404);return o}
function resultPolicy(s,a){const quiz=s.quizzes.find(q=>q.id===a.quizId);return {resultMode:quiz?.resultMode==='full'?'full':'summary',allowDownload:quiz?.allowDownload!==false,pointsPerCorrect:a.pointsPerCorrect??1}}
const leaseMs=30000;
function elapsed(a){if(a.deadlineAt)return Math.max(0,Math.min(Date.now(),Date.parse(a.deadlineAt))-Date.parse(a.timedStart||a.started));return Math.max(0,Number(a.elapsedMs)||0)+(a.activeSince?Math.max(0,Math.min(leaseMs,Date.now()-Date.parse(a.activeSince))):0)}
function clock(a,running){a.elapsedMs=elapsed(a);a.activeSince=running?now():null;}
function checkOpenAttempt(s,a){if(a.completed||a.withdrawn)fail('This attempt has ended.');if(!a.deadlineAt&&!s.quizzes.some(q=>q.id===a.quizId&&active(q)))fail('The quiz is no longer available.');}
function sanitizeAttempt(a,s){const policy=resultPolicy(s,a);const full=a.completed&&policy.resultMode==='full';return {...a,...policy,elapsedMs:a.completed?(a.duration||0)*1000:elapsed(a),clockRunning:!!a.activeSince&&!a.completed&&!a.withdrawn&&Date.now()-Date.parse(a.activeSince)<leaseMs,points:a.completed?a.score*policy.pointsPerCorrect:null,maxPoints:a.questions.length*policy.pointsPerCorrect,available:!a.completed&&!a.withdrawn&&(a.deadlineAt?Date.now()<Date.parse(a.deadlineAt):!!s.quizzes.find(q=>q.id===a.quizId&&active(q))),questions:full?a.questions:a.questions.map(({correct,...qq})=>qq)}}

function config(env){return{billplz:!!(env.BILLPLZ_SANDBOX_KEY&&env.BILLPLZ_SANDBOX_COLLECTION_ID&&env.BILLPLZ_CALLBACK_URL&&env.BILLPLZ_X_SIGNATURE_KEY),gatewayPresent:!!(env.BILLPLZ_SANDBOX_KEY||env.BILLPLZ_SANDBOX_COLLECTION_ID||env.BILLPLZ_CALLBACK_URL||env.BILLPLZ_X_SIGNATURE_KEY),email:emailConfigured(env),durable:!!env.DB}}
const defaultFields=()=>[
 {id:'name',label:'Recipient name',required:true},{id:'phone',label:'Contact number',required:true},
 {id:'address1',label:'Address line 1',required:true},{id:'address2',label:'Address line 2',required:false},
 {id:'postcode',label:'Postcode',required:true},{id:'city',label:'City / town',required:true},
 {id:'state',label:'State',required:true},{id:'country',label:'Country',required:true}];
const shippingFields=s=>s.shippingFields||defaultFields();
function catalog(s,closed=false){return s.quizzes.filter(q=>q.published!==false&&(closed||Date.now()<endAt(q))).map(q=>({id:q.id,subject:q.subject,title:q.title,description:q.description,theme:q.theme,icon:q.icon,start:q.start,end:q.end,startTime:q.startTime||'00:00',endTime:q.endTime||'23:59',minutes:q.minutes,price:q.price,questionCount:q.questions.length,status:Date.now()<startAt(q)?'Upcoming':active(q)?'Open':'Closed',competitionEnabled:!!q.competitionEnabled,schoolCategory:q.schoolCategory||'Both',competitionGroup:q.competitionGroup||q.id,competitionName:q.competitionName||q.title,poster:q.poster,certificateImage:q.certificateImage,medalImage:q.medalImage,notificationDoc:q.notificationDoc,recognitionDoc:q.recognitionDoc,announcements:q.announcements||'',shippingNotice:q.shippingNotice||'',pointsPerCorrect:q.pointsPerCorrect??1,allowDownload:q.allowDownload!==false,resultMode:q.resultMode==='full'?'full':'summary'}));}
function profileFields(b){const phone=clean(b.phone,40),race=clean(b.race,40),schoolCategory=clean(b.schoolCategory,40);if(!/^[+0-9 ()-]{7,25}$/.test(phone)||phone.replace(/\D/g,'').length<7)fail('Enter a valid contact number.');if(!['Malay','Chinese','Indian','Others','Prefer not to say'].includes(race))fail('Select your race.');if(!schoolCategories.includes(schoolCategory))fail('Select your school category.');return {phone,race,schoolCategory};}
function eligibleQuiz(p,q){return !!p&&schoolCategories.includes(p.schoolCategory)&&(!schoolCategories.includes(q.schoolCategory)||p.schoolCategory===q.schoolCategory);}
function publicCatalog(s,closed,p){return catalog(s,closed).filter(q=>p?.role!=='student'||eligibleQuiz(s.students.find(x=>x.id===p.id),q)).map(q=>{if(p?.role==='student'||p?.role==='admin')return q;const {notificationDoc,recognitionDoc,medalImage,certificateImage,announcements,shippingNotice,...safe}=q;return safe;});}
function projection(s,mode,env){
 const p=s.students.find(x=>x.id===s.currentStudent)||null;
 const publicOrders=s.orders.map(({gatewayLease,...o})=>o);
 if(mode==='admin'){const {accounts,currentStudent,...safe}=s;return {...safe,outbox:s.outbox.map(({receiptLines,from,sendToken,...m})=>m),orders:publicOrders,shippingFields:shippingFields(s),enquiries:s.enquiries||[],config:config(env)}};
 return {serverNow:Date.now(),student:p,articles:publishedArticles(s),shippingFields:shippingFields(s),quizzes:catalog(s).filter(q=>eligibleQuiz(p,q)),competitions:catalog(s,true).filter(q=>eligibleQuiz(p,q)),enrolments:(s.enrolments||[]).filter(e=>e.studentId===s.currentStudent),attempts:s.attempts.filter(x=>x.studentId===s.currentStudent).map(a=>sanitizeAttempt(a,s)),orders:publicOrders.filter(x=>x.studentId===s.currentStudent),outbox:s.outbox.filter(x=>x.studentId===s.currentStudent).map(({error,providerId,lease,firstAttempt,from,receiptLines,sendToken,...m})=>m),config:config(env)}
}
const clean=(v,max=120)=>String(v??'').trim().slice(0,max);
// Transactional email jobs are saved in the existing portal state before any network request.
const emailConfigured=env=>!!(env.RESEND_API_KEY&&env.EMAIL_FROM&&env.OWNER_EMAIL&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(env.OWNER_EMAIL).trim()));
const emailEscape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function queueEmail(s,env,{to,subject,body,studentId,orderId,kind,receiptLines}){
 if(!to)return;
 const m={id:crypto.randomUUID(),to,subject,body,kind,created:now(),status:emailConfigured(env)?'Queued':'Preview only',...(studentId?{studentId}:{}),...(orderId?{orderId}:{}),...(receiptLines?{receiptLines}:{})};
 s.outbox.unshift(m);return m.id;
}
function welcomeEmail(s,env,p){return queueEmail(s,env,{to:p.email,studentId:p.id,kind:'welcome',subject:'Welcome to ScholarQuest',body:'Hi '+p.name+',\n\nYour ScholarQuest account is ready. Explore academic challenges, track your progress and celebrate your achievements.\n\nThank you for joining us!'})}
function emailEvent(s,o,type,env){
 const amount='RM '+(o.total/100).toFixed(2),order='Order: '+o.id+'\nChallenge subject: '+o.subject+'\nTotal: '+amount, common={studentId:o.studentId,orderId:o.id,to:o.email,kind:type};
 const sandbox='\n\nThis is a sandbox/test order. No real funds collected.';
 if(type==='placed')return queueEmail(s,env,{...common,subject:'Order placed – '+o.id,body:'Hi '+o.name+',\n\nYour medal order has been saved and is awaiting payment.\n\n'+order+'\n\nReturn to your ScholarQuest account to complete payment.'+sandbox});
 if(type==='receipt'){
  queueEmail(s,env,{...common,subject:'Payment confirmed – '+o.id,body:'Hi '+o.name+',\n\nYour medal order payment has been confirmed. We are preparing your medal. Your receipt is attached.\n\n'+order+sandbox,receiptLines:receiptLines(o)});
  queueEmail(s,env,{to:String(env.OWNER_EMAIL||'').trim(),orderId:o.id,kind:'owner-paid',subject:'New paid medal order – '+o.id,body:'A medal order has been paid.\n\n'+order+'\nStudent / recipient: '+o.name+'\n\nSign in to ScholarQuest Admin > Orders to prepare the shipment.'+sandbox});
 }else if(type==='cancelled'){
  queueEmail(s,env,{...common,subject:'Order cancelled – '+o.id,body:'Hi '+o.name+',\n\nYour unpaid medal order has been cancelled.\n\n'+order+sandbox});
  queueEmail(s,env,{to:String(env.OWNER_EMAIL||'').trim(),orderId:o.id,kind:'owner-cancelled',subject:'Order cancelled – '+o.id,body:order+'\nThe unpaid order has been cancelled.'+sandbox});
 }else{
  const tracking=o.tracking?'\nTracking number: '+o.tracking:'',courier=o.courier?'\nCourier: '+o.courier:'',url=o.trackingUrl?'\nTracking link: '+o.trackingUrl:'';
  queueEmail(s,env,{...common,subject:'Medal '+o.shippingStatus.toLowerCase()+' – '+o.id,body:'Hi '+o.name+',\n\nYour medal order status is now '+o.shippingStatus+'.\n\n'+order+(o.shippingStatus==='Shipped'?'\n\nEstimated delivery: within 14 days.':'')+courier+tracking+url+sandbox});
 }
}
function markPaid(s,o,env){if(o.payment==='Paid')return;o.payment='Paid';o.paidAt=now();o.shippingStatus='Processing';o.events=o.events||[];o.events.push({status:'Processing',at:o.paidAt});emailEvent(s,o,'receipt',env)}
function newlyQueued(s,previous){return s.outbox.filter(m=>m.status==='Queued'&&!previous.has(m.id)).map(m=>m.id)}
function canRetryEmail(m){return m.kind&&m.status!=='Sent'&&(m.status==='Failed'||m.status==='Queued'||m.status==='Preview only'||(m.status==='Sending'&&Date.now()>=Number(m.lease||0)))&&(!m.firstAttempt||Date.now()-Date.parse(m.firstAttempt)<23*3600000)}
async function deliverEmails(env,owner,ids){
 if(!emailConfigured(env)||!ids.length)return;
 // CAS lease prevents competing Cloudflare requests from sending the same job.
 const token=crypto.randomUUID();let jobs=[];
 for(let i=0;i<8;i++){const {state,rev}=await readState(env,owner);const wanted=state.outbox.filter(m=>ids.includes(m.id)&&canRetryEmail(m));
  if(!wanted.length)return;
  for(const m of wanted){m.status='Sending';m.lease=Date.now()+30000;m.sendToken=token;m.firstAttempt=m.firstAttempt||now();m.from=m.from||String(env.EMAIL_FROM).trim();m.error='';}
  if(await saveState(env,owner,state,rev)){jobs=structuredClone(wanted);break;}
 }
 if(!jobs.length)return;
 const results=await Promise.all(jobs.map(async m=>{
  try{
   const html='<div style="font-family:Arial,sans-serif;background:#f2f5f4;padding:24px"><div style="max-width:600px;margin:auto;background:#fff;border:1px solid #dbe5df;border-radius:12px;overflow:hidden"><div style="background:#174d40;color:#fff;padding:24px"><strong style="font-size:22px">ScholarQuest</strong><div style="font-size:12px;margin-top:4px">ACADEMIC CHALLENGES</div></div><div style="padding:24px;color:#243b36;line-height:1.65"><h2 style="font-size:21px;margin:0 0 16px">'+emailEscape(m.subject)+'</h2><p>'+emailEscape(m.body).replace(/\n/g,'<br>')+'</p></div><div style="padding:16px 24px;background:#edf4f0;font-size:12px;color:#52645c">This is an automated ScholarQuest notification.</div></div></div>';
   const payload={from:m.from,to:[m.to],subject:m.subject,text:m.body,html};
   if(m.receiptLines)payload.attachments=[{filename:'Receipt-'+m.orderId+'.pdf',content:btoa(pdf(m.receiptLines))}];
   const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'scholarquest/'+m.id},body:JSON.stringify(payload),signal:AbortSignal.timeout(8000)});
   const data=await r.json().catch(()=>({}));
   if(!r.ok||!data.id){let reason=String(data.message||data.name||'Resend rejected the email.').replace(/[\r\n]/g,' ').slice(0,250);reason=reason.replace(/re_[A-Za-z0-9_-]+/g,'[redacted]');return {id:m.id,status:'Failed',error:'HTTP '+r.status+': '+reason}}
   return {id:m.id,status:'Sent',providerId:String(data.id),sentAt:now(),error:''};
  }catch{return {id:m.id,status:'Failed',error:'Resend request interrupted or timed out. Check Resend logs before retrying.'}}
 }));
 for(let i=0;i<8;i++){const {state,rev}=await readState(env,owner);for(const result of results){const m=state.outbox.find(x=>x.id===result.id&&x.sendToken===token);if(m){Object.assign(m,result);delete m.sendToken;delete m.lease;}}
  if(await saveState(env,owner,state,rev))return;
 }
}
async function dispatchEmails(env,owner,ids){try{await deliverEmails(env,owner,ids)}catch{/* Email failure must never roll back registration, payment or shipping. */}}
// Only the authenticated gateway API can confirm payment. The return URL is a navigation hint.
const gatewayPresent=env=>!!(env.BILLPLZ_SANDBOX_KEY||env.BILLPLZ_SANDBOX_COLLECTION_ID||env.BILLPLZ_CALLBACK_URL||env.BILLPLZ_X_SIGNATURE_KEY);
const validOrderId=value=>typeof value==='string'&&/^SQ-[A-Za-z0-9-]{1,60}$/.test(value);
function safeGatewayUrl(value){
 try{const u=new URL(value);if(u.protocol==='https:'&&['www.billplz-sandbox.com','billplz-sandbox.com'].includes(u.hostname)&&!u.username&&!u.password&&u.pathname.startsWith('/bills/'))return u.href;}catch{}return '';
}
function safeTrackingUrl(value){if(!value)return '';try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;}catch{}fail('Enter a valid HTTPS courier tracking link.');}
async function billplz(env,path,params){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
 try{const response=await fetch('https://www.billplz-sandbox.com/api/v3/'+path,{method:params?'POST':'GET',headers:{Authorization:'Basic '+btoa(env.BILLPLZ_SANDBOX_KEY+':'),...(params?{'content-type':'application/x-www-form-urlencoded'}:{})},body:params?new URLSearchParams(params):undefined,signal:controller.signal});
 if(!response.ok)fail('Billplz could not respond successfully. Please retry or contact the administrator.',502);return await response.json();
 }catch(e){if(e.status)throw e;fail('Unable to reach Billplz. Your order remains saved; please retry.',502)}finally{clearTimeout(timeout)}
}
const confirmedBill=(bill,o,env)=>bill.id===o.billId&&bill.paid===true&&Number(bill.paid_amount)===o.total&&Number(bill.amount)===o.total&&bill.collection_id===env.BILLPLZ_SANDBOX_COLLECTION_ID;
function authorizedOrder(s,oid,principal){const o=s.orders.find(x=>x.id===oid&&(principal?.role==='admin'||x.studentId===principal?.id));if(!o)fail('Order not found.',404);return o}
async function orderSnapshot(env,owner,oid,principal,extra={}){
 const {state:s}=await readState(env,owner);s.currentStudent=principal.id;const o=authorizedOrder(s,oid,principal);
 return {result:{orderId:o.id,payment:o.payment,paymentUrl:o.payment==='Pending'?safeGatewayUrl(o.paymentUrl)||null:null,...extra},state:projection(s,principal.role,env)};
}
async function reconcilePayment(env,owner,oid,principal){
 const {state:s}=await readState(env,owner),o=authorizedOrder(s,oid,principal);
 if(o.payment==='Paid'||o.payment==='Cancelled'||!o.billId)return orderSnapshot(env,owner,oid,principal);
 if(!config(env).billplz)fail('Payment verification is temporarily unavailable. Your order is saved.',503);
 const bill=await billplz(env,'bills/'+encodeURIComponent(o.billId));
 // Fetch the latest state after the network request so a concurrent callback or admin update is not overwritten.
 for(let i=0;i<5;i++){const {state:fresh,rev}=await readState(env,owner),current=authorizedOrder(fresh,oid,principal);
 if(current.payment==='Paid'||current.payment==='Cancelled')return orderSnapshot(env,owner,oid,principal);
 const previous=new Set(fresh.outbox.map(m=>m.id));
 if(confirmedBill(bill,current,env))markPaid(fresh,current,env);
 else if(bill.id===current.billId&&bill.paid===false&&bill.state==='deleted'&&Number(bill.amount)===current.total&&bill.collection_id===env.BILLPLZ_SANDBOX_COLLECTION_ID){current.payment='Cancelled';current.shippingStatus='Cancelled';current.events=current.events||[];current.events.push({status:'Payment cancelled',at:now()});emailEvent(fresh,current,'cancelled',env);}
 else return orderSnapshot(env,owner,oid,principal,{paymentError:bill.paid===true?'Billplz reports a payment that requires review. Please contact the owner before paying again.':undefined});
 if(await saveState(env,owner,fresh,rev)){await dispatchEmails(env,owner,newlyQueued(fresh,previous));return orderSnapshot(env,owner,oid,principal);}}
 fail('Payment status is updating. Please check again.',409);
}
async function releaseGatewayLease(env,owner,oid,token){
 for(let i=0;i<5;i++){const {state:s,rev}=await readState(env,owner),o=s.orders.find(x=>x.id===oid);if(!o||o.gatewayLease?.token!==token)return;delete o.gatewayLease;if(await saveState(env,owner,s,rev))return;}
}
async function prepareGatewayPayment(env,owner,oid,principal,origin){
 // A saved order is reserved before a bill is created, so retries reuse the order and existing hosted bill.
 let token,record;
 for(let i=0;i<5;i++){
  const {state:s,rev}=await readState(env,owner),o=authorizedOrder(s,oid,principal);
  if(o.payment!=='Pending'||safeGatewayUrl(o.paymentUrl))return orderSnapshot(env,owner,oid,principal);
  if(o.billId)return orderSnapshot(env,owner,oid,principal,{paymentError:'The existing payment link is unavailable. Check payment status or contact the owner.'});
  if(o.mode==='Simulation'&&!gatewayPresent(env))return orderSnapshot(env,owner,oid,principal);
  if(!config(env).billplz)return orderSnapshot(env,owner,oid,principal,{paymentError:'Billplz is not fully configured. Your order is saved; please contact the owner.'});
  if(o.gatewayLease?.until>Date.now())return orderSnapshot(env,owner,oid,principal,{paymentError:'Your payment link is being prepared. Please try again shortly.'});
  token=id();o.mode='Billplz sandbox';o.gatewayLease={token,until:Date.now()+35000};
  if(await saveState(env,owner,s,rev)){record=structuredClone(o);break;}
 }
 if(!record)return orderSnapshot(env,owner,oid,principal,{paymentError:'Your order was saved. Please retry payment shortly.'});
 try{
  const bill=await billplz(env,'bills',{collection_id:env.BILLPLZ_SANDBOX_COLLECTION_ID,email:record.email,name:record.name,amount:String(record.total),description:'ScholarQuest '+record.subject+' medal'+(record.certificateFee?' and certificate':''),callback_url:env.BILLPLZ_CALLBACK_URL,redirect_url:origin+'/payment-return?order='+encodeURIComponent(record.id),reference_1_label:'Order ID',reference_1:record.id});
  const hosted=safeGatewayUrl(bill.url);
  if(!hosted||typeof bill.id!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(bill.id)||Number(bill.amount)!==record.total||bill.collection_id!==env.BILLPLZ_SANDBOX_COLLECTION_ID)fail('Billplz returned an invalid payment link. Please contact the owner.',502);
  for(let i=0;i<6;i++){const {state:s,rev}=await readState(env,owner),o=authorizedOrder(s,oid,principal);
    if(o.billId||o.payment!=='Pending')return orderSnapshot(env,owner,oid,principal);
    if(o.gatewayLease?.token!==token)fail('Payment preparation changed. Please retry.',409);
    o.billId=bill.id;o.paymentUrl=hosted;delete o.gatewayLease;
    if(await saveState(env,owner,s,rev))return orderSnapshot(env,owner,oid,principal);
  }
  fail('The payment link could not be saved. Please retry.',409);
 }catch(e){await releaseGatewayLease(env,owner,oid,token);return orderSnapshot(env,owner,oid,principal,{paymentError:e.status?e.message:'Unable to prepare payment. Your order remains saved.'});}
}
async function placeOrder(env,owner,body,principal,origin){
 for(let i=0;i<5;i++){
  const {state:s,rev}=await readState(env,owner);s.currentStudent=principal.id;
  const existing=s.orders.find(o=>o.studentId===principal.id&&o.attemptId===body.attemptId&&o.payment!=='Cancelled');
  if(existing)return prepareGatewayPayment(env,owner,existing.id,principal,origin);
  const previous=new Set(s.outbox.map(m=>m.id));const result=await act(s,body,env,{origin});
  if(await saveState(env,owner,s,rev)){await dispatchEmails(env,owner,newlyQueued(s,previous));return prepareGatewayPayment(env,owner,result.orderId,principal,origin);}
 }
 fail('Your workspace changed. Please retry checkout.',409);
}
async function signedCallback(request,env,owner){
 if(!config(env).billplz)fail('Sandbox gateway not configured.',503);
 const pairs=new URLSearchParams(await request.text());const signature=pairs.get('x_signature');
 if(!signature||!/^[0-9a-f]{64}$/i.test(signature))fail('Missing signature.',403);
 const input=[...pairs.entries()].filter(([k])=>k!=='x_signature').map(([k,v])=>k+v).sort((a,b)=>a.toLowerCase()<b.toLowerCase()?-1:a.toLowerCase()>b.toLowerCase()?1:0).join('|');
 const enc=new TextEncoder();const key=await crypto.subtle.importKey('raw',enc.encode(env.BILLPLZ_X_SIGNATURE_KEY),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const bytes=Uint8Array.from(signature.match(/../g),v=>parseInt(v,16));
 if(!await crypto.subtle.verify('HMAC',key,bytes,enc.encode(input)))fail('Invalid signature.',403);
 const billId=pairs.get('id');
 for(let i=0;i<3;i++){const {state:s,rev}=await readState(env,owner);const o=s.orders.find(x=>x.billId===billId);if(!o)fail('Unknown bill.',404);
 if(o.payment==='Paid')return json({ok:true});
 const bill=await billplz(env,'bills/'+encodeURIComponent(billId));
 if(confirmedBill(bill,o,env)){const previous=new Set(s.outbox.map(m=>m.id));markPaid(s,o,env);if(await saveState(env,owner,s,rev)){await dispatchEmails(env,owner,newlyQueued(s,previous));return json({ok:true})}}else return json({ok:true});
 }return json({error:'Retry callback'},409);
}
async function act(s,b,env,url){
 switch(b.action){
 
 case 'saveProfile':{const p=student(s),name=clean(b.name,120);if(!name)fail('Enter your name.');p.name=name;Object.assign(p,profileFields(b));const details={};for(const f of shippingFields(s))details[f.id]=clean(b.delivery?.[f.id],250);p.delivery=details;break}
 case 'addQuizTitle':{const name=clean(b.name,140);if(!name)fail('Enter a quiz title.');if((s.quizTitles||[]).some(v=>v.toLowerCase()===name.toLowerCase()))fail('This title already exists.',409);s.quizTitles=[...(s.quizTitles||[]),name].sort();break}
 case 'removeQuizTitle':{const name=clean(b.name,140);if(s.quizzes.some(q=>(q.competitionName||q.title)===name))fail('This title is used by a quiz. Change the quiz title first.');s.quizTitles=(s.quizTitles||[]).filter(v=>v!==name);break}
 case 'addSubject':{const name=clean(b.name,80);if(!name)fail('Enter a subject name.');if((s.subjects||[]).some(v=>v.toLowerCase()===name.toLowerCase()))fail('This subject already exists.',409);if((s.subjects||[]).length>=100)fail('Maximum 100 subjects.');s.subjects=[...(s.subjects||[]),name].sort();break}
 case 'removeSubject':{const name=clean(b.name,80);if(s.quizzes.some(q=>q.subject===name))fail('This subject is used by a quiz. Change that quiz’s subject first.');s.subjects=(s.subjects||[]).filter(n=>n!==name);break}
 case 'resumeQuiz':{const a=ownAttempt(s,b.attemptId);if(expireAttempts(s)||a.completed){if(a.completed)return{attemptId:a.id};}checkOpenAttempt(s,a);for(const other of s.attempts)if(other.studentId===s.currentStudent&&other.id!==a.id&&other.activeSince)clock(other,false);clock(a,true);return{attemptId:a.id,elapsedMs:a.elapsedMs}}
 case 'quizBeat':{const a=ownAttempt(s,b.attemptId);if(expireAttempts(s)||a.completed){if(a.completed)return{attemptId:a.id,clockRunning:false};}checkOpenAttempt(s,a);if(a.activeSince)clock(a,true);return{elapsedMs:a.elapsedMs||0,clockRunning:!!a.activeSince}}
 case 'pauseQuiz':{const a=ownAttempt(s,b.attemptId);if(!a.completed&&!a.withdrawn)clock(a,false);return{elapsedMs:a.elapsedMs||0}}
 case 'withdrawQuiz':{const a=ownAttempt(s,b.attemptId);expireAttempts(s);if(a.completed)return{attemptId:a.id};if(a.deadlineAt){finishAttempt(a);return{attemptId:a.id};}if(a.completed)fail('A completed result cannot be withdrawn.');if(!a.withdrawn){clock(a,false);a.withdrawn=now();}break}
 case 'start':{let p=student(s), quiz=s.quizzes.find(x=>x.id===b.quizId);if(!quiz)fail('Challenge not found.');let a=s.attempts.find(x=>x.studentId===p.id&&x.quizId===quiz.id&&!x.withdrawn);if(!a){if(!eligibleQuiz(p,quiz))fail('This quiz is not available for your school category.',403);if(!active(quiz))fail('This quiz is not currently available.');a={id:id(),studentId:p.id,quizId:quiz.id,subject:quiz.subject,title:quiz.competitionName||quiz.title,schoolCategory:quiz.schoolCategory,questions:structuredClone(quiz.questions),answers:quiz.questions.map(()=>null),started:now(),timedStart:now(),deadlineAt:new Date(Math.min(Date.now()+quiz.minutes*60000,endAt(quiz))).toISOString(),completed:null,withdrawn:null,elapsedMs:0,activeSince:null,duration:null,score:null,pointsPerCorrect:quiz.pointsPerCorrect??1,price:quiz.price,certificatePrice:quiz.certificatePrice??500,shipping:quiz.shipping};s.attempts.push(a)}return {attemptId:a.id}}
 case 'answer':{const a=ownAttempt(s,b.attemptId), quiz=s.quizzes.find(x=>x.id===a.quizId);expireAttempts(s);if(a.completed)return{attemptId:a.id};checkOpenAttempt(s,a);if(a.activeSince)clock(a,true);let i=Number(b.index),v=Number(b.value);if(!Number.isInteger(i)||!a.questions[i]||!Number.isInteger(v)||v<0||v>=a.questions[i].options.length)fail('Invalid answer.');a.answers[i]=v;break}
 case 'submit':{let a=ownAttempt(s,b.attemptId);expireAttempts(s);if(a.completed)return{attemptId:a.id};checkOpenAttempt(s,a);finishAttempt(a);return{attemptId:a.id}}
 case 'order':{const a=ownAttempt(s,b.attemptId),p=student(s);if(!a.completed)fail('Complete the quiz before ordering a medal.');const existing=s.orders.find(x=>x.attemptId===a.id&&x.payment!=='Cancelled');if(existing)return{orderId:existing.id,paymentUrl:existing.paymentUrl||null};const certPrice=a.certificatePrice??500,certificateFee=b.certificate===true&&certPrice>0?certPrice:0;const fields=shippingFields(s), details={};for(const f of fields){let val=clean(b.delivery?.[f.id],250);if(f.required&&!val)fail('Please complete '+f.label+'.');details[f.id]=val}
 let name=details.name,phone=details.phone,address=fields.filter(x=>!['name','phone'].includes(x.id)&&details[x.id]).map(x=>x.label+': '+details[x.id]).join(', '),method=clean(b.method);if(!name||!phone||!address)fail('Complete the delivery details.');if(!['Touch ’n Go','FPX Online Banking','Credit / Debit Card'].includes(method))fail('Choose a payment method.');const o={id:'SQ-'+id().toUpperCase(),studentId:p.id,attemptId:a.id,subject:a.subject,name,email:p.email,phone,address,delivery:{...details},shippingDetails:fields.map(f=>({id:f.id,label:f.label,value:details[f.id]})),medalSubtotal:a.price,certificateFee,subtotal:a.price+certificateFee,shipping:a.shipping,total:a.price+certificateFee+a.shipping,method,payment:'Pending',shippingStatus:'Awaiting payment',tracking:'',created:now(),paidAt:null,mode:'Simulation',events:[]};
 if(gatewayPresent(env))o.mode='Billplz sandbox';
 if(b.saveDelivery===true)p.delivery={...details};s.orders.push(o);emailEvent(s,o,'placed',env);return{orderId:o.id,paymentUrl:o.paymentUrl||null}}
 case 'simulatePayment':{let o=ownOrder(s,b.orderId);if(o.mode!=='Simulation'||gatewayPresent(env))fail('Use the Billplz sandbox checkout.');if(o.payment==='Cancelled')fail('This order was cancelled.');if(o.payment==='Paid')return{};if(b.outcome==='success')markPaid(s,o,env);else if(b.outcome==='cancel'){o.payment='Cancelled';o.shippingStatus='Cancelled';emailEvent(s,o,'cancelled',env)}else fail('Unknown payment outcome.');break}

 case 'saveQuiz':{const x=b.quiz||{},subject=clean(x.subject),title=clean(x.title,140),description=clean(x.description,300),start=clean(x.start,10),end=clean(x.end,10);if(!subject||!title||!description||!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end)||start>end)fail('Complete the quiz details and choose valid dates.');const draft=x.published===false;if(!Array.isArray(x.questions)||(!draft&&!x.questions.length)||x.questions.length>200)fail('Add between 1 and 200 questions before publishing.');const questions=x.questions.map(qq=>{let t=clean(qq.text,500),opt=Array.isArray(qq.options)?qq.options.map(v=>clean(v,240)):[],c=qq.correct;const validKey=Number.isInteger(c)&&c>=0&&c<opt.length;if(opt.length>8||(!draft&&(!t||opt.length<2||opt.some(v=>!v)||!validKey)))fail('Every published question needs 2–8 options and one correct answer.');if(draft)while(opt.length<2)opt.push('');return{id:qq.id||id(),text:t,options:opt,correct:validKey?c:null}});let mins=Number(x.minutes),price=Number(x.price),shipping=Number(x.shipping),certificatePrice=Number(x.certificatePrice??500);if(!Number.isInteger(mins)||mins<1||mins>120||!Number.isInteger(price)||price<100||price>100000||!Number.isInteger(shipping)||shipping<0||shipping>100000||!Number.isInteger(certificatePrice)||certificatePrice<0||certificatePrice>100000)fail('Check duration and prices.');let pointsPerCorrect=Number(x.pointsPerCorrect??1);if(!Number.isInteger(pointsPerCorrect)||pointsPerCorrect<1||pointsPerCorrect>100)fail('Marks per correct answer must be a whole number from 1 to 100.');let old=s.quizzes.find(v=>v.id===x.id);let entry={id:old?.id||id(),subject,title,description,start,end,minutes:mins,price,shipping,certificatePrice,questions,published:x.published!==false,resultMode:x.resultMode==='full'?'full':'summary',allowDownload:x.allowDownload!==false,pointsPerCorrect,theme:['green','blue','amber','plum'].includes(x.theme)?x.theme:'green',icon:['calculator','flask','book','globe','brain'].includes(x.icon)?x.icon:'book'};entry.startTime='00:00';entry.endTime='23:59';
 if(!Number.isFinite(startAt(entry))||!Number.isFinite(endAt(entry))||new Date(startAt(entry)+8*3600000).toISOString().slice(0,10)!==start||new Date(endAt(entry)-1+8*3600000).toISOString().slice(0,10)!==end)fail('Choose valid calendar dates.');
 entry.competitionEnabled=false;
 if(!schoolCategories.includes(x.schoolCategory))fail('Choose Primary School or Secondary School.');
 entry.schoolCategory=x.schoolCategory;
 entry.competitionName=title;
 entry.competitionGroup=entry.id;
 entry.announcements=clean(x.announcements??old?.announcements,5000);entry.shippingNotice=clean(x.shippingNotice??old?.shippingNotice,1000);
 for(const name of competitionFields){const value=clean(x[name]??old?.[name],60);if(value){if(!((name==='poster'&&value==='asset:poster')||(name==='certificateImage'&&value==='asset:certificate'))){const meta=await mediaMeta(env,value);if(!meta||(name.endsWith('Doc')?!['application/pdf','image/png','image/jpeg','image/webp'].includes(meta.mime):!meta.mime.startsWith('image/')))fail('Invalid competition attachment.');}}entry[name]=value;}
 if(!(s.subjects||[]).includes(subject))s.subjects=[...(s.subjects||[]),subject].sort();if(!(s.quizTitles||[]).includes(title))s.quizTitles=[...(s.quizTitles||[]),title].sort();if(old)s.quizzes[s.quizzes.indexOf(old)]=entry;else s.quizzes.push(entry);return{quizId:entry.id}}
 case 'duplicateQuiz':{const original=s.quizzes.find(q=>q.id===b.quizId);if(!original)fail('Quiz not found.',404);const copy={...structuredClone(original),id:id(),competitionName:clean(original.competitionName||original.title,132)+' (copy)',title:clean(original.competitionName||original.title,132)+' (copy)',published:false};copy.competitionGroup=copy.id;if(!(s.quizTitles||[]).includes(copy.title))s.quizTitles=[...(s.quizTitles||[]),copy.title].sort();s.quizzes.push(copy);return{quizId:copy.id}}
 case 'saveArticle':{const x=b.article||{},title=clean(x.title,140),excerpt=clean(x.excerpt,300),body=clean(x.body,24000),category=clean(x.category,50);if(!title||!excerpt||!body||!articleCategories.includes(category))fail('Complete the article title, category, summary and content.');const old=(s.articles||[]).find(a=>a.id===x.id);if(x.id&&!old)fail('Article not found.',404);if(!old&&(s.articles||[]).length>=100)fail('Maximum 100 articles.');const media={};for(const key of ['image','video']){const mid=Object.hasOwn(x,key)?clean(x[key],30):old?.[key]||'';if(mid){const rec=await mediaMeta(env,mid);if(!rec||!rec.mime.startsWith(key+'/'))fail('Invalid article '+key+'.');media[key]=mid;}}const published=x.published===true,a={id:old?.id||id(),title,excerpt,body,category,...media,published,publishedAt:old?.publishedAt||(published?now():null),updated:now()};s.articles=s.articles||[];if(old)s.articles[s.articles.indexOf(old)]=a;else s.articles.unshift(a);return{articleId:a.id}}
 case 'deleteArticle':{if(!s.articles?.some(a=>a.id===b.articleId))fail('Article not found.',404);s.articles=s.articles.filter(a=>a.id!==b.articleId);break}
 case 'reviewEnquiry':{const e=(s.enquiries||[]).find(x=>x.id===b.enquiryId);if(!e)fail('Enquiry not found.',404);e.reviewed=b.reviewed===true;break}
 case 'deleteQuiz':{let x=s.quizzes.find(v=>v.id===b.quizId);if(!x)fail('Quiz not found.');if(s.attempts.some(a=>a.quizId===x.id)||s.enrolments.some(e=>e.quizId===x.id))fail('This quiz has student records. Edit its end date to close it instead.');s.quizzes=s.quizzes.filter(v=>v.id!==x.id);break}
 case 'saveShipping':{if(!Array.isArray(b.fields)||b.fields.length<3||b.fields.length>20)fail('Use 3–20 delivery fields.');const fields=b.fields.map(f=>({id:clean(f.id,50),label:clean(f.label,80),required:!!f.required}));if(fields.some(f=>!f.label||!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(f.id))||new Set(fields.map(f=>f.id)).size!==fields.length||!['name','phone','address1'].every(k=>fields.some(f=>f.id===k&&f.required)))fail('Recipient, contact number and address must be required. Field labels must not be empty.');s.shippingFields=fields;break}
 case 'saveShipmentSender':{const sender={name:clean(b.name,120),phone:clean(b.phone,40),address:clean(b.address,500)};if(!sender.name||!sender.phone||!sender.address)fail('Complete sender details.');s.shipmentSender=sender;break}
 case 'createShipmentBatch':{const ids=b.orderIds;if(!Array.isArray(ids)||ids.length<1||ids.length>100||new Set(ids).size!==ids.length)fail('Select 1–100 unique orders.');const orders=ids.map(id=>s.orders.find(o=>o.id===id));if(orders.some(o=>!o||o.payment!=='Paid'||!['Processing','Packed'].includes(o.shippingStatus)||o.batchId))fail('One or more orders are not eligible or already exported.',409);const batch={id:'SHIP-'+id(),created:now(),sender:structuredClone(s.shipmentSender||{}),orders:orders.map(o=>structuredClone(o))};s.shipmentBatches.unshift(batch);for(const o of orders){o.batchId=batch.id;o.exportedAt=batch.created;}return{batchId:batch.id}}
 case 'confirmShipmentBatch':{const batch=s.shipmentBatches.find(x=>x.id===b.batchId);if(!batch||batch.releasedAt||batch.confirmedAt)fail('Batch already confirmed or unavailable.',409);const orders=batch.orders.map(x=>s.orders.find(o=>o.id===x.id));if(orders.some(o=>!o||o.batchId!==batch.id||o.payment!=='Paid'||!['Processing','Packed'].includes(o.shippingStatus)))fail('Batch contains an ineligible order.',409);batch.confirmedAt=now();for(const o of orders){o.shippingStatus='Shipped';o.events=o.events||[];o.events.push({status:'Shipped',at:batch.confirmedAt});emailEvent(s,o,'shipping',env);}return{batchId:batch.id}}
 case 'releaseShipmentBatch':{const batch=s.shipmentBatches.find(x=>x.id===b.batchId);if(!batch||batch.releasedAt||batch.confirmedAt)fail('Batch not available.');const orders=s.orders.filter(o=>o.batchId===batch.id);if(orders.some(o=>!['Processing','Packed'].includes(o.shippingStatus)))fail('Cannot release a batch containing dispatched orders.');batch.releasedAt=now();for(const o of orders){delete o.batchId;delete o.exportedAt;}return{batchId:batch.id}}
 case 'ship':{let o=s.orders.find(v=>v.id===b.orderId);if(!o)fail('Order not found.');if(o.payment!=='Paid')fail('Only paid orders can be shipped.');const status=clean(b.status);if(!['Processing','Packed','Shipped','Delivered'].includes(status))fail('Choose a valid shipping status.');let tracking=clean(b.tracking,100),courier=Object.hasOwn(b,'courier')?clean(b.courier,80):o.courier||'',trackingUrl=Object.hasOwn(b,'trackingUrl')?safeTrackingUrl(clean(b.trackingUrl,500)):o.trackingUrl||'';if(['Shipped','Delivered'].includes(o.shippingStatus)&&['Processing','Packed'].includes(status))fail('A dispatched order cannot return to the packing queue.');if(o.shippingStatus==='Delivered'&&status==='Shipped')fail('A delivered order cannot return to shipped.');if(status==='Shipped'&&!tracking)fail('Enter a tracking number for shipped orders.');if(status!==o.shippingStatus||tracking!==o.tracking||courier!==(o.courier||'')||trackingUrl!==(o.trackingUrl||'')){o.shippingStatus=status;o.tracking=tracking;o.courier=courier;o.trackingUrl=trackingUrl;o.events=o.events||[];o.events.push({status,at:now(),tracking,courier});if(['Shipped','Delivered'].includes(status))emailEvent(s,o,'shipping',env)}break}
 default:fail('Unknown action.')
 }
 return{};
}
function receiptLines(o){return ['SCHOLARQUEST | PAYMENT RECEIPT','SANDBOX - '+o.mode,'Order: '+o.id,'Student: '+o.name,'Email: '+o.email,'Subject: '+o.subject,'Date: '+new Date(o.paidAt).toLocaleString('en-MY',{timeZone:'Asia/Kuala_Lumpur'}),'Preferred payment method: '+o.method,'Medal: RM '+((o.medalSubtotal??o.subtotal)/100).toFixed(2),...(o.certificateFee?['Certificate: RM '+(o.certificateFee/100).toFixed(2)]:[]),'Shipping: RM '+(o.shipping/100).toFixed(2),'Total: RM '+(o.total/100).toFixed(2),'Status: '+o.payment,'','No real funds collected in this payment environment.']}
function pdf(lines){
 const hex=s=>Array.from(String(s).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-')).map(c=>{let n=c.charCodeAt(0);return (n>=32&&n<=255?n:63).toString(16).padStart(2,'0')}).join('');
 const wrap=(s,n=76)=>{let a=[],v='';for(let w of String(s).split(' ')){while(w.length>n){if(v){a.push(v);v=''}a.push(w.slice(0,n));w=w.slice(n)}if(v.length+w.length+1>n){a.push(v);v=''}v+=(v?' ':'')+w}if(v)a.push(v);return a.length?a:['']};
 const receipt=lines[0].includes('RECEIPT'), split=lines.indexOf(''), main=lines.slice(1,split<0?lines.length:split), extra=split<0?[]:lines.slice(split+1), pages=[];
 const navy='0.09 0.20 0.32', green='0.12 0.40 0.33', gray='0.33 0.39 0.45';let commands=[],y=0;
 const rect=(x,y,w,h,c)=>commands.push(`${c} rg ${x} ${y} ${w} ${h} re f`);
 const text=(s,x,y,size=11,bold=false,c=navy)=>commands.push(`BT ${c} rg /${bold?'F2':'F1'} ${size} Tf 1 0 0 1 ${x} ${y} Tm <${hex(s)}> Tj ET`);
 function start(title){commands=[];rect(0,828,595,14,green);rect(44,753,40,40,green);commands.push('1 1 1 RG 1.8 w 54 763 m 54 783 l 64 779 l 74 783 l 74 763 l 64 759 l h S 64 759 m 64 779 l S');text('ScholarQuest',96,777,23,true);text('ACADEMIC CHALLENGES',97,759,9,false,gray);text(title,44,707,26,true);rect(44,689,507,2,green);y=663;}
 function finish(){rect(44,62,507,1,'0.82 0.86 0.88');text('Electronically generated by ScholarQuest',44,44,9,false,gray);text('Page '+(pages.length+1),500,44,9,false,gray);pages.push(commands.join('\n'));}
 function room(h){if(y-h<88){finish();start(receipt?'Payment receipt - continued':'Assessment report - continued')}}
 start(receipt?'Payment receipt':'Assessment result');
 const highlight=main.find(l=>l.startsWith(receipt?'Total:':'Score:'));if(highlight){rect(44,574,507,86,'0.92 0.96 0.95');text(receipt?'TOTAL PAYMENT RECORDED':'ASSESSMENT SCORE',60,638,10,true,green);text(highlight.split(': ').slice(1).join(': '),60,592,32,true,green);y=548;}
 for(const l of main){if(l===highlight)continue;const i=l.indexOf(': '),label=i<0?'':l.slice(0,i),value=i<0?l:l.slice(i+2), rows=wrap(value,57);room(26+rows.length*15);if(label)text(label,48,y,10,true,gray);rows.forEach((r,j)=>text(r,label?220:48,y-j*15,11,false));y-=Math.max(30,rows.length*15+12);rect(44,y+10,507,.5,'0.88 0.90 0.92');}
 if(extra.some(Boolean)){y-=14;room(38);text(receipt?'Payment information':'Answer review',44,y,17,true);y-=28;for(const l of extra){for(const r of wrap(l)){room(18);text(r,48,y,11,/^\d+\.|^Result:/.test(r),gray);y-=17;}}}finish();
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];let refs=[];
 for(const stream of pages){const n=objs.length+1;refs.push(n+' 0 R');objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(n+1)+' 0 R >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream')}
 objs[1]='<< /Type /Pages /Count '+refs.length+' /Kids ['+refs.join(' ')+'] >>';let output='%PDF-1.4\n';const offsets=[0];objs.forEach((o,i)=>{offsets.push(output.length);output+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});let x=output.length;output+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF';return output
}
function file(lines,name){return new Response(pdf(lines),{headers:{'content-type':'application/pdf','content-disposition':'attachment; filename="'+name+'.pdf"','cache-control':'no-store'}})}
// Article media is stored independently of portal_state, in bounded D1 chunks.
// No additional binding is required. Serving range requests supports video seeking.
const mediaChunkSize=384*1024,mediaLimit=8*1024*1024;
async function mediaSchema(env){
 if(!env.DB)fail('Article media requires the database.',503);
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS sq_article_media (id TEXT PRIMARY KEY, mime TEXT NOT NULL, size INTEGER NOT NULL, created TEXT NOT NULL)').bind().run();
 await env.DB.prepare('CREATE TABLE IF NOT EXISTS sq_article_media_chunks (media_id TEXT NOT NULL, part INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(media_id,part))').bind().run();
}
async function mediaMeta(env,mid){if(!/^[a-zA-Z0-9_-]{8,30}$/.test(mid))return null;await mediaSchema(env);return env.DB.prepare('SELECT id,mime,size FROM sq_article_media WHERE id=?').bind(mid).first()}
function chunk64(bytes){let str='';for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192));return btoa(str)}
function validMediaFormat(mime,bytes){const chars=(i,n)=>String.fromCharCode(...bytes.slice(i,i+n));return mime==='application/pdf'?chars(0,5)==='%PDF-':mime==='image/webp'?chars(0,4)==='RIFF'&&chars(8,4)==='WEBP':mime==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:mime==='image/png'?bytes[0]===137&&chars(1,3)==='PNG':mime==='video/mp4'?chars(4,4)==='ftyp':mime==='video/webm'?bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3:false}
async function uploadMedia(request,env,url,p){
 if(p?.role!=='admin')fail('Owner access required.',403);
 if(request.headers.get('origin')!==url.origin)fail('Invalid request origin.',403);
 const mime=(request.headers.get('content-type')||'').split(';')[0].toLowerCase(),limit=mime.startsWith('image/')?1600*1024:mediaLimit;
 if(!['image/webp','image/jpeg','image/png','video/mp4','video/webm','application/pdf'].includes(mime))fail('Unsupported media type.');
 if(Number(request.headers.get('content-length'))>limit)fail('Media exceeds the upload limit.',413);
 const reader=request.body?.getReader();if(!reader)fail('Choose a media file.');
 let pieces=[],total=0;while(true){const r=await reader.read();if(r.done)break;total+=r.value.byteLength;if(total>limit){await reader.cancel();fail('Media exceeds the upload limit.',413)}pieces.push(r.value)}
 const bytes=new Uint8Array(total);let pos=0;for(const part of pieces){bytes.set(part,pos);pos+=part.byteLength}
 if(!validMediaFormat(mime,bytes))fail('This file does not match its media format.');
 await mediaSchema(env);const mid=id();
 try{for(let n=0,offset=0;offset<bytes.length;n++,offset+=mediaChunkSize){await env.DB.prepare('INSERT INTO sq_article_media_chunks(media_id,part,data) VALUES(?,?,?)').bind(mid,n,chunk64(bytes.subarray(offset,offset+mediaChunkSize))).run()}
 await env.DB.prepare('INSERT INTO sq_article_media(id,mime,size,created) VALUES(?,?,?,?)').bind(mid,mime,bytes.length,now()).run();
 }catch(e){await env.DB.prepare('DELETE FROM sq_article_media_chunks WHERE media_id=?').bind(mid).run();throw e}
 return json({id:mid,mime,size:bytes.length});
}
async function readMedia(request,env,url,p,owner){
 const mid=url.searchParams.get('id')||'';
 if(p?.role!=='admin'){const {state}=await readState(env,owner);if(!(state.articles||[]).some(a=>a.published&&(a.image===mid||a.video===mid))&&!state.quizzes.some(q=>q.published!==false&&(p?.role==='student'?competitionFields:['poster']).some(k=>q[k]===mid)))fail('Media not found.',404)}
 const meta=await mediaMeta(env,mid);if(!meta)fail('Media not found.',404);
 if(request.method==='HEAD')return new Response(null,{headers:{'Content-Type':meta.mime,'Content-Length':String(meta.size),'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'}});
 let start=0,end=meta.size-1,status=200;const range=request.headers.get('range');
 if(range){const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+meta.size}});
 if(m[1]){start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}
 else start=Math.max(0,meta.size-Number(m[2]));
 if(start>end||start>=meta.size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+meta.size}});status=206;}
 const data=new Uint8Array(end-start+1);let offset=0;
 for(let n=Math.floor(start/mediaChunkSize);n<=Math.floor(end/mediaChunkSize);n++){const row=await env.DB.prepare('SELECT data FROM sq_article_media_chunks WHERE media_id=? AND part=?').bind(mid,n).first();if(!row)fail('Media is unavailable.',404);const chunk=Uint8Array.from(atob(row.data),c=>c.charCodeAt(0)),a=Math.max(0,start-n*mediaChunkSize),b=Math.min(chunk.length,end-n*mediaChunkSize+1);data.set(chunk.subarray(a,b),offset);offset+=b-a;}
 const headers={'Content-Type':meta.mime,'Content-Length':String(data.length),'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};if(meta.mime==='application/pdf')headers['Content-Disposition']='inline; filename=competition-document.pdf';if(status===206)headers['Content-Range']='bytes '+start+'-'+end+'/'+meta.size;
 return new Response(request.method==='HEAD'?null:data,{status,headers});
}

export default {async fetch(request,env={},ctx,principal=null){
 try{
 const url=new URL(request.url),path=url.pathname,owner='private-demo';
 if(request.method==='GET'&&(path==='/payment-return'||(path==='/'&&(url.searchParams.has('order')||url.searchParams.has('billplz[id]'))))){
   let oid=url.searchParams.get('order');
   if(!validOrderId(oid)&&principal?.role==='student'&&url.searchParams.has('billplz[id]')){
      const {state:s}=await readState(env,owner);oid=s.orders.find(o=>o.studentId===principal.id&&o.billId===url.searchParams.get('billplz[id]'))?.id;
   }
   return new Response(null,{status:303,headers:{Location:validOrderId(oid)?'/#student/confirmation/'+encodeURIComponent(oid):'/#student/orders','cache-control':'no-store'}});
 }

 if(path==='/assets/kenegaraan-poster.webp'||path==='/assets/kenegaraan-certificate.webp')return new Response(Uint8Array.from(atob(path.includes('poster')?POSTER:CERTIFICATE),c=>c.charCodeAt(0)),{headers:{'content-type':'image/webp','cache-control':'public, max-age=86400'}});
 if(path==='/assets/learning-hero.webp'||path==='/assets/family-learning.webp')return new Response(Uint8Array.from(atob(path.includes('family')?FAMILY:HERO),c=>c.charCodeAt(0)),{headers:{'content-type':'image/webp','cache-control':'public, max-age=86400'}});
 if(path==='/assets/quiz-word-template.docx')return new Response(Uint8Array.from(atob(WORD_TEMPLATE),c=>c.charCodeAt(0)),{headers:{'content-type':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','content-disposition':'attachment; filename=ScholarQuest-Quiz-Template.docx'}});
 if(path==='/style.css')return new Response(CSS,{headers:{'content-type':'text/css; charset=utf-8'}});
 if(path==='/app.js')return new Response(APP,{headers:{'content-type':'text/javascript; charset=utf-8'}});
 if(path==='/api/billplz/callback'&&request.method==='POST')return await signedCallback(request,env,owner);
 if(path==='/api/article-media'&&request.method==='POST')return await uploadMedia(request,env,url,principal);
 if(path==='/api/article-media'&&['GET','HEAD'].includes(request.method))return await readMedia(request,env,url,principal,owner);
 if(path==='/api/catalog'&&request.method==='GET'){const {state}=await readState(env,owner);return json({quizzes:publicCatalog(state,false,principal),competitions:publicCatalog(state,true,principal),articles:publishedArticles(state),session:principal?{role:principal.role}:null,config:{google:!!(env.GOOGLE_CLIENT_ID&&env.GOOGLE_CLIENT_SECRET)}})}
 if(path==='/api/state'&&request.method==='GET'){if(!principal)fail('Sign in first.',401);const mode=url.searchParams.get('mode');if(mode!==principal.role)fail('Access denied.',403);let {state}=await readState(env,owner);state.currentStudent=principal.id;return json(projection(state,mode,env))}
 if(path==='/api/contact'&&request.method==='POST'){if(request.headers.get('origin')!==url.origin)fail('Invalid request origin.',403);let b=await request.json();let name=clean(b.name),email=clean(b.email,180),message=clean(b.message,1000);if(b.website||!name||!/^\S+@\S+\.\S+$/.test(email)||!message)fail('Complete the enquiry form.');let {state,rev}=await readState(env,owner);state.enquiries=state.enquiries||[];if(state.enquiries.length>=200)fail('Enquiry inbox full.',429);state.enquiries.unshift({id:id(),name,email,message,topic:enquiryTopics.includes(b.topic)?b.topic:enquiryTopics[0],reviewed:false,created:now()});const mid=queueEmail(state,env,{to:String(env.OWNER_EMAIL||'').trim(),kind:'enquiry',subject:'New ScholarQuest enquiry',body:'A new enquiry has been submitted. Open Admin > Enquiries to review it.'});if(!await saveState(env,owner,state,rev))fail('Please try again.',409);await dispatchEmails(env,owner,mid?[mid]:[]);return json({ok:true})}
 if(path==='/api/action'&&request.method==='POST'){
   const origin=request.headers.get('origin');if(origin!==url.origin)fail('Invalid request origin.',403);
   if(!principal)fail('Sign in first.',401);const body=await request.json(),adminActions=['saveShipmentSender','confirmShipmentBatch','createShipmentBatch','releaseShipmentBatch','addQuizTitle','removeQuizTitle','saveQuiz','deleteQuiz','duplicateQuiz','ship','saveShipping','saveArticle','deleteArticle','reviewEnquiry','addSubject','removeSubject','verifyPayment','testEmail','retryEmail'],studentActions=['start','answer','submit','order','simulatePayment','verifyPayment','preparePayment','saveProfile','resumeQuiz','quizBeat','pauseQuiz','withdrawQuiz'];if(!(principal.role==='admin'?adminActions:studentActions).includes(body.action))fail('Access denied.',403);
 if(body.action==='order')return json(await placeOrder(env,owner,body,principal,url.origin));
   if(body.action==='preparePayment')return json(await prepareGatewayPayment(env,owner,body.orderId,principal,url.origin));
   if(body.action==='verifyPayment')return json(await reconcilePayment(env,owner,body.orderId,principal));
   let {state,rev}=await readState(env,owner);state.currentStudent=principal.id;
   if(body.action==='retryEmail'||body.action==='testEmail'){
    if(!emailConfigured(env))fail('Configure RESEND_API_KEY, EMAIL_FROM and OWNER_EMAIL first.',503);
    let mid;
    if(body.action==='testEmail'){
      if(state.outbox.some(m=>m.kind==='test'&&Date.now()-Date.parse(m.created)<60000))fail('Please wait 60 seconds between test emails.',429);
      mid=queueEmail(state,env,{to:String(env.OWNER_EMAIL).trim(),kind:'test',subject:'ScholarQuest email connection test',body:'The ScholarQuest backend contacted the Resend API. If you received this message, your sender and recipient are working.'});
      if(!await saveState(env,owner,state,rev))fail('Please try again.',409);
    }else{const m=state.outbox.find(x=>x.id===body.emailId);if(!m||!canRetryEmail(m))fail('This email cannot be retried. Check Resend logs for old or already sent messages.',409);mid=m.id;}
    await dispatchEmails(env,owner,[mid]);const fresh=(await readState(env,owner)).state;fresh.currentStudent=principal.id;return json({result:{status:fresh.outbox.find(m=>m.id===mid)?.status||'Queued'},state:projection(fresh,principal.role,env)});
   }
   const previous=new Set(state.outbox.map(m=>m.id));const result=await act(state,body,env,url);if(!await saveState(env,owner,state,rev))fail('The workspace changed. Refresh and retry.',409);
   const ids=newlyQueued(state,previous);if(ids.length){await dispatchEmails(env,owner,ids);state=(await readState(env,owner)).state;state.currentStudent=principal.id;}
   return json({result,state:projection(state,principal.role,env)});
 }
 if(path==='/api/result'&&request.method==='GET'){if(principal?.role!=='student')fail('Sign in as a student.',401);let {state:s}=await readState(env,owner);s.currentStudent=principal.id;let a=ownAttempt(s,url.searchParams.get('id')),p=student(s);if(!a.completed)fail('Quiz not submitted.');const policy=resultPolicy(s,a);if(!policy.allowDownload)fail('Result downloads are disabled for this quiz.',403);const lines=['SCHOLARQUEST | QUIZ RESULT','Student: '+p.name,'Subject: '+a.subject,'Quiz: '+a.title,'Completed: '+new Date(a.completed).toLocaleString('en-MY',{timeZone:'Asia/Kuala_Lumpur'})+' (Malaysia time)','Duration: '+Math.floor(a.duration/60)+'m '+a.duration%60+'s','Correct responses: '+a.score+' / '+a.questions.length,'Score: '+a.score*policy.pointsPerCorrect+' / '+a.questions.length*policy.pointsPerCorrect,'Percentage: '+Math.round(a.score/a.questions.length*100)+'%',''];if(policy.resultMode==='full')a.questions.forEach((qq,i)=>{lines.push((i+1)+'. '+qq.text,...qq.options.map((opt,j)=>String.fromCharCode(65+j)+'. '+opt),'Your answer: '+(a.answers[i]===null?'Not answered':qq.options[a.answers[i]]),'Correct answer: '+qq.options[qq.correct],a.answers[i]===qq.correct?'Result: Correct':'Result: Incorrect','')});return file(lines,'ScholarQuest-'+a.quizId+'-result')}
 if(path==='/api/receipt'&&request.method==='GET'){if(principal?.role!=='student')fail('Sign in as a student.',401);let {state:s}=await readState(env,owner);s.currentStudent=principal.id;let o=ownOrder(s,url.searchParams.get('id'));if(o.payment!=='Paid')fail('Payment has not been confirmed.');return file(receiptLines(o),'Receipt-'+o.id)}
 if(path.startsWith('/api/'))return json({error:'Not found'},404);
 return new Response(PAGE,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
 }catch(e){return json({error:e.status?e.message:'Unable to process your request. Please try again.'},e.status||500)}
}};
