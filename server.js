const http=require("http"),fs=require("fs"),path=require("path"),zlib=require("zlib"),crypto=require("crypto"),{Pool}=require("pg"),email=require("./email");
const db=new Pool({connectionString:process.env.DATABASE_URL});
db.on("error",e=>console.error("Database:",e.message));
const {DASH_PASSWORD:PW,MAIL_URL,MAIL_SECRET}=process.env;
const SITE="https://worcester-tweekamp-production.up.railway.app";
const clean=(v,n=200)=>String(v??"").replace(/[\r\n]+/g," ").slice(0,n);
const PAGES={"/":"index.html","/index.html":"index.html","/google341bb02d7c6972db.html":"google341bb02d7c6972db.html","/dashboard":"dashboard.html","/copyright":"copyright.html","/privacy":"privacy.html","/terms":"terms.html"};
const ASSETS={"/site.css":"text/css","/site.js":"text/javascript"};
const CACHE={};
const put=(f,b)=>CACHE[f]={b,z:zlib.gzipSync(b)},VER={};
for(const u in ASSETS){const b=fs.readFileSync(path.join(__dirname,u));put(u,b);VER[u]=u+"?v="+crypto.createHash("sha256").update(b).digest("hex").slice(0,10)}
for(const f of new Set([...Object.values(PAGES),"404.html"]))put(f,Buffer.from(fs.readFileSync(path.join(__dirname,f),"utf8").replace(/"(\/site\.(?:css|js))"/g,(m,u)=>`"${VER[u]}"`)));
const TYPES={".mp4":"video/mp4",".jpg":"image/jpeg",".webp":"image/webp",".mp3":"audio/mpeg",".png":"image/png",".woff2":"font/woff2"};
const STAGES=new Set(["new","welcomed","joined","notjoining"]);
const MEDIA=new Set(fs.readdirSync(path.join(__dirname,"media")).filter(f=>TYPES[path.extname(f)]));
const same=(a,b)=>{const h=x=>crypto.createHash("sha256").update(x).digest();return crypto.timingSafeEqual(h(a),h(b))};
const SAFE={"X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"strict-origin-when-cross-origin"};
function media(req,res,name){
  const file=path.join(__dirname,"media",name),size=fs.statSync(file).size,h={...SAFE,"Content-Type":TYPES[path.extname(name)],"Accept-Ranges":"bytes","Cache-Control":`public, max-age=${name.endsWith(".woff2")?31536000:604800}`};
  let a=0,z=size-1,code=200;const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||"");
  if(m&&(m[1]||m[2])){
    if(m[1]){a=+m[1];if(m[2])z=Math.min(+m[2],z)}else a=Math.max(0,size-m[2]);
    if(a>z){res.writeHead(416,{"Content-Range":"bytes */"+size});return res.end()}
    code=206;h["Content-Range"]=`bytes ${a}-${z}/${size}`;
  }
  h["Content-Length"]=z-a+1;res.writeHead(code,h);
  if(req.method==="HEAD")return res.end();
  const s=fs.createReadStream(file,{start:a,end:z});s.on("error",()=>res.destroy());res.on("close",()=>s.destroy());s.pipe(res);
}
function whatsapp(r){
  let n=String(r.phone||"").replace(/\D/g,"");if(/^0\d{9}$/.test(n))n="27"+n.slice(1);
  if(!r.done||!/^\d{11,15}$/.test(n))return null;
  const t=email(r.first||"",r.lang).body.replace("reply to this email","reply to this message").replace("op hierdie e-pos","op hierdie boodskap");
  return `https://wa.me/${n}?text=${encodeURIComponent(t)}`;
}
async function send(p){
  if(!MAIL_URL)return false;
  const name=p.first.replace(/[^\p{L}\p{M}' -]/gu,"").slice(0,30);
  const dup=await db.query("select 1 from q where lower(email)=lower($1) and emailed and updated>now()-interval '1 day'",[p.email]);
  if(dup.rowCount)return false;
  const r=await fetch(MAIL_URL,{method:"POST",body:JSON.stringify({secret:MAIL_SECRET,to:p.email,...email(name,p.lang)})});
  return (await r.text())==="ok";
}
http.createServer(async(req,res)=>{
  const out=(c,b="",t="text/plain",h={})=>{res.writeHead(c,{...SAFE,"Content-Type":t+"; charset=utf-8",...h});res.end(req.method==="HEAD"?undefined:b)};
  try{
    const url=req.url.split("?")[0];
    if(url==="/dashboard"||url==="/api/data"||url==="/api/stage"){
      const given=Buffer.from((req.headers.authorization||"").split(" ")[1]||"","base64").toString();
      if(!PW||!same(given.slice(given.indexOf(":")+1),PW))return out(401,"Password needed","text/plain",{"WWW-Authenticate":'Basic realm="Club dashboard"',"Cache-Control":"no-store"});
    }
    if(req.method==="GET"||req.method==="HEAD"){
      if(url==="/api/data"){const[rows,vis]=await Promise.all([db.query("select * from q order by updated desc"),db.query("select src,count(*)::int n from v group by src order by n desc")]);return out(200,JSON.stringify({rows:rows.rows.map(r=>({...r,whatsapp:whatsapp(r)})),visits:vis.rows}),"application/json",{"Cache-Control":"no-store"})}
      if(url==="/health"){await db.query("select 1 from q limit 1");return out(200,"ok")}
      if(url==="/robots.txt")return out(200,`User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`);
      if(url==="/sitemap.xml")return out(200,`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}/</loc><lastmod>2027-01-01</lastmod></url></urlset>\n`,"application/xml");
      if(url.startsWith("/media/")&&MEDIA.has(url.slice(7)))return media(req,res,url.slice(7));
      const asset=ASSETS[url],page=CACHE[asset?url:PAGES[url]||"404.html"],code=asset||PAGES[url]?200:404,type=asset||"text/html";
      const h={"Cache-Control":asset&&req.url.includes("?v=")?"public, max-age=31536000, immutable":url==="/dashboard"?"no-store":"no-cache","Vary":"Accept-Encoding"};
      return /gzip/.test(req.headers["accept-encoding"]||"")?out(code,page.z,type,{...h,"Content-Encoding":"gzip"}):out(code,page.b,type,h);
    }
    if(req.method!=="POST")return out(405);
    let body="";for await(const c of req){body+=c;if(body.length>2e4)return out(413)}
    let p;try{p=JSON.parse(body)}catch(e){return out(400)}
    const id=clean(p&&p.id,40),quiz=p&&p.quiz==="q2"?"q2":"q1",src=clean(p&&p.src,40).toLowerCase().replace(/[^a-z0-9._-]/g,"")||"direct";
    if(!id)return out(400);
    if(url==="/api/visit"){await db.query("insert into v(id,src) values($1,$2) on conflict do nothing",[id,src]);return out(204)}
    if(url==="/api/stage"){
      if(req.headers["x-dash"]!=="1"||!STAGES.has(p.stage))return out(400);
      await db.query("update q set stage=$2 where id=$1 and done",[id,p.stage]);return out(204)}
    if(url==="/api/event"){
      await db.query("insert into q(id,quiz,step,src) values($1,$2,$3,$4) on conflict(id) do update set step=$3,updated=now() where not q.done",[id,quiz,Math.min(99,Math.max(0,parseInt(p.step)||0)),src]);
      return out(204);
    }
    if(url==="/api/submit"&&/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(p.email||"")){
      const d={first:clean(p.first,60),last:clean(p.last,60),email:clean(p.email,120),phone:clean(p.phone,30),lang:p.lang==="af"?"af":"en"};
      const answers=Object.fromEntries(Object.entries(p.answers||{}).slice(0,30).map(([k,v])=>[clean(k),clean(v,400)]));
      const saved=await db.query("insert into q(id,quiz,done,first,last,email,phone,lang,score,answers,src) values($1,$2,true,$3,$4,$5,$6,$7,$8,$9,$10) on conflict(id) do update set done=true,first=$3,last=$4,email=$5,phone=$6,lang=$7,score=$8,answers=$9,updated=now() where not q.done returning id",[id,quiz,d.first,d.last,d.email,d.phone,d.lang,Math.min(10,Math.max(1,parseInt(p.score)||1)),answers,src]);
      if(saved.rowCount){
        const today=await db.query("select count(*) n from q where emailed and updated>now()-interval '1 day'");
        if(today.rows[0].n<90&&await send(d).catch(e=>console.error("Mail:",e.message)))await db.query("update q set emailed=true where id=$1",[id]);
      }
      return out(204);
    }
    out(404);
  }catch(e){console.error(e.message);if(!res.headersSent)out(500);else res.destroy()}
}).listen(process.env.PORT||3000,"0.0.0.0");
const init=(n=0)=>db.query("create table if not exists q(id text primary key,quiz text,step int default 0,done boolean default false,first text,last text,email text,phone text,lang text,score int,answers jsonb,emailed boolean default false,updated timestamptz default now())").then(()=>db.query("alter table q add column if not exists stage text default 'new'")).then(()=>db.query("alter table q add column if not exists src text default 'direct'")).then(()=>db.query("create table if not exists v(id text primary key,src text,created timestamptz default now())")).then(()=>db.query("create index if not exists q_email on q(lower(email))")).then(()=>console.log("Database ready"),e=>{console.error("Database:",e.message);if(n<20)setTimeout(init,3000,n+1)});
init();
