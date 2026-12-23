/* ===== ملعب الأبطال 3D — لعبة كاملة في ملف واحد =====
   ارفعه من: اللعبة ← ➕ إضافة لعبة جديدة ← 📎 أرفق ملف اللعبة. */
(function(){
const ID='ftb',KEY='plg_'+ID;
window.RCTH=window.RCTH||{};window.RCTH[KEY]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 90\"><rect width=\"160\" height=\"90\" fill=\"#1f8f3a\"/><g fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"><rect x=\"10\" y=\"8\" width=\"140\" height=\"74\"/><path d=\"M80 8v74\"/><circle cx=\"80\" cy=\"45\" r=\"14\"/></g><g stroke=\"#fff\" stroke-width=\"2\"><circle cx=\"40\" cy=\"30\" r=\"7\" fill=\"#e11d48\"/><circle cx=\"40\" cy=\"60\" r=\"7\" fill=\"#e11d48\"/><circle cx=\"110\" cy=\"45\" r=\"7\" fill=\"#2563eb\"/></g><text x=\"80\" y=\"26\" font-size=\"12\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fff\" font-family=\"Tajawal,sans-serif\">\u0645\u0644\u0639\u0628 \u0627\u0644\u0623\u0628\u0637\u0627\u0644 3D</text></svg>");

/* ===== ملعب الأبطال 3D ===== */
window.ftbOpen=function(list,who,sec){
if(document.getElementById('ftb'))return;
const V=RC3D.v,nk=n=>String(n).trim().slice(0,14).trim(),mine=V?nk(RC3D.myName()):'';
const mix=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const bank=(list||[]).filter(a=>a&&a.length>2).map(a=>({q:a[0],a:a[1],w:a.slice(2,5),img:a.img}));
let SEC=+sec>0?Math.min(600,Math.max(5,+sec)):20,muted=false,ac=null,closed=false,DUR=300;
const FW=100,FH=60,GY0=23,GY1=37,K=.66,TN=['النسور','الصقور'],TC=[['#e11d48','#fff'],['#2563eb','#fff']],SK=['#f6c9a0','#d9a074','#a96f48','#ffd9b8'];
const actx=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}};
function tone(f,d,o,type,v,f2){if(muted)return;const A=actx();if(!A)return;try{const t=A.currentTime+(o||0),os=A.createOscillator(),g=A.createGain();os.type=type||'sine';os.frequency.setValueAtTime(f,t);if(f2)os.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.1,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);os.connect(g);g.connect(A.destination);os.start(t);os.stop(t+d+.02)}catch(e){}}
function noise(d,f1,f2,v,o){if(muted)return;const A=actx();if(!A)return;try{const t=A.currentTime+(o||0),n=A.sampleRate*d|0,b=A.createBuffer(1,n,A.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain();s.buffer=b;fl.type='bandpass';fl.frequency.setValueAtTime(f1,t);fl.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.1,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(fl);fl.connect(g);g.connect(A.destination);s.start(t)}catch(e){}}
const sfx={whistle:()=>{tone(2200,.18,0,'sine',.08);tone(2200,.4,.22,'sine',.08)},goal:()=>{noise(1.6,500,1800,.14);[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,i*.1,'triangle',.09))},kick:()=>{tone(180,.1,0,'sine',.12,70);noise(.08,900,300,.05)},sup:()=>{tone(300,.35,0,'sawtooth',.07,1200);noise(.3,500,3000,.07)},right:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,i*.08,'sine',.1)),wrong:()=>tone(220,.4,0,'sawtooth',.08,120),save:()=>{tone(400,.15,0,'triangle',.08);noise(.15,1500,600,.06)},win:()=>[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.4,i*.12,'sine',.1)),cd:()=>tone(880,.12,0,'square',.05),turbo:()=>{tone(300,.4,0,'sawtooth',.06,900)}};

/* ---------- بنية ---------- */
const el=document.createElement('div');el.id='ftb';el.dir='rtl';document.body.appendChild(el);document.body.classList.add('ftbon');
el.innerHTML=`<style>
body.ftbon #hbar{display:none!important}
#ftb{position:fixed;inset:0;z-index:9000;color:#fff;font-family:Tajawal,sans-serif;overflow:hidden;background:#0a3d1a;touch-action:none;user-select:none;-webkit-user-select:none}
#ftb *{box-sizing:border-box}#ftb [hidden]{display:none!important}
#ftb .ow{position:absolute;inset:0}#ftb canvas.mp{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#ftb canvas.hu{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
#ftb button{font:800 15px Tajawal,sans-serif;cursor:pointer;border:2px solid #ffffffd0;border-radius:12px;margin:0;width:auto;background:linear-gradient(#22c55e,#15803d);color:#fff;padding:6px 14px;box-shadow:0 3px 0 #064e1f,0 6px 12px #0004}#ftb button:active{transform:translateY(2px)}
#ftb .sbd{position:absolute;top:6px;left:50%;transform:translateX(-50%);z-index:5;display:flex;align-items:stretch;gap:0;border-radius:14px;overflow:hidden;border:3px solid #fff;box-shadow:0 4px 14px #0008;font-weight:900;pointer-events:none}
#ftb .sbd div{padding:3px 12px;display:flex;align-items:center;gap:6px;font-size:1rem}#ftb .sbd .n{font-size:1.5rem;background:#0008;min-width:1.8em;justify-content:center}#ftb .sbd .t{background:#06150c;font-size:.95rem;min-width:3.4em;justify-content:center;color:#ffd23f}
#ftb .fd{position:absolute;top:52px;left:50%;transform:translateX(-50%);z-index:5;display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}#ftb .fd span{background:#0a1030dd;border:2px solid #ffd23f;border-radius:99px;padding:2px 14px;font-weight:800;animation:tgi .4s}
@keyframes tgi{from{transform:translateY(-12px);opacity:0}}
#ftb .ctl{position:absolute;right:8px;bottom:10px;z-index:6;display:flex;flex-direction:column;gap:10px;align-items:center}
#ftb .ctl button{border-radius:50%;width:78px;height:78px;padding:0;font-size:1.05rem;line-height:1.1;border-width:4px}
#ftb .ctl .shoot{width:96px;height:96px;font-size:1.2rem;background:linear-gradient(#ff6b6b,#c81e1e);box-shadow:0 5px 0 #6b0f0f}
#ftb .ctl .pass{background:linear-gradient(#4fa8ff,#1d5fd1);box-shadow:0 4px 0 #0c2f73}
#ftb .ctl .ask{background:linear-gradient(#ffd23f,#e0a000);color:#3a2600;box-shadow:0 4px 0 #7a5200}#ftb .ctl .ask:disabled{opacity:.5}
#ftb .st{position:absolute;left:8px;bottom:10px;z-index:6;display:flex;flex-direction:column;gap:5px;pointer-events:none;font-weight:900}
#ftb .st span{background:#0a1030cc;border:2px solid #ffffff55;border-radius:99px;padding:2px 12px;font-size:.9rem}
#ftb .ov{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:10px;background:radial-gradient(circle,#02200ccc,#000000ee);animation:tgf .3s;text-align:center}
#ftb .ov.lite{background:#00000066;pointer-events:none}
@keyframes tgf{from{opacity:0}}@keyframes tgq{from{transform:scale(.6) translateY(30px);opacity:0}60%{transform:scale(1.04)}}
#ftb .qc{width:min(640px,100%);max-height:100%;overflow:auto;background:linear-gradient(#fff,#eef4ff);color:#14213d;border:5px solid #ffd23f;border-radius:26px;padding:12px 14px;box-shadow:0 0 0 4px #0b2a14,0 0 40px #ffd23f,0 18px 40px #000a;animation:tgq .45s cubic-bezier(.2,1.4,.4,1)}
#ftb .qh{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-weight:900;color:#0b5a1c}
#ftb .ring{--p:100;width:3em;height:3em;border-radius:50%;background:conic-gradient(#22c55e calc(var(--p)*1%),#e3e8f5 0);display:grid;place-items:center;position:relative;font-weight:900;color:#14213d}#ftb .ring.low{background:conic-gradient(#ff3d3d calc(var(--p)*1%),#e3e8f5 0)}
#ftb .ring::before{content:"";position:absolute;inset:.26em;border-radius:50%;background:#fff}#ftb .ring b{position:relative}
#ftb .qq{font:900 clamp(1.15rem,5vw,1.9rem) Tajawal,sans-serif;line-height:1.45;margin:4px 0 12px}#ftb .qq img{display:block;max-height:20vh;max-width:100%;margin:0 auto 6px;border-radius:12px}
#ftb .os{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#ftb .os button{border:3px solid #fff;border-radius:18px;padding:14px 8px;min-height:62px;font:900 clamp(1.05rem,4.4vw,1.5rem) Tajawal,sans-serif;color:#fff;text-shadow:0 2px 3px #0006;box-shadow:0 5px 0 #0004;background-image:linear-gradient(#ffffff55,#ffffff00 50%)}
#ftb .os button:disabled{opacity:.5}#ftb .os button.ok{background-color:#16a34a!important;outline:5px solid #7dffb0;opacity:1}#ftb .os button.no{opacity:.3}
#ftb .os button span{display:inline-block;width:1.5em;height:1.5em;line-height:1.5em;border-radius:50%;background:#fff;color:#14213d;margin-inline-end:8px;font-size:.8em}
#ftb .res{margin-top:10px;font:900 1.25rem Tajawal,sans-serif;padding:9px;border-radius:16px;animation:tgq .5s}#ftb .res.g{background:linear-gradient(#22c55e,#15803d);color:#fff}#ftb .res.r{background:linear-gradient(#f87171,#b91c1c);color:#fff}
#ftb .cd{display:inline-block;min-width:1.7em;background:#fff;color:#b91c1c;border-radius:50%;line-height:1.7em;margin-inline-start:8px}
#ftb .big{font:900 clamp(1.8rem,8vw,3.4rem) Tajawal,sans-serif;text-shadow:0 4px 0 #0b2a14,0 0 30px #22c55e;animation:tgq .6s}#ftb .big small{display:block;font-size:.4em;margin-top:8px;line-height:1.7}
#ftb .th{position:absolute;inset:0 0 auto 0;z-index:5;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:8px 14px;pointer-events:none}
#ftb .th h2{margin:0;font:900 1.6rem Tajawal,sans-serif;background:linear-gradient(#fff,#ffe27a 60%,#ffb300);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #06150c)}
#ftb .tcn{position:absolute;inset:auto 0 8px 0;z-index:6;display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
#ftb .rst{position:absolute;top:60px;bottom:60px;width:170px;z-index:4;background:#06150ccc;border:2px solid #ffffff30;border-radius:14px;padding:6px 8px;font-size:.85rem;overflow:auto}#ftb .rst b{display:block;margin-bottom:3px}
#ftb .set,#ftb .end{position:absolute;inset:0;z-index:30;background:radial-gradient(circle at 50% 20%,#15803df5,#031a0af8);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:12px;overflow:auto}
#ftb .set h2,#ftb .end h2{font-size:1.8rem;margin:0}#ftb .md{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#ftb .md button{background:linear-gradient(#ffffff30,#ffffff10);box-shadow:none}#ftb .md button.on{background:linear-gradient(#22c55e,#15803d);outline:3px solid #fff}
#ftb .pod{display:flex;gap:10px;align-items:flex-end;justify-content:center}#ftb .pod div{background:#fff;color:#14213d;border-radius:14px 14px 0 0;padding:6px 14px;min-width:96px;font-weight:900}#ftb .pod div:first-child{padding-top:22px;background:linear-gradient(#fff3a0,#ffd23f)}
@media(max-width:800px){#ftb .rst{display:none}}
</style><div class="ow rcov"><canvas class="mp"></canvas><canvas class="hu"></canvas><div class="sbd" data-sb></div><div class="fd" data-fd></div></div>`;
const ow=el.querySelector('.ow'),cv=ow.querySelector('canvas.mp'),hu=ow.querySelector('canvas.hu'),cx=hu.getContext('2d'),$=s=>el.querySelector(s);
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let CW=0,CH=0,dpr=1,run=0,names=(who||[]).map(x=>nk(x)).filter(Boolean).slice(0,40),DUROPT=300;
/* ================= محاكاة المعلم ================= */
let ST=null;const spots=[[26,30],[38,15],[38,45],[56,30],[56,10],[56,50]];
const spotOf=(team,i)=>{const s=spots[i%spots.length];return team?[FW-s[0],FH-s[1]]:[s[0],s[1]]};
function online(){try{return Object.values(S.players||{}).filter(p=>p&&p.name&&!p.off).map(p=>nk(p.name))}catch(e){return[]}}
function pidOf(name){try{const p=Object.values(S.players||{}).find(p=>nk(p.name)===name);return p?p.id:null}catch(e){return null}}
function mkP(name,team,human,gk){return{name,team,human,gk,x:0,y:0,vx:0,vy:0,fx:team?-1:1,fy:0,ix:0,iy:0,turbo:0,fz:0,sup:0,cd:0,goals:0,n:0,miss:0,deck:[],pend:null,ts:0,slot:0,tk:0,hold:0,bt:0,zc:0,zt:0,qt:0,shotT:0,shotK:0}}
function teamCount(t){return ST.P.filter(p=>p.team===t&&p.human).length}
function addHuman(name){if(ST.P.some(p=>p.name===name))return;const t=teamCount(0)<=teamCount(1)?0:1;const bot=ST.P.find(p=>p.team===t&&!p.human&&!p.gk);if(bot)ST.P.splice(ST.P.indexOf(bot),1);const p=mkP(name,t,1,0);ST.P.push(p);reslot();const s=spotOf(p.team,p.slot);p.x=s[0];p.y=s[1]}
function reslot(){[0,1].forEach(t=>{let i=0;ST.P.filter(p=>p.team===t&&!p.gk).forEach(p=>p.slot=i++)});}
function build(){ST.P=[];[0,1].forEach(t=>{const g=mkP('🧤 حارس '+TN[t],t,0,1);ST.P.push(g);for(let i=0;i<3;i++)ST.P.push(mkP('🤖 '+TN[t]+' '+(i+1),t,0,0))});const hs=mix(names.concat(online()).filter((v,i,a)=>a.indexOf(v)===i));hs.forEach(addHuman);reslot()}
function kickoff(side){ST.ball={x:FW/2,y:FH/2,vx:0,vy:0,own:null,lock:0,last:null};ST.P.forEach(p=>{const s=p.gk?[p.team?FW-4:4,FH/2]:spotOf(p.team,p.slot);p.x=s[0];p.y=s[1];p.vx=p.vy=0;p.ix=p.iy=0;p.fx=p.team?-1:1;p.fy=0});ST.hold=3.2}
function start(){run++;ST={g:'ftb',r:run,ph:'run',left:DUROPT,sc:[0,0],P:[],ball:null,fd:[],fid:0,hold:0,ev:0,gcel:0,gname:''};build();kickoff();$('.set').hidden=true;$('.end').hidden=true;sfx.whistle();bc()}
function feed(t){ST.fd.push([++ST.fid,t]);if(ST.fd.length>4)ST.fd.shift()}
function myTeamDir(p){return p.team?-1:1}
function startShotQ(p){if(p.qz)return;p.zt=0;p.zc=6;if(!bank.length){p.sup=1;kick(p,'s',1);return}
 if(!p.deck.length)p.deck=mix([...Array(bank.length).keys()]);const i=p.deck.pop(),it=bank[i],o=mix([it.a,...it.w].filter(x=>x!=null&&String(x).trim()!==''));const id=ST.r+'_'+(++p.ts);p.pend={id,it,opts:o,kind:'sh'};p.qz=1;p.qt=SEC+3;p.ix=p.iy=0;
 to(p.name,{qz:{id,txt:it.q,opts:o,img:it.img&&/^https?:/.test(it.img)?it.img:0,sec:SEC,sh:1}})}
function kick(p,type,force){const b=ST.ball;if(!b||ST.hold>0||ST.ph!=='run')return;const near=hyp(b.x-p.x,b.y-p.y);if(b.own!==p&&!(near<3.2&&b.lock<=0))return;if(p.fz>0&&!force)return;
 const dir=myTeamDir(p);let tx,ty,sp;
 if(type==='s'){const gx=p.team?0:FW,dg=hyp(gx-b.x,FH/2-b.y);
  if(p.human&&!force&&!p.sup&&b.own===p&&dg<38){if(!p.qz)startShotQ(p);return}
  ty=FH/2+(Math.random()*2-1)*(p.sup===1?1:(p.sup===2?2:(p.human?12:9)))+(p.sup===1?(Math.random()<.5?-1:1)*6:0);tx=gx;
  const ddx=tx-b.x,ddy=ty-b.y,dl=hyp(ddx,ddy)||1;let dx=ddx/dl*.8+p.fx*.2,dy=ddy/dl*.8+p.fy*.2;const l2=hyp(dx,dy)||1;dx/=l2;dy/=l2;
  sp=p.sup===1?40:p.sup===2?13:(p.human?22:27);b.vx=dx*sp;b.vy=dy*sp;b.sup=p.sup||0;
  if(p.sup===1){sfx.sup();feed('💥 تسديدة خارقة من '+p.name)}else sfx.kick();p.sup=0}
 else{let best=null,bs=-1e9;ST.P.forEach(q=>{if(q===p||q.team!==p.team)return;const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);if(d<4||d>55)return;const al=(dx*p.fx+dy*p.fy)/d;const sc=al*18-d*.25+(q.human?3:0);if(sc>bs){bs=sc;best=q}});if(best){const d=hyp(best.x-p.x,best.y-p.y),lx=best.x+best.vx*.35,ly=best.y+best.vy*.35,gx=lx-b.x,gy=ly-b.y,gl=hyp(gx,gy)||1;sp=clamp(d*1.5+9,12,28);b.vx=gx/gl*sp;b.vy=gy/gl*sp}else{b.vx=p.fx*20;b.vy=p.fy*20}sfx.kick()}
 if(type!=='s')b.sup=0;b.own=null;b.lock=.45;b.last=p;p.cd=.25;p.bt=0}
function aiBot(p,dt){const b=ST.ball,dir=myTeamDir(p),gx=p.team?0:FW,hasB=b.own===p,own=b.own,mate=own&&own.team===p.team;let tx=p.x,ty=p.y,sp=.9;
 if(p.gk){const hx=p.team?FW-3.5:3.5;tx=hx;ty=clamp(b.y,GY0+1,GY1-1);const d=hyp(b.x-p.x,b.y-p.y);const close=(p.team?b.x>FW-18:b.x<18);if(close&&!own&&d<14){tx=b.x;ty=b.y}if(hasB){p.hold+=dt;if(p.hold>.9){p.hold=0;const q=ST.P.filter(q=>q.team===p.team&&!q.gk).sort((a,c)=>hyp(a.x-p.x,a.y-p.y)-hyp(c.x-p.x,c.y-p.y))[0];if(q){const dx=q.x-p.x,dy=q.y-p.y,dl=hyp(dx,dy)||1;p.fx=dx/dl;p.fy=dy/dl;kick(p,'p')}}}const gf=(b.sup===1&&!own)?.35:1;p.ix=clamp((tx-p.x)/3,-1,1)*gf;p.iy=clamp((ty-p.y)/3,-1,1)*gf;return}
 if(hasB){p.hold+=dt;const dg=hyp(gx-p.x,FH/2-p.y);tx=gx;ty=FH/2+(p.y<FH/2?-3:3);if(dg<33&&p.hold>.25&&Math.random()<dt*2.6){p.fx=(gx-p.x)/dg;p.fy=(FH/2-p.y)/dg;kick(p,'s');p.hold=0}else{const opp=ST.P.find(q=>q.team!==p.team&&hyp(q.x-p.x,q.y-p.y)<5);if(opp&&p.hold>.5&&Math.random()<dt*1.5){kick(p,'p');p.hold=0}}}
 else{p.hold=0;const mates=ST.P.filter(q=>q.team===p.team&&!q.gk).sort((a,c)=>hyp(a.x-b.x,a.y-b.y)-hyp(c.x-b.x,c.y-b.y));const rank=mates.indexOf(p);const chaser=(!mate)&&rank<=(own?1:0);if(chaser){tx=b.x;ty=b.y;sp=.84;if(own){tx=own.x;ty=own.y}}else{const s=spotOf(p.team,p.slot);tx=s[0]+(mate?dir*14:(b.x-s[0])*.25);ty=s[1]+(b.y-s[1])*.3;tx=clamp(tx,6,FW-6)}}
 const dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy);const m=d>1.2?Math.min(1,d/3)*sp:0;p.ix=d?dx/d*m:0;p.iy=d?dy/d*m:0}
function goal(team,by){ST.sc[team]++;ST.ph='goal';ST.gcel=3.4;ST.gname=by?by.name:'';if(by&&by.team===team){by.goals++}feed('⚽ هدف لفريق '+TN[team]+(by&&by.team===team?' — '+by.name:''));sfx.goal();ST.gt=team;boom(team?0:100,30,team);bc()}
function step(dt){if(!ST)return;if(ST.ph==='goal'){ST.gcel-=dt;if(ST.gcel<=0){ST.ph='run';kickoff();sfx.whistle()}return}if(ST.ph!=='run')return;ST.left-=dt;if(ST.left<=0){ST.left=0;endGame();return}
 if(ST.hold>0){ST.hold-=dt;if(Math.ceil(ST.hold)!==ST.cdn){ST.cdn=Math.ceil(ST.hold);if(ST.cdn>0)sfx.cd()}if(ST.hold<=0)sfx.whistle();return}
 const b=ST.ball;
 ST.P.forEach(p=>{if(p.cd>0)p.cd-=dt;if(p.imm>0)p.imm-=dt;if(p.zc>0)p.zc-=dt;if(p.shotT>0){p.shotT-=dt;p.fx=p.team?-1:1;p.fy=0;if(p.shotT<=0){if(b.own===p){p.sup=p.shotK;kick(p,'s',1)}else if(p.shotK===1)p.turbo=8}}if(p.qz){p.qt-=dt;if(p.qt<=0&&p.pend){const pe=p.pend;p.qz=0;p.pend=null;p.miss++;if(pe.kind==='sh'&&b.own===p){p.shotT=3.1;p.shotK=2}else p.fz=3;to(p.name,{rs:{id:pe.id,good:false,ok:pe.opts.findIndex(x=>String(x)===String(pe.it.a))}})}}if(p.human&&b.own===p&&!p.qz&&!p.sup&&p.zc<=0&&p.fz<=0){const gx=p.team?0:FW;if(hyp(gx-p.x,FH/2-p.y)<34){p.zt+=dt;if(p.zt>1.1)startShotQ(p)}else p.zt=0}if(p.turbo>0)p.turbo-=dt;if(p.fz>0)p.fz-=dt;if(!p.human)aiBot(p,dt);let ix=p.ix,iy=p.iy;if(p.fz>0||p.qz||p.shotT>0){ix=iy=0}const l=hyp(ix,iy);if(l>1){ix/=l;iy/=l}
  const sp=(p.turbo>0?12.8:9.4)*(b.own===p?.94:1),tvx=ix*sp,tvy=iy*sp,a=Math.min(1,dt*9);p.vx+=(tvx-p.vx)*a;p.vy+=(tvy-p.vy)*a;if(l>.15){p.fx=ix/(l||1);p.fy=iy/(l||1)}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.x=clamp(p.x,1,FW-1);p.y=clamp(p.y,1.5,FH-1.5);if(p.gk){p.x=p.team?clamp(p.x,FW-12,FW-1):clamp(p.x,1,12);p.y=clamp(p.y,GY0-3,GY1+3)}});
 for(let i=0;i<ST.P.length;i++)for(let j=i+1;j<ST.P.length;j++){const a=ST.P[i],c=ST.P[j],dx=c.x-a.x,dy=c.y-a.y,d=hyp(dx,dy);if(d<2.5&&d>.01){const pu=(2.5-d)/2/d;a.x-=dx*pu;a.y-=dy*pu;c.x+=dx*pu;c.y+=dy*pu}}
 /* الكرة */
 if(b.lock>0)b.lock-=dt;
 if(b.own){const o=b.own;const tx=o.x+o.fx*1.9,ty=o.y+o.fy*1.9;b.x+=(tx-b.x)*Math.min(1,dt*18);b.y+=(ty-b.y)*Math.min(1,dt*18);b.x=clamp(b.x,.6,FW-.6);b.y=clamp(b.y,.8,FH-.8);b.vx=o.vx;b.vy=o.vy;
  /* افتكاك */
  if(!o.gk&&!(o.imm>0)&&!(o.qz&&o.pend&&o.pend.kind==='sh')&&!(o.shotT>0))ST.P.forEach(q=>{if(q.team!==o.team&&!q.gk&&q.fz<=0&&hyp(q.x-o.x,q.y-o.y)<3.0&&q.cd<=0){q.cd=.7;if(Math.random()<.3){q.imm=1.3;b.own=q;b.lock=.2;b.last=q;q.hold=0;q.fx=(q.team?-1:1);sfx.kick()}}})}
 else{b.x+=b.vx*dt;b.y+=b.vy*dt;const f=Math.exp(-1.15*dt);b.vx*=f;b.vy*=f;
  if(b.y<.8){b.y=.8;b.vy=Math.abs(b.vy)*.7}if(b.y>FH-.8){b.y=FH-.8;b.vy=-Math.abs(b.vy)*.7}
  const inG=b.y>GY0&&b.y<GY1;if(b.x<0.4){if(inG&&b.x<-.5)return goal(1,b.last);if(!inG){b.x=.4;b.vx=Math.abs(b.vx)*.7}}if(b.x>FW-.4){if(inG&&b.x>FW+.5)return goal(0,b.last);if(!inG){b.x=FW-.4;b.vx=-Math.abs(b.vx)*.7}}
  if(inG){b.x=clamp(b.x,-3,FW+3)}
  /* استلام */
  if(b.lock<=0||true){let best=null,bd=2.3;ST.P.forEach(p=>{if(p.fz>0)return;if(b.lock>0&&b.last===p)return;const d=hyp(p.x-b.x,p.y-b.y);const sp=hyp(b.vx,b.vy);if(d<bd&&(sp<14||p.gk)){bd=d;best=p}});
   if(best){if(best.gk&&hyp(b.vx,b.vy)>16){if(Math.random()<(b.sup===1?.1:b.sup===2?.85:.33)){b.own=best;best.hold=0;b.vx=b.vy=0;feed('🧤 تصدٍّ رائع!');sfx.save()}else{b.vx=-b.vx*.5+(Math.random()-.5)*8;b.vy=(Math.random()-.5)*14;b.lock=.3;b.last=best;sfx.save()}}else{b.own=best;best.imm=1.3;best.hold=0;b.vx=b.vy=0}}}}
 if(ST.ev++%3===0)bc()}
RC3D.gh=(nm,k,qid)=>{if(V||!ST||typeof qid!=='string')return null;nm=nk(nm);let p=ST.P.find(x=>x.name===nm);if(!p&&ST.ph!=='end'){addHuman(nm);p=ST.P.find(x=>x.name===nm)}if(!p)return null;
 if(qid.slice(0,3)==='tmi'){const a=qid.split('|');p.ix=clamp(+a[1]||0,-1,1);p.iy=clamp(+a[2]||0,-1,1);return null}
 if(qid.slice(0,3)==='tmk'){kick(p,qid[4]==='s'?'s':'p');return null}
 if(qid.slice(0,3)==='tmq'){if(!bank.length){p.turbo=12;p.sup=1;to(nm,{qz:{id:'x',txt:'',opts:[],free:1}});return null}if(!p.deck.length)p.deck=mix([...Array(bank.length).keys()]);const i=p.deck.pop(),it=bank[i],o=mix([it.a,...it.w].filter(x=>x!=null&&String(x).trim()!==''));const id=ST.r+'_'+(++p.ts);p.pend={id,it,opts:o};p.qz=1;p.qt=SEC+3;p.ix=p.iy=0;to(nm,{qz:{id,txt:it.q,opts:o,img:it.img&&/^https?:/.test(it.img)?it.img:0,sec:SEC}});return null}
 if(qid.slice(0,3)==='tma'){const id=qid.slice(3);if(!p.pend||p.pend.id!==id)return null;const pe=p.pend,ok=pe.opts.findIndex(x=>String(x)===String(pe.it.a)),good=+k===ok;window.rcAns&&rcAns({name:p.name,pts:p.goals*3+p.n},pe.it,pe.opts[+k]);p.qz=0;p.pend=null;
  if(good){p.n++;if(pe.kind==='sh'){if(ST.ball.own===p){p.shotT=2.1;p.shotK=1}else{p.turbo=8;sfx.turbo()}}else{p.turbo=14;p.sup=1;sfx.turbo()}}
  else{p.miss++;if(pe.kind==='sh'&&ST.ball.own===p){p.shotT=3.1;p.shotK=2}else p.fz=3}
  to(nm,{rs:{id,good,ok}});return null}
 return null};
function to(name,m){const id=pidOf(name);if(id)try{RC3D.to(id,{t:'q3d',view:{g:'ftb',p:[[name]],...m}})}catch(e){}}
function snap(){if(!ST)return{g:'ftb',r:0,ph:'set',left:0,sc:[0,0],p:(names.length?names:online()).map(n=>[n])};const b=ST.ball;return{g:'ftb',r:ST.r,ph:ST.ph,left:+ST.left.toFixed(1),sc:ST.sc,hold:+Math.max(0,ST.hold).toFixed(1),gn:ST.gname,gt:ST.gt,b:[+b.x.toFixed(1),+b.y.toFixed(1),b.own?ST.P.indexOf(b.own):-1],p:ST.P.map(p=>[p.name,+p.x.toFixed(1),+p.y.toFixed(1),p.team,(p.human?1:0)|(p.turbo>0?2:0)|((p.fz>0||p.qz)?4:0)|(b.own===p?8:0)|(p.gk?16:0)|(p.sup?32:0),+p.fx.toFixed(1)]),fd:ST.fd,top:ST.ph==='end'?topList():undefined}}
function topList(){return ST.P.filter(p=>p.human).sort((a,b)=>b.goals-a.goals||b.n-a.n).slice(0,5).map(p=>[p.name,p.goals,p.team])}
function bc(){if(V)return;try{RC3D.bc({t:'q3d',view:snap()})}catch(e){}}
function endGame(){if(!ST||ST.ph==='end')return;ST.ph='end';sfx.whistle();setTimeout(sfx.win,400);bc();showEnd();try{RC3D.fin()}catch(x){}try{window.rcRec&&rcRec(ST.P.filter(p=>p.human).map(p=>({name:p.name,pts:p.goals*3+p.n,n:p.n,miss:p.miss,st:0})))}catch(x){}try{RCW.win()}catch(x){}}
function showEnd(){const e=$('.end');e.hidden=false;const w=ST.sc[0]===ST.sc[1]?-1:(ST.sc[0]>ST.sc[1]?0:1),tl=topList();e.innerHTML=`<h2>${w<0?'🤝 تعادل!':'🏆 فاز فريق '+TN[w]}</h2><div style="font:900 3.5rem Tajawal">${ST.sc[0]} - ${ST.sc[1]}</div><div style="opacity:.9">${TN[0]} - ${TN[1]}</div><div style="font-weight:800">⚽ الهدّافون</div><div class="pod">${tl.slice(0,3).map((x,i)=>`<div>${['🥇','🥈','🥉'][i]}<br>${esc2(x[0])}<br><small>${x[1]} هدف</small></div>`).join('')}</div><div><button data-c="again">🔁 مباراة جديدة</button> <button data-c="close">إغلاق</button></div>`}
function teacherUI(){const o=document.createElement('div');o.innerHTML=`<div class="th"><h2>⚽ ملعب الأبطال 3D</h2></div><div class="rst" style="right:10px" data-r0></div><div class="rst" style="left:10px" data-r1></div><div class="tcn"><button data-c="mute">🔊</button><button data-c="end">🏁 إنهاء المباراة</button><button data-c="close">✖ إغلاق</button></div>
<div class="set"><h2>⚽ ملعب الأبطال 3D</h2><div style="max-width:620px;line-height:1.9">الصف ينقسم تلقائيًا إلى فريقين: 🔴 النسور و🔵 الصقور. كل طالب يركض في الملعب بإصبعه، يجري خلف الكرة، يمرّر 🤝 ويسدّد 🎯. أجب عن سؤال 📚 لتحصل على ⚡ سرعة وتسديدة خارقة. الخطأ يوقفك 3 ثوانٍ! وإذا نقص اللاعبون يكمّل الفريق روبوتات 🤖 وحارس المرمى روبوت.</div><div>مدة المباراة:</div><div class="md" data-dur><button data-d="180">3 دقائق</button><button data-d="300" class="on">5 دقائق</button><button data-d="480">8 دقائق</button></div><div data-on style="opacity:.9"></div><div><button data-c="go">⚽ ابدأ المباراة</button> <button data-c="close">إغلاق</button></div></div><div class="end" hidden></div>`;[...o.children].forEach(c=>ow.appendChild(c))}
el.addEventListener('click',e=>{if(V)return;const s=e.target.closest('[data-d]');if(s){DUROPT=+s.dataset.d;el.querySelectorAll('[data-d]').forEach(b=>b.classList.toggle('on',b===s));return}
 const b=e.target.closest('[data-c]');if(!b)return;const c=b.dataset.c;if(c==='go'){actx();start()}else if(c==='again'){ST=null;$('.end').hidden=true;$('.set').hidden=false;bc()}else if(c==='end')endGame();else if(c==='mute'){muted=!muted;b.textContent=muted?'🔇':'🔊'}else if(c==='close')close()});
/* ================= رسم ثلاثي الأبعاد ================= */
function hashN(s){let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)}
const view={mir:0};
const T3=window.THREE;let rdr=null,scene=null,cam=null,ballO=null,ballSh=null,kids=new Map(),pts=null,ptsV=[],camPos=null,camLook=null,prevB=null,prevSpd=0,lblC=new Map(),lastBx=FW/2,DK=Math.PI/180;
let D=new Map(),Bd={x:FW/2,y:FH/2},SNP=null;
const MC=new Map();const hx=c=>new T3.Color(c);
const MAT=(c,o)=>{const k=c+(o?JSON.stringify(o):'');let m=MC.get(k);if(!m){m=new T3.MeshLambertMaterial(Object.assign({color:hx(c)},o||{}));MC.set(k,m)}return m};
function cvt(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping}t.anisotropy=4;return t}
function mesh(g,m,x,y,z,par){const o=new T3.Mesh(g,m);o.position.set(x||0,y||0,z||0);if(par)par.add(o);return o}
function pitchTex(){const P=12;return cvt(120*P,80*P,(c,w,h)=>{const X=u=>(u+10)*P,Z=v=>(v+10)*P;c.fillStyle='#1b6b30';c.fillRect(0,0,w,h);for(let i=0;i<12;i++){c.fillStyle=i%2?'#2c9a44':'#34ab4e';c.fillRect(X(i*100/12),Z(0),100/12*P+1,60*P)}
 c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<500;i++)c.fillRect(Math.random()*w,Math.random()*h,2,2);c.strokeStyle='#f4fff4';c.lineWidth=.3*P;c.lineJoin='round';const L=(a,b,d,e)=>{c.beginPath();c.moveTo(X(a),Z(b));c.lineTo(X(d),Z(e));c.stroke()};
 c.strokeRect(X(0),Z(0),100*P,60*P);L(50,0,50,60);c.beginPath();c.arc(X(50),Z(30),9*P,0,7);c.stroke();c.fillStyle='#f4fff4';c.beginPath();c.arc(X(50),Z(30),.5*P,0,7);c.fill();
 [0,1].forEach(s=>{const x0=s?100:0,dr=s?-1:1;c.strokeRect(X(Math.min(x0,x0+dr*16)),Z(10),16*P,40*P);c.strokeRect(X(Math.min(x0,x0+dr*6)),Z(20),6*P,20*P);c.beginPath();c.arc(X(x0+dr*11),Z(30),.45*P,0,7);c.fill();c.beginPath();c.arc(X(x0+dr*11),Z(30),9*P,s?Math.PI-1:-1,s?Math.PI+1:1);c.stroke();
  [[x0,0],[x0,60]].forEach(q=>{c.beginPath();c.arc(X(q[0]),Z(q[1]),1.4*P,0,7);c.stroke()})})})}
function crowdTex(){return cvt(512,256,(c,w,h)=>{c.fillStyle='#1b1d33';c.fillRect(0,0,w,h);const cols=['#e11d48','#2563eb','#fff','#fbbf24','#10b981','#f472b6','#a78bfa','#fb923c'];for(let r=0;r<14;r++)for(let i=0;i<46;i++){const x=i*11+(r%2)*5+Math.random()*3,y=r*18+8;c.fillStyle=cols[Math.random()*cols.length|0];c.fillRect(x-4,y+4,9,11);c.fillStyle=['#f6c9a0','#d9a074','#a96f48','#ffd9b8'][Math.random()*4|0];c.beginPath();c.arc(x,y,4.5,0,7);c.fill()}},1)}
function adTex(){const T=['سباق التحدي','اقرأ وتعلّم','العلم نور','مدرستي أولًا','كن بطلًا','⚽ ملعب الأبطال'],C=['#e11d48','#2563eb','#16a34a','#f59e0b','#7c3aed','#0891b2'];return cvt(1536,96,(c,w,h)=>{for(let i=0;i<6;i++){c.fillStyle=C[i];c.fillRect(i*256,0,256,h);c.fillStyle='#fff';c.font='900 52px Tajawal,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(T[i],i*256+128,h/2+3)}},1)}
function netTex(){return cvt(128,128,(c,w,h)=>{c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16,h);c.moveTo(0,i*16);c.lineTo(w,i*16);c.stroke()}},1)}
function ballTex(){return cvt(256,128,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#1a1a2a';for(let i=0;i<8;i++)for(let j=0;j<3;j++){const x=i*32+(j%2)*16+16,y=j*40+22;c.beginPath();for(let k=0;k<5;k++){const a=k*1.2566-1.57;c.lineTo(x+Math.cos(a)*9,y+Math.sin(a)*9)}c.fill()}})}
function blobTex(){return cvt(64,64,(c,w,h)=>{const g=c.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h)})}
function numTex(n,col){return cvt(64,64,(c,w,h)=>{c.font='900 54px Tajawal,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=7;c.strokeStyle='#0008';c.strokeText(n,32,34);c.fillStyle=col;c.fillText(n,32,34)})}
let BLOB=null;
function buildWorld(){scene=new T3.Scene();
 scene.background=cvt(8,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b3f8a');g.addColorStop(.55,'#3f9be0');g.addColorStop(1,'#cdeeff');c.fillStyle=g;c.fillRect(0,0,w,h)});
 scene.add(new T3.HemisphereLight(0xffffff,0x4a8a52,.95));const dl=new T3.DirectionalLight(0xfff4dd,.55);dl.position.set(30,70,-30);scene.add(dl);
 BLOB=blobTex();
 const pl=mesh(new T3.PlaneGeometry(120,80),new T3.MeshLambertMaterial({map:pitchTex()}),50,0,30,scene);pl.rotation.x=-Math.PI/2;
 const ground=mesh(new T3.PlaneGeometry(400,400),MAT('#1a5a2a'),50,-.05,30,scene);ground.rotation.x=-Math.PI/2;
 /* مدرجات */
 const ct=crowdTex();const stand=(x,z,len,ry,D,H)=>{const g=new T3.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const L=Math.hypot(D,H),al=Math.atan2(H,D);const t=ct.clone();t.needsUpdate=true;t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(len/26,L/12);const s=mesh(new T3.PlaneGeometry(len,L),new T3.MeshLambertMaterial({map:t}),0,H/2,-D/2,g);s.rotation.x=-(Math.PI/2-al);
  mesh(new T3.BoxGeometry(len,H+3,1.2),MAT('#2a2f48'),0,(H+3)/2,-D-.6,g);[-1,1].forEach(q=>{const w=mesh(new T3.BoxGeometry(1,H/2+1,D),MAT('#3a4060'),q*len/2,(H/2+1)/2+H/4,-D/2,g);});
  mesh(new T3.BoxGeometry(len+2,.8,3),MAT('#4a5070'),0,.4,.5,g);return t};
 crowdT=[stand(50,-9,150,0,24,15),stand(50,69,150,Math.PI,24,15),stand(-9,30,110,Math.PI/2,24,15),stand(109,30,110,-Math.PI/2,24,15)];
 /* لوحات إعلانات */
 const at=adTex();const ad=(x,z,len,ry)=>{const t=at.clone();t.needsUpdate=true;t.wrapS=T3.RepeatWrapping;t.repeat.set(len/36,1);[0,1].forEach(q=>{const m=mesh(new T3.PlaneGeometry(len,2.4),new T3.MeshBasicMaterial({map:t}),x,1.3,z,scene);m.rotation.y=ry+q*Math.PI;m.translateZ(.03)})};
 ad(50,-3.5,104,0);ad(50,63.5,104,Math.PI);ad(-3.5,6,12,Math.PI/2);ad(-3.5,54,12,Math.PI/2);ad(103.5,6,12,-Math.PI/2);ad(103.5,54,12,-Math.PI/2);
 /* مرميان */
 const nt=netTex();[0,1].forEach(s=>{const dr=s?1:-1,x0=s?100:0,G=new T3.Group();scene.add(G);const post=(z,h)=>mesh(new T3.CylinderGeometry(.25,.25,h,10),MAT('#ffffff'),x0,h/2,z,G);post(23,5);post(37,5);const bar=mesh(new T3.CylinderGeometry(.25,.25,14,10),MAT('#ffffff'),x0,5,30,G);bar.rotation.x=Math.PI/2;
  const nm=()=>{const t=nt.clone();t.needsUpdate=true;t.wrapS=t.wrapT=T3.RepeatWrapping;return new T3.MeshBasicMaterial({map:t,transparent:true,opacity:.85,side:T3.DoubleSide,depthWrite:false})};
  const back=mesh(new T3.PlaneGeometry(14,5),nm(),x0+dr*4,2.5,30,G);back.rotation.y=Math.PI/2;back.material.map.repeat.set(7,2.5);
  [23,37].forEach(z=>{const sd=mesh(new T3.PlaneGeometry(4,5),nm(),x0+dr*2,2.5,z,G);sd.material.map.repeat.set(2,2.5)});
  const top=mesh(new T3.PlaneGeometry(4,14),nm(),x0+dr*2,5,30,G);top.rotation.x=Math.PI/2;top.material.map.repeat.set(2,7)});
 /* أعمدة إنارة */
 [[-14,-16],[114,-16],[-14,76],[114,76]].forEach(q=>{mesh(new T3.CylinderGeometry(.6,.9,44,8),MAT('#9aa3b5'),q[0],22,q[1],scene);const lamp=mesh(new T3.BoxGeometry(9,4,1.2),new T3.MeshBasicMaterial({color:0xfffbe0}),q[0],45,q[1],scene);lamp.lookAt(50,10,30);
  const gl=new T3.Sprite(new T3.SpriteMaterial({map:cvt(64,64,(c)=>{const g=c.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,250,210,.9)');g.addColorStop(1,'rgba(255,250,210,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),blending:T3.AdditiveBlending,depthWrite:false}));gl.scale.set(26,26,1);gl.position.set(q[0],45,q[1]);scene.add(gl)});
 /* أعلام الزوايا */
 [[0,0],[100,0],[0,60],[100,60]].forEach(q=>{mesh(new T3.CylinderGeometry(.08,.08,2.4,6),MAT('#fff'),q[0],1.2,q[1],scene);mesh(new T3.PlaneGeometry(1.2,.9),new T3.MeshBasicMaterial({color:0xffd23f,side:T3.DoubleSide}),q[0]+.6,2.1,q[1],scene)});
 /* الكرة */
 ballO=new T3.Group();scene.add(ballO);mesh(new T3.SphereGeometry(1,24,16),new T3.MeshLambertMaterial({map:ballTex()}),0,0,0,ballO);
 ballSh=mesh(new T3.PlaneGeometry(2.6,2.6),new T3.MeshBasicMaterial({map:BLOB,transparent:true,depthWrite:false}),0,.06,0,scene);ballSh.rotation.x=-Math.PI/2;
 /* جسيمات */
 const pg=new T3.BufferGeometry();const N=260;pg.setAttribute('position',new T3.BufferAttribute(new Float32Array(N*3),3));pg.setAttribute('color',new T3.BufferAttribute(new Float32Array(N*3),3));pts=new T3.Points(pg,new T3.PointsMaterial({size:1.1,vertexColors:true,transparent:true,depthWrite:false}));pts.frustumCulled=false;scene.add(pts);ptsV=[];for(let i=0;i<N;i++)ptsV.push({x:0,y:-50,z:0,vx:0,vy:0,vz:0,l:0});
 cam=new T3.PerspectiveCamera(50,1,.5,600);camPos=new T3.Vector3(50,30,-50);camLook=new T3.Vector3(50,0,30)}
let crowdT=[];
function boom(x,z,team){const cols=[[1,.85,.2],[1,.3,.4],[.3,.7,1],[1,1,1],[.4,1,.5]];ptsV.forEach((p,i)=>{p.x=x+(Math.random()-.5)*6;p.y=3+Math.random()*3;p.z=z+(Math.random()-.5)*6;const a=Math.random()*6.28,s=6+Math.random()*16;p.vx=Math.cos(a)*s*(x>50?-.6:.6)+(Math.random()-.5)*6;p.vz=Math.sin(a)*s;p.vy=10+Math.random()*18;p.l=2.4+Math.random()*1.2;const c=cols[i%5],ca=pts.geometry.attributes.color;ca.setXYZ(i,c[0],c[1],c[2])});pts.geometry.attributes.color.needsUpdate=true}
function mkKid(name,team,gk,num,human){const g=new T3.Group(),b=new T3.Group();g.add(b);const jc=gk?'#f59e0b':TC[team][0],sh=gk?'#1f2937':'#ffffff',sk=SK[hashN(name)%4],hair=['#2a1a0a','#111','#5a3a1a','#7a4a1a'][hashN(name+'h')%4],kd={g,b,legs:[],arms:[],ph:Math.random()*6,ya:0,kick:0,sp:0,px:0,pz:0,name,team,gk};
 [-1,1].forEach(s=>{const lg=new T3.Group();lg.position.set(s*.5,1.75,0);b.add(lg);mesh(new T3.CylinderGeometry(.3,.28,.8,10),MAT(sk),0,-.4,0,lg);mesh(new T3.CylinderGeometry(.3,.27,.95,10),MAT(jc),0,-1.1,0,lg);mesh(new T3.CylinderGeometry(.31,.31,.18,10),MAT('#ffffff'),0,-.8,0,lg);mesh(new T3.BoxGeometry(.58,.36,1.0),MAT('#15151f'),0,-1.62,.22,lg);kd.legs.push(lg)});
 mesh(new T3.CylinderGeometry(.74,.8,.95,12),MAT(sh),0,1.78,0,b);mesh(new T3.CylinderGeometry(.98,.8,1.75,14),MAT(jc),0,2.95,0,b);mesh(new T3.CylinderGeometry(.99,.99,.16,14),MAT(TC[team][1]==='#fff'?'#ffffff':'#222'),0,2.2,0,b);
 const nb=mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:numTex(gk?1:num,gk?'#fff':TC[team][1]),transparent:true}),0,3.05,-.88,b);nb.rotation.y=Math.PI;
 [-1,1].forEach(s=>{const ar=new T3.Group();ar.position.set(s*1.15,3.65,0);b.add(ar);mesh(new T3.CylinderGeometry(.27,.25,.8,10),MAT(jc),0,-.4,0,ar);mesh(new T3.CylinderGeometry(.23,.2,.75,10),MAT(sk),0,-1.1,0,ar);if(gk)mesh(new T3.SphereGeometry(.34,10,8),MAT('#f97316'),0,-1.55,0,ar);ar.rotation.z=s*.12;kd.arms.push(ar)});
 mesh(new T3.SphereGeometry(.7,16,12),MAT(sk),0,4.5,0,b);const hr=mesh(new T3.SphereGeometry(.74,16,10),MAT(hair),0,4.68,-.08,b);hr.scale.set(1,.62,1.04);
 [-1,1].forEach(s=>{mesh(new T3.SphereGeometry(.09,8,6),MAT('#111'),s*.27,4.5,.64,b)});
 const bl=mesh(new T3.PlaneGeometry(3.4,3.4),new T3.MeshBasicMaterial({map:BLOB,transparent:true,depthWrite:false}),0,.07,0,g);bl.rotation.x=-Math.PI/2;
 g.scale.setScalar(.82);scene.add(g);kd.lbl=null;return kd}
function label(text,col){const k=text+col;let m=lblC.get(k);if(!m){const t=cvt(256,64,(c,w,h)=>{c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(4,6,w-8,h-12,18):c.rect(4,6,w-8,h-12);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.font='800 30px Tajawal,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h/2+2)});m=new T3.SpriteMaterial({map:t,depthTest:false,transparent:true});lblC.set(k,m)}return m}
function renderFrame(t,dt,mode){if(!rdr||!scene)return;
 const seen=new Set(),bx=Bd.x,bz=Bd.y,meName=mode==='S'?mine:'';let mk=null;
 /* الكرة */
 const bsp=prevB?hyp(bx-prevB[0],bz-prevB[1])/Math.max(dt,.001):0;const fly=clamp((bsp-10)/30,0,1);ballO.position.set(bx,1+fly*1.5*Math.abs(Math.sin(t*3)),bz);if(prevB){ballO.rotation.z-=(bx-prevB[0])*.9;ballO.rotation.x+=(bz-prevB[1])*.9}ballSh.position.set(bx,.06,bz);ballSh.scale.setScalar(1-fly*.3);
 const kickNow=bsp>22&&prevSpd<14;prevSpd=bsp;prevB=[bx,bz];
 D.forEach((p,name)=>{seen.add(name);let k=kids.get(name);if(!k||k.team!==p.team){if(k)scene.remove(k.g);k=mkKid(name,p.team,p.f&16,p.num||1,p.f&1);kids.set(name,k);k.px=p.x;k.pz=p.y;k.g.position.set(p.x,0,p.y)}
  const dx=p.x-k.px,dz=p.y-k.pz,sp=hyp(dx,dz)/Math.max(dt,.001);k.sp+=(sp-k.sp)*Math.min(1,dt*10);k.px=p.x;k.pz=p.y;k.g.position.set(p.x,0,p.y);
  let ta=k.sp>1.2?Math.atan2(dx,dz):Math.atan2(bx-p.x,bz-p.y);if(SN.ph==='goal'&&p.team===SN.gt)ta=Math.atan2(50-p.x,30-p.y);let da=ta-k.ya;da=Math.atan2(Math.sin(da),Math.cos(da));k.ya+=da*Math.min(1,dt*(k.sp>1.2?12:6));k.g.rotation.y=k.ya;
  const spd=clamp(k.sp/9,0,1.4);k.ph+=dt*(4+spd*9);const sw=Math.sin(k.ph)*.95*Math.min(1,spd);k.legs[0].rotation.x=sw;k.legs[1].rotation.x=-sw;k.arms[0].rotation.x=-sw*.8;k.arms[1].rotation.x=sw*.8;
  if(kickNow&&hyp(p.x-bx,p.y-bz)<4.5)k.kick=.3;if(k.kick>0){k.kick-=dt;k.legs[1].rotation.x=-1.4*Math.sin(Math.min(1,(.3-k.kick)/.3)*3.14)}
  let by=Math.abs(Math.sin(k.ph))*.18*spd;if(SN.ph==='goal'&&p.team===SN.gt){by=Math.abs(Math.sin(t*7+k.ph))*1.5;k.arms[0].rotation.x=k.arms[1].rotation.x=-3;k.arms[0].rotation.z=-.4;k.arms[1].rotation.z=.4}else{k.arms[0].rotation.z=-.12;k.arms[1].rotation.z=.12}
  if(p.f&4){k.b.rotation.z=Math.sin(t*14)*.08;by=0}else k.b.rotation.z=0;k.b.position.y=by;
  if(p.f&2){k.b.scale.set(1,1,1)}
  /* ملصق وعلامات */
  if(p.f&1&&p.name===meName){if(!k.mk){const m=mesh(new T3.ConeGeometry(.55,1.1,4),new T3.MeshBasicMaterial({color:0xffd23f}),0,6.8,0,k.g);m.rotation.x=Math.PI;k.mk=m;const r=mesh(new T3.RingGeometry(2.1,2.7,28),new T3.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.9,side:T3.DoubleSide}),0,.1,0,k.g);r.rotation.x=-Math.PI/2}k.mk.position.y=6.8+Math.sin(t*6)*.3;k.mk.rotation.y=t*3}
  else if(p.f&1&&!k.l){const s=new T3.Sprite(label(name,TC[p.team][0]));s.scale.set(7,1.75,1);s.position.set(0,7.6,0);k.g.add(s);k.l=s}
  if(p.f&2&&!k.tb){const m=mesh(new T3.TorusGeometry(2.4,.15,6,24),new T3.MeshBasicMaterial({color:0xffe27a}),0,.3,0,k.g);m.rotation.x=Math.PI/2;k.tb=m}if(k.tb){k.tb.visible=!!(p.f&2);k.tb.rotation.z=t*5}
  if(p.name===meName)mk=k});
 kids.forEach((k,n)=>{if(!seen.has(n)){scene.remove(k.g);kids.delete(n)}});
 /* جسيمات */
 const pa=pts.geometry.attributes.position;ptsV.forEach((p,i)=>{if(p.l>0){p.l-=dt;p.vy-=22*dt;p.x+=p.vx*dt;p.y=Math.max(.2,p.y+p.vy*dt);p.z+=p.vz*dt;pa.setXYZ(i,p.x,p.y,p.z)}else pa.setXYZ(i,0,-50,0)});pa.needsUpdate=true;
 /* الجمهور يتحرك عند الهدف */
 if(SN.ph==='goal'||(ST&&ST.ph==='goal')){crowdT.forEach((c,i)=>{c.offset.y=Math.abs(Math.sin(t*8+i))*.03})}else crowdT.forEach(c=>c.offset.y=0);
 /* الكاميرا */
 const tpos=new T3.Vector3(),tlook=new T3.Vector3();
 if(mode==='S'&&mk&&SN.ph!=='end'){const mp=D.get(mine),dir=mp.team?-1:1;tpos.set(mp.x-dir*15,11.5,mp.y);tlook.set(mp.x+dir*10,1.5,mp.y*.92+FH/2*.08);cam.fov=58}
 else{lastBx+=(clamp(bx,26,74)-lastBx)*Math.min(1,dt*2.2);const sideZ=mode==='T'?114:100,hh=mode==='T'?36:28;tpos.set(lastBx,hh,sideZ);tlook.set(lastBx,0,34);cam.fov=mode==='T'?40:52}
 if(!camPos._init){camPos.copy(tpos);camLook.copy(tlook);camPos._init=1}
 const k=Math.min(1,dt*(mode==='S'?5.5:3));camPos.lerp(tpos,k);camLook.lerp(tlook,k);cam.position.copy(camPos);cam.lookAt(camLook);cam.updateProjectionMatrix();rdr.render(scene,cam)}
function initGL(){if(!T3)return false;try{rdr=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});rdr.setPixelRatio(Math.min(V?1.5:2,window.devicePixelRatio||1));buildWorld();return true}catch(e){rdr=null;return false}}
function frameT(ts){if(closed)return;requestAnimationFrame(frameT);if(!CW||!rdr)return;const t=ts/1000,dt=Math.min(.05,t-(frameT.l||t));frameT.l=t;if(ST){sync(snapNow(),.4)}else D.clear();SN.ph=ST?ST.ph:'set';SN.gt=ST?ST.gt:0;renderFrame(t,dt,'T');if(ST)teachHud()}

function snapNow(){return ST&&ST.ball?{p:ST.P.map(p=>[p.name,p.x,p.y,p.team,(p.human?1:0)|(p.turbo>0?2:0)|((p.fz>0||p.qz)?4:0)|(p.gk?16:0),p.fx]),b:[ST.ball.x,ST.ball.y]}:null}
function sync(s,a){if(!s)return;const seen=new Set();s.p.forEach((q,i)=>{seen.add(q[0]);let p=D.get(q[0]);if(!p){p={name:q[0],x:q[1],y:q[2],vx:0,vy:0,ph:Math.random()*6,num:0,f:0,f2:1};D.set(q[0],p)}const nx=p.x+(q[1]-p.x)*a,ny=p.y+(q[2]-p.y)*a;p.vx=(nx-p.x)*30;p.vy=(ny-p.y)*30;p.x=nx;p.y=ny;p.team=q[3];p.f=q[4];if(q[5])p.f2=q[5];if(!p.num){const n=[...D.values()].filter(z=>z.team===p.team).length;p.num=(p.f&16)?1:n+1}});[...D.keys()].forEach(k=>{if(!seen.has(k))D.delete(k)});Bd.x+=(s.b[0]-Bd.x)*Math.min(1,a*1.4);Bd.y+=(s.b[1]-Bd.y)*Math.min(1,a*1.4)}
function teachHud(){if(!ST)return;const sb=$('[data-sb]');if(sb){sb.innerHTML=`<div style="background:${TC[0][0]}">${TN[0]}</div><div class="n">${ST.sc[0]}</div><div class="t">${mmss(ST.left)}</div><div class="n">${ST.sc[1]}</div><div style="background:${TC[1][0]}">${TN[1]}</div>`}
 const fd=$('[data-fd]');if(fd&&fd.dataset.k!==String(ST.fid)){fd.dataset.k=ST.fid;fd.innerHTML=ST.fd.slice(-2).map(f=>`<span>${esc2(f[1])}</span>`).join('')}
 [0,1].forEach(t=>{const r=$('[data-r'+t+']');if(r&&(ST.ev%15===0||!r.innerHTML)){r.innerHTML=`<b style="color:${t?'#7db1ff':'#ff7a96'}">${t?'🔵':'🔴'} ${TN[t]}</b>`+ST.P.filter(p=>p.team===t&&p.human).map(p=>`<div>${esc2(p.name)} ${p.goals?'⚽'+p.goals:''}${p.turbo>0?' ⚡':''}</div>`).join('')}});
 let o=ow.querySelector('.ov[data-g]');if(ST.ph==='goal'||ST.hold>0){if(!o){o=document.createElement('div');o.className='ov lite';o.dataset.g=1;ow.appendChild(o)}o.innerHTML=ST.ph==='goal'?`<div class="big">⚽ هدف!<small>${esc2(ST.gname||TN[ST.gt])}</small></div>`:`<div class="big">${Math.ceil(ST.hold)}</div>`}else if(o)o.remove()}
/* ================= الطالب ================= */
let SN={ph:'set',sc:[0,0],left:0,at:0},r0=-1,me=null,myIdx=-1,joy=null,inX=0,inY=0,lastSend=0,sentX=0,sentY=0,qmode='',qz=null,qwait=0,seq=0,askCD=0,turboT=0,keys={};
function studentUI(){const c=document.createElement('div');c.innerHTML=`<div class="st" data-stt></div><div class="ctl"><button class="shoot" data-a="s">🎯<br>شوت</button><button class="pass" data-a="p">🤝<br>تمريرة</button><button class="ask" data-a="q">📚<br>⚡ طاقة</button></div>`;[...c.children].forEach(x=>ow.appendChild(x));
 ow.querySelector('.ctl').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-a]');if(!b)return;e.stopPropagation();actx();const a=b.dataset.a;if(a==='q'){if(qmode||askCD>0||SN.ph!=='run')return;askQ()}else if(!qmode){try{NETC.send({t:'a3d',id:uid,qid:'tmk|'+a,k:0})}catch(x){}}});
 cv.addEventListener('pointerdown',e=>{actx();if(joy||qmode)return;const r=cv.getBoundingClientRect();joy={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top,dx:0,dy:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
 cv.addEventListener('pointermove',e=>{if(!joy||e.pointerId!==joy.id)return;const r=cv.getBoundingClientRect(),dx=(e.clientX-r.left-joy.x)/50,dy=(e.clientY-r.top-joy.y)/50,l=hyp(dx,dy);joy.dx=l>1?dx/l:dx;joy.dy=l>1?dy/l:dy;joy.px=e.clientX-r.left;joy.py=e.clientY-r.top});
 ['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,e=>{if(joy&&e.pointerId===joy.id)joy=null}));
 window.addEventListener('keydown',kd);window.addEventListener('keyup',ku)}
function kd(e){keys[e.key.toLowerCase()]=1;if(e.key===' '||e.key==='f'){try{NETC.send({t:'a3d',id:uid,qid:'tmk|s',k:0})}catch(x){}}if(e.key==='e'){try{NETC.send({t:'a3d',id:uid,qid:'tmk|p',k:0})}catch(x){}}}
function ku(e){keys[e.key.toLowerCase()]=0}
function sendIn(){const n=performance.now();let dx=0,dy=0;if(!qmode){if(joy){dx=joy.dx;dy=joy.dy}else{dx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);dy=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0)}}
 {const dr=(D.get(mine)||{}).team?-1:1,f=-dy,r=dx;dx=f*dr;dy=r*dr}
 const ch=Math.abs(dx-sentX)>.08||Math.abs(dy-sentY)>.08;if(ch||n-lastSend>400){if(ch||n-lastSend>400){lastSend=n;sentX=dx;sentY=dy;try{NETC.send({t:'a3d',id:uid,qid:'tmi|'+dx.toFixed(2)+'|'+dy.toFixed(2),k:0})}catch(e){}}}}
function askQ(){qz=null;qmode='wait';qwait=performance.now();showQ();try{NETC.send({t:'a3d',id:uid,qid:'tmq'+(++seq),k:0})}catch(e){}}
function showQ(){const old=ow.querySelector('.ov[data-q]');if(old)old.remove();if(!qmode)return;const o=document.createElement('div');o.className='ov';o.dataset.q=1;const C=['#1e88e5','#f08a1c','#8b3fc4','#16a34a'];
 if(qmode==='wait')o.innerHTML='<div class="big">📚<small>جارٍ تجهيز السؤال…</small></div>';
 else if(qmode==='q'){o.innerHTML=`<div class="qc"><div class="qh"><span>${qz.sh?'🎯 فرصة تسجيل! أجب لتسدّد تسديدة خارقة':'📚 أجب لتحصل على ⚡ وتسديدة خارقة'}</span><div class="ring" data-ring><b data-tl></b></div></div><div class="qq">${qz.img?`<img src="${esc2(qz.img)}" alt="">`:''}${esc2(qz.txt)}</div><div class="os">${qz.opts.map((x,k)=>`<button data-k="${k}" style="background-color:${C[k%4]}"><span>${k+1}</span>${esc2(x)}</button>`).join('')}</div><div style="margin-top:8px;font-size:.85rem;opacity:.8">⚠️ لاعبك واقف في الملعب أثناء الإجابة — أسرع!</div></div>`;o.querySelector('.os').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled||qz.sent)return;qz.sent=1;o.querySelectorAll('[data-k]').forEach(x=>x.disabled=true);b.style.outline='5px solid #14213d';try{NETC.send({t:'a3d',id:uid,qid:'tma'+qz.id,k:+b.dataset.k})}catch(x){}})}
 else if(qmode==='res'){const R=qz.rs;o.innerHTML=`<div class="qc"><div class="qq">${esc2(qz.txt)}</div><div class="os">${qz.opts.map((x,k)=>`<button disabled class="${k===R.ok?'ok':'no'}" style="background-color:${C[k%4]}"><span>${k+1}</span>${esc2(x)}</button>`).join('')}</div><div class="res ${R.good?'g':'r'}">${R.good?(qz.sh?'⚽ تسديدة خارقة!':'✅ ⚡ سرعة + 💥 تسديدة خارقة!'):'❌ إجابة خاطئة'+(qz.sh?' — تسديدة ضعيفة':'')+' — تتجمد <span class="cd" data-cd>3</span>'}</div></div>`}
 ow.appendChild(o)}
function onQz(q){if(q.free||!q.opts.length){qmode='';showQ();askCD=8;return}qz={...q,t0:performance.now()};qmode='q';showQ()}
function shotCD(){let o=ow.querySelector('.ov[data-sc]');if(!o){o=document.createElement('div');o.className='ov lite';o.dataset.sc=1;o.style.alignItems='flex-start';o.style.paddingTop='22%';ow.appendChild(o)}
 const st=[['⚽ 2',0],['⚽ 1',650],['💥 شوت!',1300]];st.forEach(a=>setTimeout(()=>{if(o.isConnected){o.innerHTML=`<div class="big">${a[0]}</div>`;sfx.cd()}},a[1]));setTimeout(()=>o.remove(),2400)}
function onRs(rs){if(!qz||qz.id!==rs.id)return;qz.rs=rs;qmode='res';showQ();askCD=rs.good?10:6;if(rs.good){sfx.right();if(!qz.sh)turboT=14;setTimeout(()=>{if(qmode==='res'){qmode='';showQ()}if(qz&&qz.sh)shotCD()},qz.sh?800:1300)}else{sfx.wrong();let c=3;const iv=setInterval(()=>{c--;const e=ow.querySelector('[data-cd]');if(e)e.textContent=c;if(c<=0){clearInterval(iv);if(qmode==='res'){qmode='';showQ()}}},1000)}}
function updQ(dt){if(askCD>0)askCD-=dt;if(turboT>0)turboT-=dt;if(qmode==='q'&&qz){const l=Math.max(0,(qz.sec||20)-(performance.now()-qz.t0)/1000),r=ow.querySelector('[data-ring]');if(r){r.style.setProperty('--p',Math.round(l/(qz.sec||20)*100));r.classList.toggle('low',l<=5);r.querySelector('[data-tl]').textContent=Math.ceil(l)}if(l<=0&&!qz.sent){qz.sent=1;ow.querySelectorAll('[data-k]').forEach(x=>x.disabled=true);try{NETC.send({t:'a3d',id:uid,qid:'tma'+qz.id,k:-1})}catch(e){}}}
 if(qmode==='wait'&&performance.now()-qwait>5000){qmode='';showQ()}}
function frameS(ts){if(closed)return;requestAnimationFrame(frameS);if(!CW||!rdr)return;const t=ts/1000,dt=Math.min(.05,t-(frameS.l||t));frameS.l=t;updQ(dt);sendIn();
 if(SNP){sync({p:SNP.p,b:SNP.b},Math.min(1,dt*13))}
 renderFrame(t,dt,'S');overlay2D();hudS()}
function overlay2D(){cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,CW,CH);
 const mp=D.get(mine);
 /* سهم الكرة إن خرجت من الشاشة */
 if(cam){const v=new T3.Vector3(Bd.x,1,Bd.y).project(cam),px=(v.x*.5+.5)*CW,py=(-v.y*.5+.5)*CH;if(v.z>1||px<24||px>CW-24||py<80||py>CH-30){let a=Math.atan2(py-CH/2,px-CW/2);if(v.z>1)a+=Math.PI;const R=Math.min(CW,CH)*.34,qx=CW/2+Math.cos(a)*R,qy=CH/2+Math.sin(a)*R;cx.save();cx.translate(qx,qy);cx.rotate(a);cx.fillStyle='#fff';cx.strokeStyle='#222';cx.lineWidth=3;cx.beginPath();cx.moveTo(24,0);cx.lineTo(-8,-15);cx.lineTo(-8,15);cx.closePath();cx.fill();cx.stroke();cx.restore();cx.font='22px serif';cx.textAlign='center';cx.fillText('⚽',qx-Math.cos(a)*30,qy-Math.sin(a)*30+8)}}
 /* عصا التحكم */
 if(joy){cx.globalAlpha=.55;cx.strokeStyle='#fff';cx.lineWidth=4;cx.beginPath();cx.arc(joy.x,joy.y,50,0,7);cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.arc(joy.x+joy.dx*50,joy.y+joy.dy*50,22,0,7);cx.fill();cx.globalAlpha=1}
 /* خريطة صغيرة */
 const w=120,h=72,x0=CW/2-w/2,y0=CH-h-8,dir=mp&&mp.team?-1:1;cx.save();cx.globalAlpha=.88;cx.fillStyle='#146b2a';cx.fillRect(x0,y0,w,h);cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.strokeRect(x0,y0,w,h);cx.beginPath();cx.moveTo(x0+w/2,y0);cx.lineTo(x0+w/2,y0+h);cx.stroke();
 const mx=x=>x0+(dir<0?FW-x:x)/FW*w,my=y=>y0+(dir<0?FH-y:y)/FH*h;
 cx.fillStyle='#ffd23f55';cx.fillRect(x0+w-4,y0+h*.38,4,h*.24);
 D.forEach(p=>{cx.fillStyle=p.name===mine?'#ffd23f':TC[p.team][0];cx.beginPath();cx.arc(mx(p.x),my(p.y),p.name===mine?3.8:2.5,0,7);cx.fill();if(p.name===mine){cx.strokeStyle='#000';cx.stroke()}});cx.fillStyle='#fff';cx.beginPath();cx.arc(mx(Bd.x),my(Bd.y),2.5,0,7);cx.fill();cx.restore();cx.font='900 11px Tajawal';cx.fillStyle='#fff';cx.textAlign='center';cx.fillText('➡️ هجومك',x0+w-26,y0-3)}

function hudS(){const sb=$('[data-sb]'),left=SN.ph==='run'?Math.max(0,SN.left-(performance.now()-SN.at)/1000):SN.left;if(sb&&Date.now()-(hudS.l||0)>200){hudS.l=Date.now();const mt=D.get(mine)?D.get(mine).team:0;const L=[0,1];sb.innerHTML=`<div style="background:${TC[0][0]}">${TN[0]}${mt===0?' ⭐':''}</div><div class="n">${SN.sc[0]}</div><div class="t">${mmss(left)}</div><div class="n">${SN.sc[1]}</div><div style="background:${TC[1][0]}">${TN[1]}${mt===1?' ⭐':''}</div>`;
  const st=$('[data-stt]');if(st)st.innerHTML=(turboT>0?`<span>⚡ ${Math.ceil(turboT)}</span>`:'')+(D.get(mine)&&D.get(mine).f&32?'<span>💥 تسديدة خارقة جاهزة</span>':'');
  const ask=ow.querySelector('[data-a="q"]');if(ask){ask.disabled=askCD>0;ask.innerHTML=askCD>0?'⏳<br>'+Math.ceil(askCD):'📚<br>⚡ طاقة'}}}
function apply(d){if(!V||!d||d.g!=='ftb')return;if(d.qz){onQz(d.qz);return}if(d.rs){onRs(d.rs);return}
 const prev=SN.ph;SN={ph:d.ph,sc:d.sc||[0,0],left:d.left||0,at:performance.now(),hold:d.hold||0};
 if(d.b)SNP={p:d.p.map(q=>[q[0],q[1],q[2],q[3],q[4],q[5]]),b:d.b};
 if(!SNP&&d.p&&d.p.length&&d.p[0].length>2)SNP={p:d.p,b:d.b};
 if(d.ph==='set'){waitOv('⏳<small>انتظر المعلم ليبدأ المباراة</small>')}else waitOv('');
 if(d.ph==='run'||d.ph==='goal'){if(d.r!==r0){r0=d.r;D.clear();SNP=null;if(d.b)SNP={p:d.p,b:d.b};D.forEach(()=>{});const e=ow.querySelector('.ov[data-e]');if(e)e.remove()}}
 if(d.ph==='goal'&&prev!=='goal'){sfx.goal();celeb(d)}if(d.ph==='run'&&prev==='goal'){const o=ow.querySelector('.ov[data-c]');if(o)o.remove();sfx.whistle()}
 if(d.ph==='run'&&d.hold>0){holdOv(d.hold)}else{const o=ow.querySelector('.ov[data-h]');if(o)o.remove()}
 if(d.fd&&d.fd.length){const last=d.fd[d.fd.length-1];if(last[0]!==apply.fl){apply.fl=last[0];const f=$('[data-fd]');if(f){f.innerHTML=`<span>${esc2(last[1])}</span>`;clearTimeout(apply.ft);apply.ft=setTimeout(()=>{f.innerHTML=''},3500)}}}
 if(d.ph==='end'&&prev!=='end'){sfx.win();qmode='';showQ();const mt=(D.get(mine)||{}).team,w=d.sc[0]===d.sc[1]?-1:(d.sc[0]>d.sc[1]?0:1);let o=ow.querySelector('.ov[data-e]');if(!o){o=document.createElement('div');o.className='ov';o.dataset.e=1;o.style.zIndex=40;ow.appendChild(o)}o.innerHTML=`<div class="big">${w<0?'🤝 تعادل':(w===mt?'🏆 فريقك فاز!':'🏁 انتهت المباراة')}<small>${TN[0]} ${d.sc[0]} - ${d.sc[1]} ${TN[1]}<br>${(d.top||[]).slice(0,3).map((x,i)=>['🥇','🥈','🥉'][i]+' '+esc2(x[0])+' ('+x[1]+')').join(' · ')}</small></div>`}}
function celeb(d){let o=ow.querySelector('.ov[data-c]');if(!o){o=document.createElement('div');o.className='ov lite';o.dataset.c=1;ow.appendChild(o)}o.innerHTML=`<div class="big">⚽ هدف!<small>${esc2(d.gn||TN[d.gt]||'')}</small></div>`}
function holdOv(h){let o=ow.querySelector('.ov[data-h]');if(!o){o=document.createElement('div');o.className='ov lite';o.dataset.h=1;ow.appendChild(o)}o.innerHTML=`<div class="big">${Math.ceil(h)}</div>`}
function waitOv(txt){let o=ow.querySelector('.ov[data-w]');if(!txt){if(o)o.remove();return}if(!o){o=document.createElement('div');o.className='ov';o.dataset.w=1;ow.appendChild(o)}o.innerHTML=`<div class="big">${txt}</div>`}
/* ---------- تشغيل ---------- */
function layout(){const r=ow.getBoundingClientRect();if(!r.width||!r.height)return;dpr=Math.min(2,window.devicePixelRatio||1);CW=r.width;CH=r.height;hu.width=CW*dpr;hu.height=CH*dpr;if(rdr){rdr.setPixelRatio(Math.min(V?1.5:2,window.devicePixelRatio||1));rdr.setSize(CW,CH,false);cam.aspect=CW/CH;cam.updateProjectionMatrix()}}
function resize(){layout()}window.addEventListener('resize',resize);
let tl=performance.now();const sim=setInterval(()=>{if(closed||V)return;const n=performance.now(),dt=Math.min(.06,(n-tl)/1000);tl=n;step(dt)},33);
function close(){if(closed)return;closed=true;clearInterval(sim);window.removeEventListener('resize',resize);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);if(RC3D.__oqo){RC3D.show=RC3D.__oqo;RC3D.__oqo=null}try{RC3D.off()}catch(e){}try{ac&&ac.close()}catch(e){}ac=null;el.remove();document.body.classList.remove('ftbon')}
const FR={render(){},domElement:document.createElement('canvas')};
RC3D.reg('ftb',el,()=>{try{window.__fbSend&&window.__fbSend()}catch(e){}return snap()},d=>{apply(d)},close,resize,FR,()=>[]);
if(window.__fbtest)window.__ftb={ST:()=>ST,D,SN:()=>SN,view,qm:()=>qmode};
setTimeout(layout,50);setTimeout(layout,400);
if(!initGL()){alert('تعذّر تشغيل الرسوم ثلاثية الأبعاد');}layout();if(V){studentUI();requestAnimationFrame(frameS)}else{teacherUI();requestAnimationFrame(frameT);const on=$('[data-on]');if(on){const f=()=>{if(!closed&&ST===null&&on.isConnected)on.textContent='👥 المتصلون الآن: '+(online().length||'—');setTimeout(f,1500)};f()}if(!bank.length)$('.set').insertAdjacentHTML('afterbegin','<div style="background:#ffd23f;color:#14213d;border-radius:12px;padding:6px 12px">⚠️ أضف أسئلة أولًا ثم افتح اللعبة</div>')}
};

const sentTo=new WeakSet();
window.__fbSend=function(){let code='';try{const a=JSON.parse(localStorage.getItem('rc_plugins')||'[]');const x=a.find(x=>x.id===ID);code=x?x.code:''}catch(e){}if(!code||typeof conns==='undefined')return;
 conns.forEach(c=>{try{if(c.open&&!sentTo.has(c)){c.send({t:'plug',code});sentTo.add(c)}}catch(e){}})};
function hook(){try{if(typeof CAPS!=='undefined')CAPS[KEY]=35}catch(e){}const o=window.rcPlugOpen;if(o&&!o.__fb){const w=function(k,list,who,sec){if(k===KEY&&window.ftbOpen)return window.ftbOpen(list,who,sec);return o.apply(this,arguments)};for(const f in o)w[f]=o[f];w.__fb=1;window.rcPlugOpen=w}}
hook();setTimeout(hook,0);setTimeout(hook,500);setInterval(hook,1500);
})();
RCGame.register({
 id:'ftb',title:'ملعب الأبطال 3D',
 desc:'مباراة كرة قدم 3D بين فريقين من الصف: ملعب بمدرجات وجمهور وإضاءة، يركض الطالب بإصبعه ويمرر، وكل تسديدة تحتاج إجابة سؤال لتصبح تسديدة خارقة. الروبوتات تكمّل الفرق',
 icon:'⚽',colors:['#22c55e','#ffd23f'],max:30,
 player(kit,o){const g=kit.kid(o.color);return{group:g}},
 rules:{start:()=>({p:0}),correct(s){s.p++;return 10},wrong(s){}}
});
