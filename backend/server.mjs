import {createServer} from 'node:http';
import {backup} from 'node:sqlite';
import {ledger} from './ledger.mjs';
import {existsSync} from 'node:fs';

process.umask(0o077);
const [action, phone, receipt]=process.argv.slice(2);
const path=process.env.NAAP_DB;
if(!path)throw Error('Set NAAP_DB to a private database path');
if(!existsSync(path)&&action!=='init')throw Error('Database missing. Check NAAP_DB.');
const api=ledger(path, Date.now, Number(process.env.NAAP_OFFLINE_HOURS||24));
switch(action){
 case 'init': break;
 case 'approve': console.log(new Date(api.approve(phone,receipt)).toISOString());break;
 case 'issue': console.log(api.issue(phone));break;
 case 'backup':
   if(!phone||existsSync(phone))throw Error('Supply an unused backup path');
   await backup(api.db,phone);break;
 case 'serve': {
   let limit=0,reset=0;
   createServer({requestTimeout:10000,headersTimeout:8000},async(req,res)=>{
     const send=(status,obj={})=>{
       res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});
       res.end(JSON.stringify(obj));
     };
     try{
       if(req.url==='/health'&&req.method==='GET')return send(200,{ok:true});
       if(req.method!=='POST'||!['/v1/pair','/v1/status'].includes(req.url))return send(404);
       if(req.headers['content-type']!=='application/json')return send(415);
       if(Date.now()>=reset){reset=Date.now()+60000;limit=0;}
       if(req.url==='/v1/pair'&&++limit>60)return send(429);
       let body='';
       for await(const chunk of req){body+=chunk;if(body.length>512)return send(413);}
       let data;
       try{data=JSON.parse(body);}catch{return send(400);}
       const result=req.url==='/v1/pair'?api.pair(data?.code):api.status(data?.token);
       return result?send(200,result):send(401);
     }catch{send(500);}
   }).listen(8787,process.env.NAAP_BIND||'127.0.0.1');
   break;
 }
 default: throw Error('Use init, approve, issue, backup or serve');
}
if(action!=='serve')api.db.close();
