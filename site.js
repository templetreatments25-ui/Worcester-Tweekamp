"use strict";
/* ---------- questions, scoring and follow-up text (unchanged from the approved version) ---------- */
const yn=[{v:"yes",en:"Yes"},{v:"no",en:"No"}];
const gender=[{v:"f",en:"Female"},{v:"m",en:"Male"},{v:"nb",en:"Non-binary"},{v:"o",en:"Other"}];
const sports=["Running","Swimming","Rugby","Football (soccer)","Cricket","Netball","Athletics","Cycling","Hockey","Other"].map(e=>({v:e,en:e}));
const freq=["Never","Once a week","Twice a week","Three times a week","Four times a week","Five times a week","Six times a week","Every day"].map((s,i)=>({v:i,en:s}));
const will=[{v:"yes",en:"Yes"},{v:"maybe",en:"Maybe"},{v:"notyet",en:"Not yet"}];
const when=[{v:"week",en:"This week"},{v:"month",en:"Within a month"},{v:"later",en:"Later"}];
const lift=[{v:"yes",en:"Yes"},{v:"lift",en:"I would need a lift"},{v:"unsure",en:"Not sure yet"}];
const circ=["Student","Working","Stay-at-home parent","Retired","Other"].map(e=>({v:e,en:e}));
const Q={
q1:{n:1,quiz:"Join",qs:[
{id:"first",t:"text",en:"First name",req:1},{id:"last",t:"text",en:"Surname",req:1},
{id:"age",t:"age",en:"Age (0 to 99)",req:1},
{id:"gender",t:"radio",en:"Gender",o:gender,req:1},
{id:"email",t:"email",en:"Email address",req:1},{id:"phone",t:"tel",en:"Mobile phone number",req:1},
{id:"worc",t:"radio",en:"Do you live in Worcester?",o:yn,req:1},
{id:"club",t:"radio",en:"Are you currently a member of a sports team or sports club?",o:yn,req:1},
{id:"freq",t:"radio",en:"How many times a week do you exercise?",o:freq,req:1},
{id:"sports",t:"check",en:"Which sports do you currently participate in?",o:sports},
{id:"dis",t:"text",en:"What is your disability?",req:1},
{id:"aid",t:"radio",en:"Do you have medical aid?",o:yn,req:1},
{id:"will",t:"radio",en:"Would you like to come to practice every week?",o:will,req:1},
{id:"start",t:"radio",en:"When could you start coming to practice?",o:when,req:1},
{id:"lift",t:"radio",en:"Can you get to Worcester Gymnasium on practice days?",o:lift,req:1},
{id:"why",t:"words",en:"Why would you like to join Worcester Tweekamp? (optional, up to 35 words)"}]},
q2:{n:2,quiz:"Volunteer guide",qs:[
{id:"first",t:"text",en:"First name",req:1},{id:"last",t:"text",en:"Surname",req:1},
{id:"age",t:"age",en:"Age",req:1},
{id:"email",t:"email",en:"Email address",req:1},{id:"phone",t:"tel",en:"Mobile phone number",req:1},
{id:"aid",t:"radio",en:"Do you have medical aid?",o:yn,req:1},
{id:"gender",t:"radio",en:"Gender",o:gender,req:1},
{id:"dstat",t:"radio",en:"Disability status",o:[{v:"d",en:"Disabled"},{v:"a",en:"Able-bodied"}],req:1},
{id:"guided",t:"radio",en:"Have you ever guided a disabled or visually impaired runner before?",o:yn,req:1},
{id:"club",t:"radio",en:"Are you currently a member of a sports team or sports club?",o:yn,req:1},
{id:"sports",t:"check",en:"Which sports do you currently participate in?",o:sports},
{id:"avail",t:"radio",en:"How often would you be available to volunteer as a guide?",o:freq.slice(0,4),req:1},
{id:"start",t:"radio",en:"When could you start helping at practice?",o:when,req:1},
{id:"lift",t:"radio",en:"Can you get to Worcester Gymnasium on practice days?",o:lift,req:1},
{id:"circ",t:"radio",en:"Which best describes your current circumstances?",o:circ,req:1}]}};
const PERS={q1:["first","last","age","gender","email","phone","aid","dis"],q2:["first","last","age","gender","email","phone","aid","dstat"]};
for(const k in Q){const P=PERS[k],at=x=>P.indexOf(x.id)<0?99:P.indexOf(x.id);Q[k].qs.sort((a,b)=>at(a)-at(b))}
/* Scoring out of 10, approved by Andre Burger. It only decides who Andre follows up first. Everyone gets the same welcome. Disability, gender, age, medical aid, transport and how much someone writes never score. */
const det=a=>a.first&&a.last&&a.email&&a.phone?2:0,startPts=a=>({week:3,month:2,later:1})[a.start]||0,active=a=>(a.freq>0||(a.sports||[]).length)?1:0;
const score={
q1:a=>Math.max(1,det(a)+(({yes:3,maybe:1})[a.will]||0)+startPts(a)+(a.worc==="yes"?1:0)+active(a)),
q2:a=>Math.max(1,det(a)+(a.avail>=2?3:a.avail===1?2:0)+startPts(a)+(a.guided==="yes"?1:0)+active(a))};
const PRACTICE={place:"Worcester Gymnasium"};
function email(first){const p=PRACTICE;return{subject:"Welcome to Worcester Tweekamp, "+first+"!",body:`Hi ${first},

It's Andre here. Thank you for taking the time to complete the quiz. I'm really glad you're interested!

At Worcester Tweekamp, everyone is welcome. We train, we laugh (often at my jokes, which don't always land) and we help each other get further. You don't have to be anyone special, just come as you are.

Here's where to find us:
Mondays: running, 17:15 to 18:15
Wednesdays: swimming, 17:15 to 18:15
Place: ${p.place}

If you have questions about practice times, competitions or where to park, just reply to this email.

We hope to see you soon at practice and to get to know you.

Take care,
Andre Burger
Worcester Tweekamp`}}
const ENDPOINT="https://formspree.io/f/xzegvajb"; // sends every application to the club mailbox
const SRC=(()=>{try{const q=new URLSearchParams(location.search),t=(q.get("utm_source")||q.get("src")||q.get("ref")||"").toLowerCase().replace(/[^a-z0-9._-]/g,"").slice(0,30);if(t)return t;if(document.referrer){const h=new URL(document.referrer).hostname.replace(/^www\./,"");if(h&&h!==location.hostname)return h.slice(0,40)}}catch(e){}return"direct"})();

/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const post=(u,d)=>fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d),keepalive:true,signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined});
const track=(u,d)=>{post(u,d).catch(()=>{})};
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const say=m=>{const s=$("#status");s.textContent="";setTimeout(()=>s.textContent=m,60)};
const calm=matchMedia("(prefers-reduced-motion: reduce)");
track("/api/visit",{id:rid(),src:SRC});

/* ---------- page ---------- */
const bar=$("#bar");
new IntersectionObserver(e=>bar.classList.toggle("on",!e[0].isIntersecting),{rootMargin:"-88px 0px 0px"}).observe($(".hero .in"));
const films=$$("[data-film]");
films.forEach(f=>{const v=$("video",f),b=$(".play",f);
 b.onclick=()=>{v.controls=true;b.hidden=true;v.focus();v.play().catch(()=>{})};
 v.onplay=()=>{b.hidden=true;v.controls=true;films.forEach(o=>{const w=$("video",o);if(w!==v)w.pause()})};
 v.onended=()=>{if(!document.fullscreenElement){v.controls=false;b.hidden=false}}});

if(!calm.matches){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in-v");io.unobserve(e.target)}}),{rootMargin:"0px 0px -10% 0px"});
 $$("section h2,.film,.story p,.start").forEach(e=>{if(e.getBoundingClientRect().top<innerHeight)return;
  const sib=[...e.parentNode.children].filter(x=>x.tagName===e.tagName).indexOf(e);e.style.setProperty("--d",Math.min(sib,3)*.08+"s");e.classList.add("rv");io.observe(e)});
}

/* ---------- application: one question per screen ---------- */
const app=$("#app"),st={q1:{step:0,a:{}},q2:{step:0,a:{}}};
const TITLE={q1:"Join the club",q2:"Become a guide"},SHORT={first:"First name",last:"Surname",age:"Age",gender:"Gender",email:"Email",phone:"Mobile number",aid:"Medical aid",dis:"Disability",dstat:"Disability",worc:"In Worcester",club:"Sports clubs",freq:"Exercise",sports:"Sports",will:"Practice",start:"Start date",lift:"Transport",why:"Your reason",guided:"Experience",avail:"Availability",circ:"Circumstances"};
const X='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
/* Every start first offers the club song. Choosing it adds pause, mute and stop buttons above the questions. */
let gate=false,K="q1",editing=false,opener=null,song=null,busy=false;
const wc=t=>t.trim()?t.trim().split(/\s+/).length:0;
const digits=v=>String(v).replace(/\D/g,"").replace(/^(?:00)?27(?=\d{9}$)/,"0").replace(/^(?:00)?270(?=\d{9}$)/,"0");
const show=(x,v)=>{if(!x.o)return v||"";if(x.t==="check")return(v||[]).map(i=>x.o.find(o=>o.v===i).en).join(", ");const o=x.o.find(o=>String(o.v)===String(v));return o?o.en:""};
function problem(x,v){
 if(x.req&&(v===undefined||v===null||String(v).trim()===""))return x.o?"Choose an answer to continue.":"This question needs an answer before you continue.";
 if(x.t==="age"&&!/^\d{1,2}$/.test(v))return"Enter a whole number from 0 to 99.";
 if(x.t==="email"&&!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(v))return"Enter an email address like name@example.com.";
 if(x.t==="tel"&&!/^0\d{9}$/.test(digits(v)))return"Enter a South African mobile number with 10 digits, like 082 123 4567.";
 if(x.t==="words"&&wc(v||"")>35)return"Your answer is over 35 words. Shorten it to 35 words or fewer.";
 return""}
function read(x){
 if(x.t==="check")return $$("input:checked",app).map(i=>i.value);
 if(x.o){const r=$("input:checked",app);return r?(x.id==="freq"||x.id==="avail"?+r.value:r.value):undefined}
 const v=$("#f",app).value.trim();return x.t==="tel"&&/^0\d{9}$/.test(digits(v))?digits(v).replace(/(\d{3})(\d{3})(\d{4})/,"$1 $2 $3"):v}
function field(x,v){
 const title=esc(x.en.replace(/ \((optional, up to 35 words|0 to 99)\)/,""));
 if(x.o){const ck=x.t==="check";return`<fieldset aria-describedby="where"><legend class="q" tabindex="-1" data-focus>${title}</legend>${ck?'<p class="hint">Choose all that apply, or skip this one.</p>':""}<div class="opts">${x.o.map(o=>`<label class="opt"><input type="${ck?"checkbox":"radio"}" name="${x.id}" value="${esc(o.v)}" ${(ck?(v||[]).includes(o.v):String(v)===String(o.v))?"checked":""}><span>${esc(o.en)}</span></label>`).join("")}</div></fieldset>`}
 const label=`<label class="q" for="f">${title}</label>`,base=`id="f" aria-describedby="where err" data-focus`;
 if(x.t==="words")return`${label}<p class="hint">Optional. Up to 35 words.</p><textarea class="field" rows="4" ${base}>${esc(v)}</textarea><p class="hint" id="wc" style="margin:8px 0 0" aria-live="polite"></p>`;
 if(x.t==="age")return`<div class="age">${label}<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" aria-required="true" value="${esc(v)}" ${base}><div class="dial" aria-hidden="true"><div class="ticks" tabindex="-1">${Array.from({length:100},(_,i)=>i%10?"<s></s>":`<s data-n="${i}"></s>`).join("")}</div></div></div>`;
 const t={text:'type="text"',email:'type="email" autocomplete="email" autocapitalize="none"',tel:'type="tel" autocomplete="tel" placeholder="082 123 4567"'}[x.t],ac={first:'autocomplete="given-name"',last:'autocomplete="family-name"'}[x.id]||"";
 return`${label}<input class="field" ${t} ${ac} spellcheck="false" aria-required="true" value="${esc(v)}" ${base}>`}
const headHTML=()=>`<div class="ahead"><strong id="apptitle">${TITLE[K]}</strong><button class="icb" type="button" data-do="close" aria-label="Close. Your answers are kept while this page is open" title="Close">${X}</button></div>`;
const musicHTML=()=>song?`<div class="tune" role="group" aria-label="Music"><button type="button" data-do="play">${song.paused?"Play music":"Pause music"}</button><button type="button" data-do="mute" aria-pressed="${song.muted}">Mute</button><button type="button" data-do="stop">Stop music</button></div>`:"";
const hush=()=>{if(song){song.pause();song.currentTime=0;song=null}};
function render(){
 const s=st[K],qs=Q[K].qs,n=qs.length,x=qs[s.step];let h;
 if(gate)h=`<form>${headHTML()}<div class="abody"><h2 class="q" tabindex="-1" data-focus>Background music</h2><p>A music track will play softly in the background while you answer the questions. You can pause, mute or stop it at any time, and the quiz works without it.</p></div><div class="anav pick"><button class="btn main" type="button" data-do="with">Continue with music</button><button class="btn line" type="button" data-do="without">Continue without music</button></div></form>`;
 else if(s.done)h=`<form>${headHTML()}<div class="abody done"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 7"/></svg><h2 class="q" tabindex="-1" data-focus style="margin-top:16px">Thank you, ${esc(s.a.first)}.</h2><p>Your application is in, and the club will contact you.</p><p>Training is at Worcester Gymnasium: running on Mondays and swimming on Wednesdays, both 17:15 to 18:15.</p></div><div class="anav"><button class="btn main" type="button" data-do="close">Back to the website</button></div></form>`;
 else if(x){const left=Math.max(1,Math.ceil((n-s.step)*15/60));
  h=`<form novalidate>${headHTML()}${musicHTML()}<div class="prog" id="where"><p>${editing?"Changing one answer":(PERS[K].includes(x.id)?"About you":"About sport and the club")+`<span aria-hidden="true"> · </span><span class="sr">. About </span>${left} min left`}</p><div aria-hidden="true"><i style="transform:scaleX(${(s.step+1)/n})"></i></div></div><div class="abody"><div class="swap">${field(x,s.a[x.id])}</div><p class="err" id="err" role="alert"></p></div><div class="anav"><button class="btn line" type="button" data-do="back">${s.step||editing?"Back":"Close"}</button><button class="btn main" type="submit">${editing?"Save answer":"Next"}</button></div></form>`}
 else{const kid=+s.a.age<18;
  h=`<form novalidate>${headHTML()}${musicHTML()}<div class="abody"><h2 class="q" tabindex="-1" data-focus>Check your answers</h2><dl class="rev">${qs.map((q,i)=>`<div><span><dt>${esc(SHORT[q.id])}</dt><dd>${esc(show(q,s.a[q.id]))||"Not answered"}</dd></span><button type="button" data-edit="${i}" aria-label="Change ${esc(SHORT[q.id].toLowerCase())}">Change</button></div>`).join("")}</dl><label class="opt consent"><input type="checkbox" id="ok" aria-describedby="err" ${s.ok?"checked":""}><span>${kid?"I am the applicant’s parent or guardian, and I agree that Worcester Tweekamp may use these answers to respond to this application (POPIA).":"I agree that Worcester Tweekamp may use my answers to respond to my application (POPIA)."}</span></label><p style="margin-top:12px"><a href="/privacy" target="_blank" rel="noopener">How we look after your information<span class="sr"> (opens in a new tab)</span></a></p><p class="err" id="err" role="alert"></p></div><div class="anav"><button class="btn line" type="button" data-do="back">Back</button><button class="btn main" type="submit">Send application</button></div></form>`}
 app.innerHTML=h;
 const f=$("[data-focus]",app);f&&f.focus({preventScroll:true});
 if(x&&!s.done&&!gate){if(x.t==="age")dial($("#f",app),$(".ticks",app));
  if(!x.o)$("#f",app).addEventListener("input",ready);else app.querySelectorAll("input").forEach(i=>i.onchange=ready);ready()}
}
/* Next looks inactive until there is an answer, but stays reachable so a screen reader user hears what is missing. */
function ready(){const s=st[K],x=Q[K].qs[s.step];if(!x)return;const v=read(x),w=$("#wc",app);if(w)w.textContent=`${wc(v||"")} of 35 words`;
 const b=$("[type=submit]",app);if(x.req&&(v===undefined||v===""))b.setAttribute("aria-disabled","true");else b.removeAttribute("aria-disabled");if(!problem(x,v))fail("")}
function fail(m){const e=$("#err",app);if(!e)return;e.textContent=m;const f=$("#f",app)||$("#ok",app);if(f)m?f.setAttribute("aria-invalid","true"):f.removeAttribute("aria-invalid");if(m)e.scrollIntoView({block:"nearest"})}
/* A ruler to flick through ages. The number above it stays a normal text box for keyboards and screen readers. */
function dial(inp,t){const w=12;let mine=false,user=false;
 const to=(n,sm)=>{mine=true;t.scrollTo({left:n*w,behavior:sm&&!calm.matches?"smooth":"auto"});clearTimeout(to.t);to.t=setTimeout(()=>mine=false,sm?600:120)};
 to(inp.value===""?30:+inp.value);
 ["pointerdown","wheel","touchstart"].forEach(e=>t.addEventListener(e,()=>{user=true;mine=false},{passive:true}));
 t.addEventListener("scroll",()=>{if(mine||!user)return;const n=Math.max(0,Math.min(99,Math.round(t.scrollLeft/w)));if(inp.value!==String(n)){inp.value=n;ready()}},{passive:true});
 let sx=null,sl=0;
 t.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;sx=e.clientX;sl=t.scrollLeft;t.setPointerCapture(e.pointerId);t.style.scrollSnapType="none"});
 t.addEventListener("pointermove",e=>{if(sx!==null)t.scrollLeft=sl-(e.clientX-sx)});
 const up=()=>{if(sx===null)return;sx=null;t.style.scrollSnapType=""};t.addEventListener("pointerup",up);t.addEventListener("pointercancel",up);
 inp.addEventListener("input",()=>{inp.value=inp.value.replace(/\D/g,"");user=false;if(inp.value!=="")to(+inp.value,true)});
 inp.addEventListener("keydown",e=>{const d={ArrowUp:1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];if(!d)return;e.preventDefault();user=false;const n=Math.max(0,Math.min(99,(inp.value===""?30:+inp.value)+d));inp.value=n;to(n,true);ready()})}

function keep(){if(gate)return;const s=st[K],x=Q[K].qs[s.step];if(x&&!s.done)s.a[x.id]=read(x)}
function open(k,from){
 K=k;opener=from;editing=false;gate=true;const s=st[k];
 if(s.done)st[k]={step:0,a:{}};
 if(!st[k].id){st[k].id=rid();track("/api/event",{id:st[k].id,quiz:k,step:st[k].step,src:SRC})}
 films.forEach(f=>$("video",f).pause());
 document.documentElement.classList.add("lock");app.showModal();render();history.pushState({app:1},"")}
function shut(){clearTimeout(late);if(!app.open)return;keep();hush();app.close();app.innerHTML="";document.documentElement.classList.remove("lock");sync();opener&&opener.focus({preventScroll:true});if(!st[K].done)say("Closed. Your answers are kept while this page is open.")}
let late; // closes the form even if the browser never reports the "back"
const leave=()=>{if(busy)return;if(!(history.state&&history.state.app))return shut();history.back();clearTimeout(late);late=setTimeout(shut,500)};
addEventListener("popstate",()=>{if(!busy)shut()});
app.addEventListener("cancel",e=>{e.preventDefault();leave()});
app.addEventListener("click",e=>{
 if(busy)return;
 const ed=e.target.closest("[data-edit]");if(ed){st[K].ok=$("#ok",app).checked;st[K].step=+ed.dataset.edit;editing=true;return render()}
 const b=e.target.closest("[data-do]");if(!b)return;const s=st[K],n=Q[K].qs.length;
 if(b.dataset.do==="close")leave();
 const d=b.dataset.do;
 if(d==="with"){song=new Audio("/media/quiz.mp3");song.loop=true;song.volume=.15;song.onplay=song.onpause=()=>{const p=$("[data-do=play]",app);if(p&&song)p.textContent=song.paused?"Play music":"Pause music"};song.play().catch(()=>{})}
 if(d==="with"||d==="without"){gate=false;render()}
 if(d==="play")song.paused?song.play().catch(()=>{}):song.pause();
 if(d==="mute"){song.muted=!song.muted;b.setAttribute("aria-pressed",song.muted)}
 if(d==="stop"){song.pause();song.currentTime=0}
 if(b.dataset.do==="back"){if(editing){editing=false;s.step=n}else if(s.step===0)return leave();else{if(s.step===n)s.ok=$("#ok",app).checked;keep();s.step--}render()}});
app.addEventListener("submit",e=>{e.preventDefault();if(busy||gate)return;const s=st[K],qs=Q[K].qs,x=qs[s.step];
 if(!x)return send();
 const v=read(x),m=problem(x,v);if(m){fail(m);const f=$("#f",app)||$("input",app);f.focus();return}
 s.a[x.id]=v;if(editing){editing=false;s.step=qs.length;if(x.id==="age")s.ok=false}else s.step++;
 track("/api/event",{id:s.id,quiz:K,step:s.step,src:SRC});render()});
async function send(){
 const s=st[K],q=Q[K],a=s.a;s.ok=$("#ok",app).checked;if(!s.ok){fail("Tick the box above to send your application.");$("#ok",app).focus();return}
 const b=$("[type=submit]",app);busy=true;b.textContent="Sending";b.setAttribute("aria-disabled","true");fail("");
 const sc=score[K](a),when=new Date().toISOString(),em=email(a.first),ans={};q.qs.forEach(x=>ans[x.en]=show(x,a[x.id]));
 const flat={_subject:`New ${q.quiz} application: ${a.first} ${a.last} (${sc}/10)`,email:a.email,name:`${a.first} ${a.last}`,quiz:q.quiz,score:`${sc} out of 10`,submitted:when,site_language:"en",...ans,andre_follow_up_subject:em.subject,andre_follow_up_email:em.body};
 const must=r=>{if(!r.ok)throw new Error(r.status)};
 // The club database and the club mailbox both get it. One of them receiving it is enough to count as sent.
 const jobs=[post("/api/submit",{id:s.id,quiz:K,src:SRC,lang:"en",score:sc,first:a.first,last:a.last,email:a.email,phone:a.phone,answers:ans}).then(must)];
 if(!["localhost","127.0.0.1"].includes(location.hostname))jobs.push(fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(flat),signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined}).then(must));
 const ok=(await Promise.allSettled(jobs)).some(r=>r.status==="fulfilled");busy=false;
 if(!ok){b.textContent="Send application";b.removeAttribute("aria-disabled");fail("We could not send your application. Check your connection and try again. Your answers are still here.");return}
 s.done=true;hush();try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}render()}

const starts=$$("[data-quiz]");
function sync(){starts.forEach(b=>{const s=st[b.dataset.quiz];b.textContent=!s.done&&s.step?"Continue":"Start"})}
starts.forEach(b=>b.onclick=()=>open(b.dataset.quiz,b));
if(history.state&&history.state.app)history.replaceState(null,"");
