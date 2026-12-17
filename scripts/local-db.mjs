import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
export function localDatabase(path='.data/scholarquest.sqlite'){
 if(path!==':memory:') fs.mkdirSync('.data',{recursive:true});
 const db=new DatabaseSync(path);
 db.exec(fs.readFileSync('drizzle/0000_portal.sql','utf8'));
 return {prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})}}}}}
}
