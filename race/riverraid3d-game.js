/* ===== RIVER RAID 3D — عرض ثلاثي الأبعاد للعبة River Raid في منصة سباق التحدي =====
   تحلّق الطائرات فوق نهر تحرسه الجسور والسفن والمروحيات. كل إجابة صحيحة تدفع طائرة الطالب إلى الأمام
   وتطلق صاروخًا على ما أمامها، والخطأ يصيبها بدخان وتوقّف. أول من يدمّر الجسر الأخير يفوز.
   اللعبة تُعرض فوق لعبة المنصة (RIVER RAID 3D في قسم ألعاب 3D) ولا تحتاج شيئًا غير الإجابة. */
(function(){
window.rrOpen=function(list,who,sec){
if(!window.THREE){return}
if(document.getElementById('rr3d'))return;
const T=window.THREE,V=RC3D.v,mine=V?String(RC3D.myName()||'').trim().slice(0,14).trim():'';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const LEN=260,TW=34,BR=[65,130,195,260];
const el=document.createElement('div');el.id='rr3d';el.dir='rtl';document.body.appendChild(el);
el.innerHTML=`<style>#rr3d{position:fixed;z-index:9000;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#8fd3ff;font-family:Tajawal,Tahoma,sans-serif}
#rr3d canvas{position:absolute;left:0;top:0;width:100%;height:100%}
#rr3d .hud{position:absolute;inset:0;pointer-events:none;color:#fff;text-shadow:0 1px 3px #000a}
#rr3d .top{position:absolute;top:6px;left:50%;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:linear-gradient(#10243fe6,#0a1a30e6);border:2px solid #5fb8ff;border-radius:10px;padding:3px 16px;font-weight:900;font-size:clamp(11px,2.3vw,16px);white-space:nowrap}
#rr3d .top b{color:#ffd23f}
#rr3d .bar{position:absolute;bottom:6px;left:50%;transform:translateX(-50%);width:min(440px,70%);background:linear-gradient(#10243fe6,#0a1a30e6);border:2px solid #5fb8ff;border-radius:12px 12px 0 0;padding:3px 10px 4px;text-align:center}
#rr3d .bar h4{margin:0;font:900 clamp(13px,3vw,20px) Tajawal,sans-serif;letter-spacing:1px;color:#e6f4ff}
#rr3d .bar small{color:#ffd23f;font-weight:900}
#rr3d .fuel{direction:ltr;display:flex;align-items:center;gap:6px;font-size:11px;font-weight:900;margin-top:2px}
#rr3d .fuel i{flex:1;height:8px;border-radius:5px;background:#ffffff2a;overflow:hidden}
#rr3d .fuel i u{display:block;height:100%;background:linear-gradient(90deg,#ff3d3d,#ffd23f,#3df08a)}
#rr3d .msg{position:absolute;top:44px;left:0;right:0;margin:auto;width:max-content;max-width:90%;background:#e8fbff;color:#0b4a66;border:3px solid #5fb8ff;border-radius:99px;padding:2px 14px;font-weight:900;font-size:clamp(12px,3vw,17px);text-shadow:none}
#rr3d .win{position:absolute;inset-inline:0;top:24%;margin:auto;width:max-content;max-width:92%;text-align:center;font:900 clamp(1.6rem,8vw,3.4rem) Tajawal,sans-serif;color:#ffd23f;-webkit-text-stroke:2px #14213d;text-shadow:0 4px 0 #14213d}
#rr3d .win small{display:block;font-size:.45em;color:#fff}</style>
<div class="hud"><div class="top"><span>🎯 <b data-sc>0</b></span><span>🌉 <b data-st>1</b>/4</span><span>🏁 <b data-pr>0%</b></span></div>
<div class="msg" hidden></div><div class="win" hidden></div>
<div class="bar"><h4>RIVER RAID <small>3D</small></h4><div class="fuel">E<i><u data-fu style="width:100%"></u></i>F</div></div></div>`;
const $=s=>el.querySelector(s);
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;
el.insertBefore(R.domElement,el.firstChild);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.5,700);
const mk=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new T.CanvasTexture(c)};
sc.background=mk(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b7be0');g.addColorStop(.55,'#8fd3ff');g.addColorStop(1,'#ffe9bf');x.fillStyle=g;x.fillRect(0,0,w,h)});
sc.fog=new T.Fog(0xcfe9ff,110,330);
sc.add(new T.HemisphereLight(0xffffff,0x6a8a5a,.85));
const sun=new T.DirectionalLight(0xfff0d0,.75);sun.position.set(-40,70,-20);sc.add(sun);
const M={},L=(c,o)=>{const k=c+JSON.stringify(o||0);return M[k]||(M[k]=new T.MeshLambertMaterial(Object.assign({color:c},o)))};
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),CY=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n||10),CO=(r,h,n)=>new T.ConeGeometry(r,h,n||8);
const add=(g,m,x,y,z,par)=>{const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);(par||sc).add(o);return o};
/* ---- النهر والضفاف ---- */
const waterT=mk(256,256,(x,w,h)=>{x.fillStyle='#2f8fe0';x.fillRect(0,0,w,h);x.strokeStyle='#ffffff55';x.lineWidth=3;for(let i=0;i<16;i++){const px=Math.random()*w,py=Math.random()*h;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+14,py-6,px+30,py);x.stroke()}});
waterT.wrapS=waterT.wrapT=T.RepeatWrapping;waterT.repeat.set(5,LEN/24);
const water=add(new T.PlaneGeometry(TW,LEN+240),new T.MeshLambertMaterial({map:waterT}),0,0,LEN/2+40);water.rotation.x=-Math.PI/2;
[-1,1].forEach(s=>{
 add(B(60,5,LEN+240),L(0x4d9a3a),s*(TW/2+30),2.4,LEN/2+40);
 add(B(3,6,LEN+240),L(0x8a5a32),s*(TW/2+1.2),2.4,LEN/2+40);
 for(let i=0;i<110;i++){const z=rnd(-30,LEN+90),x=s*(TW/2+rnd(5,50)),h=rnd(4,10);add(CY(.35,.5,h*.35,6),L(0x6b4423),x,5+h*.17,z);add(CO(rnd(1.6,2.8),h,7),L(i%3?0x2f7d32:0x3e9a3f),x,5+h*.6,z)}
 for(let i=0;i<10;i++){add(B(rnd(5,11),rnd(7,16),rnd(6,12)),L(0x8d8f97),s*(TW/2+rnd(10,32)),7,rnd(0,LEN+60))}
});
/* ---- الجسور ---- */
const bridges=[];
BR.forEach((z,i)=>{const g=new T.Group();g.position.set(0,0,z);sc.add(g);const last=i===3;
 add(B(TW+40,2.2,last?9:6),L(last?0xb0b6c0:0x9aa3ad),0,9,0,g);
 add(B(TW+40,.6,last?9.4:6.4),L(0x59606b),0,10.4,0,g);
 for(let k=-2;k<=2;k++)add(B(2.2,9,last?5:3.4),L(0x8a929d),k*7.4,4.5,0,g);
 for(let k=0;k<5;k++){const t=add(B(2.6,1.6,1.7),L(k%2?0x4b7a3a:0x6b6f3a),-12+k*6,11.8,0,g)}
 bridges.push({g,z,last,boom:0})});
/* ---- الأعداء ---- */
const foes=[];
const ship=()=>{const g=new T.Group();add(B(3.6,1.2,9),L(0x4b5563),0,.6,0,g);add(B(2.4,1.5,3),L(0x9aa3ad),0,1.9,-.5,g);add(B(.3,2,.3),L(0x2f3740),0,3.4,-.5,g);add(CY(.12,.12,3,6),L(0x2f3740),0,2.4,3,g).rotation.x=1.4;return g};
const tanker=()=>{const g=new T.Group();add(B(4.4,1.2,8),L(0xe5e7eb),0,.6,0,g);add(B(3.4,2,5),L(0xdc2626),0,2,.4,g);add(B(3.5,.5,5.1),L(0xffffff),0,2,.4,g);const t=mk(128,48,(x,w,h)=>{x.fillStyle='#dc2626';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='900 36px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('FUEL',w/2,h/2+2)});const p=add(new T.PlaneGeometry(3.2,1.2),new T.MeshBasicMaterial({map:t}),0,2.3,3.02,g);return g};
const heli=()=>{const g=new T.Group();add(B(1.8,1.6,4),L(0x4a5a3a),0,0,0,g);add(B(.3,1.8,.3),L(0x4a5a3a),0,.2,-2.6,g).rotation.x=.3;const r=add(B(7,.08,.5),L(0x222831),0,1.2,0,g);g.userData.rot=r;return g};
for(let i=0;i<46;i++){const z=24+i*5.2+rnd(-1.4,1.4);if(BR.some(b=>Math.abs(b-z)<10))continue;const k=i%7===3?'t':i%4===1?'h':'s',g=k==='t'?tanker():k==='h'?heli():ship();const x=rnd(-TW/2+4,TW/2-4);g.position.set(x,k==='h'?rnd(5,8):0,z);sc.add(g);foes.push({g,k,x,z,alive:true,bob:rnd(0,6)})}
/* ---- الطائرات ---- */
const PAL=[0xffd23f,0xff5252,0x4fa8ff,0x7dff9a,0xff8fd0,0xff9a2a,0xb388ff,0x2dd4bf];
const P=[];let S=null,boot=0,clock=0,msgT=0,winT=0;
const lab=(name,me)=>{const t=mk(256,64,(x,w,h)=>{x.fillStyle=me?'#ffd23fee':'#0d1f4dcc';x.beginPath();x.moveTo(24,6);x.arcTo(w-6,6,w-6,h-6,18);x.arcTo(w-6,h-6,6,h-6,18);x.arcTo(6,h-6,6,6,18);x.arcTo(6,6,w-6,6,18);x.fill();x.fillStyle=me?'#14213d':'#fff';x.font='900 34px Tajawal,Tahoma,sans-serif';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(String(name).slice(0,12),w/2,h/2+2)});const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false}));s.renderOrder=10;s.scale.set(me?7.5:5.6,me?1.9:1.4,1);s.position.y=2.4;return s};
const halo=(c,s)=>{const t=mk(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,200,80,.7)');g.addColorStop(1,'rgba(255,120,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});const sp=new T.Sprite(new T.SpriteMaterial({map:t,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));sp.scale.set(s,s,1);return sp};
function jet(col,name,me){const g=new T.Group(),b=new T.Group();g.add(b);
 const body=add(CO(.55,3.6,10),L(col),0,0,0,b);body.rotation.x=Math.PI/2;
 add(B(4.2,.14,1.5),L(col),0,0,-.2,b);add(B(1.5,.12,.8),L(col),0,0,-1.5,b);add(B(.14,.9,.9),L(col),0,.5,-1.4,b);
 add(new T.SphereGeometry(.42,10,8),L(0xbfe9ff),0,.32,.5,b);add(B(4.2,.16,.3),L(0xffffff),0,.02,-.15,b);
 const f=halo(0xffa63a,1.7);f.position.set(0,0,-2.1);b.add(f);
 const l=lab(name,me);g.add(l);g.userData={b,f,l};return g}
function make(arr){P.forEach(p=>sc.remove(p.g));P.length=0;const n=arr.length,cols=Math.min(12,n);
 arr.forEach((name,i)=>{const g=jet(PAL[i%PAL.length],name,!!mine&&String(name).trim().slice(0,14).trim()===mine),c=i%cols,r=Math.floor(i/cols);
  const lx0=(c-(cols-1)/2)*Math.min(2.8,(TW-6)/Math.max(1,cols-1));
  const p={name,i,g,b:g.userData.b,f:g.userData.f,me:!!mine&&String(name).trim().slice(0,14).trim()===mine,lx:lx0,lx0,lz:-r*2.4-2,d:0,dS:0,pts:0,n:0,miss:0,fin:0,stop:0,hit:0,bank:0,pu:0};
  sc.add(g);P.push(p)})}
/* ---- مؤثرات: صواريخ وانفجارات ---- */
const parts=[],shots=[];
const boomM=()=>new T.MeshBasicMaterial({color:0xffb23a,transparent:true,opacity:1,blending:T.AdditiveBlending,depthWrite:false});
function boom(x,y,z,n,big){for(let i=0;i<(n||16)&&parts.length<260;i++){const o=add(B(.5,.5,.5),boomM(),x,y,z);o.scale.setScalar(rnd(.6,big?2.2:1.4));const a=rnd(0,6.28),s=rnd(3,big?13:8);parts.push({o,v:new T.Vector3(Math.cos(a)*s,rnd(2,big?12:7),Math.sin(a)*s),t:rnd(.6,1.2),t0:1.2})}}
function missile(p){if(!foes.length&&true){}const x=p.lx,z=p.lz+p.d;const o=add(B(.22,.22,1.6),new T.MeshBasicMaterial({color:0xfff4a0}),x,3,z+2);const tg=foes.find(f=>f.alive&&f.z>z+3&&f.z<z+46&&Math.abs(f.x-x)<5);shots.push({o,x,z0:z+2,t:0,tg,len:tg?tg.z-z:40})}
/* ---- النص والمؤشرات ---- */
function say(t){const m=$('.msg');m.textContent=t;m.hidden=false;msgT=2.4}
const isMe=p=>p.me;
/* ---- الاستقبال من المنصة ---- */
function apply(d){
 if(!S||S.r!==d.r){S={r:d.r,over:false,fc:0};make(d.p.map(x=>x[0]));d.p.forEach((x,i)=>{const p=P[i];if(!p)return;Object.assign(p,{pts:x[1],n:x[3],miss:x[4],dS:x[5]/10,d:x[5]/10,fin:x[6],stop:x[7]})});foes.forEach(f=>{f.alive=true;f.g.visible=true});bridges.forEach(b=>{b.boom=0;b.g.visible=true});$('.win').hidden=true;boot=1;return}
 d.p.forEach((x,i)=>{const p=P[i];if(!p)return;const[,pts,,n,miss,d10,fin,stp]=x;p.dS=Math.max(p.dS,d10/10);if(d10/10<p.dS-1.5)p.dS=d10/10;
  if(n>p.n){p.pts=pts;if(boot)missile(p);if(p.me)say('✈️ أصبت الهدف! تقدّم')}
  if(miss>p.miss){p.hit=1.4;boom(p.lx,3,p.lz+p.d,10);if(p.me)say('💥 أُصيبت طائرتك! استعد للسؤال التالي')}
  if(fin&&!p.fin){S.fc++;if(fin===1)bridges[3].boom=1;boom(p.lx,6,LEN,40,true);const w=$('.win');w.innerHTML='🏆 '+String(p.name).slice(0,14)+'<small>دمّر الجسر الأخير!</small>';w.hidden=false;winT=5}
  p.n=n;p.miss=miss;p.fin=fin;p.stop=stp;p.pts=pts});
 S.over=!!d.over;S.pz=d.pz;boot=1}
/* ---- الإطار ---- */
let W=0,H=0,closed=false,raf=0,last=performance.now(),cx=0,cz=0,ct=0;
function size(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
function loop(now){if(closed)return;raf=requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;size();if(!W||!P.length)return R.render(sc,cam);
 const live=!(S&&S.pz);
 P.forEach((p,i)=>{if(live){const gap=p.dS-p.d;p.d+=Math.sign(gap)*Math.min(Math.abs(gap),Math.max(.6,Math.abs(gap)*3.2)*dt)}
  if(p.hit>0)p.hit-=dt;const z=p.lz+p.d,y=3+Math.sin(clock*2+i)*.25+(p.fin?Math.min(10,(p.fin?clock%3:0)):0);
  const tgt=p.me&&PW.on?PW.px:p.lx0+Math.sin(clock*.6+i*1.7)*.5,vx=tgt-p.lx;p.lx+=vx*Math.min(1,dt*(PW.on&&p.me?9:2));
  p.g.position.set(p.lx,y,z);p.b.rotation.z=-vx*.5+(p.hit>0?Math.sin(clock*40)*.35:0);p.b.rotation.x=p.hit>0?-.25:Math.min(.08,Math.max(0,(p.dS-p.d))*.02);
  p.f.visible=!p.stop||p.dS-p.d>.3;p.f.scale.setScalar(1.3+Math.sin(clock*30+i)*.25);
  if(p.hit>0&&Math.random()<dt*14)boom(p.lx,y,z-1,1);
  /* لا تتجاوز طائرة جسرًا قبل أن تقطع مسافته */ })
 /* صواريخ */
 for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.t+=dt*1.6;const u=Math.min(1,s.t);s.o.position.z=s.z0+u*s.len;if(u>=1){if(s.tg&&s.tg.alive){s.tg.alive=false;s.tg.g.visible=false;boom(s.tg.x,2,s.tg.z,22)}sc.remove(s.o);shots.splice(i,1)}}
 for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t-=dt;if(q.t<=0){sc.remove(q.o);parts.splice(i,1);continue}q.v.y-=14*dt;q.o.position.addScaledVector(q.v,dt);q.o.material.opacity=Math.max(0,q.t/q.t0)}
 foes.forEach(f=>{if(!f.alive)return;f.g.position.y=(f.k==='h'?6+Math.sin(clock*2+f.bob)*.6:Math.sin(clock*1.5+f.bob)*.12);if(f.g.userData.rot)f.g.userData.rot.rotation.y+=dt*30;if(f.k!=='h')f.g.position.x=f.x+Math.sin(clock*.5+f.bob)*.8});
 const b3=bridges[3];if(b3.boom>0){b3.boom-=dt*.35;b3.g.position.y=-Math.max(0,1-b3.boom)*4;b3.g.rotation.z=Math.max(0,1-b3.boom)*.12;if(b3.boom<=0)b3.g.visible=false;else if(Math.random()<dt*20)boom(rnd(-14,14),9,LEN,2,true)}
 /* الكاميرا: خلف طائرتي، أو خلف الحزمة للمعلم */
 const me=P.find(isMe);let tx,tz,sp;
 if(me){tx=me.lx;tz=me.lz+me.d;sp=0}else{let mn=1e9,mx=-1e9,sx=0;P.forEach(p=>{const z=p.lz+p.d;mn=Math.min(mn,z);mx=Math.max(mx,z);sx+=p.lx});tx=sx/P.length;tz=(mn*.55+mx*.45);sp=Math.max(0,mx-mn)}
 cz+=(tz-cz)*Math.min(1,dt*3);cx+=(tx-cx)*Math.min(1,dt*3);
 const back=me?(PW.on?27:16):22+Math.min(26,sp*.35),up=me?(PW.on?13:9):15+Math.min(10,sp*.12);
 cam.position.set(cx*.6,up,cz-back);cam.lookAt(cx*.5,3,cz+(me?(PW.on?22:14):12));
 water.position.z=LEN/2+40;waterT.offset.y=-clock*.15;
 /* لوحة المعلومات */
 const focus=me||P.reduce((a,p)=>p.d>(a?a.d:-1)?p:a,null);if(focus){$('[data-sc]').textContent=focus.pts;const pr=clamp(focus.d/LEN,0,1);$('[data-pr]').textContent=Math.round(pr*100)+'%';$('[data-st]').textContent=Math.min(4,1+BR.filter(z=>focus.d+focus.lz>z).length);const fu=clamp(100-focus.miss*12,15,100);$('[data-fu]').style.width=fu+'%'}
 if(msgT>0&&(msgT-=dt)<=0)$('.msg').hidden=true;if(winT>0&&(winT-=dt)<=0)$('.win').hidden=true;
 R.render(sc,cam)}

/* ---- وضع اللعب داخل نفس المشهد: تتحكم المنصة بالمنطق وهذا الملف يرسم بنفس أشكال اللعبة ---- */
const PW={on:false,pool:{},seen:{},uid:0,px:0,saved:[],got:0,hit:0};
const HWR=()=>TW*.36;
function pwMesh(o,kind){if(!o.id)o.id=++PW.uid;let m=PW.pool[o.id];
 if(!m){if(kind==='fo'){const k=o.id%3;m=k===0?ship():k===1?tanker():heli();m.userData.hz=k===2}
  else if(kind==='st'){m=new T.Group();add(new T.TorusGeometry(1,.26,8,18),new T.MeshBasicMaterial({color:0x3df08a}),0,0,0,m);add(CY(.5,.5,1,10),L(0xdc2626),0,0,0,m);m.userData.st=1}
  else{m=add(B(.3,.3,2.2),new T.MeshBasicMaterial({color:0xfff4a0}),0,3,0)}
  if(m.parent!==sc)sc.add(m);PW.pool[o.id]=m;m.userData.kind=kind}
 PW.seen[o.id]=1;return m}
window.RC_WORLD={id:'rr',
 begin(){PW.on=true;PW.got=0;PW.hit=0;PW.saved=[];foes.forEach(f=>{PW.saved.push([f,f.g.visible]);f.g.visible=false});P.forEach(p=>{if(!p.me){PW.saved.push([p,p.g.visible]);p.g.visible=false}})},
 draw(G,py,t){const me=P.find(isMe);if(!me)return;PW.px=(G.x-.5)*2*HWR();const jz=me.lz+me.d;PW.seen={};
  const zf=y=>jz+(1-y/py)*44;
  G.st.forEach(o=>{const m=pwMesh(o,'st');m.position.set((o.x-.5)*2*HWR(),3,zf(o.y));m.rotation.y=t*3});
  G.fo.forEach(o=>{const m=pwMesh(o,'fo');m.position.set((o.x-.5)*2*HWR(),m.userData.hz?5:0,zf(o.y));o._m=m});
  G.sh.forEach(o=>{const m=pwMesh(o,'sh');m.position.set((o.x-.5)*2*HWR(),3,zf(o.y))});
  for(const k in PW.pool)if(!PW.seen[k]){const m=PW.pool[k];if(m.userData.kind==='fo')boom(m.position.x,2,m.position.z,14);sc.remove(m);delete PW.pool[k]}
  if(G.got>PW.got){boom(me.lx,3,jz+4,6)}PW.got=G.got;
  if(G.hit>.3&&!PW.hit){me.hit=.7;boom(me.lx,3,jz,12)}PW.hit=G.hit>.3?1:0;
  me.g.visible=G.inv<=0||Math.floor(t*14)%2===0;me.g.userData.l.visible=false},
 end(){PW.on=false;for(const k in PW.pool){sc.remove(PW.pool[k])}PW.pool={};PW.saved.forEach(a=>{a[0].g?a[0].g.visible=a[1]:0});const me=P.find(isMe);if(me){me.g.visible=true;me.g.userData.l.visible=true}}};
raf=requestAnimationFrame(loop);
function close(){if(closed)return;closed=true;if(window.RC_WORLD&&window.RC_WORLD.id==='rr')window.RC_WORLD=null;cancelAnimationFrame(raf);try{R.dispose();R.forceContextLoss&&R.forceContextLoss()}catch(e){}el.remove()}
RC3D.reg('rr',el,()=>null,d=>{apply(d)},close,()=>{W=0},R,()=>P);
};
})();
