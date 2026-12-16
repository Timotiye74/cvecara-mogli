import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';
import {join,extname,resolve} from 'node:path';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {randomBytes,randomUUID,scryptSync,timingSafeEqual} from 'node:crypto';
import * as seed from './seed.mjs';
import {categories,deliveries,payments,statuses,moods,today,phoneOK} from './public/shared.js';

const root=fileURLToPath(new URL('.',import.meta.url)), data=resolve(process.env.MOGLI_DATA||join(root,'data'));
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||3417);
mkdirSync(join(data,'uploads'),{recursive:true});
const db=new DatabaseSync(join(data,'mogli.sqlite'));
db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS store (key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY,body TEXT NOT NULL)');
function get(key){const r=db.prepare('SELECT value FROM store WHERE key=?').get(key);return r&&JSON.parse(r.value)}
function set(key,obj){db.prepare('INSERT OR REPLACE INTO store VALUES (?,?)').run(key,JSON.stringify(obj))}
if(!get('settings'))set('settings',seed.settings);
if(!get('products'))set('products',seed.products);
const catalog=()=>({products:get('products'),settings:get('settings')});
const requests=()=>db.prepare('SELECT body FROM requests ORDER BY rowid DESC').all().map(r=>JSON.parse(r.body));
const fail=(status=400,error='Proverite unete podatke.')=>{throw Object.assign(new Error(error),{status})};
function clean(str,max=120,required=false){
  if(str==null)str='';
  if(typeof str!=='string'||str.trim().length>max||(required&&!str.trim()))fail();
  return str.trim();
}
function num(n,min=0,max=1000000){if(!Number.isSafeInteger(n)||n<min||n>max)fail();return n}
function key(obj,k){if(typeof k!=='string'||!Object.hasOwn(obj,k))fail();return k}
function imagePath(p){
  if(!/^\/(media|uploads)\/[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(p))fail(400,'Izaberite fotografiju.');
  return p;
}
function product(p){
  if(!Array.isArray(p.moods))fail();
  const value={id:p.id||randomUUID(),name:clean(p.name,90,true),description:clean(p.description,1200,true),cat:key(categories,p.cat),
    price:num(p.price,1),large:num(p.large),oldPrice:num(p.oldPrice),image:imagePath(p.image),
    moods:p.moods.map(m=>num(m,0,moods.length-1)),custom:!!p.custom,available:!!p.available,hidden:!!p.hidden};
  if(value.oldPrice&&value.oldPrice<=value.price)fail(400,'Prethodna cena mora biti viša od trenutne.');
  if(value.large&&value.large<=value.price)fail(400,'Za veću verziju unesite višu cenu.');
  return value;
}
function settings(o){
  const s={};
  for(const k of Object.keys(seed.settings))s[k]=k==='demo'?!!o[k]:clean(o[k],k==='story'?4000:500);
  if(!s.address)fail(400,'Unesite adresu ili naselje.');
  if(s.logo)imagePath(s.logo);
  for(const k of ['phone','whatsapp','viber'])if(s[k]&&!phoneOK(s[k]))fail(400,'Proverite brojeve telefona.');
  if(s.instagram&&!/^https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9_.-]+\/?$/.test(s.instagram))fail(400,'Unesite punu Instagram adresu profila.');
  if(s.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email))fail(400,'Proverite e-mail adresu.');
  if(s.fee!=='')num(Number(s.fee));
  return s;
}
function submit(o,type){
  const {products,settings}=catalog();
  const r={id:'M-'+randomBytes(5).toString('hex').toUpperCase(),date:new Date().toISOString(),type,status:0,paid:false,demo:settings.demo,
    name:clean(o.name,100,true),phone:clean(o.phone,32,true),note:clean(o.note,1200),items:[]};
  if(!phoneOK(r.phone))fail(400,'Unesite ispravan broj telefona sa pozivnim brojem.');
  if(type==='upit'){
    r.topic=clean(o.topic,90,true);
    if(!r.note)fail(400,'Napišite poruku za cvećaru.');
  }else{
    r.delivery=key(deliveries,o.delivery);
    r.payment=key(payments,o.payment);
    r.address=r.delivery==='delivery'?clean(o.address,250,true):'';
    r.recipient=r.delivery==='delivery'?clean(o.recipient,120):'';
    r.card=clean(o.card,400);
    r.when=clean(o.when,10,true);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(r.when)||r.when<today()||isNaN(Date.parse(r.when))||new Date(r.when).toISOString().slice(0,10)!==r.when)fail(400,'Izaberite važeći datum počev od danas.');
    if(!Array.isArray(o.items)||!o.items.length||o.items.length>50)fail(400,'Proverite sadržaj korpe.');
    r.items=o.items.map(i=>{
      const p=products.find(p=>p.id===i.id);
      if(!p?.available||p.hidden||i.big&&!p.large)fail(409,'Ponuda se promenila. Osvežite stranicu i proverite korpu.');
      const price=i.big?p.large:p.price;
      if(i.price!==price||i.custom&&!p.custom)fail(409,'Proizvod je izmenjen. Osvežite stranicu i proverite korpu.');
      return {id:p.id,name:p.name,qty:num(i.qty,1,99),big:!!i.big,custom:clean(i.custom,600),pair:!!i.pair,price};
    });
    r.fee=r.delivery==='pickup'?0:settings.fee===''?null:Number(settings.fee);
    r.total=r.items.reduce((sum,i)=>sum+i.price*i.qty,0)+(r.fee||0);
    if(o.fee!==r.fee||o.total!==r.total)fail(409,'Cene su izmenjene. Osvežite stranicu i proverite iznos.');
  }
  db.prepare('INSERT INTO requests VALUES (?,?)').run(r.id,JSON.stringify(r));
  return {id:r.id,total:r.total,fee:r.fee,demo:r.demo};
}
const sessions=new Map(), rates=new Map();
function rate(k,limit){
  const row=rates.get(k)||{count:0,until:Date.now()+600000};
  rates.set(k,row);
  if(++row.count>limit)fail(429,'Previše pokušaja. Pokušajte kasnije.');
}
setInterval(()=>{for(const [k,v] of rates)if(v.until<Date.now())rates.delete(k);for(const [k,t] of sessions)if(t<Date.now())sessions.delete(k)},60000).unref();
function password(p){
  if(typeof p!=='string'||p.trim().length<12||p.length>128)fail(400,'Lozinka mora imati 12 do 128 znakova.');
  const salt=randomBytes(16).toString('hex');
  set('admin',{salt,hash:scryptSync(p,salt,64).toString('hex')});
  sessions.clear();
}
if(process.env.MOGLI_ADMIN_PASSWORD&&!get('admin'))password(process.env.MOGLI_ADMIN_PASSWORD);
function authenticate(p){
  const a=get('admin');
  if(!a||typeof p!=='string'||p.length>128||!timingSafeEqual(scryptSync(p,a.salt,64),Buffer.from(a.hash,'hex')))fail(401,'Pogrešna lozinka.');
}
async function body(req){
  const chunks=[];let length=0;
  for await(const chunk of req){length+=chunk.length;if(length>8500000)fail(413,'Slika je prevelika. Ograničenje je 6 MB.');chunks.push(chunk)}
  const data=Buffer.concat(chunks);
  if(req.url==='/api/admin/upload')return data;
  if(!req.headers['content-type']?.startsWith('application/json'))fail(415);
  try{const o=JSON.parse(data);if(o&&typeof o==='object')return o}catch{}
  fail();
}
function upload(bytes){
  if(!bytes.length||bytes.length>6*1024*1024)fail(400,'Izaberite sliku do 6 MB.');
  let ext;
  if(bytes.subarray(0,3).toString('hex')==='ffd8ff')ext='jpg';
  else if(bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a')ext='png';
  else if(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')ext='webp';
  else fail(400,'Dozvoljeni su JPG, PNG i WebP.');
  const name=randomUUID()+'.'+ext;
  writeFileSync(join(data,'uploads',name),bytes);
  return {image:'/uploads/'+name};
}
async function api(req,res,path){
  const post=req.method==='POST', sid=req.headers.cookie?.match(/(?:^|; )mogli=([a-f0-9]+)/)?.[1], logged=sessions.get(sid)>Date.now();
  const local=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)&&host==='127.0.0.1';
  if(!post){
    if(path==='catalog'){
      const c=catalog();
      return {...c,products:c.products.filter(p=>!p.hidden)};
    }
    if(path==='admin')return logged?{logged,...catalog(),requests:requests()}:{logged,setup:!get('admin')&&local};
    fail(404);
  }
  const origin=req.headers.origin;
  if(!origin||!['http://'+req.headers.host,'https://'+req.headers.host].includes(origin))fail(403,'Nevažeće poreklo zahteva.');
  const secure=origin.startsWith('https:')?'; Secure':'';
  const cookie=(s,t)=>res.setHeader('Set-Cookie','mogli='+s+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+t+secure);
  if(!logged&&!['login','setup','order','inquiry'].includes(path))fail(401,'Prijavite se ponovo.');
  const o=await body(req);
  if(path==='login'||path==='setup'){
    rate('login:'+req.socket.remoteAddress,12);
    if(path==='setup'){
      if(get('admin')||!local)fail(403,'Početna lozinka se postavlja na lokalnom računaru.');
      password(o.password);
    }else authenticate(o.password);
    const token=randomBytes(32).toString('hex');
    sessions.set(token,Date.now()+8*3600000);cookie(token,28800);
  }else if(path==='order'||path==='inquiry'){
    rate('write:'+req.socket.remoteAddress,40);
    return submit(o,path==='order'?'porudžbina':'upit');
  }else if(path==='logout'){sessions.delete(sid);cookie('',0)}
  else if(path==='admin/password'){authenticate(o.old);password(o.password);cookie('',0)}
  else if(path==='admin/upload'){return upload(o)}
  else if(path==='admin/settings')set('settings',settings(o));
  else if(path==='admin/product'){
    const list=get('products'),p=product(o),i=list.findIndex(x=>x.id===p.id);
    if(!o.id)list.unshift(p);else if(i>=0)list[i]=p;else fail(404,'Proizvod nije pronađen.');
    set('products',list);
  }else if(path==='admin/status'){
    const row=db.prepare('SELECT body FROM requests WHERE id=?').get(clean(o.id));
    if(!row)fail(404);
    const r={...JSON.parse(row.body),status:num(o.status,0,statuses.length-1),paid:!!o.paid};
    db.prepare('UPDATE requests SET body=? WHERE id=?').run(JSON.stringify(r),r.id);
  }else fail(404);
  return {ok:true};
}
const pages=['/','/ponuda','/o-nama','/kontakt','/omiljeno','/porucivanje','/privatnost',...Object.keys(categories).map(c=>'/'+c)];
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Cache-Control','no-store');
  try{
    if(host==='127.0.0.1'&&!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host))fail(403);
    const path=new URL(req.url,'http://localhost').pathname;
    if(path.startsWith('/api/')){
      res.setHeader('Content-Type','application/json; charset=utf-8');
      return res.end(JSON.stringify(await api(req,res,path.slice(5))));
    }
    if(req.method!=='GET'&&req.method!=='HEAD')fail(405);
    const file=pages.includes(path)?'/index.html':path==='/admin'?'/admin.html':path;
    const ext=extname(file);
    if(!/^\/(?:(?:media|uploads|fonts)\/)?[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(file)||!types[ext])fail(404);
    const content=readFileSync(join(file.startsWith('/uploads/')?data:join(root,'public'),file));
    if(['.jpg','.png','.webp','.woff2'].includes(ext))res.setHeader('Cache-Control','public,max-age=86400');
    res.setHeader('Content-Type',types[ext]);res.end(content);
  }catch(e){
    res.statusCode=e.status||(e.code==='ENOENT'?404:500);
    if(res.statusCode===500)console.error(e.message);
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.end(JSON.stringify({error:e.status?e.message:res.statusCode===404?'Stranica nije pronađena.':'Greška servera. Pokušajte ponovo.'}));
  }
});
server.listen(port,host,()=>console.log('Mogli http://'+host+':'+server.address().port+'   Administracija: /admin'));
