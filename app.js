/* View layer — renders state and emits jp:* events. */
const emit=(n,d)=>window.dispatchEvent(new CustomEvent("jp:"+n,{detail:d||{}}));
window.JP={mood:"neutral",streak:0};
let lastStreak=null,lastMood="neutral";
function mood(streak){
if(full(T)||streak>=3)return"excited";
if(cnt(T)>0)return"happy";
if(T>3&&cnt(T)==0&&cnt(T-1)==0&&cnt(T-2)==0)return"asleep";
if(T>1&&cnt(T)==0&&cnt(T-1)==0)return"sleepy";
return"neutral";
}
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const chip=c=>c.k=="ai"?`<button class="chip" data-p="${encodeURIComponent(c.q)}">🤖 Salin prompt ChatGPT</button>`:`<a class="chip" target="_blank" rel="noopener" href="https://www.${c.k=="yt"?"youtube.com/results?search_query=":"google.com/search?q="}${encodeURIComponent(c.q)}">${c.k=="yt"?"▶ YouTube":"🔎 Google"}: ${c.q}</a>`;
function stats(){
let s=0,i=T;if(!full(i))i--;while(i>0&&full(i)){s++;i--}
const md=mood(s);
window.JP.streak=s;window.JP.mood=md;
if(lastStreak!==null&&s!==lastStreak){const up=s>lastStreak;emit("streak",{streak:s,increased:up});if(up&&(s==7||s==30||s==60||s==90))emit("milestone",{streak:s})}
lastStreak=s;
if(md!==lastMood){lastMood=md;emit("mood",{mood:md})}
emit("state");
}
/* ---- Peta Task: satu baris per topik, satu kotak per kegiatan ---- */
let petaDone=null,TOTAL=0;
const topic=d=>W[Math.floor((d-1)/7)][0];
const esc=t=>String(t).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
function petaStruct(){
if(petaDone)return;let h="",n=0;
for(let w=0;w<W.length&&w*7<90;w++){let r="";
for(let d=w*7+1;d<=Math.min(90,w*7+7);d++)tasks(d).forEach((x,i)=>{n++;r+=`<button type="button" class="pc" data-d="${d}" data-i="${i}" aria-label="${esc(x.t)}"></button>`});
h+=`<div class="prow"><span class="pgl" title="${esc(W[w][0])}">${esc(W[w][0])}</span><div class="pcs">${r}</div></div>`}
$("#pgrid").innerHTML=h;TOTAL=n;petaDone=true;peta();
}
function peta(){
if(!petaDone)return;let cur=false,n=0;
$$("#pgrid .pc").forEach(c=>{
const on=(S.done[+c.dataset.d]||[]).includes(+c.dataset.i),now=!on&&!cur;
if(on)n++;if(now)cur=true;
c.classList.toggle("f",on);c.classList.toggle("now",now)});
$("#pcnt").textContent=n+" dari "+TOTAL+" kegiatan selesai";
}
/* ---- Grafik: satu lilin = satu hari kalender (dari tanggal selesai yang tercatat) ---- */
const p2=n=>String(n).padStart(2,"0");
const dk=t=>t.getFullYear()+"-"+p2(t.getMonth()+1)+"-"+p2(t.getDate());
const fmtTgl=t=>t.toLocaleDateString("id-ID",{day:"numeric",month:"short"});
function perDate(){const m={};for(const k in S.comp){const a=S.comp[k];if(Array.isArray(a)&&a.length)m[k]=a.length}return m}
function chartDays(){
const m=perDate(),keys=Object.keys(m).sort(),now=new Date();now.setHours(0,0,0,0);
const start=keys.length?new Date(keys[0]+"T00:00:00"):new Date(now.getTime()-13*864e5),out=[];let prev=0;
for(const t=new Date(start);t<=now;t.setDate(t.getDate()+1)){const k=dk(t),c=m[k]||0;out.push({k,t:new Date(t),o:prev,c});prev=c}
return{L:out.slice(-30),has:keys.length>0};
}
function buildChart(){
const el=$("#chart");if(!el)return;
const Wd=Math.max(300,el.clientWidth),Hd=Math.max(60,el.clientHeight),{L,has}=chartDays(),N=Math.max(14,L.length),off=N-L.length;
const PL=34,PR=84,PT=8,PB=22,iw=Wd-PL-PR,ih=Hd-PT-PB,sw=iw/N,cw=Math.min(18,sw*.6);
let mx=5;L.forEach(x=>{mx=Math.max(mx,x.o,x.c)});
const step=mx<=5?1:mx<=10?2:mx<=25?5:10;mx=Math.ceil(mx/step)*step;
const Y=v=>PT+ih-v/mx*ih;
let s=`<svg viewBox="0 0 ${Wd} ${Hd}" width="${Wd}" height="${Hd}">`;
for(let v=0;v<=mx;v+=step)s+=`<line x1="${PL}" y1="${Y(v)}" x2="${Wd-PR}" y2="${Y(v)}" stroke="#e0f2fe"/><text x="${PL-6}" y="${Y(v)+3.5}" text-anchor="end" font-size="10" fill="#0369a1">${v}</text>`;
s+=`<line x1="${PL}" y1="${Y(0)}" x2="${Wd-PR}" y2="${Y(0)}" stroke="#bae6fd" stroke-width="1.5"/>`;
const ev=Math.ceil(L.length/8);
L.forEach((x,i)=>{const cx=PL+(off+i+.5)*sw,yo=Y(x.o),yc=Y(x.c),up=x.c>x.o,dn=x.c<x.o,col=up?"#22c55e":dn?"#ef4444":"#94a3b8";
let b="";if(has)b=up||dn?`<rect x="${cx-cw/2}" y="${Math.min(yo,yc)}" width="${cw}" height="${Math.max(2,Math.abs(yo-yc))}" rx="2" fill="${col}"/>`:`<line x1="${cx-cw/2}" y1="${yc}" x2="${cx+cw/2}" y2="${yc}" stroke="${col}" stroke-width="2"/>`;
s+=`<g class="cd" data-k="${x.k}">${b}<rect x="${cx-sw/2}" y="${PT}" width="${sw}" height="${ih}" fill="transparent"/></g>`;
if(i==L.length-1||(i%ev==0&&L.length-1-i>=ev/2))s+=`<text x="${cx}" y="${Hd-6}" text-anchor="middle" font-size="10" fill="#0369a1">${fmtTgl(x.t)}</text>`});
if(!has)s+=`<text x="${PL+iw/2}" y="${PT+ih/2}" text-anchor="middle" font-size="14" fill="#475569">Belum ada task selesai. Klik dua kali sebuah kotak untuk mulai.</text>`;
el.innerHTML=s+"</svg>";
}
const chartDay=()=>buildChart();
const ku=$("#kumo"),bd=ku.querySelector(".body"),sy=$("#say"),eyes=$$(".eye"),stg=$("#stage");let sayT;
const say=t=>{sy.textContent=t;sy.classList.add("on");clearTimeout(sayT);sayT=setTimeout(()=>sy.classList.remove("on"),2800)};
const anim=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
const CHEER=["いいね！ Bagus!","すごい！ Hebat!","がんばって！ Semangat!","その調子！ Pertahankan!"];
function cheer(big){anim(bd,big?"spin":"hop");if(big){const r=ku.getBoundingClientRect();burst(r.left+46,r.top+20,70)}say(CHEER[Math.random()*4|0]);emit("cheer",{big:!!big})}
ku.onclick=()=>cheer(Math.random()<.3);
ku.onkeydown=e=>{if(e.key=="Enter"||e.key==" "||e.key=="Spacebar"){e.preventDefault();ku.click()}};
const PK=["249,168,212","244,114,182","251,207,232"],pk=()=>PK[Math.random()*3|0];
const cv=$("#fx"),cx=cv.getContext("2d");let P=[],PW,PH,ox=-999,oy=-999,nx=0,ny=0,px=0,py=0,last=-1e5;
const fit=()=>{PW=cv.width=innerWidth;PH=cv.height=innerHeight};fit();addEventListener("resize",fit);
addEventListener("pointermove",e=>{ox=e.clientX;oy=e.clientY;nx=ox/innerWidth*2-1;ny=oy/innerHeight*2-1;last=performance.now()});
addEventListener("pointerup",()=>{ox=oy=-999});
for(let i=0;i<(innerWidth<600?13:25);i++){const z=.4+Math.random()*.9;P.push({x:Math.random()*PW,y:Math.random()*PH,z,s:z*7,v:z*1.1+.2,a:Math.random()*6.3,w:.012+Math.random()*.02,r:Math.random()*6.3,c:pk()})}
function burst(x,y,n){if(window.fx3d){window.fx3d.burst(x,y,n);return}for(let i=0;i<n;i++){const a=Math.random()*6.3,v=2+Math.random()*6;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,z:1,s:4+Math.random()*5,a:Math.random()*6,w:.05,r:Math.random()*6,life:90,c:pk()})}}
function loop(t){
const idle=t-last>2500,tx=idle?Math.sin(t/1700)*.5:nx,ty=idle?Math.cos(t/2300)*.3:ny;
px+=(tx-px)*.06;py+=(ty-py)*.06;
stg.style.setProperty("--px",px.toFixed(3));stg.style.setProperty("--py",py.toFixed(3));
const r=ku.getBoundingClientRect(),dx=ox-(r.left+46),dy=oy-(r.top+28),dd=Math.hypot(dx,dy)||1,k=ox<0?0:Math.min(4,dd/40)/dd;
eyes.forEach(e=>e.style.translate=dx*k+"px "+dy*k+"px");
if(window.fx3d)P=P.filter(p=>p.life>0);
cx.clearRect(0,0,PW,PH);P=P.filter(p=>!(p.life<=0));
for(const p of P){
p.a+=p.w;p.r+=.02;
if(p.life){p.life--;p.vy+=.18;p.vx*=.985;p.x+=p.vx;p.y+=p.vy}
else{p.y+=p.v;p.x+=Math.sin(p.a)*.9*p.z+.3;if(p.y>PH+20){p.y=-20;p.x=Math.random()*PW}if(p.x>PW+20)p.x=-20;if(p.x<-20)p.x=PW+20}
const X=p.x-(p.life?0:px*p.z*40),Y=p.y-(p.life?0:py*p.z*24);
if(!p.life){const ex=X-ox,ey=Y-oy,q=ex*ex+ey*ey;if(q<16000){const f=(1-q/16000)*5/Math.sqrt(q+1);p.x+=ex*f;p.y+=ey*f}}
cx.save();cx.translate(X,Y);cx.rotate(p.r);cx.scale(1,.55+.45*Math.sin(p.a*2));
cx.fillStyle=`rgba(${p.c},${p.life?Math.min(.9,p.life/30):.4+p.z*.4})`;
cx.beginPath();cx.ellipse(0,0,p.s,p.s*.62,0,0,6.3);cx.fill();cx.restore();
}
requestAnimationFrame(loop);
}
if(!RM)requestAnimationFrame(loop);
const copyPrompt=b=>{const p=decodeURIComponent(b.dataset.p);(navigator.clipboard?navigator.clipboard.writeText(p):Promise.reject()).then(()=>{say("Prompt disalin! Tempel di ChatGPT");if(window.JPSound)JPSound.play("copy")},()=>prompt("Salin prompt ini:",p))};
window.addEventListener("jp:state",()=>{if(window.petaRefresh)petaRefresh()});
window.petaRefresh=peta;
/* Tooltip kotak: nama kegiatan + topik, tanpa hari/tanggal */
const tipShow=b=>{const d=+b.dataset.d,r=b.getBoundingClientRect(),tip=$("#ptip");tip.textContent=tasks(d)[+b.dataset.i].t+" · "+topic(d);tip.style.left=r.left+r.width/2+"px";tip.style.top=r.top-8+"px";tip.classList.add("on")};
const tipHide=()=>$("#ptip").classList.remove("on");
$("#pgrid").addEventListener("pointerover",e=>{const b=e.target.closest(".pc");b?tipShow(b):tipHide()});
$("#pgrid").addEventListener("pointerleave",tipHide);
$("#pgrid").addEventListener("focusin",e=>{const b=e.target.closest(".pc");if(b)tipShow(b)});
$("#pgrid").addEventListener("focusout",tipHide);
/* ---- Panel detail task: double klik kotak di grid Peta Task ---- */
const tm={el:$("#tmodal"),panel:$("#tmpanel"),d:null,i:null,lastFocus:null};
function tmFill(){
const d=tm.d,i=tm.i,x=tasks(d)[i],dn=S.done[d]||[],on=dn.includes(i);
$("#tmtitle").textContent=x.t;
$("#tmsub").textContent=topic(d);
$("#tmdur").textContent=x.m+" mnt";
$("#tmsteps").innerHTML=x.s.map(s=>`<li>${s}</li>`).join("");
const ch=$("#tmchips");ch.innerHTML=x.c.map(chip).join(" ");ch.style.display=x.c.length?"":"none";
$$("#tmchips [data-p]").forEach(b=>b.onclick=()=>copyPrompt(b));
const tg=$("#tmtoggle");tg.textContent=on?"Batalkan selesai":"Tandai selesai";tg.classList.toggle("undo",on);
}
const unmark=(d,i)=>{for(const k of Object.keys(S.comp).sort().reverse()){const a=S.comp[k],x=a.findIndex(p=>p[0]==d&&p[1]==i);if(x>-1){a.splice(x,1);if(!a.length)delete S.comp[k];return}}};
function tmOpen(d,i){
tm.d=d;tm.i=i;tm.lastFocus=document.activeElement;
tmFill();tm.el.hidden=false;document.body.classList.add("tmopen");
requestAnimationFrame(()=>tm.el.classList.add("on"));
$("#tmx").focus();
}
function tmClose(){
if(tm.el.hidden)return;
tm.el.classList.remove("on");document.body.classList.remove("tmopen");
setTimeout(()=>{if(!tm.el.classList.contains("on"))tm.el.hidden=true},170);
if(tm.lastFocus&&tm.lastFocus.isConnected)tm.lastFocus.focus();
tm.d=tm.i=null;
}
$("#pgrid").addEventListener("dblclick",e=>{const b=e.target.closest(".pc");if(!b)return;e.preventDefault();tipHide();tmOpen(+b.dataset.d,+b.dataset.i)});
$("#tmov").onclick=tmClose;
$("#tmx").onclick=tmClose;
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!tm.el.hidden)tmClose()});
$("#tmtoggle").onclick=()=>{
const d=tm.d,i=tm.i;if(d==null)return;
const a=S.done[d]=S.done[d]||[],was=full(d),on=!a.includes(i);
if(on)a.push(i);else a.splice(a.indexOf(i),1);
if(on)markDone(d,i);else unmark(d,i);save();stats();chartDay();peta();
emit("task",{day:d,index:i,done:on});
if(on){burst(innerWidth/2,innerHeight/2,16);
if(!was&&full(d)){cheer(true);say("🎉 Satu set kegiatan tuntas! すごい！");emit("daydone",{day:d});if(d==30||d==60||d==90)emit("boss",{day:d})}else cheer(false)}
tmFill();
};
$("#chart").onpointerover=e=>{const c=e.target.closest(".cd");if(!c)return;const k=c.dataset.k,t=new Date(k+"T00:00:00"),y=new Date(t);y.setDate(y.getDate()-1);const m=perDate();$("#tip").textContent=fmtTgl(t)+": "+(m[k]||0)+" task (kemarin "+(m[dk(y)]||0)+")"};
$("#chart").onpointerleave=()=>{$("#tip").textContent=""};
/* Toolbar: tersembunyi, muncul/hilang dengan klik dua kali pada judul */
const tb=$("#toolbar"),ttl=$("#ttl");
ttl.title="Klik dua kali untuk menu";
ttl.addEventListener("dblclick",e=>{e.preventDefault();tb.classList.toggle("show")});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&tm.el.hidden)tb.classList.remove("show")});
document.addEventListener("pointerdown",e=>{if(tb.classList.contains("show")&&!e.target.closest("#toolbar,#ttl"))tb.classList.remove("show")});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.08});
$$(".rv").forEach(c=>io.observe(c));
stats();buildChart();petaStruct();
setTimeout(()=>say("こんにちは！ Ayo mulai belajar"),1200);
