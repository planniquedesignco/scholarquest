/* DOCX question importer: parses Word XML locally; no file leaves the browser. */
function zipEntry(bytes,name){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
 let e=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(u32(i)===0x06054b50){e=i;break}
 if(e<0)throw Error('This file is not a valid .docx document.');
 let pos=u32(e+16),count=u16(e+10);
 for(let i=0;i<count;i++){
  if(pos+46>bytes.length||u32(pos)!==0x02014b50)throw Error('The Word document directory is invalid.');
  const method=u16(pos+10),size=u32(pos+20),expanded=u32(pos+24),nameLen=u16(pos+28),extra=u16(pos+30),comment=u16(pos+32),offset=u32(pos+42);
  const filename=new TextDecoder().decode(bytes.slice(pos+46,pos+46+nameLen));
  if(filename===name){
   if(expanded>5*1024*1024||offset+30>bytes.length||u32(offset)!==0x04034b50)throw Error('The Word document is too large or invalid.');
   const start=offset+30+u16(offset+26)+u16(offset+28);
   if(start+size>bytes.length)throw Error('Word document content is incomplete.');
   return {method,expanded,content:bytes.slice(start,start+size)};
  }
  pos+=46+nameLen+extra+comment;
 }
 throw Error('Could not find the questions in this Word file.');
}
async function unzipWord(bytes){const ent=zipEntry(bytes,'word/document.xml');if(ent.method===0)return new TextDecoder().decode(ent.content);if(ent.method!==8)throw Error('Unsupported Word compression. Save as .docx and try again.');
 const stream=new Blob([ent.content]).stream().pipeThrough(new DecompressionStream('deflate-raw'));const reader=stream.getReader();let chunks=[],length=0;while(true){const{done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>5*1024*1024){await reader.cancel();throw Error('Word content exceeds 5 MB.')}chunks.push(value)}return new TextDecoder().decode(await new Blob(chunks).arrayBuffer())}
function questionMarkers(text){return [...text.matchAll(/(?:^|\s)([A-D])[.)]\s+/g)]}
function parseWordQuestions(paragraphs){
 const questions=[],warnings=[];let pending=null;
 const append=(a,b)=>({text:a.text+' '+b.text,bold:[...a.bold,false,...b.bold]});
 function parse(p){const markers=questionMarkers(p.text);if(markers.map(m=>m[1]).join('')!=='ABCD')return false;
 const text=p.text.slice(0,markers[0].index).trim().replace(/^\d+[.)]\s*/,''),options=[],marked=[];
 for(let i=0;i<4;i++){const start=markers[i].index+markers[i][0].length,end=i<3?markers[i+1].index:p.text.length;const option=p.text.slice(start,end).trim();options.push(option);if(p.bold.slice(start,end).some((b,j)=>b&&!/\s/.test(p.text[start+j])))marked.push(i)}
 if(!text||options.some(x=>!x)){warnings.push('Incomplete question: '+(text||'Missing question text'));return true;}
 questions.push({id:crypto.randomUUID().slice(0,12),text,options,correct:marked.length===1?marked[0]:null});return true;
 }
 for(const p of paragraphs){
  if(!p.text.trim())continue;
  const markers=questionMarkers(p.text),keys=markers.map(m=>m[1]).join('');
  if(keys==='ABCD'&&p.text.slice(0,markers[0].index).trim()){
   if(pending&&questionMarkers(pending.text).length)warnings.push('Incomplete question: '+pending.text.slice(0,90));
   parse(p);pending=null;continue;
  }
  if(markers.length){
   if(markers[0].index>0&&keys.startsWith('A')){if(pending&&questionMarkers(pending.text).length)warnings.push('Incomplete question: '+pending.text.slice(0,90));pending=p}
   else pending=pending?append(pending,p):p;
   if(parse(pending))pending=null;
  }else{if(pending&&questionMarkers(pending.text).length)warnings.push('Incomplete question: '+pending.text.slice(0,90));pending=p}
 }
 if(pending&&questionMarkers(pending.text).length)warnings.push('Incomplete question: '+pending.text.slice(0,90));
 return {questions,warnings};
}
async function readQuizDocx(file){
 if(!file||!/\.docx$/i.test(file.name)||file.size>5*1024*1024)throw Error('Choose a .docx Word file under 5 MB.');
 const xml=await unzipWord(new Uint8Array(await file.arrayBuffer())),doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.querySelector('parsererror'))throw Error('Unable to read Word document XML.');
 const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const paragraphs=[...doc.getElementsByTagNameNS(ns,'p')].map(p=>{let text='',bold=[];for(const run of p.getElementsByTagNameNS(ns,'r')){
 const prop=run.getElementsByTagNameNS(ns,'rPr')[0],mark=prop?.getElementsByTagNameNS(ns,'b')[0],flag=!!mark&&!['0','false','off'].includes(mark.getAttributeNS(ns,'val'));
 const value=[...run.childNodes].map(n=>n.localName==='t'?n.textContent:['br','tab','cr'].includes(n.localName)?' ':'').join('');
 text+=value;bold.push(...Array.from({length:value.length},()=>flag))}
 return{text,bold}});
 const result=parseWordQuestions(paragraphs);
 if(!result.questions.length)throw Error('No complete A–D questions found. Use the provided format, with the correct option in bold.');
 if(result.questions.length>200)throw Error('A quiz may contain up to 200 questions.');
 return result;
}
