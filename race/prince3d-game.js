/* ===== أمير فارس 3D — جري وقفز في قصر قديم (عرض ثلاثي الأبعاد لمنصة سباق التحدي) =====
   ممرات من الحجر الرملي بأقواس وأعمدة ومشاعل، فخاخ وأشواك ومناشير تتأرجح، وأقسام يجري فيها الأمير على الجدران.
   كل إجابة صحيحة قفزة إلى الأمام، والخطأ يوقف الأمير فتصيبه الفخاخ. أول من يفتح البوابة الذهبية يفوز.
   رسوم أصلية من مجسمات بسيطة، تُعرض فوق لعبة المنصة ولا تحتاج شيئًا غير الإجابة. */
(function(){
window.princeOpen=function(list,who,sec){
if(!window.THREE)return;
if(document.getElementById('pp3d'))return;
const T=window.THREE,V=RC3D.v,mine=V?String(RC3D.myName()||'').trim().slice(0,14).trim():'';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const LEN=260,HW=15,WALLZ=[[84,112],[170,198]];
const inWall=z=>WALLZ.some(w=>z>w[0]&&z<w[1]);
const el=document.createElement('div');el.id='pp3d';el.dir='rtl';document.body.appendChild(el);
el.innerHTML=`<style>#pp3d{position:fixed;z-index:9000;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#f3c98a;font-family:Tajawal,Tahoma,sans-serif}
#pp3d canvas{position:absolute;left:0;top:0;width:100%;height:100%}
#pp3d .hud{position:absolute;inset:0;pointer-events:none;color:#fff;text-shadow:0 1px 3px #000b}
#pp3d .hp{position:absolute;top:40px;left:8px;display:flex;align-items:center;gap:8px;background:linear-gradient(#3a2412e6,#24140aE6);border:2px solid #e0b25c;border-radius:99px;padding:3px 12px 3px 8px;font-weight:900;font-size:clamp(11px,2.3vw,15px)}
#pp3d .hp i{width:clamp(70px,18vw,150px);height:9px;border-radius:5px;background:#ffffff2a;overflow:hidden}
#pp3d .hp u{display:block;height:100%;background:linear-gradient(90deg,#d62828,#ff7a3d);transition:width .3s}
#pp3d .hp s{text-decoration:none;color:#ffd23f}
#pp3d .pr{position:absolute;top:8px;right:8px;background:linear-gradient(#3a2412e6,#24140aE6);border:2px solid #e0b25c;border-radius:99px;padding:3px 14px;font-weight:900;font-size:clamp(11px,2.3vw,15px)}
#pp3d .pr b{color:#ffd23f}
#pp3d .cb{position:absolute;bottom:8px;right:10px;text-align:right;font:900 clamp(1.1rem,4vw,2rem) Tajawal,sans-serif;color:#ffd23f;-webkit-text-stroke:1.5px #4a2a10;text-shadow:0 3px 0 #4a2a10}
#pp3d .cb small{display:block;font-size:.4em;color:#fff;-webkit-text-stroke:0;letter-spacing:1px}
#pp3d .wr{position:absolute;bottom:8px;left:10px;background:#1b2a4acc;border:2px solid #6fd3ff;border-radius:8px;padding:2px 10px;font-weight:900;font-size:clamp(10px,2.4vw,14px);color:#bfeaff}
#pp3d .msg{position:absolute;top:46px;left:0;right:0;margin:auto;width:max-content;max-width:90%;background:#fff3d6;color:#5a3414;border:3px solid #e0b25c;border-radius:99px;padding:2px 14px;font-weight:900;font-size:clamp(12px,3vw,17px);text-shadow:none}
#pp3d .win{position:absolute;inset-inline:0;top:22%;margin:auto;width:max-content;max-width:92%;text-align:center;font:900 clamp(1.6rem,8vw,3.4rem) Tajawal,sans-serif;color:#ffd23f;-webkit-text-stroke:2px #4a2a10;text-shadow:0 4px 0 #4a2a10}
#pp3d .win small{display:block;font-size:.45em;color:#fff}</style>
<div class="hud"><div class="hp">🌙<i><u data-hp style="width:100%"></u></i><s data-hn>100</s></div><div class="pr">🏁 <b data-pr>0%</b> · 👑 <b data-sc>0</b></div>
<div class="msg" hidden></div><div class="win" hidden></div><div class="wr" hidden>WALL RUN</div><div class="cb" hidden><small>COMBO</small>x<span data-cb>0</span></div></div>`;
const $=s=>el.querySelector(s);
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;el.insertBefore(R.domElement,el.firstChild);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.5,600);
const mk=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new T.CanvasTexture(c)};
sc.background=mk(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6fb7ea');g.addColorStop(.5,'#f7d9a0');g.addColorStop(1,'#f3b66a');x.fillStyle=g;x.fillRect(0,0,w,h)});
sc.fog=new T.Fog(0xf0c27e,70,260);
sc.add(new T.HemisphereLight(0xfff0d0,0x8a5a30,.95));
const sun=new T.DirectionalLight(0xffe2a0,.7);sun.position.set(20,50,-10);sc.add(sun);
const M={},L=(c,o)=>{const k=c+JSON.stringify(o||0);return M[k]||(M[k]=new T.MeshLambertMaterial(Object.assign({color:c},o)))};
const BM=c=>new T.MeshBasicMaterial({color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),CY=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n||10),CO=(r,h,n)=>new T.ConeGeometry(r,h,n||6);
const add=(g,m,x,y,z,par)=>{const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);(par||sc).add(o);return o};
const glow=(c,s)=>{const t=mk(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,190,80,.7)');g.addColorStop(1,'rgba(255,120,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});const sp=new T.Sprite(new T.SpriteMaterial({map:t,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));sp.scale.set(s,s,1);return sp};
/* ---- الأرض والجدران ---- */
const floorT=mk(256,256,(x,w,h)=>{x.fillStyle='#e6c383';x.fillRect(0,0,w,h);x.strokeStyle='#b88c4a';x.lineWidth=3;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke()}x.fillStyle='#d6ae6a55';for(let i=0;i<16;i++)x.fillRect(Math.random()*w,Math.random()*h,18,10)});
floorT.wrapS=floorT.wrapT=T.RepeatWrapping;floorT.repeat.set(HW*2/8,(LEN+80)/8);
const fl=add(new T.PlaneGeometry(HW*2,LEN+80),new T.MeshLambertMaterial({map:floorT}),0,0,LEN/2+10);fl.rotation.x=-Math.PI/2;
const wallT=mk(512,256,(x,w,h)=>{x.fillStyle='#d9ae6a';x.fillRect(0,0,w,h);x.fillStyle='#c79a56';for(let i=0;i<6;i++)x.fillRect(0,i*43,w,3);
 x.fillStyle='#5a3a1a';x.beginPath();x.moveTo(110,h);x.lineTo(110,110);x.arc(190,110,80,Math.PI,0);x.lineTo(270,h);x.fill();
 x.strokeStyle='#f1d08a';x.lineWidth=8;x.beginPath();x.moveTo(98,h);x.lineTo(98,110);x.arc(190,110,92,Math.PI,0);x.lineTo(282,h);x.stroke();
 x.strokeStyle='#b8863f';x.lineWidth=4;for(let i=0;i<9;i++){x.beginPath();x.arc(400,60+i*0,0,0,0);x.stroke()}
 x.fillStyle='#b8863f';for(let i=0;i<10;i++){x.beginPath();x.arc(340+i*16,30,5,0,7);x.fill()}});
wallT.wrapS=wallT.wrapT=T.RepeatWrapping;wallT.repeat.set((LEN+80)/18,1);
[-1,1].forEach(s=>{const w=add(new T.PlaneGeometry(LEN+80,16),new T.MeshLambertMaterial({map:wallT,side:T.DoubleSide}),s*HW,8,LEN/2+10);w.rotation.y=Math.PI/2*(s>0?-1:1);
 add(B(2.2,1.2,LEN+80),L(0xc79a56),s*HW,16.2,LEN/2+10);add(B(1.4,1.1,LEN+80),L(0xb8863f),s*(HW-.2),.55,LEN/2+10);
 for(let z=-20;z<LEN+50;z+=13){const c=add(CY(.8,.9,15,10),L(0xe6c383),s*(HW-1.3),7.5,z);add(B(2.2,.8,2.2),L(0xf1d08a),s*(HW-1.3),15.2,z);add(B(2,.8,2),L(0xf1d08a),s*(HW-1.3),.4,z);
  if(Math.round(z/13)%2===0){add(CY(.1,.1,1,6),L(0x3a2a1a),s*(HW-2.3),8.4,z);const f=add(new T.SphereGeometry(.35,8,6),BM(0xffa530),s*(HW-2.3),9.2,z);const g=glow(0xffa84a,4);g.position.set(s*(HW-2.5),9.2,z);sc.add(g)}}});
/* ---- السقف: عوارض وأشعة شمس ---- */
for(let z=0;z<LEN+60;z+=26){add(B(HW*2,.9,1.4),L(0x8a5a2a),0,17,z)}
for(let z=10;z<LEN;z+=52){const b=add(new T.PlaneGeometry(5,24),BM(0xffe9a8),(z/52%2?-1:1)*5,9,z);b.material.opacity=.16;b.rotation.set(0,0,.5)}
/* ---- فخاخ: أشواك، مناشير متأرجحة، ثريات ---- */
const traps=[];
for(let z=30;z<LEN-14;z+=34){if(inWall(z))continue;const k=Math.round(z/34)%3;
 if(k===0){for(let i=0;i<20;i++)add(CO(.38,1.3,5),L(0x9aa3ad),-HW+2+i*(HW*2-4)/19,.65,z+(i%2)*.8);add(B(HW*2-1,.2,3),L(0x6a5a44),0,.1,z+.4)}
 else if(k===1){const g=new T.Group();g.position.set(0,15.5,z);sc.add(g);add(CY(.07,.07,12,5),L(0x3a2a1a),0,-6,0,g);const bl=add(CY(2.6,2.6,.25,14),L(0xcfd6de),0,-12,0,g);bl.rotation.x=Math.PI/2;add(CY(.5,.5,.4,8),L(0xb08a3a),0,-12,0,g).rotation.x=Math.PI/2;traps.push({g,ph:rnd(0,6),k:'sw'})}
 else{const g=new T.Group();g.position.set(rnd(-5,5),11,z);sc.add(g);add(CY(.06,.06,6,5),L(0x3a2a1a),0,3,0,g);add(CY(1.6,1.2,.8,10),L(0xb08a3a),0,0,0,g);for(let i=0;i<4;i++){const a=i*1.57;const f=add(new T.SphereGeometry(.28,8,6),BM(0xffa530),Math.cos(a)*1.3,.9,Math.sin(a)*1.3,g);}const gl=glow(0xffa84a,6);gl.position.y=1;g.add(gl);traps.push({g,ph:rnd(0,6),k:'ch'})}}
/* ---- بوابة القصر الذهبية ---- */
const gate=new T.Group();gate.position.set(0,0,LEN+8);sc.add(gate);
add(B(HW*2,16,2.4),L(0xc79a56),0,8,0,gate);
const doors=[-1,1].map(s=>{const d=add(B(HW-.2,13,.8),L(0xe0b030,{emissive:0x4a3000}),s*(HW/2),6.5,-1.2,gate);return d});
add(CY(HW*.55,HW*.55,.9,24),L(0xf5d060),0,13,-1.3,gate).rotation.x=Math.PI/2;
const gg=glow(0xffd860,26);gg.position.set(0,7,-3);gate.add(gg);
/* ---- الأمير ---- */
const PAL=[0x2a62d6,0xd62a4a,0x1f9d55,0xe08a00,0x8e44ad,0x00a3b4,0xd6336c,0x6b7280];
const P=[];let S=null,boot=0,clock=0,msgT=0,winT=0,gOpen=0;
const lab=(name,me)=>{const t=mk(256,64,(x,w,h)=>{x.fillStyle=me?'#ffd23fee':'#3a2412cc';x.beginPath();x.moveTo(24,6);x.arcTo(w-6,6,w-6,h-6,18);x.arcTo(w-6,h-6,6,h-6,18);x.arcTo(6,h-6,6,6,18);x.arcTo(6,6,w-6,6,18);x.fill();x.fillStyle=me?'#3a2412':'#fff';x.font='900 34px Tajawal,Tahoma,sans-serif';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(String(name).slice(0,12),w/2,h/2+2)});const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.renderOrder=10;s.scale.set(me?5.4:4.2,me?1.35:1.05,1);s.position.y=4.5;return s};
function prince(col,name,me){const g=new T.Group(),b=new T.Group();g.add(b);const sk=[0xf1c19a,0xd9a074,0xb98055][Math.floor(rnd(0,3))];
 add(B(1,1.5,.6),L(col),0,2.6,0,b);add(B(1.08,.25,.66),L(0xe0b030),0,2.0,0,b);add(B(.9,.9,.5),L(0xf3eadb),0,1.4,0,b);
 add(new T.SphereGeometry(.42,10,8),L(sk),0,3.75,0,b);add(new T.SphereGeometry(.46,10,6,0,6.3,0,1.6),L(0x2a1a10),0,3.82,-.04,b);add(B(1.1,.2,.2),L(col),0,3.7,.25,b).rotation.x=0;
 const arm=s=>{const a=new T.Group();a.position.set(s*.68,3.2,0);b.add(a);add(B(.28,1.1,.28),L(sk),0,-.5,0,a);return a},leg=s=>{const a=new T.Group();a.position.set(s*.28,1.9,0);b.add(a);add(B(.34,1.3,.36),L(0xf3eadb),0,-.6,0,a);add(B(.4,.25,.5),L(0x3a2412),0,-1.3,.07,a);return a};
 const aL=arm(-1),aR=arm(1),lL=leg(-1),lR=leg(1);
 add(B(.1,.1,2.4),L(0xe8f0ff,{emissive:0x6a7a9a}),-.55,2.7,-1.1,b).rotation.set(.55,0,0);
 g.add(lab(name,me));g.userData={b,aL,aR,lL,lR};return g}
function make(arr){P.forEach(p=>sc.remove(p.g));P.length=0;const n=arr.length,cols=Math.min(10,n);
 arr.forEach((name,i)=>{const me=!!mine&&String(name).trim().slice(0,14).trim()===mine,g=prince(PAL[i%PAL.length],name,me),c=i%cols,r=Math.floor(i/cols);
  const lx0=(c-(cols-1)/2)*Math.min(2.7,(HW*2-6)/Math.max(1,cols-1)),u=g.userData;
  const p={name,i,g,b:u.b,aL:u.aL,aR:u.aR,lL:u.lL,lR:u.lR,me,lx:lx0,lx0,lz:-r*2.6-2,d:0,dS:0,pts:0,n:0,miss:0,fin:0,stop:0,hit:0,cb:0,wr:0,wx:0};sc.add(g);P.push(p)})}
/* ---- مؤثرات ---- */
const parts=[];
const spark=(x,y,z,n,c)=>{for(let i=0;i<n&&parts.length<200;i++){const o=add(B(.28,.28,.28),BM(c||0xffd860),x,y,z);const a=rnd(0,6.28),s=rnd(2,6);parts.push({o,v:new T.Vector3(Math.cos(a)*s,rnd(2,6),Math.sin(a)*s),t:rnd(.5,1),t0:1})}};
function say(t){const m=$('.msg');m.textContent=t;m.hidden=false;msgT=2.4}
/* ---- الاستقبال من المنصة ---- */
function apply(d){
 if(!S||S.r!==d.r){S={r:d.r,over:false,fc:0};make(d.p.map(x=>x[0]));d.p.forEach((x,i)=>{const p=P[i];if(!p)return;Object.assign(p,{pts:x[1],n:x[3],miss:x[4],dS:x[5]/10,d:x[5]/10,fin:x[6],stop:x[7]})});$('.win').hidden=true;gOpen=0;boot=1;return}
 d.p.forEach((x,i)=>{const p=P[i];if(!p)return;const[,pts,,n,miss,d10,fin,stp]=x;p.dS=Math.max(p.dS,d10/10);if(d10/10<p.dS-1.5)p.dS=d10/10;
  if(n>p.n){p.cb++;if(boot)spark(p.lx,2,p.lz+p.d,8);if(p.me)say(p.cb>2?'🔥 سلسلة قفزات! x'+p.cb:'🗡️ قفزة موفقة!')}
  if(miss>p.miss){p.cb=0;p.hit=1.5;spark(p.lx,2,p.lz+p.d,12,0xff5a3a);if(p.me)say('💥 أصابتك الفخاخ! استعد للسؤال التالي')}
  if(fin&&!p.fin){S.fc++;if(fin===1)gOpen=1;spark(p.lx,6,LEN,40);const w=$('.win');w.innerHTML='👑 '+String(p.name).slice(0,14)+'<small>فتح البوابة الذهبية!</small>';w.hidden=false;winT=5}
  p.n=n;p.miss=miss;p.fin=fin;p.stop=stp;p.pts=pts});
 S.over=!!d.over;S.pz=d.pz;boot=1}
/* ---- الإطار ---- */
let W=0,H=0,closed=false,raf=0,last=performance.now(),cx=0,cz=0;
function size(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
function loop(now){if(closed)return;raf=requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;size();if(!W||!P.length)return R.render(sc,cam);
 const live=!(S&&S.pz);
 P.forEach((p,i)=>{let gap=p.dS-p.d,run=PW.on&&p.me;if(live&&gap>.05){run=true;p.d+=Math.min(gap,Math.max(1.8,gap*3)*dt)}
  if(p.hit>0)p.hit-=dt;const z=p.lz+p.d,wall=inWall(z)&&!p.fin&&!(PW.on&&p.me),side=(p.i%2?1:-1);
  p.wr+=((wall?1:0)-p.wr)*Math.min(1,dt*6);
  const tx=wall?side*(HW-1.9):(p.me&&PW.on?PW.px:p.lx0);p.lx+=(tx-p.lx)*Math.min(1,dt*(PW.on&&p.me?10:5));
  const hop=run?Math.abs(Math.sin(p.d*.5))*1.3:0,y=(wall?4+p.wr*0:0)+hop+(p.hit>0?-.15:0)+Math.sin(clock*3+i)*0;
  p.g.position.set(p.lx,y+p.wr*3.4,z);
  p.b.rotation.z=-side*p.wr*1.45+(p.hit>0?Math.sin(clock*30)*.25:0);p.b.rotation.x=p.hit>0?.4:(run?.12:0);
  const sw=run?Math.sin(clock*14+i):0,sa=sw*.9;p.lL.rotation.x=sa;p.lR.rotation.x=-sa;p.aL.rotation.x=-sa*.8;p.aR.rotation.x=sa*.8;
  if(!run&&!p.hit&&!p.fin){const br=Math.sin(clock*2+i)*.04;p.aL.rotation.x=br;p.aR.rotation.x=-br}
  if(p.fin){p.aL.rotation.x=p.aR.rotation.x=-2.6+Math.sin(clock*8+i)*.3}
  if(p.hit>0&&Math.random()<dt*10)spark(p.lx,2,z,1,0xff5a3a)})
 for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t-=dt;if(q.t<=0){sc.remove(q.o);parts.splice(i,1);continue}q.v.y-=12*dt;q.o.position.addScaledVector(q.v,dt);q.o.material.opacity=Math.max(0,q.t/q.t0)}
 traps.forEach(t=>{if(t.k==='sw'){t.g.rotation.z=Math.sin(clock*1.6+t.ph)*.9}else{t.g.rotation.y+=dt*.5;t.g.position.y=11+Math.sin(clock+t.ph)*.3}});
 if(gOpen>0&&gOpen<1.001){gOpen=Math.min(1,gOpen+dt*.25);doors[0].position.x=-HW/2-gOpen*HW*.46;doors[1].position.x=HW/2+gOpen*HW*.46;gg.scale.setScalar(26+gOpen*14)}
 const me=P.find(p=>p.me);let tx,tz,sp=0;
 if(me){tx=me.lx;tz=me.lz+me.d}else{let mn=1e9,mx=-1e9;P.forEach(p=>{const z=p.lz+p.d;mn=Math.min(mn,z);mx=Math.max(mx,z)});tx=0;tz=mn*.55+mx*.45;sp=mx-mn}
 cz+=(tz-cz)*Math.min(1,dt*3);cx+=(tx-cx)*Math.min(1,dt*3);
 const back=me?(PW.on?19:11):15+Math.min(24,sp*.35),up=me?(PW.on?10:6.5):9+Math.min(8,sp*.12);
 cam.position.set(cx*.5,up,cz-back);cam.lookAt(cx*.4,3.4,cz+(me?(PW.on?16:10):9));
 const focus=me||P.reduce((a,p)=>p.d>(a?a.d:-1)?p:a,null);
 if(focus){$('[data-sc]').textContent=focus.pts;$('[data-pr]').textContent=Math.round(clamp(focus.d/LEN,0,1)*100)+'%';const hp=clamp(100-focus.miss*20,10,100);$('[data-hp]').style.width=hp+'%';$('[data-hn]').textContent=hp;const cb=$('.cb');cb.hidden=!focus.cb||focus.cb<2;$('[data-cb]').textContent=focus.cb;$('.wr').hidden=!(focus.wr>.5)}
 if(msgT>0&&(msgT-=dt)<=0)$('.msg').hidden=true;if(winT>0&&(winT-=dt)<=0)$('.win').hidden=true;
 R.render(sc,cam)}

/* ---- وضع اللعب داخل نفس المشهد ---- */
const PW={on:false,pool:{},seen:{},uid:0,px:0,saved:[],got:0,hit:0};
function pwMesh(o,kind){if(!o.id)o.id=++PW.uid;let m=PW.pool[o.id];
 if(!m){m=new T.Group();
  if(kind==='fo'){if(o.id%2){for(let i=-1;i<=1;i++)add(CO(.34,1.3,6),L(0xcfd6df),i*.7,.65,0,m)}else{add(CY(.08,.08,3.2,6),L(0x6b4a2a),0,2.6,0,m);add(B(2.6,.2,.5),L(0xdfe8f5),0,1.1,0,m)}}
  else if(kind==='st'){add(new T.OctahedronGeometry(.7),new T.MeshBasicMaterial({color:0xffd23f}),0,0,0,m)}
  else{add(B(.18,.18,1.8),new T.MeshBasicMaterial({color:0xfff4a0}),0,0,0,m)}
  sc.add(m);PW.pool[o.id]=m;m.userData.kind=kind}
 PW.seen[o.id]=1;return m}
window.RC_WORLD={id:'pp',
 begin(){PW.on=true;PW.got=0;PW.hit=0;PW.saved=[];P.forEach(p=>{if(!p.me){PW.saved.push([p,p.g.visible]);p.g.visible=false}})},
 draw(G,py,t){const me=P.find(p=>p.me);if(!me)return;PW.px=(G.x-.5)*2*(HW-3);const jz=me.lz+me.d;PW.seen={};
  const zf=y=>jz+(1-y/py)*40,X=o=>(o.x-.5)*2*(HW-3);
  G.st.forEach(o=>{const m=pwMesh(o,'st');m.position.set(X(o),1.8+Math.sin(t*4+o.id)*.2,zf(o.y));m.rotation.y=t*3});
  G.fo.forEach(o=>{const m=pwMesh(o,'fo');m.position.set(X(o),0,zf(o.y))});
  G.sh.forEach(o=>{const m=pwMesh(o,'sh');m.position.set(X(o),1.6,zf(o.y))});
  for(const k in PW.pool)if(!PW.seen[k]){const m=PW.pool[k];if(m.userData.kind==='fo')spark(m.position.x,1.2,m.position.z,12,0xffb23a);sc.remove(m);delete PW.pool[k]}
  if(G.got>PW.got)spark(me.lx,2,jz+2,6);PW.got=G.got;
  if(G.hit>.3&&!PW.hit){me.hit=.7;spark(me.lx,2,jz,12,0xff5a3a)}PW.hit=G.hit>.3?1:0;
  me.g.visible=G.inv<=0||Math.floor(t*14)%2===0;me.g.children[me.g.children.length-1].visible=false},
 end(){PW.on=false;for(const k in PW.pool)sc.remove(PW.pool[k]);PW.pool={};PW.saved.forEach(a=>{a[0].g.visible=a[1]});const me=P.find(p=>p.me);if(me){me.g.visible=true;me.g.children[me.g.children.length-1].visible=true}}};
raf=requestAnimationFrame(loop);
function close(){if(closed)return;closed=true;if(window.RC_WORLD&&window.RC_WORLD.id==='pp')window.RC_WORLD=null;cancelAnimationFrame(raf);try{R.dispose();R.forceContextLoss&&R.forceContextLoss()}catch(e){}el.remove()}
RC3D.reg('pp',el,()=>null,d=>{apply(d)},close,()=>{W=0},R,()=>P);
};
})();
