/* Shared secret protects this fictional demo, NOT production role-based auth. */
const enc=new TextEncoder();
const cookieName='sq_demo_session';
const ttl=8*60*60;
const toHex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const fromHex=s=>Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));
const cryptoKey=async secret=>crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
async function isValidCode(candidate,secret){
 if(typeof candidate!=='string'||candidate.length<16||candidate.length>512)return false;
 const key=await cryptoKey(secret);
 const supplied=await crypto.subtle.sign('HMAC',await cryptoKey(candidate),enc.encode('scholarquest-demo-access-v1'));
 return crypto.subtle.verify('HMAC',key,supplied,enc.encode('scholarquest-demo-access-v1'));
}
async function signedSession(secret){
 const payload=String(Math.floor(Date.now()/1000)+ttl)+'.'+toHex(crypto.getRandomValues(new Uint8Array(16)));
 const sig=await crypto.subtle.sign('HMAC',await cryptoKey(secret),enc.encode(payload));
 return payload+'.'+toHex(new Uint8Array(sig));
}
async function verifySession(req,secret){
 const value=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1)||'';
 if(!/^\d{10,12}\.[0-9a-f]{32}\.[0-9a-f]{64}$/.test(value))return false;
 const [expires,nonce,signature]=value.split('.');
 const now=Math.floor(Date.now()/1000);
 if(Number(expires)<=now||Number(expires)>now+ttl+10)return false;
 return crypto.subtle.verify('HMAC',await cryptoKey(secret),fromHex(signature),enc.encode(expires+'.'+nonce));
}
const safeHeaders={'content-type':'text/html; charset=utf-8','cache-control':'no-store, private','x-content-type-options':'nosniff','x-frame-options':'DENY','referrer-policy':'no-referrer','x-robots-tag':'noindex, nofollow','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
function gatePage(type,status=200){
 const setup=type==='setup',db=type==='db',bad=type==='bad';
 const message=setup?'Your demo access code has not been configured yet. Please contact the demo owner.':db?'The database is not connected. Please contact the demo owner.':'This is a private demonstration. Enter the access code provided by Plannique Design Co.';
 return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ScholarQuest · Private demo</title><style>*{box-sizing:border-box}body{margin:0;background:#f5f7f5;font:16px system-ui;color:#163331;min-height:100vh;display:grid;place-items:center;padding:22px}.card{background:white;border:1px solid #e1e8e4;border-radius:20px;padding:34px;width:min(100%,440px);box-shadow:0 12px 55px #143c3510}.brand{font-size:1.1rem;font-weight:800;color:#137e70;margin-bottom:26px;letter-spacing:-.035em}h1{font-size:1.9rem;letter-spacing:-.05em;line-height:1.1;margin:0 0 12px}p{line-height:1.6;color:#667c79;font-size:.94rem}label{font-size:.86rem;font-weight:700;display:block;margin-bottom:8px}input{width:100%;padding:13px;border:1px solid #cddbd4;border-radius:9px;font:inherit}button{margin-top:16px;width:100%;border:0;border-radius:9px;background:#137e70;color:white;padding:13px;font:700 1rem system-ui;cursor:pointer}.error{color:#9e3a31;background:#fff0ec;padding:12px;border-radius:8px}.note{font-size:.78rem;border-top:1px solid #edf0ed;padding-top:15px;margin-top:25px}</style></head><body><main class="card"><div class="brand">ScholarQuest</div><h1>Private demo</h1><p>'+message+'</p>'+(!setup&&!db?(bad?'<p role="alert" class="error">Incorrect access code. Please try again.</p>':'')+'<form action="/demo-login" method="post"><label for="code">Demo access code</label><input name="code" id="code" type="password" autocomplete="current-password" required maxlength="512"><button type="submit">Open demo</button></form>':'')+'<p class="note">For demonstration only. Please use fictional student and order details.</p></main></body></html>',{status,headers:safeHeaders});
}
function cookie(value,maxAge){return cookieName+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+maxAge;}
function redirect(to,setCookie){return new Response(null,{status:303,headers:{Location:to,'Set-Cookie':setCookie,'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}})}
export default {async fetch(request,env,ctx){
 const url=new URL(request.url),p=url.pathname,secret=env.DEMO_ACCESS_CODE;
 // Do not expose any student or admin data before both required settings exist.
 if(typeof secret!=='string'||secret.length<16)return gatePage('setup',503);
 if(!env.DB)return gatePage('db',503);
 // Billplz callback uses its own HMAC signature and authenticated server reconciliation.
 if(p==='/api/billplz/callback'&&request.method==='POST')return portal.fetch(request,env,ctx);
 if(p==='/demo-login'&&request.method==='POST'){
    if(request.headers.get('origin')!==url.origin)return new Response('Forbidden',{status:403,headers:{'Cache-Control':'no-store'}});
    let code;try{code=(await request.formData()).get('code')}catch{return gatePage('bad',403)}
    if(!await isValidCode(code,secret))return gatePage('bad',403);
    return redirect('/',cookie(await signedSession(secret),ttl));
 }
 if(p==='/demo-logout'&&request.method==='POST'){
   if(request.headers.get('origin')!==url.origin)return new Response('Forbidden',{status:403});
   return redirect('/',cookie('',0));
 }
 if(!await verifySession(request,secret)){
    if(p.startsWith('/api/')||p==='/app.js'||p==='/style.css')return new Response(JSON.stringify({error:'Demo access required. Reload to sign in.'}),{status:401,headers:{'content-type':'application/json','cache-control':'no-store','x-robots-tag':'noindex, nofollow'}});
    return gatePage('login');
 }
 const result=await portal.fetch(request,env,ctx);
 const headers=new Headers(result.headers);headers.set('Cache-Control','no-store, private');headers.set('X-Robots-Tag','noindex, nofollow');headers.set('X-Content-Type-Options','nosniff');headers.set('X-Frame-Options','DENY');headers.set('Referrer-Policy','no-referrer');
 return new Response(result.body,{status:result.status,headers});
}};
