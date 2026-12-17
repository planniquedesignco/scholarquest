import http from 'node:http';
import fs from 'node:fs';
import {localDatabase} from './local-db.mjs';
const DB=localDatabase();
const code=fs.readFileSync('public/_worker.js','utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default;
const srv=http.createServer(async (req,res)=>{
 try{
 const headers=new Headers();for(const [k,v] of Object.entries(req.headers))if(v)headers.set(k,Array.isArray(v)?v.join(', '):v);
 const publicOrigin=(headers.get('x-forwarded-proto')||'http')+'://'+(headers.get('x-forwarded-host')||headers.get('host'));
 const chunks=[];for await(const c of req)chunks.push(c);
 const response=await worker.fetch(new Request(publicOrigin+req.url,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)}),{DB,DEMO_ACCESS_CODE:process.env.DEMO_ACCESS_CODE||'local-demo-owner-only-1234'});
 res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch(error){res.writeHead(500);res.end('Preview request failed')}
});
srv.listen(Number(process.env.PORT)||3000,process.env.HOST||'127.0.0.1',()=>console.log('Developer preview ready'));
