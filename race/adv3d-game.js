/* ===== أصداء الأفق 3D — لعبة كاملة في ملف واحد =====
   ارفعه من: اللعبة ← ➕ إضافة لعبة جديدة ← 📎 أرفق ملف اللعبة. */
(function(){
const ID='adv',KEY='plg_'+ID;
window.RCTH=window.RCTH||{};window.RCTH[KEY]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 90\"><defs><linearGradient id=\"a\" x2=\"0\" y2=\"1\"><stop stop-color=\"#0b0618\"/><stop offset=\"1\" stop-color=\"#3b2a7a\"/></linearGradient><radialGradient id=\"n\"><stop stop-color=\"#f0abfc\"/><stop offset=\"1\" stop-color=\"#a855f7\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"160\" height=\"90\" fill=\"url(#a)\"/><circle cx=\"120\" cy=\"26\" r=\"26\" fill=\"url(#n)\"/><circle cx=\"20\" cy=\"12\" r=\"1\" fill=\"#fff\"/><circle cx=\"50\" cy=\"8\" r=\"1\" fill=\"#fff\"/><circle cx=\"90\" cy=\"16\" r=\"1\" fill=\"#fff\"/><path d=\"M0 90L40 60h80l40 30z\" fill=\"#4a3d6b\"/><path d=\"M40 60h80\" stroke=\"#2dd4bf\" stroke-width=\"2\"/><g transform=\"translate(62 50)\"><circle cx=\"0\" cy=\"-8\" r=\"5\" fill=\"#f6c9a0\"/><rect x=\"-5\" y=\"-3\" width=\"10\" height=\"14\" rx=\"3\" fill=\"#c8d0dc\"/><path d=\"M-5-3h10v4h-10z\" fill=\"#14b8a6\"/><path d=\"M6 2l18-14\" stroke=\"#99f6e4\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"-7\" cy=\"4\" r=\"5\" fill=\"#c8d0dc\" stroke=\"#14b8a6\" stroke-width=\"2\"/></g><g transform=\"translate(112 52)\"><path d=\"M-7 12L0-6 7 12z\" fill=\"#1b1030\"/><circle cx=\"0\" cy=\"-9\" r=\"4\" fill=\"#c9b8a6\"/><circle cx=\"-8\" cy=\"0\" r=\"4\" fill=\"#d946ef\"/></g><text x=\"80\" y=\"84\" font-size=\"11\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fde68a\" font-family=\"Tajawal,sans-serif\">\u0623\u0635\u062f\u0627\u0621 \u0627\u0644\u0623\u0641\u0642 \u2694\ufe0f</text></svg>");


/* ===== أصداء الأفق: المغامرة 3D ===== */
window.advOpen=function(list,who,sec){
if(!window.THREE){alert('تعذّر تحميل مكتبة الرسوم، تحقق من الاتصال');return}
if(document.getElementById('adv'))return;
const T=window.THREE,V=RC3D.v,mine=V?RC3D.myName():'',MAXP=35;
const mix=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const bank=(list||[]).filter(a=>a&&a.length>2).map(a=>({q:a[0],a:a[1],w:a.slice(2,5),img:a.img}));
let SEC=+sec>0?Math.min(600,Math.max(1,+sec)):20,BON=5,names=(who||[]).map(x=>String(x).trim()).filter(Boolean).slice(0,MAXP);
let P=[],S=null,paused=false,muted=false,ac=null,raf=0,last=performance.now(),W=0,H=0,top=0,parts=[],pops=[],shots=[],BN=null,ovKey='',tickT=0,msgT=0,scrK='',cheer=0;
const ovP=new T.Vector3(),ovL=new T.Vector3(0,1.5,0),tmpV=new T.Vector3(),tmpW=new T.Vector3();
const el=document.createElement('div');el.id='adv';el.dir='rtl';document.body.appendChild(el);document.body.classList.add('advon');
el.innerHTML=`<style>body.advon #hbar{display:none!important}
#adv{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;gap:6px;padding:6px;background:radial-gradient(120% 90% at 50% 0%,#2dd4bf 0%,#3b2a7a 45%,#0b0618 100%);color:#14213d;font:800 15px/1.4 Tajawal,sans-serif}
#adv *{box-sizing:border-box}#adv [hidden]{display:none!important}
#adv button,#adv textarea,#adv input{font:800 15px Tajawal,sans-serif;border-radius:12px;border:2px solid #ffffffd0;margin:0;width:auto}
#adv button{cursor:pointer;background:linear-gradient(#ff5d8f,#d6245e);color:#fff;padding:5px 12px;box-shadow:0 3px 0 #7a1035,0 6px 12px #0004;transition:transform .1s,filter .1s}
#adv button:hover{filter:brightness(1.1)}#adv button:active{transform:translateY(2px);box-shadow:0 1px 0 #0b2f86}
#adv header{display:flex;gap:8px;justify-content:space-between;align-items:center;color:#fff;flex-wrap:wrap;padding:2px 6px}
#adv h2{margin:0;font:900 1.2rem Tajawal,sans-serif;background:linear-gradient(90deg,#fff,#ffe27a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 2px #0006)}
#adv header span{background:#ffffff26;border:1.5px solid #ffffff60;border-radius:99px;padding:1px 12px;font-size:.9rem;backdrop-filter:blur(6px)}
#adv .card{background:linear-gradient(#fffffff7,#eef5fff2);border:3px solid #fff;border-radius:20px;padding:8px 12px;text-align:center;max-height:44%;overflow:auto;flex:none;box-shadow:0 8px 24px #0005}
#adv h3{margin:0 0 7px;font-size:clamp(1rem,2.6vw,1.7rem);color:#0d1f4d}#adv h3 .qimg{height:clamp(48px,13vh,130px)!important}
#adv .tb{height:8px;margin:-2px 4px 7px;background:#dfe8f8;border-radius:9px;overflow:hidden}#adv .tb i{display:block;height:100%;margin-inline-start:auto;background:linear-gradient(90deg,#22c55e,#ffd23f);border-radius:9px;transition:width .25s linear}
#adv .tb.low i{background:linear-gradient(90deg,#ff3d3d,#ff8a1f)}#adv .card:has(.tb.low) h3 [data-t]{background:#e11d48;color:#fff;animation:gslow .5s infinite alternate}@keyframes gslow{to{transform:scale(1.12)}}
#adv .card.pop h3{animation:gsin .45s cubic-bezier(.2,1.4,.4,1) backwards}#adv .card.pop .os button{animation:gsin .5s cubic-bezier(.2,1.5,.4,1) backwards}#adv .card.pop .os button:nth-child(2){animation-delay:.07s}#adv .card.pop .os button:nth-child(3){animation-delay:.14s}#adv .card.pop .os button:nth-child(4){animation-delay:.21s}
@keyframes gsin{from{opacity:0;transform:translateY(14px) scale(.85)}}
#adv .gsti{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;pointer-events:none;animation:gsti 3.2s forwards;text-align:center}#adv .gsti b{font:900 clamp(2rem,7vw,4.6rem) Tajawal,sans-serif;background:linear-gradient(#fff6c4,#ffc21a 55%,#ff8a1f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 5px 0 #0d1f4d) drop-shadow(0 0 24px #ffb30088)}#adv .gsti span{background:#0d1f4de6;color:#fff;border:3px solid #ffd23f;border-radius:99px;padding:4px 20px;font:900 clamp(1rem,2.6vw,1.4rem) Tajawal,sans-serif}
@keyframes gsti{0%{opacity:0;transform:scale(.4)}12%{opacity:1;transform:scale(1.08)}20%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:scale(1.15)}}
#adv h3 [data-t]{display:inline-block;min-width:2.6em;background:#0d1f4d;color:#ffd23f;border-radius:99px;padding:0 10px;margin-inline-end:6px;font-size:.85em}
#adv .os{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#adv .os button{flex:1 1 130px;max-width:300px;font-size:clamp(1rem,2.2vw,1.3rem);padding:9px 10px;border-radius:16px;background-image:linear-gradient(#ffffff55,#ffffff00 50%);text-shadow:0 1px 2px #0006}
#adv .os button.ok{background-color:#16a34a!important;outline:4px solid #7dffb0;box-shadow:0 0 18px #22c55e}#adv .os button.no{opacity:.35}
#adv .who{display:flex;gap:4px;margin-top:6px;overflow-x:auto;justify-content:safe center}#adv .who button{flex:none;background:#e8f0ff;color:#14213d;padding:1px 10px;font-size:13px;box-shadow:none;border-color:#c9d8f5}#adv .who .on{background:#ffd23f;border-color:#fff}
#adv main{flex:1;display:flex;gap:6px;min-height:0}#adv .st{flex:1;min-width:0;position:relative;border-radius:18px;overflow:hidden;border:3px solid #ffffff80;box-shadow:0 10px 30px #0006}#adv .st canvas{position:absolute;inset:0}
#adv aside{width:215px;background:linear-gradient(#0d1f4df0,#081540f0);color:#fff;border:2px solid #ffffff40;border-radius:16px;padding:8px 10px;overflow:auto}#adv aside>b{display:block;color:#ffd23f;font-size:1.05rem}
#adv aside div.r{display:flex;justify-content:space-between;gap:6px;white-space:nowrap;font-size:13px;line-height:1.7;border-bottom:1px solid #ffffff14}#adv aside div.r span:first-child{overflow:hidden;text-overflow:ellipsis}
#adv aside .pb{height:9px;background:#ffffff26;border-radius:9px;overflow:hidden;margin:4px 0 8px}#adv aside .pb i{display:block;height:100%;background:linear-gradient(to left,#22e07a,#ffd23f);transition:width .4s}
#adv aside .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#ffffff40;margin-inline-end:5px}#adv aside .dot.on{background:#3df08a;box-shadow:0 0 6px #3df08a}
#adv .ctl{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;flex:none;align-items:center}
#adv .bt{display:inline-flex;align-items:center;gap:4px;background:#fff;color:#16306b;border-radius:12px;padding:3px 8px}#adv .bt input{width:54px;text-align:center;color:#14213d;border:1px solid #9ab;padding:2px}#adv .bt button{width:26px;height:26px;padding:0;background:linear-gradient(#ffb547,#f0861c);box-shadow:none}
#adv .set,#adv .end{position:absolute;inset:0;z-index:5;background:radial-gradient(circle at 50% 20%,#1d4fc4f5,#071640f8);color:#fff;display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px;overflow:auto;text-align:center}
#adv .set textarea{width:min(420px,100%);height:40vh;color:#14213d;background:#fff}
#adv .tags{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:820px}#adv .tags span{background:#fff;color:#14213d;border-radius:99px;padding:2px 12px}#adv .tags span:nth-child(-n+3){background:linear-gradient(#ffe27a,#ffc21a)}
#adv .hud{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden}
#adv .sb{position:absolute;right:8px;top:calc(var(--bt,0px) + 8px);background:#0d1f4de6;color:#fff;border:3px solid #ffd23f;border-radius:99px;padding:2px 14px;font:900 1.05rem Tajawal,sans-serif;box-shadow:0 3px 10px #0006}
#adv .bn{position:absolute;inset-inline:0;top:calc(var(--bt,0px) + 8px);margin:auto;width:max-content;max-width:94%;text-align:center;background:linear-gradient(90deg,#ff9a2a,#ffd23f,#ff9a2a);color:#14213d;border:3px solid #fff;border-radius:22px;padding:3px 16px;font:900 clamp(.95rem,3.2vw,1.35rem) Tajawal,sans-serif;box-shadow:0 5px 16px #0007;animation:gsp .9s infinite alternate}
@keyframes gsp{to{transform:scale(1.04)}}
#adv .mg{position:absolute;inset-inline:0;top:calc(var(--bt,0px) + 52px);margin:auto;width:max-content;max-width:90%;background:#e8fbff;color:#0b4a66;border:3px solid #5fd6ff;border-radius:99px;padding:3px 16px;font:800 1rem Tajawal,sans-serif}
@media(max-width:700px){#adv aside{display:none}#adv h2{font-size:.95rem}#adv button{font-size:13px;padding:4px 8px}}
@media(max-height:520px){#adv header{display:none}#adv .card{max-height:48%;padding:3px 6px}#adv h3{font-size:.95rem;margin:0 0 2px}#adv .os button{padding:2px 8px}#adv .who button{font-size:11px}#adv aside{width:150px}#adv .ctl button,#adv .ctl input{font-size:11px!important;padding:1px 6px}}
#adv.rcv{padding:0;display:block;background:#4fb0ff}#adv.rcv canvas{position:absolute;left:0}
body:has(>#adv.rcv.bon) #q3d *{pointer-events:none!important}
body:has(>#adv.rcv.bon) #q3d{opacity:0!important;pointer-events:none!important}
body:has(>#adv.rcv) #q3d #q3t+div{width:min(820px,100%)!important;font-size:clamp(1.3rem,5vw,2rem)!important;font-weight:900!important;line-height:1.5!important;color:#14213d!important;background:#fff!important;border:5px solid #ffd23f!important;border-radius:20px!important;padding:10px 14px!important;box-shadow:0 6px 0 #14213d40!important}
body:has(>#adv.rcv) #q3d #q3t{font-size:1.15rem!important}</style>
<header><h2>⚔️ أصداء الأفق</h2><span data-r></span><span data-pc></span></header><div class="card" hidden></div>
<main><div class="st"></div><aside></aside></main>
<div class="ctl"><button data-c="pause">⏸️ إيقاف</button><button data-c="next">⏭️ التالي</button><label class="bt">⚔️ مدة المغامرة قبل كل سؤال <button type="button" data-b="-1" aria-label="أنقص">−</button><input data-bon type="number" min="3" max="30" value="5"><button type="button" data-b="1" aria-label="زِد">+</button> ث</label><button data-c="again">🔁 إعادة</button><button data-c="mute">🔊</button><button data-c="end">🏁 إنهاء الجولة</button><button data-c="close">✖ إغلاق</button></div>
<div class="set" hidden><h2>⚔️ أسماء الأبطال (من 2 إلى 35، اسم في كل سطر)</h2><textarea></textarea><label class="bt">⚔️ مدة المغامرة قبل كل سؤال <input data-bon2 type="number" min="3" max="30" value="5"> ث</label><div><button data-c="go">ابدأ المغامرة ⚔️</button> <button data-c="close">إغلاق</button></div></div><div class="end" hidden></div>`;
const $=s=>el.querySelector(s);
const hudEl=document.createElement('div');hudEl.className='rcov hud';hudEl.innerHTML='<div class="sb" hidden></div><div class="bn" hidden></div><div class="mg" hidden></div>';

/* ===== المحرك والمشهد: أصداء الأفق — أربع مغامرات ===== */
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(V?1.5:2,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
/* اللعبة تضبط ألوانها بنفسها حتى لا تحترق داخل المنصة */
R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.5,900);
(V?el:$('.st')).appendChild(R.domElement);(V?el:$('.st')).appendChild(hudEl);
const TEX=[];
const mk=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);TEX.push(t);return t};
const hx=c=>'#'+c.toString(16).padStart(6,'0');
const vgrad=(stops)=>mk(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);stops.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,w,h)});
sc.background=new T.Color(0x2a3550);
sc.fog=new T.FogExp2(0x2a3550,.006);
const HEMI=new T.HemisphereLight(0xeaf6ff,0x7f9cc0,.62);sc.add(HEMI);
const sun=new T.DirectionalLight(0xfff0d0,.9);sun.position.set(30,60,25);sun.castShadow=true;sun.shadow.mapSize.set(V?1024:2048,V?1024:2048);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:10,far:160});sun.shadow.bias=-.0005;sc.add(sun.target);sc.add(sun);
const G={},M={},geo=(k,f)=>G[k]||(G[k]=f());
const L=(c,o)=>{const k='L'+c+(o?JSON.stringify(o):'');return M[k]||(M[k]=new T.MeshLambertMaterial(Object.assign({color:c},o)))};
const S2=(c,o)=>{const k='S'+c+(o?JSON.stringify(o):'');return M[k]||(M[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.42,metalness:.2},o)))};
const GL=(c,op)=>{const k='G'+c+'_'+op;return M[k]||(M[k]=new T.MeshBasicMaterial({color:c,transparent:true,opacity:op==null?.5:op,blending:T.AdditiveBlending,depthWrite:false}))};
const BM=(c)=>{const k='B'+c;return M[k]||(M[k]=new T.MeshBasicMaterial({color:c}))};
const mesh=(g,m,x,y,z,par)=>{const o=new T.Mesh(g,m);o.position.set(x||0,y||0,z||0);(par||sc).add(o);return o};
const sph=(r,w,h)=>geo('s'+r+'_'+(w||16),()=>new T.SphereGeometry(r,w||16,h||12)),bx=(a,b,c)=>geo('b'+[a,b,c],()=>new T.BoxGeometry(a,b,c)),cy=(a,b,h,n,o)=>geo('c'+[a,b,h,n,o],()=>new T.CylinderGeometry(a,b,h,n||20,1,!!o)),tor=(r,t,rs,ts,arc)=>geo('t'+[r,t,rs,ts,arc],()=>new T.TorusGeometry(r,t,rs||8,ts||24,arc||Math.PI*2)),pln=(w,h)=>geo('p'+w+'_'+h,()=>new T.PlaneGeometry(w,h)),ring=(a,b,n)=>geo('r'+[a,b,n],()=>new T.RingGeometry(a,b,n||36)),cir=(r,n)=>geo('o'+r+'_'+(n||32),()=>new T.CircleGeometry(r,n||32));
const lite=c=>new T.Color(c).lerp(new T.Color(0xffffff),.45).getHex();
const glowTex=mk(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const hmat=(c,op)=>{const k='H'+c+'_'+op;return M[k]||(M[k]=new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:op==null?.8:op,blending:T.AdditiveBlending,depthWrite:false}))};
const halo=(c,s,op,par,x,y,z)=>{const sp=new T.Sprite(hmat(c,op));sp.scale.set(s,s,1);sp.position.set(x||0,y||0,z||0);(par||sc).add(sp);return sp};
const ballTex=mk(64,32,(x,w,h)=>{x.fillStyle='#ffd23f';x.fillRect(0,0,w,h)});const BALLM=()=>M.ball||(M.ball=new T.MeshStandardMaterial({color:0xffd23f}));
const PAL=[0xff5252,0xffd23f,0x4fa8ff,0xffffff,0x7dff9a,0xff8fd0,0xff9a2a,0xb388ff],SKC=[0xf6c9a0,0xd9a074,0xa96f48,0xffd9b8];
const crowds=[],spinners=[],bulbs=[],OBS=[],FLAMES=[];
const stripe=(a,b,n,w,h)=>mk(w||256,h||64,(x,W,H)=>{for(let i=0;i<n;i++){x.fillStyle=i%2?b:a;x.fillRect(i*W/n,0,W/n+1,H)}});
/* ===== أربع مغامرات متتالية على مسار واحد: سراديب الألغاز ← الجروف الجليدية ← معركة الوحوش ← قلب السديم ===== */
const TW=34,LEN=260,SLP=.04,WLH=8,WLL=1.6,WALLS=[84,112],ZB=[65,130,195],ZN=z=>z<ZB[0]?0:z<ZB[1]?1:z<ZB[2]?2:3;
const ZNAME=['🗝️ المغامرة ١: سراديب الألغاز','🧗 المغامرة ٢: الجروف الجليدية','⚔️ المغامرة ٣: معركة الوحوش','🌌 المغامرة ٤: قلب السديم'];
const EL=z=>{let y=SLP*z;for(const w of WALLS)y+=WLH*Math.min(1,Math.max(0,(z-w)/WLL));return y};
const LAD=S2(0xffb347,{roughness:.6,metalness:0,emissive:0x5a2a00,emissiveIntensity:.35});const LADX=[-14,-10,-6,-2,2,6,10,14];const inWall=z=>WALLS.some(w=>z>w-.4&&z<w+WLL+.5),WF=z=>inWall(z)?.13:1;
const TRK=new T.Group();sc.add(TRK);
const ick=geo('iceR',()=>new T.OctahedronGeometry(1,0)),rk=geo('rock',()=>new T.DodecahedronGeometry(1,0));
const SNOW=S2(0xeef4fb,{roughness:.85,metalness:0}),ICE=new T.MeshStandardMaterial({color:0x8fd3ff,roughness:.12,metalness:.1,transparent:true,opacity:.85,emissive:0x0b3a66,emissiveIntensity:.25}),ROCK=S2(0x6f7d92,{roughness:.9,metalness:0}),WOOD=S2(0x8a5a2b,{roughness:.8,metalness:0}),
 STONE=S2(0x8c7f6a,{roughness:.9,metalness:0}),DARK=S2(0x2c2638,{roughness:.8,metalness:.1}),IRON=S2(0x4a5160,{roughness:.35,metalness:.8}),
 TURQ=new T.MeshStandardMaterial({color:0x2dd4bf,emissive:0x14b8a6,emissiveIntensity:.9,roughness:.2}),PURP=new T.MeshStandardMaterial({color:0xa855f7,emissive:0x7e22ce,emissiveIntensity:1,roughness:.25}),
 GOLD=S2(0xf59e0b,{metalness:.8,roughness:.2,emissive:0x5a3a00}),FIRE=new T.MeshBasicMaterial({color:0xffa23a}),VOID=S2(0x3b2a5c,{roughness:.7,metalness:.1,emissive:0x1a0d33,emissiveIntensity:.6});
const tileT=(base,line,glow)=>{const t=mk(256,256,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=`rgba(0,0,0,${.05+Math.random()*.15})`;x.fillRect(i*64+2,j*64+2,60,60)}x.strokeStyle=line;x.lineWidth=4;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke()}
 if(glow){x.strokeStyle=glow;x.lineWidth=3;x.shadowColor=glow;x.shadowBlur=12;for(let i=0;i<5;i++){x.beginPath();let px=Math.random()*w,py=Math.random()*h;x.moveTo(px,py);for(let k=0;k<5;k++){px+=(Math.random()-.5)*60;py+=(Math.random()-.5)*60;x.lineTo(px,py)}x.stroke()}}});t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const snowT=mk(256,512,(x,w,h)=>{x.fillStyle='#dde9f7';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle=Math.random()<.5?'#c6d9f0':'#f2f7ff';x.beginPath();x.arc(Math.random()*w,Math.random()*h,1+Math.random()*4,0,7);x.fill()}x.strokeStyle='#a9c6ea';x.lineWidth=4;for(let i=0;i<14;i++){x.beginPath();const y0=Math.random()*h;x.moveTo(0,y0);x.bezierCurveTo(w*.3,y0+20,w*.6,y0-20,w,y0+8);x.stroke()}});snowT.wrapS=snowT.wrapT=T.RepeatWrapping;
const ZTOP=[tileT('#7d725f','#4e4535','#2dd4bf'),snowT,tileT('#3a3346','#1d1826','#a855f7'),tileT('#4a3d6b','#2b2145','#60a5fa')];
const faceT=mk(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#bfeaff');g.addColorStop(1,'#3f8fd6');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#ffffffb0';x.lineWidth=2;for(let i=0;i<26;i++){x.beginPath();let px=Math.random()*w,py=Math.random()*h;x.moveTo(px,py);for(let k=0;k<4;k++){px+=(Math.random()-.5)*50;py+=Math.random()*40;x.lineTo(px,py)}x.stroke()}});faceT.wrapS=faceT.wrapT=T.RepeatWrapping;faceT.repeat.set(5,8);
const FACE=new T.MeshStandardMaterial({map:faceT,roughness:.15,metalness:.1,emissive:0x2a6fb0,emissiveIntensity:.35});M.face=FACE;
const ZSIDE=[STONE,SNOW,DARK,null],ZBASE=[STONE,ROCK,DARK,VOID];
/* الأرضيات: مصاطب تنقسم عند الجدران وحدود المغامرات */
{const cuts=[-24,...ZB,...WALLS.map(w=>w+WLL),LEN+44].sort((a,b)=>a-b);
 for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1],len=b-a,mid=(a+b)/2,zn=ZN(mid+.01),ang=Math.atan(SLP),eTop=EL(mid)-0,eA=EL(a+.01);
  const tx=ZTOP[zn].clone();tx.needsUpdate=true;tx.repeat.set(zn===1?1:TW/8,zn===1?len/36:len/8);TEX.push(tx);const tm=new T.MeshLambertMaterial({map:tx});if(!M.trk)M.trk=tm;
  const fc=WALLS.some(w=>Math.abs(w+WLL-a)<.01)?FACE:ZBASE[zn];
  const bxm=mesh(new T.BoxGeometry(TW,4,len),[ZBASE[zn],ZBASE[zn],tm,ZBASE[zn],ZBASE[zn],fc],0,eTop-2,mid);bxm.rotation.x=-ang;bxm.receiveShadow=true;
  if(zn<3){mesh(new T.BoxGeometry(TW,60,len),[ZBASE[zn],ZBASE[zn],ZBASE[zn],ZBASE[zn],ZBASE[zn],fc],0,eA-3.2-30,mid);[-1,1].forEach(s=>{const sd=mesh(new T.BoxGeometry(26,4,len),ZSIDE[zn],s*(TW/2+13),eTop-3.2,mid);sd.rotation.x=-ang;mesh(new T.BoxGeometry(26,60,len),ZBASE[zn],s*(TW/2+13),eA-4.4-30,mid)})}
  else{/* جزر حجرية طافية فوق الهاوية الكونية */for(let z=a;z<b;z+=9){const c=mesh(geo('flt',()=>new T.ConeGeometry(1,1,7)),VOID,0,EL(z)-9,z+4);c.scale.set(TW/2.2,14,5);c.rotation.x=Math.PI}}}}
/* المغامرة ٢: جدران جليدية بسلالم */
WALLS.forEach((w,wi)=>{const zf=w+WLL-.08,y0=EL(w-.01),y1=EL(w+WLL+.01);
 LADX.forEach(lx=>{const g=new T.Group();g.position.set(lx,y0,zf-.12);sc.add(g);[-.6,.6].forEach(dx=>mesh(bx(.22,WLH+1.2,.22),LAD,dx,(WLH+1.2)/2,0,g));for(let r=.5;r<WLH+.8;r+=.9)mesh(bx(1.3,.14,.16),LAD,0,r,0,g)});
 for(let x=-TW/2+.8;x<TW/2;x+=1.1){const ic=mesh(geo('icl',()=>new T.ConeGeometry(.16,1,6)),ICE,x,y1-.5,zf-.15);ic.rotation.x=Math.PI;ic.scale.y=.6+((x*31)%1)}});
/* لافتات بداية كل مغامرة */
const zlab=(txt,z,col)=>{const lb=mk(1024,128,(x,w,h)=>{x.direction='rtl';x.font='900 72px Tajawal,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.strokeStyle='#0b1020';x.strokeText(txt,w/2,h/2);x.fillStyle=col;x.fillText(txt,w/2,h/2)});const sp=new T.Sprite(new T.SpriteMaterial({map:lb,transparent:true}));sp.scale.set(16,2,1);sp.position.set(0,8.5,z);TRK.add(sp)};
ZNAME.forEach((t,i)=>zlab(t,i?ZB[i-1]+2:6,['#5eead4','#bfeaff','#d8b4fe','#fde68a'][i]));
/* ديكور كل مغامرة على الجانبين */
{const gearG=geo('gear',()=>{const g=new T.CylinderGeometry(2.2,2.2,.6,12);return g}),toothG=bx(.6,.6,.7);
 [-1,1].forEach(s=>{
  /* ١) السراديب: جدران حجرية عالية ومشاعل وتروس قديمة وبلورات ضوء */
  for(let z=-12;z<ZB[0];z+=6){mesh(bx(2,9,6.2),STONE,s*(TW/2+1),4.5,z+3,TRK);if((z/6|0)%2===0){const tg=new T.Group();tg.position.set(s*(TW/2-.1),4.2,z+3);TRK.add(tg);mesh(cy(.12,.16,1,6),WOOD,0,0,0,tg);const fl=mesh(geo('flm',()=>new T.ConeGeometry(.28,.8,8)),FIRE,0,.75,0,tg);halo(0xffa23a,3.2,.8,tg,0,.8,0);FLAMES.push(fl)}
   if((z/6|0)%3===1){const g=new T.Group();g.position.set(s*(TW/2-.05),5.5,z+3);g.rotation.z=Math.PI/2;TRK.add(g);mesh(gearG,IRON,0,0,0,g);for(let k=0;k<8;k++){const t=mesh(toothG,IRON,Math.cos(k/8*Math.PI*2)*2.4,0,Math.sin(k/8*Math.PI*2)*2.4,g);t.rotation.y=-k/8*Math.PI*2}spinners.push({o:g,ax:'y',sp:s*.8})}}
  for(let z=8;z<ZB[0];z+=16){const c=mesh(ick,TURQ,s*(TW/2-1.5),2.2,z,TRK);c.scale.set(.5,1.1,.5);halo(0x5eead4,3,.7,TRK,s*(TW/2-1.5),2.2,z);const bm=mesh(cy(.06,.06,TW-3,6),new T.MeshBasicMaterial({color:0x5eead4,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}),0,2.2,z+(s>0?0:8),TRK);bm.rotation.z=Math.PI/2}
  /* ٢) الجروف الجليدية: صخور ثلجية وبلورات وشلال جليدي */
  for(let z=ZB[0];z<ZB[1];z+=5){if(inWall(z)||inWall(z+2))continue;const r=mesh(rk,(z|0)%10?ROCK:SNOW,s*(TW/2+2.4+Math.random()*2),-.6+Math.random()*1.2,z,TRK);r.scale.set(1.6+Math.random()*1.2,1.2+Math.random()*1.6,1.8+Math.random()*1.2);if(Math.random()<.4){const ic=mesh(ick,ICE,s*(TW/2+1.6),1.2,z+2,TRK);ic.scale.set(.7,1.6+Math.random(),.7)}}
  {const wf=mesh(pln(6,30),new T.MeshBasicMaterial({color:0xbfeaff,transparent:true,opacity:.55,side:T.DoubleSide}),s*(TW/2+8),4,ZB[0]+30,TRK);wf.rotation.y=Math.PI/2;M.wf=wf.material}
  /* ٣) معركة الوحوش: أعمدة مظلمة ومشاعل بنفسجية ووحوش ظل تراقب */
  for(let z=ZB[1];z<ZB[2];z+=8){mesh(bx(1.6,10,1.6),DARK,s*(TW/2+1.2),5,z,TRK);const tg=new T.Group();tg.position.set(s*(TW/2+.2),6.4,z);TRK.add(tg);mesh(cy(.5,.3,.5,8),IRON,0,0,0,tg);const fl=mesh(geo('flm',()=>null),PURP,0,.6,0,tg);FLAMES.push(fl);halo(0xc084fc,3.4,.8,tg,0,.7,0)
   if((z/8|0)%2){const b=new T.Group();b.position.set(s*(TW/2+5),0,z+4);TRK.add(b);mesh(sph(1.6,14,10),S2(0x1b1030,{roughness:.6,emissive:0x2a0a4a}),0,1.6,0,b).scale.set(1,1.2,1);[-.5,.5].forEach(dx=>mesh(sph(.22,8,6),new T.MeshBasicMaterial({color:0xff3df0}),dx,2.2,-s*0+(-1.3),b));b.rotation.y=s>0?-Math.PI/2:Math.PI/2;b.rotation.y+=Math.PI;spinners.push({o:b,ax:'z',sp:0,bob:1})}}
  /* ٤) قلب السديم: شظايا كونية طافية */
  for(let z=ZB[2];z<LEN+30;z+=7){const c=mesh(rk,VOID,s*(TW/2+6+Math.random()*12),-3+Math.random()*10,z,TRK);c.scale.setScalar(1+Math.random()*2.2);spinners.push({o:c,ax:'y',sp:.2+Math.random()*.4});if(Math.random()<.5){const cr=mesh(ick,PURP,s*(TW/2+3),2,z+3,TRK);cr.scale.set(.4,1,.4)}}})}
/* بوابة البداية وبوابة النهاية */
function gate(z,txt,col){const g=new T.Group();g.position.z=z;TRK.add(g);[-1,1].forEach(s=>{mesh(bx(1.4,8,1.4),STONE,s*(TW/2-1),4,0,g).castShadow=!V;mesh(ick,col===1?PURP:TURQ,s*(TW/2-1),8.6,0,g).scale.set(.6,.9,.6)});
 mesh(bx(TW,1,1.2),STONE,0,8,0,g);const tq=mk(512,96,(x,w,h)=>{x.direction='rtl';x.font='900 60px Tajawal,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='#0b1020';x.strokeText(txt,w/2,h/2);x.fillStyle='#fde68a';x.fillText(txt,w/2,h/2)});tq.gsAr=512/96;const sp=new T.Sprite(new T.SpriteMaterial({map:tq,transparent:true}));sp.scale.set(2*tq.gsAr,2,1);sp.position.set(0,10,0);g.add(sp);return g}
gate(0,'⚔️ بداية المغامرة',0);const finG=gate(LEN,'🌌 قلب السديم',1);halo(0xc084fc,26,.4,finG,0,6,0);
/* المواجهة الكبرى: الطاغية زيروكس يحمل قلب السديم، والإمبراطورة سيرينا ترشد الأبطال */
const FLAG={};{const g=new T.Group();g.position.z=LEN+12;TRK.add(g);mesh(cy(7,5,2,10),VOID,0,-1,4,g);
 const vx=new T.Group();vx.position.set(0,0,5);g.add(vx);FLAG.vx=vx;mesh(geo('cape',()=>new T.ConeGeometry(1.4,4.2,10)),S2(0x1b1030,{roughness:.5,emissive:0x2a0a4a}),0,2.1,0,vx);mesh(sph(.6,14,10),S2(0xc9b8a6,{roughness:.6}),0,4.6,0,vx);mesh(geo('crown',()=>new T.ConeGeometry(.65,.7,6)),PURP,0,5.25,0,vx);
 [-.22,.22].forEach(dx=>mesh(sph(.09,6,5),new T.MeshBasicMaterial({color:0xff3df0}),dx,4.7,-.55,vx));
 const core=mesh(sph(.75,20,16),PURP,1.5,3.4,-.9,vx);FLAG.core=core;FLAG.ch=halo(0xd946ef,7,.9,vx,1.5,3.4,-.9);
 const lb=mk(512,80,(x,w,h)=>{x.direction='rtl';x.font='900 52px Tajawal,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.strokeStyle='#0b1020';x.strokeText('😈 الطاغية زيروكس',w/2,h/2);x.fillStyle='#e9d5ff';x.fillText('😈 الطاغية زيروكس',w/2,h/2)});const sp=new T.Sprite(new T.SpriteMaterial({map:lb,transparent:true}));sp.scale.set(6.4,1,1);sp.position.set(0,6.6,0);vx.add(sp);
 FLAG.cn=g}
{const sr=new T.Group();sr.position.set(-9,4,ZB[2]+30);TRK.add(sr);FLAG.sr=sr;const gm=new T.MeshBasicMaterial({color:0x93c5fd,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false});mesh(geo('gown',()=>new T.ConeGeometry(1.2,3.6,14)),gm,0,1.8,0,sr);mesh(sph(.55,14,10),gm,0,4,0,sr);mesh(tor(.5,.06,6,20),new T.MeshBasicMaterial({color:0xfde68a}),0,4.6,0,sr).rotation.x=Math.PI/2;halo(0x93c5fd,9,.7,sr,0,2.6,0);
 const lb=mk(512,80,(x,w,h)=>{x.direction='rtl';x.font='900 48px Tajawal,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.strokeStyle='#0b1020';x.strokeText('✨ الإمبراطورة سيرينا',w/2,h/2);x.fillStyle='#bfdbfe';x.fillText('✨ الإمبراطورة سيرينا',w/2,h/2)});const sp=new T.Sprite(new T.SpriteMaterial({map:lb,transparent:true}));sp.scale.set(6.4,1,1);sp.position.set(0,5.6,0);sr.add(sp)}
/* عقبات من بذرة ثابتة (mulberry32) بشكل يناسب كل مغامرة */
{let s0=20261215;const r=()=>{s0=(s0+0x6D2B79F5)>>>0;let t=s0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const icn=(e,c1,c2)=>mk(256,256,(x,w,h)=>{const g=x.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,w,h);x.font='900 160px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,128,140)});
 const GT=[icn('🔷','#e6fffb','#14b8a6'),icn('💨','#e8fbff','#3fb6ff'),icn('🔥','#fff1d6','#f97316'),icn('🌟','#fffbe6','#a855f7')],GM=[TURQ,ICE,new T.MeshStandardMaterial({color:0xff8a3d,emissive:0xc2410c,emissiveIntensity:.8}),new T.MeshStandardMaterial({color:0xfde68a,emissive:0xf59e0b,emissiveIntensity:.8})];
 const RUNE=mk(256,128,(x,w,h)=>{x.fillStyle='#6e6450';x.fillRect(0,0,w,h);x.strokeStyle='#3d3528';x.lineWidth=4;x.strokeRect(4,4,w-8,h-8);x.font='900 60px serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#2dd4bf';x.shadowBlur=14;x.fillStyle='#5eead4';x.fillText('ᚱ ᛟ ᚦ',w/2,h/2)});
 for(let z=12,k=0;z<LEN-8;z+=6+Math.floor(r()*3),k++){const kind=k%5,zn=ZN(z);if(WALLS.some(w=>z>w-7&&z<w+WLL+6))continue;if(ZB.some(b=>Math.abs(z-b)<3))continue;
  if(kind===0){for(let i=0;i<9;i++){const x=-TW/2+2+r()*(TW-4);const zz=z+r()*2;OBS.push({k:'d',z:zz,x});
    if(zn===0){const g=new T.Group();g.position.set(x,0,zz);TRK.add(g);mesh(bx(2,.25,2),IRON,0,.12,0,g);for(let q=0;q<4;q++)mesh(geo('spk',()=>new T.ConeGeometry(.22,1.1,6)),S2(0xd8dee9,{metalness:.9,roughness:.15}),(q%2-.5)*.9,.7,((q>>1)-.5)*.9,g)}
    else if(zn===1){const d=mesh(sph(1.05,18,14),S2(0xffffff,{roughness:.6,metalness:0}),x,.9,zz,TRK);d.castShadow=!V}
    else if(zn===2){const b=new T.Group();b.position.set(x,0,zz);TRK.add(b);mesh(sph(1,14,10),S2(0x1b1030,{roughness:.5,emissive:0x3b0a6a,emissiveIntensity:.6}),0,1,0,b).scale.set(1,1.15,1);[-.35,.35].forEach(dx=>mesh(sph(.16,8,6),new T.MeshBasicMaterial({color:0xff3df0}),dx,1.35,-.85,b));[-1,1].forEach(dx=>mesh(geo('horn',()=>new T.ConeGeometry(.18,.7,6)),S2(0xe9d5ff),dx*.55,1.95,0,b).rotation.z=-dx*.4);spinners.push({o:b,ax:'y',sp:0,bob:1})}
    else{const c=mesh(ick,PURP,x,1.1,zz,TRK);c.scale.set(.7,1.3,.7);spinners.push({o:c,ax:'y',sp:1.2})}}}
  else if(kind===1){const g=new T.Group();g.position.set(0,.6,z);TRK.add(g);const gg=geo('sweep',()=>{const q=new T.CylinderGeometry(.5,.5,TW-1,16);q.rotateZ(Math.PI/2);return q});
    const bar=mesh(gg,zn===0?STONE:zn===1?WOOD:zn===2?PURP:new T.MeshBasicMaterial({color:0xc084fc,transparent:true,opacity:.85}),0,0,0,g);if(zn===0)for(let q=-TW/2+2;q<TW/2-1;q+=2.5)mesh(bx(.4,1.4,.4),IRON,q,0,0,bar);if(zn>=2)halo(zn===2?0xd946ef:0xc084fc,5,.5,g);bar.castShadow=!V;spinners.push({o:bar,ax:'x',sp:5});OBS.push({k:'s',z})}
  else if(kind===2){const rp=mesh(bx(TW-2,.5,3.4),[STONE,SNOW,DARK,VOID][zn],0,.5,z,TRK);rp.rotation.x=-.28;rp.castShadow=!V;OBS.push({k:'r',z})}
  else if(kind===4){const gaps=[];const ng=2+Math.floor(r()*2);for(let q=0;q<ng;q++)gaps.push(-TW/2+3+r()*(TW-6));gaps.sort((a,b)=>a-b);let x0=-TW/2;
    const wm=zn===0?new T.MeshLambertMaterial({map:RUNE}):zn===1?ICE:zn===2?IRON:VOID;const seg=(a,b)=>{if(b-a<.3)return;const w=mesh(bx(b-a,1.4,1),wm,(a+b)/2,.7,z,TRK);w.castShadow=!V;if(zn===2)for(let q=a+.6;q<b-.3;q+=1.5)mesh(geo('stud',()=>new T.ConeGeometry(.2,.5,6)),S2(0xd8dee9,{metalness:.9,roughness:.2}),q,1.6,z,TRK)};
    gaps.forEach(gx=>{seg(x0,gx-1.6);halo([0x5eead4,0x9ff3ff,0xfb923c,0xfde68a][zn],3,.6,TRK,gx,1.2,z);x0=gx+1.6});seg(x0,TW/2);OBS.push({k:'w',z,gaps})}
  else{[-TW/3,0,TW/3].forEach(gx=>{const g=new T.Group();g.position.set(gx,0,z);TRK.add(g);[-1.6,1.6].forEach(dx=>mesh(bx(.45,3.4,.45),zn===0?STONE:zn===1?ICE:zn===2?IRON:GOLD,dx,1.7,0,g));mesh(tor(1.6,.25,10,30,Math.PI),GM[zn],0,3.4,0,g);const q=mesh(pln(1.6,1.6),new T.MeshBasicMaterial({map:GT[zn],transparent:true}),0,3.3,0,g);halo([0x5eead4,0xbff4ff,0xfdba74,0xfde68a][zn],3.4,.6,g,0,3.3,0);spinners.push({o:q,ax:'y',sp:1.4});OBS.push({k:'g',z,x:gx,zn})})}
  if(k%2){const st=mesh(geo('star',()=>new T.OctahedronGeometry(.45,0)),GOLD,-TW/2+4+r()*(TW-8),2.6,z+3,TRK);spinners.push({o:st,ax:'y',sp:2.5});halo(0xffe27a,1.6,.6,st)}}OBS.sort((a,b)=>a.z-b.z)}
/* سماء كونية: نجوم ودوّامة السديم */
{const n=1500,g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI*.5,d=420;p[i*3]=Math.cos(a)*Math.cos(b)*d;p[i*3+1]=Math.sin(b)*d-40;p[i*3+2]=LEN/2+Math.sin(a)*Math.cos(b)*d}g.setAttribute('position',new T.BufferAttribute(p,3));const st=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:.9,fog:false}));sc.add(st);M.stars=st.material;G.stars=g}
{const nb=mk(256,256,(x,w,h)=>{const g=x.createRadialGradient(128,128,4,128,128,128);g.addColorStop(0,'rgba(255,230,255,1)');g.addColorStop(.25,'rgba(217,70,239,.8)');g.addColorStop(.6,'rgba(88,28,135,.45)');g.addColorStop(1,'rgba(30,10,60,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});const sp=new T.Sprite(new T.SpriteMaterial({map:nb,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}));sp.scale.set(260,260,1);sp.position.set(40,EL(LEN)+70,LEN+160);sc.add(sp);FLAG.nb=sp}
const clouds=[],balloons=[];
/* جسيمات الأجواء: غبار السراديب، ثلج الجروف، جمر المعركة، غبار النجوم */
const FLK=(()=>{const n=V?600:1200,g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=rnd(-40,40);p[i*3+1]=rnd(-5,40);p[i*3+2]=rnd(-40,40)}g.setAttribute('position',new T.BufferAttribute(p,3));const fT=mk(32,32,(x)=>{const gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32)});
 const o=new T.Points(g,new T.PointsMaterial({map:fT,size:.55,transparent:true,depthWrite:false,color:0xffffff}));sc.add(o);G.flk=g;M.flk=o.material;return o})();
/* لوحة المتصدرين */
const scrC=document.createElement('canvas');scrC.width=640;scrC.height=320;const scrX=scrC.getContext('2d'),scrT=new T.CanvasTexture(scrC);TEX.push(scrT);
{const g=new T.Group();g.position.set(-30,2,LEN+2);g.rotation.y=Math.PI*.82;TRK.add(g);[-1,1].forEach(s=>mesh(cy(.4,.5,13,8),STONE,s*10,6.5,0,g));mesh(bx(22,11,.8),S2(0x3b2a5c),0,16,0,g);mesh(pln(20.4,9.4),new T.MeshBasicMaterial({map:scrT}),0,16,.45,g)}
function drawScr(){const x=scrX,w=640,h=320;const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1e1033');g.addColorStop(1,'#0b0618');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#2dd4bf';x.fillRect(0,0,w,60);x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#0b1020';x.font='900 38px Tajawal,sans-serif';x.fillText('⚔️ أبطال المغامرة',w/2,32);
 const rk2=S&&P.length?rank().slice(0,4):[];x.font='900 32px Tajawal,sans-serif';for(let i=0;i<4;i++){const y=96+i*54,p=rk2[i];x.fillStyle=['#ffd23f','#d7dde8','#e8a35d','#9fb6ff'][i];x.beginPath();x.arc(52,y,20,0,7);x.fill();x.fillStyle='#0b1020';x.textAlign='center';x.fillText(String(i+1),52,y+2);x.fillStyle='#fff';x.textAlign='right';x.fillText(p?p.name:'— — —',w-40,y+2,360);x.textAlign='left';x.fillStyle='#7dffb0';x.fillText(p?'⭐ '+p.pts:'',92,y+2)}scrT.needsUpdate=true}
TRK.children.forEach(c=>{c.position.y+=EL(c.position.z)});spinners.forEach(s=>{if(s.bob)s.y0=s.o.position.y});
/* ألوان كل مغامرة: السماء والضباب والإضاءة والجسيمات */
const ZC=[{bg:0x3a3226,fog:.010,sky:0xffe2b8,gr:0x6a5a40,hi:.75,pc:0xd9c9a3},{bg:0x8fc8ff,fog:.004,sky:0xeaf6ff,gr:0x7f9cc0,hi:.75,pc:0xffffff},{bg:0x24143a,fog:.009,sky:0xd8b4fe,gr:0x3b1a5a,hi:.7,pc:0xff9a3c},{bg:0x120a2a,fog:.003,sky:0xc7d2fe,gr:0x4c1d95,hi:.72,pc:0xc4b5fd}];
const cA=new T.Color(),cB=new T.Color();let ZF=0;
function parkUpdate(dt,t){spinners.forEach(s=>{if(s.bob){s.o.position.y=s.y0+Math.abs(Math.sin(t*2.4+s.o.position.x))*.35}else s.o.rotation[s.ax]+=dt*s.sp});
 FLAMES.forEach((f,i)=>{f.scale.set(1,1+Math.sin(t*14+i)*.25,1)});
 {const z=(typeof ovL!=='undefined'?ovL.z:0),zf=z<ZB[0]-6?0:z<ZB[0]+6?(z-ZB[0]+6)/12:z<ZB[1]-6?1:z<ZB[1]+6?1+(z-ZB[1]+6)/12:z<ZB[2]-6?2:z<ZB[2]+6?2+(z-ZB[2]+6)/12:3;ZF+=(zf-ZF)*Math.min(1,dt*2);const i=Math.min(2,Math.floor(ZF)),u=Math.min(1,ZF-i),a=ZC[i],b=ZC[Math.min(3,i+1)];
  cA.setHex(a.bg).lerp(cB.setHex(b.bg),u);sc.background.copy(cA);sc.fog.color.copy(cA);sc.fog.density=a.fog+(b.fog-a.fog)*u;HEMI.color.setHex(a.sky).lerp(cB.setHex(b.sky),u);HEMI.groundColor.setHex(a.gr).lerp(cB.setHex(b.gr),u);M.flk.color.setHex(a.pc).lerp(cB.setHex(b.pc),u);M.stars.opacity=Math.max(0,ZF-1.5)/1.5}
 {const a=FLK.geometry.attributes.position,c=cam.position,up=ZF>1.5&&ZF<2.5;FLK.position.set(Math.round(c.x),Math.round(c.y)-10,Math.round(c.z));for(let i=0;i<a.count;i++){let y=a.getY(i)+dt*(up?1.5:-(1.2+(i%5)*.5));if(y<-5)y+=45;if(y>40)y-=45;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(t+i)*dt*.6)}a.needsUpdate=true}
 if(FLAG.core&&!FLAG.dead){FLAG.core.rotation.y+=dt*2;FLAG.ch.scale.setScalar(7+Math.sin(t*4)*.8);FLAG.vx.position.y=Math.sin(t*1.5)*.2}
 if(FLAG.dead){FLAG.vx.position.y-=dt*1.2;FLAG.vx.rotation.y+=dt*4;FLAG.vx.scale.multiplyScalar(Math.max(0,1-dt*.6))}
 if(FLAG.sr){FLAG.sr.position.y=EL(FLAG.sr.position.z)+4+Math.sin(t*1.3)*.5;FLAG.sr.rotation.y=Math.sin(t*.7)*.4}
 if(FLAG.nb)FLAG.nb.material.rotation+=dt*.03;
 if(typeof ovL!=='undefined'){sun.position.set(ovL.x+25,ovL.y+55,ovL.z-40);sun.target.position.copy(ovL)}
 trackUpdate(dt,t)}

/* ===== المتسلقون: 10 سترات شتوية تُوزَّع بالتناوب ===== */
const KITS=[
 {s:0xe53935,a:0xffd23f,sh:0x2b3350,so:0x2b3350,bt:0x5a3a1a,p:2},
 {s:0x1e88e5,a:0xffffff,sh:0x1f2937,so:0x1f2937,bt:0x5a3a1a,p:2},
 {s:0xff7a1a,a:0x111827,sh:0x3a2a1a,so:0x3a2a1a,bt:0x5a3a1a,p:2},
 {s:0x16a34a,a:0xffffff,sh:0x2b3350,so:0x2b3350,bt:0x5a3a1a,p:2},
 {s:0x7c3aed,a:0xffd23f,sh:0x1f2937,so:0x1f2937,bt:0x5a3a1a,p:2},
 {s:0xffd23f,a:0x1e40af,sh:0x2b3350,so:0x2b3350,bt:0x5a3a1a,p:2},
 {s:0x0ea5b7,a:0xffffff,sh:0x1f2937,so:0x1f2937,bt:0x5a3a1a,p:2},
 {s:0xec4899,a:0xffffff,sh:0x3a2a1a,so:0x3a2a1a,bt:0x5a3a1a,p:2},
 {s:0xff3d3d,a:0x111827,sh:0x2b3350,so:0x2b3350,bt:0x5a3a1a,p:2},
 {s:0x22d3ee,a:0x0d2a66,sh:0x1f2937,so:0x1f2937,bt:0x5a3a1a,p:2}];
const SK=[0xf6c9a0,0xd9a074,0xa96f48,0xffd9b8],HC=[0x3b2417,0x141414,0x7a4a21,0xc98a3a,0x5a2d82],EYE=[0x5a3a1e,0x2e6fd0,0x2a8a4a,0x3b2417];
const isMe=p=>V&&!!mine&&String(p.name).trim().slice(0,14).trim()===mine;
const luma=c=>{const r=c>>16&255,g=c>>8&255,b=c&255;return .299*r+.587*g+.114*b};
function shirtTex(k,num){return mk(256,128,(x,w,h)=>{const S0=hx(k.s),A=hx(k.a);x.fillStyle=S0;x.fillRect(0,0,w,h);x.fillStyle=A;
 if(k.p===1)for(let i=0;i<w;i+=32)x.fillRect(i+8,0,14,h);
 else if(k.p===2)for(let j=10;j<h;j+=30)x.fillRect(0,j,w,13);
 else if(k.p===3)x.fillRect(0,0,w/2,h);
 else if(k.p===4){x.save();x.translate(w*.5,h*.5);x.rotate(-.55);x.fillRect(-160,-12,320,24);x.restore()}
 x.fillRect(0,0,w,7);x.fillStyle='#ffffffaa';x.fillRect(0,h-6,w,6);
 const nc=luma(k.p===3?k.a:k.s)>150?'#14213d':'#ffffff',oc=nc==='#ffffff'?'#14213d':'#ffffff';
 x.textAlign='center';x.textBaseline='middle';x.font='900 58px Tajawal,sans-serif';x.lineWidth=7;x.strokeStyle=oc;x.strokeText(String(num),w*.5,h*.56);x.fillStyle=nc;x.fillText(String(num),w*.5,h*.56);
 x.font='900 30px Tajawal,sans-serif';x.lineWidth=5;x.font='900 46px Tajawal,sans-serif';x.lineWidth=6;[0,w].forEach(cx=>{x.strokeText(String(num),cx,h*.56);x.fillText(String(num),cx,h*.56)});
 x.fillStyle='#ffd23f';x.beginPath();for(let q=0;q<10;q++){const r=q%2?5:11,a=q/10*Math.PI*2-Math.PI/2;x[q?'lineTo':'moveTo'](w*.5+38+Math.cos(a)*r,30+Math.sin(a)*r)}x.closePath();x.fill()})}
function padTex(k,num){return mk(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#1f9a45':'#2bb454';x.fillRect(i*32,0,33,h)}x.strokeStyle='#ffffffdd';x.lineWidth=7;x.beginPath();x.arc(128,128,84,0,7);x.stroke();
 x.fillStyle=hx(k.s);x.strokeStyle='#ffffff';x.lineWidth=8;x.beginPath();x.arc(128,128,58,0,7);x.fill();x.stroke();const nc=luma(k.s)>150?'#14213d':'#ffffff';x.fillStyle=nc;x.font='900 74px Tajawal,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(num),128,136)})}
function pill(x,px,py,w,h,fill,line,lw){const r=h/2;x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=lw;x.strokeStyle=line;x.stroke()}
function label(p){const x=p.cv.getContext('2d'),me=isMe(p);x.clearRect(0,0,256,96);x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.font='900 50px Tajawal,sans-serif';
 const w=Math.max(130,Math.min(248,x.measureText(p.name).width+44));pill(x,128-w/2,8,w,80,me?'#ffd23f':'#ffffff',me?'#ffffff':hx(KITS[p.i%10].s===0xffffff?0x1e40af:KITS[p.i%10].s),9);
 x.fillStyle='#14213d';x.fillText(p.name,128,51,w-26);p.tex.needsUpdate=true}
function youMark(p){const c=document.createElement('canvas');c.width=160;c.height=176;const x=c.getContext('2d');
 x.beginPath();x.moveTo(48,104);x.lineTo(112,104);x.lineTo(80,166);x.closePath();x.fillStyle='#ffd23f';x.fill();x.lineWidth=9;x.lineJoin='round';x.strokeStyle='#14213d';x.stroke();
 pill(x,10,8,140,96,'#ffd23f','#14213d',9);x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#14213d';x.font='900 62px Tajawal,sans-serif';x.fillText('أنت',80,58);
 p.youTex=new T.CanvasTexture(c);const s=new T.Sprite(new T.SpriteMaterial({map:p.youTex,depthTest:false}));s.scale.set(1.5,1.65,1);s.position.y=5.5;s.renderOrder=11;p.c.add(s);p.you=s;
 const rg=mesh(ring(1.85,2.3,40),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),0,.43,0,p.base);rg.rotation.x=-Math.PI/2;p.ring=rg}
const orbOn=S2(0xffffff,{map:ballTex,emissive:0xffa000,emissiveIntensity:.85,roughness:.3}),orbOff=L(0x4a5066);
/* شخصية لاعب كرة صغير: base = المنصة، c = الشخصية (وجهها نحو +z) */
function kid(p,i,lt,n,noBase){const g=new T.Group(),k=KITS[i%10],skin=SK[(i+(i/10|0))%4],hair=HC[(i*3+1)%5],v=i%5;
 p.g=g;p.i=i;p.kit=k;p.at=Number.isFinite(p.at)?p.at:0;p.kk=0;p.pu=0;
 const base=new T.Group();g.add(base);p.base=base;
 if(!noBase){const pd=mesh(cy(1.62,1.82,.42,40),S2(0x13235a,{metalness:.55,roughness:.3}),0,.21,0,base);pd.receiveShadow=true;pd.castShadow=!V;
  mesh(tor(1.66,.09,8,44),L(k.s===0xffffff?0x3b82f6:k.s,{emissive:k.s===0xffffff?0x3b82f6:k.s,emissiveIntensity:.7}),0,.42,0,base).rotation.x=Math.PI/2;
  p.nt=padTex(k,i+1);mesh(cir(1.5,40),new T.MeshLambertMaterial({map:p.nt}),0,.425,0,base).rotation.x=-Math.PI/2;
  const ug=mesh(ring(1.7,2.35,40),GL(k.s===0xffffff?0x7cc8ff:k.s,.35),0,.03,0,base);ug.rotation.x=-Math.PI/2;
  p.orbs=[0,1,2].map(q=>{const o=mesh(sph(.17,14,10),orbOff,(q-1)*.5,.6,1.38,base);o.rotation.y=q;return o})}
 else p.orbs=[];
 const c=new T.Group();c.position.y=.4;g.add(c);p.c=c;
 const ms=S2(skin,{roughness:.6,metalness:0}),dk=L(0x1b1d33),sh=S2(k.s,{roughness:.5,metalness:.05}),ac2=S2(k.a,{roughness:.5,metalness:.05}),so=L(k.so),bt=S2(k.bt,{roughness:.3,metalness:.3}),shrt=S2(k.sh,{roughness:.55,metalness:0});
 p.legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*.2,.72,0);c.add(l);mesh(cy(.15,.13,.3,10),shrt,0,-.15,0,l);mesh(cy(.13,.12,.3,10),shrt,0,-.42,0,l);
  const b=mesh(sph(.2,12,8),S2(0xffffff,{roughness:.35}),0,-.62,.08,l);b.scale.set(.88,.62,1.45);mesh(bx(.32,.06,.5),bt,0,-.7,.08,l);return l});
 const b=new T.Group();b.position.y=.74;c.add(b);p.b=b;
 mesh(cy(.4,.45,.34,18),shrt,0,.02,0,b);
 p.st=p.st||0;p.shirtT=shirtTex(k,i+1);
 mesh(geo('torso',()=>new T.CylinderGeometry(.36,.43,.8,24,1,false,Math.PI,Math.PI*2)),new T.MeshStandardMaterial({map:p.shirtT,roughness:.5,metalness:.05}),0,.48,0,b);
 mesh(tor(.17,.05,6,16),ac2,0,.88,.02,b).rotation.x=Math.PI/2;
 [-1,1].forEach(s=>mesh(sph(.2,12,8),k.p===5?ac2:sh,s*.37,.78,0,b));
 p.arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.49,.8,0);b.add(a);mesh(cy(.12,.11,.26,10),k.p===5?ac2:sh,0,-.1,0,a);mesh(cy(.09,.085,.3,10),ms,0,-.36,0,a);mesh(sph(.12,10,8),ms,0,-.55,0,a);return a});
 const hd=new T.Group();hd.position.set(0,1.5,0);b.add(hd);p.hd=hd;
 mesh(sph(.64,22,16),ms,0,0,0,hd).scale.set(1,.96,.95);[-1,1].forEach(s=>mesh(sph(.14,10,8),ms,s*.62,-.02,0,hd).scale.set(.6,1,.8));
 const ey=L(EYE[i%4]);
 [-1,1].forEach(s=>{mesh(sph(.16,12,10),L(0xffffff),s*.23,.04,.55,hd).scale.set(.85,1.12,.5);mesh(sph(.105,10,8),ey,s*.23,.02,.62,hd).scale.set(1,1.1,.5);mesh(sph(.055,8,6),dk,s*.23,.02,.665,hd);
  if(!lt){mesh(sph(.032,6,4),L(0xffffff),s*.23+.04,.08,.69,hd);mesh(sph(.1,8,6),L(0xff8fa3),s*.4,-.18,.5,hd).scale.set(1,.55,.3)}
  const br=mesh(bx(.2,.045,.05),L(hair),s*.23,.25,.6,hd);br.rotation.z=-s*.12});
 mesh(tor(.12,.028,6,14,Math.PI),dk,0,-.2,.6,hd).rotation.z=Math.PI;
 const hm=S2(hair,{roughness:.55,metalness:.05});
 const cp=mesh(geo('hc',()=>new T.SphereGeometry(.69,20,12,0,Math.PI*2,0,Math.PI*.55)),hm,0,.04,-.05,hd);cp.scale.set(1,1.04,1.04);cp.rotation.x=-.12;
 if(v===0){const cpm=S2(k.s===0xffffff?0x1e40af:k.s,{roughness:.4});mesh(geo('capd',()=>new T.SphereGeometry(.71,20,10,0,Math.PI*2,0,Math.PI*.5)),cpm,0,.12,-.02,hd);const br=mesh(cy(.5,.5,.06,20),cpm,0,.18,.5,hd);br.scale.set(1,1,.9);br.rotation.x=-.12;mesh(sph(.08,8,6),ac2,0,.83,-.02,hd)}
 if(v===1)for(let q=0;q<7;q++){const cn=mesh(geo('cn',()=>new T.ConeGeometry(.14,.42,6)),hm,(q-3)*.17,.62-Math.abs(q-3)*.04,-.05+(q%2)*.14,hd);cn.rotation.z=(q-3)*.25}
 if(v===2)for(let q=0;q<9;q++){const a=q/9*Math.PI*2;mesh(sph(.24,10,8),hm,Math.cos(a)*.52,.42+Math.sin(q*1.7)*.08,Math.sin(a)*.42-.08,hd)}
 if(v===3){mesh(sph(.24,10,8),hm,0,.12,-.72,hd).scale.set(.9,1.2,.9);mesh(sph(.2,10,8),hm,0,-.22,-.82,hd).scale.set(.8,1.3,.8);mesh(tor(.15,.05,6,14),ac2,0,.1,-.62,hd)}
 if(v===4){const hb=mesh(tor(.66,.07,6,28),ac2,0,.24,-.02,hd);hb.rotation.x=Math.PI/2-.15}
 p.cv=document.createElement('canvas');p.cv.width=256;p.cv.height=96;p.tex=new T.CanvasTexture(p.cv);
 const sp=new T.Sprite(new T.SpriteMaterial({map:p.tex,transparent:true}));sp.scale.set(3.3,1.24,1);sp.position.set(0,3.85+(i%2&&n>12?.75:0),0);c.add(sp);p.lab=sp;label(p);
 if(isMe(p)&&!noBase)youMark(p);
 if(!V||isMe(p))c.traverse(o=>{if(o.isMesh)o.castShadow=true});
 return g}
function layout(){const n=P.length;if(!n)return;const c1=n<=14?n:Math.round(n*.42),c2=n-c1;
 P.forEach((p,i)=>{const rg=i<c1?0:1,idx=rg?i-c1:i,cnt=rg?c2:c1,RX=rg?28.5:(n<=14?Math.max(13,Math.min(22,n*1.75)):19.5),RZ=rg?20.5:(n<=14?Math.max(9.5,Math.min(15.5,n*1.25)):13.5),a=Math.PI/2+(idx+(rg?.5:0))/cnt*Math.PI*2,x=Math.cos(a)*RX,z=Math.sin(a)*RZ;
  p.yaw=Math.atan2(-x,-z);p.g.position.set(x,0,z);p.g.rotation.y=p.yaw;p.g.updateMatrixWorld(true);p.home=new T.Vector3(x,.4,z)});ovKey=''}
function disposeObj(o){const seen=new Set();o.traverse(q=>{if(q.isMesh||q.isSprite){[].concat(q.material||[]).forEach(m=>{if(m&&!seen.has(m)&&!Object.values(M).includes(m)){seen.add(m);m.map&&!TEX.includes(m.map)&&m.map.dispose();m.dispose()}})}})}
function freeKid(p){if(!p||!p.g)return;if(p.kb)sc.remove(p.kb);p.g.parent&&p.g.parent.remove(p.g);disposeObj(p.g);[p.tex,p.nt,p.youTex,p.shirtT].forEach(t=>{if(t){t.dispose();const k=TEX.indexOf(t);if(k>=0)TEX.splice(k,1)}})}
function clear(){cleanBonus();P.forEach(freeKid);
 parts.forEach(q=>sc.remove(q.o));pops.forEach(q=>{sc.remove(q.s);q.s.material.dispose()});shots.forEach(q=>sc.remove(q.o));P=[];parts=[];pops=[];shots=[]}
function make(arr){clear();const lt=arr.length>14;arr.forEach((name,i)=>{const p={name,i,pts:0,st:0,n:0,miss:0,ans:0,rw:null,pu:0,ready:false,at:Math.random()*5,kk:0,rk:0,bonus:0,inRun:false,cy:0};kid(p,i,lt,arr.length);sc.add(p.g);P.push(p)});layout()}

/* ===== الأصوات (مولَّدة بلا ملفات) والمؤثرات ===== */
function actx(){if(muted)return null;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function tone(f,d,t0,type,vol,to){const A=actx();if(!A)return;try{const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+(t0||0);o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(vol||.1,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
function noise(d,f0,f1,vol,type,t0){const A=actx();if(!A)return;try{const n=Math.floor(A.sampleRate*d),bf=A.createBuffer(1,n,A.sampleRate),a=bf.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);const s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain(),t=A.currentTime+(t0||0);s.buffer=bf;fl.type=type||'bandpass';fl.Q.value=1.2;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(vol||.16,t);s.connect(fl);fl.connect(g);g.connect(A.destination);s.start(t)}catch(e){}}
const sfx={ok:g=>{tone(660,.14,0,'triangle',.12);tone(990,.22,.1,'triangle',.1);if(g>10)tone(1480,.25,.2,'sine',.08)},
 kick:()=>{tone(140,.12,0,'sine',.22,60);noise(.08,1800,600,.08)},
 goal:()=>{noise(1.4,500,1400,.13,'bandpass');[784,988,1175].forEach((f,i)=>tone(f,.3,.05+i*.08,'triangle',.07))},
 miss:()=>{tone(260,.18,0,'square',.05,180);tone(196,.25,.12,'square',.04,140)},
 pulse:()=>{tone(180,.4,0,'sine',.1,420);tone(520,.3,.05,'triangle',.04,260)},
 star:v=>{const f=v>=15?[1318,1760,2093]:v>=10?[1046,1568]:[880,1320];f.forEach((q,i)=>tone(q,.16,i*.07,'sine',.1))},
 bonus:()=>{[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,i*.09,'triangle',.11));noise(.8,300,2400,.12)},
 whistle:()=>{[523,659,784,659,880,784,1047].forEach((f,i)=>{tone(f,.16,i*.11,'square',.035);tone(f/2,.16,i*.11,'triangle',.05)})},
 pop:()=>{noise(.12,3000,800,.12);tone(900,.08,0,'square',.04,300)},
 win:()=>{[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.32,i*.16,'triangle',.12));noise(2,400,1200,.12)},tick:()=>tone(120+Math.random()*30,.06,0,'square',.025)};
const octa=()=>geo('oct',()=>new T.OctahedronGeometry(.2));
const auraTex=mk(64,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,.95)');x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';for(let i=0;i<14;i++){x.beginPath();x.ellipse(Math.random()*w,Math.random()*h*.6,4+Math.random()*6,10+Math.random()*16,0,0,7);x.fill()}});
const auraM=c=>M['au'+c]||(M['au'+c]=new T.MeshBasicMaterial({map:auraTex,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
/* ألعاب نارية: انفجار كروي من الشرارات المضيئة */
function firework(pos,cols,n){for(let i=0;i<(n||40)&&parts.length<560;i++){const a=Math.random()*Math.PI*2,b=Math.acos(rnd(-1,1)),sp=rnd(6,10.5),o=mesh(octa(),GL(cols[i%cols.length],1),pos.x,pos.y,pos.z);o.scale.setScalar(1.7);parts.push({o,v:new T.Vector3(Math.sin(b)*Math.cos(a)*sp,Math.cos(b)*sp*.8+2,Math.sin(b)*Math.sin(a)*sp),t:rnd(1.1,1.7),t0:1.7})}const f=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:cols[0],transparent:true,blending:T.AdditiveBlending,depthWrite:false}));f.position.copy(pos);sc.add(f);pops.push({s:f,t:.45,bx:16,by:16});if(!V)noise(.6,2600,240,.09)}
function spark(pos,cols,k,dy){for(let i=0;i<k&&parts.length<420;i++){const o=mesh(i%2?octa():bx(.2,.2,.2),GL(cols[i%cols.length],.95),pos.x,pos.y+(dy==null?1.4:dy),pos.z);parts.push({o,v:new T.Vector3(rnd(-3.2,3.2),rnd(2,7),rnd(-3.2,3.2)),t:rnd(.7,1.3),t0:1.3})}}
const PT={};function popTex(txt,col){const k=txt+col;if(PT[k])return PT[k];const m=document.createElement('canvas').getContext('2d');m.font='900 64px Tajawal,sans-serif';const cw=Math.max(256,Math.ceil(m.measureText(txt).width+48));const t=PT[k]=mk(cw,96,(x,w,h)=>{x.direction='rtl';x.font='900 64px Tajawal,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='#14213d';x.strokeText(txt,w/2,h/2);x.fillStyle=col;x.fillText(txt,w/2,h/2)});t.gsAr=cw/96;return t}
function popup(pos,txt,col,sz){const tx=popTex(txt,col),s=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:false}));s.renderOrder=12;const k=(sz||2.8)*.375;s.scale.set(k*tx.gsAr,k,1);s.position.set(pos.x,pos.y+3.6,pos.z);sc.add(s);pops.push({s,t:1.3,bx:k*tx.gsAr,by:k})}
/* مكافأة الإجابة الصحيحة: تسديدة نحو المرمى المضيء */
/* مرمى صغير مضيء يرتفع أمام اللاعب: يرى الطالب هدفه بوضوح */
const bullTex=mk(256,256,(x,w,h)=>{const C=['#ff2d55','#ffffff','#ff2d55','#ffffff','#ffd23f'];C.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(128,128,124-i*24,0,7);x.fill()});x.strokeStyle='#14213d';x.lineWidth=4;x.beginPath();x.arc(128,128,124,0,7);x.stroke()});
function miniGoal(p){const g=new T.Group(),d=.2;
 mesh(cy(.09,.12,1.7,10),S2(0xffffff,{metalness:.4}),0,.85,-d,g);mesh(cy(.5,.6,.2,16),S2(0x7a1035),0,.1,-d,g);
 const face=new T.Group();face.position.set(0,1.7,-d);g.add(face);mesh(cy(1.02,1.02,.16,40),S2(0x7a1035,{metalness:.3}),0,0,-.05,face).rotation.x=Math.PI/2;const fc=mesh(cir(.95,40),new T.MeshBasicMaterial({map:bullTex}),0,0,.04,face);
 const gm=new T.MeshBasicMaterial({color:0xffe45c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});mesh(cir(1.35,40),gm,0,0,.08,face);
 for(let q=0;q<10;q++){const a=q/10*Math.PI*2;mesh(sph(.07,6,4),BM(q%2?0xffd23f:0xffffff),Math.cos(a)*1.1,Math.sin(a)*1.1,.06,face)}
 const rg=mesh(ring(1,1.35,32),GL(0xffd23f,.55),0,.03,-d,g);rg.rotation.x=-Math.PI/2;
 const gx=(p.i%2?-1:1)*2.9,gz=2.7,L0=Math.hypot(gx,gz);p.mgDir=[gx/L0,gz/L0];g.position.set(gx,0,gz);g.rotation.y=Math.atan2(-gx/L0,-gz/L0);g.visible=false;p.g.add(g);p.mg={g,back:face,gm,d,f:0}}
function miniGoalOld(p){const g=new T.Group(),pm=S2(0xffffff,{metalness:.35,roughness:.28,emissive:0x333333}),w=2.9,h=1.75,d=1.2;
 [-1,1].forEach(s=>{mesh(cy(.07,.07,h,10),pm,s*w/2,h/2,0,g);mesh(cy(.04,.04,h,6),pm,s*w/2,h/2,-d,g);const sd=mesh(pln(d,h),NETM(),s*w/2,h/2,-d/2,g);sd.rotation.y=Math.PI/2});
 const cb=mesh(cy(.07,.07,w,10),pm,0,h,0,g);cb.rotation.z=Math.PI/2;const back=mesh(pln(w,h),NETM(),0,h/2,-d,g);const tp=mesh(pln(w,d),NETM(),0,h,-d/2,g);tp.rotation.x=Math.PI/2;
 const gm=new T.MeshBasicMaterial({color:0xffe45c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});mesh(pln(w+.6,h+.6),gm,0,h/2,-.03,g);
 const rg=mesh(ring(1.6,2.05,32),GL(0x7dffb0,.55),0,.03,-d/2,g);rg.rotation.x=-Math.PI/2;
 const gx=(p.i%2?-1:1)*2.9,gz=2.7,L0=Math.hypot(gx,gz);p.mgDir=[gx/L0,gz/L0];g.position.set(gx,0,gz);g.rotation.y=Math.atan2(-gx/L0,-gz/L0);g.visible=false;p.g.add(g);p.mg={g,back,gm,d,f:0}}
function reward(p,g){if(!p.mg)miniGoal(p);p.g.updateMatrixWorld(true);const [dx,dz]=p.mgDir,gp=p.mg.g.position,sd=rnd(-.7,.7),to=p.g.localToWorld(new T.Vector3(gp.x+dx*.2+dz*sd*.5,1.7+rnd(-.35,.35),gp.z+dz*.2-dx*sd*.5));
 p.mg.g.visible=true;p.mg.f=0;p.rw={t:0,d:2.2,g,fired:0,to,ly:Math.atan2(dx,dz)};spark(p.home,[0xffe45c,0x5ad8ff,0xff6bd6],g>10?28:18);popup(p.home,'+'+g,g>10?'#ffd23f':'#8dffb0');
 if(g>10)popup(new T.Vector3(p.home.x,p.home.y+1.1,p.home.z),'⚡ الأسرع','#ff9ad5',3.4);if(!V||isMe(p))sfx.ok(g)}
function pulse(p){p.pu=1;if(!V)sfx.miss()}
function fire(p){const r=p.rw;if(!p.kb){p.kb=mesh(sph(.3,18,14),BALLM(),0,0,0);p.kb.castShadow=true;p.kbh=halo(r.g>10?0xffd23f:0x9ff3ff,2.2,.75,p.kb)}
 p.kbh.material=hmat(r.g>10?0xffd23f:0x9ff3ff,.75);
 const wy=p.yaw+r.ly,fr=new T.Vector3(p.home.x+Math.sin(wy)*.6,2.1,p.home.z+Math.cos(wy)*.6),d=.5;
 p.kb.visible=true;p.kb.position.copy(fr);shots.push({o:p.kb,fr,to:r.to.clone(),t:0,d,h:.9,mg:p.mg,gold:r.g>10});if(!V||isMe(p))sfx.kick()}
let goalPopT=0;
function shotsUpdate(dt){for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.t+=dt;const u=Math.min(1,s.t/s.d);s.o.position.copy(s.fr).lerp(s.to,u);s.o.position.y+=Math.sin(u*Math.PI)*s.h*(1-u*.35);s.o.rotation.x+=dt*14;s.o.rotation.z+=dt*6;
 if(u>=1){if(s.mg)s.mg.f=1;if(s.gold)firework(new T.Vector3(s.to.x,8,s.to.z),[0xffd23f,0xff6bd6,0x5ad8ff,0xffffff],40);cheer=Math.min(1.6,cheer+.45);spark(s.to,s.gold?[0xffd23f,0xffffff,0xff9a2a]:[0xffffff,0x7dffb0,0x5ad8ff],s.gold?26:14,0);
  popup(new T.Vector3(s.to.x,s.to.y-2.2,s.to.z),'🎯 إصابة!',s.gold?'#ffd23f':'#ffffff',4.4);if(goalPopT<=0){goalPopT=.4;if(!V||(s.mg&&P.some(q=>q.mg===s.mg&&isMe(q)))){sfx.pop();[1047,1319,1568].forEach((f,i)=>tone(f,.2,.05+i*.07,'triangle',.08))}}s.o.visible=false;shots.splice(i,1)}}}
function rewardMove(p){const r=p.rw,tt=r.t,c=p.c;let a='celebrate';
 const turn=ease(clamp(tt/.25,0,1))*(tt>1.6?1-ease(clamp((tt-1.6)/.4,0,1)):1);c.rotation.y=r.ly*turn;
 if(tt<.34){a='throw';p.kk=tt/.34}else if(tt<.56){a='throw';p.kk=1+(tt-.34)/.22;if(!r.fired){r.fired=1;fire(p)}}else if(tt<.85){a='throw';p.kk=2}
 else{a='celebrate';c.position.y=.4+Math.abs(Math.sin((tt-.85)*7))*.45}
 return a}
function pose(p,a,t){const w=p.i*1.3,k=p.at;let by=0,lean=0,la=0,ra=0,ll=0,rl=0,hz=0,lz=0,rz=0;
 if(a==='run'){const s=Math.sin(k*15);ll=-s*.95;rl=s*.95;la=s*.85;ra=-s*.85;by=Math.abs(Math.cos(k*15))*.14;lean=.28}
 else if(a==='celebrate'){la=ra=-2.7+Math.sin(k*10)*.35;ll=Math.sin(k*10)*.3;rl=-ll;by=Math.abs(Math.sin(k*8))*.3;hz=Math.sin(k*8)*.1}
 else if(a==='cheer'){la=ra=-2.4+Math.sin(k*6)*.25;lz=-.25;rz=.25;by=Math.abs(Math.sin(k*5))*.15}
 else if(a==='jump'){la=ra=-2.5;ll=-.55;rl=.3;lean=.15}
 else if(a==='kick'){const q=p.kk;if(q<1){rl=1.05*q;ll=-.15*q;la=-.6*q;ra=.7*q;lean=-.12*q}else{const u=Math.min(1,q-1);rl=1.05-2.55*ease(u);ll=-.15+.35*u;la=-.6+1.3*u;ra=.7-1.6*u;lean=-.12+.3*u}}
 else if(a==='throw'){const q=p.kk;if(q<1){ra=1.6*q;la=-.5*q;lean=-.12*q}else{const u=Math.min(1,q-1);ra=1.6-3.7*ease(u);la=-.5+.7*u;lean=.22*u}}
 else if(a==='ride'){ll=rl=-1.45;la=ra=-2.5+Math.sin(k*9)*.35;lz=-.3;rz=.3;lean=-.08;by=Math.abs(Math.sin(k*12))*.06}
 else if(a==='climbS'){la=-2.9;ra=-2.6;ll=-.7;rl=-.4;lean=-.18;by=.1}
 else if(a==='climb'){const q=Math.sin(k*7);la=-2.9+q*.45;ra=-2.9-q*.45;ll=-.7-q*.45;rl=-.7+q*.45;lean=-.18;by=.1+Math.abs(q)*.08}
 else if(a==='sad'){lean=.25;la=ra=.15;hz=Math.sin(k*22)*.28*(p.pu||0)}
 else{by=Math.sin(t*2+w)*.04;la=Math.sin(t*1.6+w)*.1;ra=-la;hz=Math.sin(t*1.2+w)*.05}
 p.b.position.y=.74+by;p.b.rotation.x=lean;p.hd.rotation.z=hz;p.arms[0].rotation.x=la;p.arms[1].rotation.x=ra;p.arms[0].rotation.z=lz;p.arms[1].rotation.z=rz;p.legs[0].rotation.x=ll;p.legs[1].rotation.x=rl}
const angDiff=(a,b)=>((a-b+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;

/* ===== سير اللعب ===== */
function rank(){return[...P].sort((a,b)=>b.pts-a.pts)}
function hud(){if(!S)return;const an=Object.keys(S.got||{}).length,pc=P.length?Math.round(an/P.length*100):0;
 $('[data-r]').textContent=`السؤال ${Math.min(S.i+1,bank.length)}/${bank.length}`;$('[data-pc]').textContent=`✅ شارك ${an} من ${P.length} (${pc}%)`;
 $('aside').innerHTML=`<b>🏆 المتصدرون</b><div class="pb"><i style="width:${pc}%"></i></div>`+rank().map((p,i)=>`<div class="r"><span><i class="dot ${P.indexOf(p) in S.got?'on':''}"></i>${i+1}. ${esc2(p.name)}</span><span>${p.ready?'🔥':'🎟️'.repeat(p.st)+'○'.repeat(Math.max(0,3-p.st))} ${p.pts}</span></div>`).join('')}
function begin(){musicStop();window.rcAnsReset&&rcAnsReset();paused=false;$('.set').hidden=$('.end').hidden=true;$('[data-c="pause"]').textContent='⏸️ إيقاف';
 make(names);introT=V?0:3.4;{const ti=document.createElement('div');ti.className='gsti';ti.innerHTML='<b>⚔️ أصداء الأفق</b><span>أربع مغامرات: سراديب، جروف جليدية، وحوش، وقلب السديم! أجب سؤالك لتكمل، وأول من يهزم زيروكس يفوز 🏆</span>';hudEl.appendChild(ti);setTimeout(()=>ti.remove(),3300)}S={i:0,r:Math.random(),deck:mix(bank),over:false,ph:0,bt:0,bd:BON,bid:0,run:[],w:0,got:{},nb:0};sfx.whistle();ask()}
function ask(){const item=S.deck[S.i];Object.assign(S,{item,opts:mix([item.a,...item.w]),left:SEC,ph:0,shown:false,got:{},first:false,sel:null,w:0,run:[]});
 RC3D.ask(S,SEC,P.map(p=>({name:p.name})),'أصداء الأفق');S.tot=S.left;const h=document.getElementById('rc3dh');if(h){h.style.top='auto';h.style.bottom='2px'}card();hud()}
function card(){const c=$('.card');if(!S)return;c.hidden=S.ph===2;const wait=P.filter(p=>!(P.indexOf(p) in S.got));if(S.ph===0&&wait.length===1)S.sel=P.indexOf(wait[0]);
 const C=['#1e88e5','#f08a1c','#8b3fc4','#d63a5a'];
 if(S.ph===0&&S._cq!==S.qid){S._cq=S.qid;c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');clearTimeout(S._pt);S._pt=setTimeout(()=>c.classList.remove('pop'),900)}
 c.innerHTML=`${S.ph===0?'<div class="tb"><i></i></div>':''}<h3><span data-t></span> ${esc2(S.item.q)}</h3>${S.item.img&&/^https?:/.test(S.item.img)?`<img class="qimg" src="${esc2(S.item.img)}" alt="">`:''}<div class="os">${S.opts.map((o,k)=>`<button data-k="${k}" style="background-color:${C[k]}" class="${S.shown?(o===S.item.a?'ok':'no'):''}">${S.shown&&o===S.item.a?'✓ ':''}${esc2(o)}</button>`).join('')}</div>`
 +(S.shown?(S.run&&S.run.length?`<div style="margin-top:6px;color:#9a5a00">🔥 جولة المكافأة الكبرى: ${S.run.map(i=>esc2(P[i].name)).join('، ')}</div>`:''):`<div class="who">${P.map((p,i)=>`<button data-p="${i}" class="${S.sel===i?'on':''}">${i in S.got?'✔ ':''}${esc2(p.name)}</button>`).join('')}</div>`);tm()}
function tm(){const t=$('[data-t]');if(t)t.textContent=S.ph===0?'⏱️'+Math.ceil(Math.max(0,S.left)):'';const b=$('.card .tb i');if(b){const f=S.ph===0?clamp(S.left/(S.tot||SEC),0,1):0;b.style.width=(f*100).toFixed(1)+'%';b.parentNode.classList.toggle('low',S.ph===0&&S.left<=5)}}
function toast(h){const d=document.createElement('div');d.textContent=h;d.style.cssText='position:absolute;top:6px;inset-inline:0;margin:auto;width:max-content;max-width:90%;background:#ffd23f;border-radius:99px;padding:1px 14px;z-index:7';$('.st').appendChild(d);setTimeout(()=>d.remove(),1400)}
function answer(i,k){const p=P[i];if(!S||S.ph!==0||S.over||paused||!p||i in S.got)return null;const ok=S.opts[k]===S.item.a,first=ok&&!S.first;if(first){S.first=true;S.firstI=i}
 S.got[i]={ok,k};p.ans=1;window.rcAns&&rcAns(p,S.item,S.opts[k]);
 if(ok){const g=first?15:10;p.pts+=g;p.n++;p.st=Math.min(3,p.st+1);if(p.st>=3)p.ready=true;reward(p,g)}else{p.miss++;p.st=0;p.ready=false;pulse(p)}
 hud();S.sel=null;if(Object.keys(S.got).length===P.length)reveal();else card();return ok}
function reveal(){if(!S||S.ph!==0||S.over)return;S.ph=1;S.shown=true;S.w=0;
 P.forEach((p,i)=>{if(!(i in S.got)){p.miss++;p.st=0;p.ready=false;pulse(p)}});S.run=P.map((p,i)=>p.ready?i:-1).filter(i=>i>=0);
 RC3D.rev(S);if(S.run.length)tone(880,.2,0,'triangle',.1);hud();card()}
function afterReveal(){if(!S||S.over)return;S.run&&S.run.length?startBonus():goNext()}
function goNext(){if(!S||S.over)return;if(S.i+1>=bank.length){win();return}S.i++;ask()}
function next(){if(!S||S.over)return;if(S.ph===0)reveal();else if(S.ph===1)afterReveal();else if(S.ph===2){endBonus();goNext()}else goNext()}
function winners(){const r=rank();return r[0]&&r[0].pts>0?r.filter(p=>p.pts===r[0].pts).map(p=>p.name):[]}
function win(){if(!S||S.over)return;try{musicStop();stopRead()}catch(e){}if(S.ph===2)endBonus();S.over=S.shown=true;S.ph=4;RC3D.fin();window.rcRec&&rcRec(P);try{RCW.win()}catch(e){}sfx.win();cheer=1.6;const r=rank(),w=winners(),e=$('.end'),an=P.filter(p=>p.ans).length;
 P.forEach(p=>spark(p.home,[0xffe45c,0x5ad8ff,0xff6bd6,0x8dffb0],14));[[-14,14,-6],[14,16,-4],[0,18,-12],[-6,12,8],[8,13,6]].forEach((q,k)=>setTimeout(()=>{if(!closed)firework(new T.Vector3(q[0],q[1]+EL(LEN),q[2]+LEN),[[0xffd23f,0xff6bd6],[0x5ad8ff,0xffffff],[0x7dff9a,0xffd23f]][k%3],46)},k*380));
 e.hidden=false;e.innerHTML=`${window.RCW?RCW.h(w):''}<h2>🏆 ${w.length?(w.length>1?'الفائزون: ':'الفائز: ')+esc2(w.join(' و ')):'مغامرة رائعة للجميع'}</h2><div>🧗 شارك ${an} من ${P.length} (${P.length?Math.round(an/P.length*100):0}%) — إجابات صحيحة: ${P.reduce((s,p)=>s+p.n,0)}</div><div class="tags">${r.map((p,i)=>`<span>${i+1}. ${p.fin?'🏁':''}${esc2(p.name)} — ${p.pts} (${Math.round((p.d||0)/LEN*100)}%)</span>`).join('')}</div><div><button data-c="again">🔁 إعادة</button> <button data-c="close">✖ إغلاق</button></div>`;hud()}
let endT=0,introT=0;
const setBon=v=>{BON=clamp(Math.round(+v||5),3,30);el.querySelectorAll('[data-bon],[data-bon2]').forEach(x=>x.value=BON)};
el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,c=d.c;
 if(d.b!==undefined&&b.closest('.ctl')){setBon(BON+(+d.b))}
 else if(d.p!==undefined){if(S){S.sel=+d.p;card()}}
 else if(d.k!==undefined){if(!S)return;if(S.sel===null)toast('👆 اختر اسم الطالب أولًا');else answer(S.sel,+d.k)}
 else if(c==='pause'){paused=!paused;b.textContent=paused?'▶️ استئناف':'⏸️ إيقاف'}
 else if(c==='next')next();else if(c==='again'){if(S)begin()}
 else if(c==='mute'){muted=!muted;try{RC3D.quiet=muted}catch(x){}b.textContent=muted?'🔇':'🔊';if(muted){try{ac&&ac.suspend()}catch(x){}try{stopSay()}catch(x){}}else{try{ac&&ac.resume()}catch(x){}}}
 else if(c==='end'){if(!S||S.over)return;if(Date.now()-endT>3000){endT=Date.now();b.textContent='⚠️ اضغط للتأكيد';setTimeout(()=>b.textContent='🏁 إنهاء الجولة',3000)}else{b.textContent='🏁 إنهاء الجولة';win()}}
 else if(c==='go'){names=[...new Set($('textarea').value.split('\n').map(x=>x.trim()).filter(Boolean))].slice(0,MAXP);if(names.length<2){alert('اكتب اسمين على الأقل');return}if(!bank.length){alert('لا توجد أسئلة');return}setBon($('[data-bon2]').value);$('.set').hidden=true;begin()}
 else if(c==='close')close()};
el.addEventListener('change',e=>{if(e.target.matches('[data-bon],[data-bon2]'))setBon(e.target.value)});
RC3D.gh=(nm,k,qid)=>{if(qid==='fx')return steerMsg(nm,+k);if(typeof qid==='string'&&qid.slice(0,2)==='oq')return ownAns(nm,k,qid);if(typeof qid==='string'&&qid.slice(0,2)==='bn')return bnRep(nm,k,qid);if(!S||S.ph!==0||S.over||paused||qid!==S.qid||!(k>=0&&k<S.opts.length))return null;const i=P.findIndex(p=>p.name===nm);return i<0?null:answer(i,k)};

/* ===== الكاميرا ===== */
function ovFit(){const key=W+'|'+H+'|'+P.length+'|'+top;if(key===ovKey||!W||!H||!P.length)return;ovKey=key;cam.fov=42;cam.updateProjectionMatrix();
 const pts=[];P.forEach(p=>{const h=p.home;[-1.5,1.5].forEach(dx=>pts.push(new T.Vector3(h.x+dx,0,h.z),new T.Vector3(h.x+dx,5,h.z)))});
 const c=new T.Box3().setFromPoints(pts).getCenter(new T.Vector3());c.y=1.5;const dir=new T.Vector3(0,.82,1).normalize(),v=new T.Vector3();
 for(let d=10;d<420;d*=1.03){cam.position.copy(c).addScaledVector(dir,d);cam.lookAt(c);cam.updateMatrixWorld();if(pts.every(q=>{v.copy(q).project(cam);return Math.abs(v.x)<.93&&Math.abs(v.y)<.88&&v.z<1}))break}
 ovP.copy(cam.position);ovL.copy(c)}
function cameraUpdate(dt,t){const me=V&&P.find(isMe);
 if(me&&me.home){const h=me.home,o=tmpV.set(h.x,0,h.z).normalize(),asp=(W/H)||1,d=clamp(12/Math.min(1,asp*1.4),12,20);ovP.set(h.x+o.x*d,h.y+d*.78,h.z+o.z*d);ovL.set(h.x*.62,1.2,h.z*.62)}else ovFit();
 cam.position.copy(ovP);if(!V){cam.position.x+=Math.sin(t*.15)*1.4;cam.position.y+=Math.sin(t*.21)*.4}
 if(introT>0){introT=Math.max(0,introT-dt);const u=ease(1-introT/3.4),a=-1.9*(1-u);tmpW.set(Math.sin(a)*95,70-20*u,Math.cos(a)*95);cam.position.lerp(tmpW,1-u);tmpV.set(0,0,0).lerp(ovL,u);cam.lookAt(tmpV)}else cam.lookAt(ovL)}

/* ===== الحلقة الرئيسية ===== */
function hudUpdate(){const sb=hudEl.children[0],bn=hudEl.children[1],mg=hudEl.children[2],run=S&&S.ph===2&&BN;
 const me=V&&P.find(isMe);
 if(me){sb.hidden=false;const s=me.ready?3:me.st;const t=`🎟️ ${s}/3${s>=3&&!run?' — المكافأة بعد السؤال!':''}`;if(sb.textContent!==t)sb.textContent=t}else sb.hidden=true;
 if(run){const rs=(S.run||[]).map(i=>P[i]).filter(Boolean),left=Math.max(0,Math.ceil(S.bd-S.bt));
  const t=`🎢 قطار المكافأة: ركوب وتصويب ⏱️ ${left} — ${rs.slice(0,4).map(p=>p.name).join('، ')}${rs.length>4?' +'+(rs.length-4):''}`;bn.hidden=false;if(bn.textContent!==t)bn.textContent=t}
 else bn.hidden=true;
 if(msgT>0)msgT-=.016,mg.hidden=false;else mg.hidden=true}
function msgMe(t){const mg=hudEl.children[2];mg.textContent=t;msgT=2.4}
function loop(now){raf=requestAnimationFrame(loop);let dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;const t=now/1000;size();
 const run=V?!(S&&S.pz):!paused;if(!run)dt=0;
 if(S&&!S.over&&!paused&&!V){
  if(S.ph===0){S.left-=dt;tm();if(S.left<=0)reveal()}
  else if(S.ph===1){if((S.w+=dt)>=3)afterReveal()}
  else if(S.ph===2){S.bt+=dt;if(S.bt>=S.bd+3.6)endBonus()}
  else if(S.ph===3){if((S.w+=dt)>=1.2)goNext()}}
 else if(V&&S&&S.ph===2&&run)S.bt+=dt;
 const inB=S&&S.ph===2&&BN;goalPopT-=dt;
 if(AR){/* إن تأخر جهاز الطالب عن وقت المعلم نُسرّع المحاكاة بخطوات صغيرة حتى تصل نتيجته في وقتها */let n=1;if(V&&S&&S.ph===2&&dt>0){const beh=(S.bt||0)-AR.clock;if(beh>.25)n=Math.min(8,1+Math.floor(beh/.05))}for(let k=0;k<n&&AR;k++)arenaFrame(dt,t);if(AR)R.render(asc,acam);return}
 /* الجمهور والملعب */
 cheer=Math.max(inB?.6:.15,cheer-dt*.35);
 crowds.forEach((c,i)=>{c.row.position.y=c.y+Math.max(0,Math.sin(t*(6+cheer*3)+c.ph))*.18*cheer});
 parkUpdate(dt,t);
 {const k=S?rank().slice(0,3).map(p=>p.name+p.pts).join('|')+S.i:'';if(k!==scrK){scrK=k;drawScr()}}
 if(!V&&!paused&&!muted&&S&&!S.over&&(tickT-=dt)<=0){tickT=1.3;sfx.tick()}
 /* اللاعبون */
 P.forEach((p,i)=>{const c=p.c;p.at+=dt;let a='idle';
  if(p.rw){p.rw.t+=dt;if(p.rw.t>=p.rw.d){p.rw=null;c.rotation.y=0}}
  if(p.mg&&p.mg.g.visible){const mg=p.mg;if(!p.rw){mg.g.visible=false}else{const tt=p.rw.t,dd=p.rw.d,up=ease(clamp(tt/.3,0,1))*(tt>dd-.35?1-ease(clamp((tt-(dd-.35))/.35,0,1)):1);mg.g.scale.set(1,Math.max(.01,up),1);if(mg.f>0){mg.f=Math.max(0,mg.f-dt*1.5);mg.back.position.z=-mg.d-Math.sin(mg.f*Math.PI)*.4;mg.gm.opacity=mg.f*.65}}}
  if(p.pu>0)p.pu=Math.max(0,p.pu-dt*1.1);
  if(p.inRun&&inB){c.position.set(0,.4,0);c.rotation.y=0;a='cheer';if(p.beam)p.beam.rotation.y+=dt}
  else if(p.rw){c.position.set(0,.4,0);a=rewardMove(p)}
  else{c.position.set(0,.4,0);c.rotation.y=0;a=p.runA||(S&&S.over?'celebrate':p.pu>0?'sad':'idle')}
  pose(p,a,t);
  {const lv=p.ready?2:p.st>=2?1:0;if(lv&&!(p.inRun&&inB)){if(!p.aura){p.aura=mesh(geo('aura',()=>new T.CylinderGeometry(1.8,1.6,2.4,32,1,true)),auraM(0xff7a1a),0,1.62,0,p.base)}p.aura.visible=true;p.aura.material=auraM(lv===2?0xffc21a:0xff6a1a);p.aura.rotation.y+=dt*(lv===2?2.4:1.4);p.aura.scale.set(1,1+Math.sin(t*9+i)*.1+(lv===2?.25:0),1)}else if(p.aura)p.aura.visible=false}
  p.orbs.forEach((o,k)=>{const on=(p.ready||p.st>k);o.material=on?orbOn:orbOff;o.scale.setScalar(on?1.2+Math.sin(t*6+k)*.15:1);o.rotation.y+=on?dt*3:0});
  if(p.pu>0){if(!p.bub)p.bub=mesh(sph(1.9,20,14),GL(0xff6b6b,.22),0,1.9,0,p.g);p.bub.visible=true;const u=p.pu;p.bub.scale.setScalar((.55+.6*(1-u))*(u<.2?u/.2:1)+.01)}else if(p.bub)p.bub.visible=false;
  if(p.you){p.you.position.y=5.5+Math.abs(Math.sin(t*4))*.2;p.ring.scale.setScalar(1+Math.sin(t*5)*.08)}});
 shotsUpdate(dt);
 parts=parts.filter(q=>{q.t-=dt;q.v.y-=9*dt;q.o.position.addScaledVector(q.v,dt);q.o.scale.setScalar(Math.max(.01,q.t/q.t0));q.o.rotation.x+=dt*5;if(q.t>0)return true;sc.remove(q.o);return false});
 pops=pops.filter(q=>{q.t-=dt;q.s.position.y+=dt*2.2;q.s.material.opacity=Math.min(1,q.t*2);{const f=clamp(q.s.position.distanceTo(cam.position)/26,.32,1.25);q.s.scale.set(q.bx*f,q.by*f,1)}if(q.t>0)return true;sc.remove(q.s);q.s.material.dispose();return false});
 cameraUpdate(dt,t);hudUpdate();R.render(sc,cam)}
function size(){let w,h;top=0;
 if(V){const q=document.querySelector('#q3d #q3t+div'),a=document.querySelector('#q3d #q3t+div+div'),y=el.getBoundingClientRect().top;w=el.clientWidth;h=el.clientHeight;
  if(!(S&&S.ph===2)&&q&&a){top=Math.max(0,Math.round(q.getBoundingClientRect().bottom-y)+4);h=Math.max(120,Math.min(el.clientHeight-top,Math.round(a.getBoundingClientRect().top-y)-6-top))}}
 else{const s=$('.st');w=s.clientWidth;h=s.clientHeight}
 if(!w||!h)return;const cv=R.domElement;cv.style.top=top+'px';if(V)el.style.setProperty('--bt',top+'px');if(w===W&&h===H)return;W=w;H=h;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();acam.aspect=w/h;acam.updateProjectionMatrix();ovKey=''}
let closed=false;
function close(){if(closed)return;closed=true;try{steerFree()}catch(e){}musicStop();stopRead();if(RC3D.__oqo){RC3D.show=RC3D.__oqo;RC3D.__oqo=null}RC3D.off();cancelAnimationFrame(raf);clear();
 const seen=new Set(),fr=o=>{if(o&&o.dispose&&!seen.has(o)){seen.add(o);o.dispose()}};
 [sc,asc].forEach(s=>s.traverse(o=>{fr(o.geometry);[].concat(o.material||[]).forEach(m=>{if(m){fr(m.map);fr(m)}})}));
 Object.values(G).forEach(fr);Object.values(M).forEach(m=>{fr(m.map);fr(m)});Object.values(PT).forEach(fr);TEX.forEach(fr);[sc.background,asc.background].forEach(fr);
 R.dispose();try{R.forceContextLoss()}catch(e){}try{ac&&ac.close()}catch(e){}ac=null;el.remove();document.body.classList.remove('advon')}
raf=requestAnimationFrame(loop);RC3D.timer(el,SEC,v=>SEC=v);

/* ===== سباق العقبات بإيقاع كل طالب: يركض BON ثوانٍ ← سؤاله الخاص ← صح = يكمل، خطأ = سؤال آخر وهو واقف ===== */
let AR=null;
/* ===== أصوات التشويق: موسيقى سباق مولَّدة + عدّ تنازلي + قراءة الأسئلة صوتيًا ===== */
let MU=null,NB=null;
function nbuf(A){if(NB)return NB;const n=A.sampleRate*.25|0,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NB=b}
function mnote(f,t,d,type,v,dest,f2){const A=ac;try{const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.02)}catch(e){}}
function mhat(t,v,dest){const A=ac;try{const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=nbuf(A);f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+.05);s.connect(f);f.connect(g);g.connect(dest);s.start(t);s.stop(t+.06)}catch(e){}}
const CH=[[65.41,[261.6,311.1,392]],[51.91,[207.7,261.6,311.1]],[58.27,[233.1,293.7,349.2]],[49,[196,246.9,293.7]]];
function musicStart(){if(MU||muted)return;const A=actx();if(!A)return;const g=A.createGain();g.gain.setValueAtTime(0,A.currentTime);g.gain.linearRampToValueAtTime(.5,A.currentTime+1.2);g.connect(A.destination);MU={g,t:A.currentTime+.1,step:0,bpm:132,iv:setInterval(musicTick,50)}}
function musicTick(){const A=ac;if(!MU)return;if(muted||!A||closed){musicStop();return}const sp=60/MU.bpm/4;
 while(MU.t<A.currentTime+.3){const s=MU.step,t=MU.t,c=CH[Math.floor(s/16)%4],o=MU.g;
  if(s%4===0)mnote(150,t,.18,'sine',.5,o,45);if(s%8===4)mhat(t,.25,o);
  if(s%2===0)mnote(c[0]*(s%4===2?2:1),t,sp*1.8,'square',.06,o);
  mhat(t,s%2?.05:.09,o);
  const ar=c[1][(s*(s%8<4?1:2))%3]*(s%16>=12?2:1);mnote(ar,t,sp*.9,'triangle',.05,o);
  if(s%32===28)mnote(c[1][2]*2,t,sp*3,'triangle',.06,o);
  MU.t+=sp;MU.step++}}
function musicStop(){const m=MU;MU=null;if(!m)return;clearInterval(m.iv);try{m.g.gain.setTargetAtTime(0,ac.currentTime,.25);setTimeout(()=>{try{m.g.disconnect()}catch(e){}},1200)}catch(e){}}
function musicDuck(on){if(MU&&ac)try{MU.g.gain.setTargetAtTime(on?.15:.5,ac.currentTime,.2)}catch(e){}}
const sfx2={cd:n=>{tone(n?520:1046,n?.18:.5,0,'square',.08);if(!n){tone(1318,.4,.08,'square',.06);noise(.6,600,3000,.06)}},
 boing:()=>{tone(180,.25,0,'sine',.14,520);tone(90,.2,0,'triangle',.08,60)},
 whoosh:()=>{noise(.5,400,4000,.12);tone(600,.35,0,'sawtooth',.03,1600)},
 jump:()=>tone(300,.18,0,'square',.05,720),
 cheer:()=>{noise(1.8,500,1400,.14,'bandpass');noise(1.2,1500,2500,.06,'bandpass',.3);[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,.1+i*.09,'triangle',.09))},
 right:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.16,i*.06,'square',.06));noise(.4,800,4000,.05)},
 wrong:()=>{tone(220,.35,0,'sawtooth',.08,140);tone(207,.35,.05,'square',.05,130)},
 tense:n=>tone(n<=3?1320:990,.07,0,'square',.05),
 newq:()=>{tone(784,.12,0,'triangle',.08);tone(1175,.2,.1,'triangle',.08)}};
let VC='girl';const vcNow=()=>{try{const v=document.querySelector('#vc');return v&&v.value||VC}catch(e){return VC}};
function readQ(txt,opts,vc){if(muted||vc==='off')return;try{sayList([txt,...opts.map((x,k)=>COL_RACE[k]+'، '+x)],vc||'girl')}catch(e){}}
function stopRead(){try{stopSay()}catch(e){}}

const asc=new T.Scene(),acam=new T.PerspectiveCamera(50,1,.5,10),aps=[];function arenaFrame(){}
const FIN_B=[50,40,30],XL=TW/2-1.3,RSPD=9,ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر'];
const ordName=n=>n<=10?ORD[n-1]:('رقم '+n);
function layout(){const n=P.length,cols=Math.min(12,n);P.forEach((p,i)=>{const c=i%cols,r=Math.floor(i/cols);const lx0=(c-(cols-1)/2)*Math.min(2.6,(TW-4)/Math.max(1,cols-1));
 p.lz=-r*1.8-1.5;['d','dl','stb','bst','jy','vy','ctlT','dS','spdS','qT','wait'].forEach(k=>{if(!Number.isFinite(p[k]))p[k]=0});if(!Number.isFinite(p.lx))p.lx=lx0;if(!Number.isFinite(p.tlx))p.tlx=p.lx;if(!Number.isFinite(p.lxL))p.lxL=p.lx;p.sk=.55+((i*37)%10)/25;p.oi=p.oi||0;p.dec=p.dec||{};p.yaw=0;
 if(n>14&&p.lab){p.lab.scale.set(2.2,.83,1);p.lab.position.y=3.5}
 if(p.base){p.base.children.forEach(ch=>{ch.visible=p.orbs.includes(ch)||ch===p.ring});p.orbs.forEach((o,k)=>o.position.set((k-1)*.38,.18,-.9))}
 if(!p.axe){p.axe=1;{const a=p.arms[1],bl=mesh(bx(.09,.07,1.25),new T.MeshStandardMaterial({color:0x99f6e4,emissive:0x14b8a6,emissiveIntensity:.9,roughness:.15,metalness:.6}),0,-.6,.75,a);mesh(bx(.36,.08,.1),GOLD,0,-.6,.12,a)}{const a=p.arms[0],sh=mesh(cy(.42,.42,.08,16),S2(0xc8d0dc,{metalness:.8,roughness:.25}),-.12,-.45,.15,a);sh.rotation.z=Math.PI/2;mesh(cy(.18,.18,.1,12),TURQ,-.17,-.45,.15,a).rotation.z=Math.PI/2}}p.g.rotation.y=0;p.g.position.set(p.lx,EL(p.lz+p.d),p.lz+p.d);p.home=new T.Vector3(p.lx,.4+EL(p.lz+p.d),p.lz+p.d)});ovKey=''}
function reward(p,g){p.rw={t:0,d:1.1,g,ly:0,fired:1};spark(p.home,[0xffe45c,0x5ad8ff,0xff6bd6],g>10?26:16);popup(p.home,'+'+g,g>10?'#ffd23f':'#8dffb0');if(g>10)popup(new T.Vector3(p.home.x,p.home.y+1.1,p.home.z),'⚡ سريع','#ff9ad5',3.2);p.stop=0;if(!V||isMe(p))sfx.ok(g)}
function pulse(p){p.pu=1;p.stop=1;if(!V)sfx.miss()}
function rewardMove(p){return p.runA||'celebrate'}
function afterReveal(){}function goNext(){}function reveal(){}function startBonus(){}function initBonus(){BN={t:0};const rn=S&&S.run||[];P.forEach((p,i)=>{p.inRun=rn.indexOf(i)>=0});if(V&&P.some((p,i)=>isMe(p)&&rn.indexOf(i)>=0)){try{steerSetup()}catch(e){}}}function cleanBonus(){BN=null;P.forEach(p=>{p.inRun=false});try{steerFree()}catch(e){}}function endBonus(){}function bnRep(){return null}
/* الترتيب: من وصل أولاً، ثم الأبعد مسافة */
function rank(){return[...P].sort((a,b)=>((a.fin||999)-(b.fin||999))||(b.d-a.d)||(b.pts-a.pts))}
function winners(){const f=P.filter(p=>p.fin===1);if(f.length)return f.map(p=>p.name);const m=Math.max(0,...P.map(p=>p.d));return m>0?P.filter(p=>Math.abs(p.d-m)<.01).map(p=>p.name):[]}
function begin(){window.rcAnsReset&&rcAnsReset();paused=false;$('.set').hidden=$('.end').hidden=true;$('[data-c="pause"]').textContent='⏸️ إيقاف';make(names);introT=V?0:3.4;
 {const ti=document.createElement('div');ti.className='gsti';ti.innerHTML='<b>⚔️ أصداء الأفق</b><span>أربع مغامرات: سراديب، جروف جليدية، وحوش، وقلب السديم! أجب سؤالك لتكمل، وأول من يهزم زيروكس يفوز 🏆</span>';hudEl.appendChild(ti);setTimeout(()=>ti.remove(),3300)}
 S={i:0,r:Math.random(),over:false,ph:5,bt:0,bd:BON,bid:0,run:[],w:0,got:{},nb:0,seq:0,fc:0,t0:3.6,sel:null,item:{q:''},opts:[],endT:0};
 P.forEach(p=>{p.deck=mix(bank.map((_,k)=>k));p.qi=0;p.q=null;p.dl=BON;p.wait=0;p.res=null;p.fin=0;p.stop=0});sfx.whistle();hud();card()}
function giveQ(p){if(!bank.length)return;if(p.qi>=p.deck.length){p.deck=mix(bank.map((_,k)=>k));p.qi=0}const it=bank[p.deck[p.qi++]];p.q={it,opts:mix([it.a,...it.w]),id:++S.seq};p.qT=0;p.stop=1;if(S.sel==null)S.sel=P.indexOf(p);card()}
/* إجابة طالب على سؤاله الخاص (من جهازه أو باختيار المعلم) */
function answer(i,k){const p=P[i];if(!S||S.over||paused||!p||!p.q)return null;const ok=k>=0&&p.q.opts[k]===p.q.it.a;window.rcAns&&rcAns(p,p.q.it,k>=0?p.q.opts[k]:'');p.ans=1;
 if(ok){const g=p.qT<=SEC*.35?15:10;p.pts+=g;p.n++;p.st=Math.min(3,p.st+1);p.res=[1,p.q.id,g];p.q=null;reward(p,g);p.dl=BON;p.stop=0}
 else{p.miss++;p.st=0;p.res=[2,p.q.id,0];p.q=null;p.wait=3.3;pulse(p);p.dl=0}
 if(S.sel===i)S.sel=null;hud();card();return ok}
function next(){if(S&&S.sel!=null&&P[S.sel]&&P[S.sel].q)answer(S.sel,-1)}
function tm(){const t=$('[data-t]');const p=S&&S.sel!=null?P[S.sel]:null;if(t)t.textContent=p&&p.q?'⏱️'+Math.ceil(Math.max(0,SEC-p.qT)):''}
/* بطاقة المعلم: من ينتظر سؤالاً، وسؤال الطالب المختار (وضع الفصل) */
function card(){const c=$('.card');if(!S||V)return;c.hidden=false;const wait=P.map((p,i)=>[p,i]).filter(([p])=>p.q);if(S.sel!=null&&!(P[S.sel]&&P[S.sel].q))S.sel=wait.length?wait[0][1]:null;
 const p=S.sel!=null?P[S.sel]:null,C=['#1e88e5','#f08a1c','#8b3fc4','#d63a5a'];
 if(p&&S.spk!==p.q.id){S.spk=p.q.id;readQ(p.q.it.q,p.q.opts,vcNow())}
 c.innerHTML=(p?`<h3><span data-t></span> ${esc2(p.name)}: ${esc2(p.q.it.q)}</h3><div class="os">${p.q.opts.map((o,k)=>`<button data-k="${k}" style="background-color:${C[k]}">${k+1}. ${esc2(o)}</button>`).join('')}</div>`:`<h3>⚔️ المغامرة جارية — كل طالب يجيب على أسئلته من جهازه</h3>`)
 +`<div class="who">${P.map((q,i)=>`<button data-p="${i}" class="${S.sel===i?'on':''}">${q.fin?'🏁 ':q.q?'❓ ':'🧗 '}${esc2(q.name)}</button>`).join('')}</div>`;tm()}
function hud(){if(!S)return;const fc=P.filter(p=>p.fin).length,cr=P.reduce((s,p)=>s+p.n,0);$('[data-r]').textContent=`🏁 وصل ${fc} من ${P.length}`;$('[data-pc]').textContent=`✅ إجابات صحيحة: ${cr}`;
 $('aside').innerHTML=`<b>🏆 الترتيب</b><div class="pb"><i style="width:${P.length?Math.round(fc/P.length*100):0}%"></i></div>`+rank().map((p,i)=>`<div class="r"><span><i class="dot ${p.q?'':'on'}"></i>${i+1}. ${p.fin?'🏁':''}${esc2(p.name)}</span><span>${p.fin?ordName(p.fin):Math.round(p.d/LEN*100)+'%'} · ${p.pts}</span></div>`).join('')}
function flare(){if(!FLAG.vx||FLAG.dead)return;FLAG.dead=1;const b=new T.Vector3(0,EL(LEN+12)+3.5,LEN+17);[0,1,2,3,4,5].forEach(k=>setTimeout(()=>{if(closed)return;firework(new T.Vector3(b.x+(k-2.5)*3,b.y+4+k*1.5,b.z),[[0x2dd4bf,0xffffff],[0xf59e0b,0xfde68a],[0x60a5fa,0xffffff]][k%3],46);try{tone(220+k*80,.25,0,'triangle',.07)}catch(e){}},k*280));if(FLAG.ch)FLAG.ch.visible=false;popup(b,'💥 هُزم زيروكس!','#fde68a',4.2)}
function zoneBanner(zn){const d=document.createElement('div');d.className='rcov';d.style.cssText='position:absolute;inset-inline:0;top:18%;margin:auto;width:max-content;max-width:92%;z-index:9;pointer-events:none;text-align:center;font:900 clamp(1.3rem,6vw,2.4rem) Tajawal,sans-serif;color:#fff;background:linear-gradient(#1e1033e6,#0b0618e6);border:3px solid '+['#2dd4bf','#93c5fd','#c084fc','#fde68a'][zn]+';border-radius:20px;padding:8px 20px;box-shadow:0 0 30px '+['#14b8a6','#60a5fa','#a855f7','#f59e0b'][zn];d.innerHTML=ZNAME[zn]+'<div style="font-size:.55em;opacity:.9;margin-top:4px">'+['اقرأ الرموز وتفادَ الفخاخ والتروس','تسلّق الجدران الجليدية بالسلالم','اهزم وحوش الظل بالدرع والسيف','واجه زيروكس بإرشاد الإمبراطورة سيرينا'][zn]+'</div>';el.appendChild(d);try{[392,523,659].forEach((f,k)=>tone(f,.2,k*.12,'triangle',.07))}catch(e){}setTimeout(()=>d.remove(),2600)}
function annFinish(p){const b=document.createElement('div');b.style.cssText='position:absolute;inset-inline:0;top:30%;margin:auto;width:max-content;max-width:92%;z-index:9;text-align:center;background:linear-gradient(#ffe27a,#ffb300);color:#5a2a00;border:5px solid #fff;border-radius:26px;padding:10px 26px;font:900 clamp(1.2rem,3.6vw,2.2rem) Tajawal,sans-serif;box-shadow:0 10px 30px #0007;animation:gsp .5s 4 alternate';
 b.textContent='⚔️🏆 '+p.name+' هزم زيروكس — المركز '+ordName(p.fin)+'!';$('.st').appendChild(b);setTimeout(()=>b.remove(),2600)}
/* رسائل الطالب: التوجيه + الإجابة */
function steerMsg(nm,k){const p=P.find(x=>x.name===nm);if(!p||!Number.isFinite(k))return null;p.tlx=clamp(Math.floor(k/2)/10-18,-XL,XL);if(k&1)p.jq=1;p.ctlT=performance.now();return null}
function ownAns(nm,k,qid){const i=P.findIndex(x=>x.name===nm),p=P[i];if(!p||!p.q||qid!=='oq'+p.q.id)return null;answer(i,+k);return null}
function trackUpdate(dt,t){if(!S||!P.length)return;const now=performance.now(),live=!(V?S.pz:paused)&&!S.over;
 if(!V&&live){if(S.t0>0){S.t0-=dt;const c=Math.max(0,Math.ceil(S.t0-.6));if(c!==S.cdL){S.cdL=c;if(c<=3){sfx2.cd(c);if(!c)musicStart()}}}else if(!MU&&!muted)musicStart();if(S.endT>0&&(S.endT-=dt)<=0)win();
  if(MU){const lead=Math.max(0,...P.map(p=>p.d))/LEN;MU.bpm=lead>.8?156:lead>.5?144:132}}
 const go0=!V?S.t0<=0:true;
 P.forEach((p,i)=>{if(!p.g)return;const me=V&&isMe(p),z0=p.lz+p.d;
  if(!V){/* جهاز المعلم: الحَكَم لكل طالب */
   if(live&&go0&&!p.fin){if(p.q){p.qT+=dt;if(p.qT>=SEC)answer(i,-1)}else if(p.dl<=0){if(p.wait>0)p.wait-=dt;else giveQ(p)}}
   const ctl=now-(p.ctlT||0)<1500;
   if(ctl)p.lx+=(p.tlx-p.lx)*Math.min(1,dt*10);
   else if(p.dl>0){let tg=p.lx;for(let k=p.oi;k<OBS.length;k++){const o=OBS[k],dz=o.z-z0;if(dz<0)continue;if(dz>8)break;if(p.dec[k]===undefined)p.dec[k]=Math.random()<p.sk;const sm=p.dec[k];
     if(o.k==='d'&&sm&&Math.abs(p.lx-o.x)<1.9)tg=clamp(o.x+(p.lx>=o.x?2.8:-2.8),-XL,XL);
     else if(o.k==='w'){let b=o.gaps[0];o.gaps.forEach(g=>{if(Math.abs(g-p.lx)<Math.abs(b-p.lx))b=g});if(sm)tg=b}
     else if(o.k==='g'&&sm&&Math.abs(o.x-p.lx)<5)tg=o.x;
     if(o.k==='s'&&dz<1.6&&p.jy<=0&&p.dec['j'+k]===undefined){p.dec['j'+k]=1;if(sm)p.jq=1}break}
    p.lx+=clamp(tg-p.lx,-8*dt,8*dt)}
   if(p.jq&&p.jy<=0){p.vy=8.6;p.jq=0}p.jy+=p.vy*dt;p.vy-=24*dt;if(p.jy<=0){p.jy=0;p.vy=0}
   if(live&&go0&&p.dl>0&&!p.fin){p.dl=Math.max(0,p.dl-dt);if(p.stb>0)p.stb-=dt;else p.d=Math.min(LEN,p.d+RSPD*(p.bst>0?1.6:1)*WF(p.lz+p.d)*dt);p.bst=Math.max(0,p.bst-dt);
    const z1=p.lz+p.d;while(p.oi<OBS.length&&OBS[p.oi].z<=z1){const o=OBS[p.oi++];if(o.z<=z0-1e-6)continue;
     const bump=()=>{p.stb=.9;popup(p.home,'💫','#ffffff',2.2);sfx2.boing()};
     if(o.k==='d'&&Math.abs(p.lx-o.x)<1.45&&p.jy<.7)bump();
     else if(o.k==='s'&&p.jy<.9)bump();
     else if(o.k==='w'&&p.jy<1.1&&!o.gaps.some(g=>Math.abs(g-p.lx)<1.5))bump();
     else if(o.k==='g'&&Math.abs(p.lx-o.x)<1.8){p.bst=1.3;popup(p.home,['✨ بوابة رونية','💨 دفعة رياح','🔥 تعويذة نار','🌟 ضوء النجوم'][o.zn||0],'#fde68a',2.6);sfx2.whoosh();spark(p.home,[0xffd23f,0xffffff],10)}}
    if(p.d>=LEN&&!p.fin){S.fc=(S.fc||0)+1;p.fin=S.fc;const b=FIN_B[p.fin-1]||20;p.pts+=b;p.dl=0;p.q=null;popup(p.home,'🏆 +'+b,'#ffd23f',3.6);firework(new T.Vector3(p.lx,8+EL(LEN),LEN),[0xffd23f,0xff5d9e,0x3b9cff],34);sfx2.cheer();annFinish(p);if(p.fin===1)flare();hud();card();if(P.every(q=>q.fin)){S.endT=4;musicStop()}}}
   if(p.dl<=0&&p.stb>0)p.stb=Math.max(0,p.stb-dt)}
  else{if(live&&p.goS&&!p.stbS&&!p.fin)p.dS=Math.min(LEN,p.dS+p.spdS*WF(p.lz+p.dS)*dt);p.d+=(p.dS-p.d)*Math.min(1,dt*6);
   if(me){p.lx=p.lxL;p.jy=p.jyL||0}else{p.lx+=((p.lxS!=null?p.lxS:p.lx)-p.lx)*Math.min(1,dt*6);p.jy=p.jyS?Math.max(0,(p.jy||0)+(1.2-(p.jy||0))*dt*8):Math.max(0,(p.jy||0)-dt*6)}}
  const z=p.lz+p.d,cl=inWall(z);let y=cl?0:(p.jy||0);for(const o of OBS){if(o.k!=='r')continue;const dz=z-o.z;if(dz>-1.8&&dz<1.8)y=Math.max(y,Math.cos(dz/1.8*Math.PI/2)*.9)}
  let rx=p.lx,rz=z;{const w=WALLS.find(w=>z>w-.6&&z<w+WLL);if(w!=null){rz=Math.min(z,w+WLL-.72);const lx2=LADX.reduce((a,b)=>Math.abs(b-p.lx)<Math.abs(a-p.lx)?b:a);rx=p.lx+(lx2-p.lx)*Math.min(1,(z-w+.6)/.6)}}p.g.position.set(rx,y+EL(z),rz);p.home.set(rx,.4+y+EL(z),rz);if(me){const zn=ZN(z);if(zn!==p.znS){if(p.znS!=null)zoneBanner(zn);p.znS=zn}}const going=V?(p.goS&&!p.fin):(p.dl>0&&!p.fin&&go0),dizzy=V?p.stbS:p.stb>0;
  p.runA=p.fin?'celebrate':(cl&&!p.fin)?(going?'climb':'climbS'):going?(dizzy?'sad':(y>.3?'jump':'run')):(p.stop&&!S.over?'sad':null);if(dizzy)p.pu=Math.max(p.pu||0,.6);
  if(p.stopS==null){p.stopS=new T.Sprite(new T.SpriteMaterial({map:popTex('❓','#ffffff'),transparent:true,depthTest:false}));p.stopS.renderOrder=12;p.stopS.scale.set(1,1,1);p.stopS.position.set(0,3,0);p.c.add(p.stopS)}
  p.stopS.visible=!!p.stop&&!p.fin&&!going});
 if(V)steerLocal(dt);else oqBroadcast(dt)}
/* بثّ سريع من المعلم: موقع كل طالب، وسؤاله الحالي، ونتيجة آخر إجابة */
let oqT=0;
function oqBroadcast(dt){if(!S)return;oqT+=dt;if(oqT<.25)return;oqT=0;const s=P.map((p,i)=>[i,Math.round(p.d*10),Math.round(p.lx*10),(p.jy>.3?1:0)|(p.stb>0?2:0)|(p.dl>0&&!p.fin&&S.t0<=0?4:0)|(p.bst>0?8:0),p.q?[p.q.id,p.q.it.q,p.q.opts,Math.max(0,Math.ceil(SEC-p.qT)),p.q.it.img&&/^https?:/.test(p.q.it.img)?p.q.it.img:0]:0,p.res||0,p.fin||0,p.pts]);
 try{RC3D.bc({t:'q3d',oq:{r:S.r,t0:Math.max(0,S.t0),vc:vcNow(),s}})}catch(e){}}
/* جهاز الطالب: بطاقة السؤال المميزة وسط الشاشة */
let OQ=null;
function oqUI(){if(OQ)return OQ;const d=document.createElement('div');d.className='rcov';d.style.cssText='position:absolute;inset:0;z-index:20;display:none;align-items:center;justify-content:center;padding:14px;background:radial-gradient(circle,#0b164088,#0b1640cc);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);direction:rtl';
 d.innerHTML=`<style>@keyframes oqin{from{opacity:0;transform:scale(.6) translateY(30px)}60%{transform:scale(1.04)}}@keyframes oqok{0%{transform:scale(.4)}60%{transform:scale(1.15)}100%{transform:scale(1)}}@keyframes oqsh{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
.oqc{width:min(620px,100%);background:linear-gradient(#ffffff,#eef4ff);border:5px solid #ffd23f;border-radius:28px;padding:14px;box-shadow:0 0 0 4px #ff5d9e,0 18px 40px #000a;text-align:center;animation:oqin .45s cubic-bezier(.2,1.4,.4,1)}
.oqh{display:flex;justify-content:space-between;align-items:center;font:900 15px Tajawal,sans-serif;color:#5a2a00;margin-bottom:6px}.oqh b{background:#ffd23f;border-radius:99px;padding:2px 12px}
.oqb{height:9px;background:#dfe8f8;border-radius:9px;overflow:hidden;margin-bottom:10px}.oqb i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#ffd23f);border-radius:9px;transition:width .3s linear;margin-inline-start:auto}
.oqq{font:900 clamp(1.2rem,5vw,1.8rem) Tajawal,sans-serif;color:#14213d;margin:4px 0 12px;line-height:1.45}.oqq img{display:block;max-height:22vh;max-width:100%;margin:0 auto 8px;border-radius:12px}
.oqo{display:grid;grid-template-columns:1fr 1fr;gap:12px}#adv .oqo button{border:3px solid #fff!important;border-radius:20px!important;padding:20px 8px!important;min-height:74px;font:900 clamp(1.15rem,5vw,1.6rem) Tajawal,sans-serif!important;color:#fff;cursor:pointer;box-shadow:0 6px 0 #0004!important;transition:transform .1s;text-shadow:0 2px 3px #0006}#adv .oqo button:active{transform:translateY(3px)}#adv .oqo button:disabled{opacity:.55}
.oqr{font:900 clamp(1.6rem,8vw,2.8rem) Tajawal,sans-serif;padding:20px 10px;border-radius:24px;color:#fff;animation:oqok .5s}
.oqw{width:min(560px,100%);text-align:center;color:#fff;font:900 clamp(1.8rem,9vw,3.4rem) Tajawal,sans-serif;text-shadow:0 5px 0 #5a2a00,0 0 30px #ffb300;animation:oqin .6s cubic-bezier(.2,1.4,.4,1)}
.oqw small{display:block;font-size:.42em;margin-top:10px;text-shadow:0 2px 6px #000a}.oqw .tr{font-size:2.4em;line-height:1.1;filter:drop-shadow(0 8px 16px #000a);animation:oqok 1s infinite alternate}</style><div data-in></div>`;
 el.appendChild(d);OQ={d,in:d.querySelector('[data-in]'),id:0,res:0,fin:0,lock:0,rt:0};
 OQ.in.addEventListener('click',e=>{if(e.target.closest('[data-rd]')){if(OQ.qd)readQ(OQ.qd[0],OQ.qd[1],VC);return}const b=e.target.closest('[data-o]');if(!b||OQ.lock)return;stopRead();OQ.lock=1;OQ.in.querySelectorAll('[data-o]').forEach(x=>x.disabled=true);b.style.outline='5px solid #14213d';try{NETC.send({t:'a3d',id:uid,qid:'oq'+OQ.id,k:+b.dataset.o})}catch(x){}tone(660,.08,0,'triangle',.08)});return OQ}
function oqShow(html,mode){const o=oqUI();o.d.style.display='flex';o.in.innerHTML=html;o.mode=mode}
function oqHide(){if(OQ){OQ.d.style.display='none';OQ.mode=''}}
function oqRecv(q){if(!S||q.r!==S.r)return;const now=performance.now();S.t0s=q.t0;VC=q.vc||VC;{const c=Math.max(0,Math.ceil(q.t0-.6));if(q.t0>0||S.cdS>0){if(c!==S.cdS){S.cdS=c;if(c<=3)sfx2.cd(c)}}}
 q.s.forEach(([i,d10,lx10,fl,qq,res,fin,pts])=>{const p=P[i];if(!p)return;const nd=d10/10;if(Math.abs(nd-p.dS)>.8||!(fl&4))p.dS=nd;else p.dS=Math.max(p.dS,nd);p.goS=!!(fl&4);p.spdS=RSPD*(fl&8?1.6:1);if(!isMe(p))p.lxS=lx10/10;p.jyS=fl&1;
  const sb=!!(fl&2);if(sb&&!p.stbS){popup(p.home,'💫','#ffffff',2.2);if(isMe(p))sfx.miss()}p.stbS=sb;p.stop=!!qq;
  if(fin&&!p.fin){p.fin=fin;if(fin===1)flare();popup(p.home,'⚔️ '+ordName(fin),'#ffd23f',3.4);firework(new T.Vector3(p.lx,8+EL(LEN),LEN),[0xffd23f,0xff5d9e,0x3b9cff],24)}
  if(!isMe(p))return;const o=oqUI();
  if(fin){if(o.fin!==fin){o.fin=fin;stopRead();sfx2.cheer();oqShow(`<div class="oqw"><div class="tr">${fin===1?'🏆':fin===2?'🥈':fin===3?'🥉':'🏅'}</div>مبروك يا ${esc2(p.name)}!<br>أنقذت إمبراطورية أستيريا — المركز ${ordName(fin)} 🏆<small>⭐ ${pts} نقطة — تابع زملاءك حتى النهاية</small></div>`,'win');setTimeout(()=>{if(OQ&&OQ.mode==='win')oqHide()},6000)}return}
  if(res&&res[1]!==o.res){o.res=res[1];o.rt=now;if(res[0]===1){stopRead();o.hold=1100;oqShow(`<div class="oqr" style="background:linear-gradient(#22c55e,#15803d)">✅ صح! +${res[2]}<br><small style="font-size:.5em">انطلق 🧗</small></div>`,'res');sfx2.right();setTimeout(()=>sfx2.whoosh(),350)}else{stopRead();oqShow(`<div class="oqr" style="background:linear-gradient(#ef4444,#b91c1c);animation:oqsh .5s">❌ خطأ<br><small style="font-size:.5em">فكّر جيدًا… السؤال التالي بعد</small><br><b data-cd style="display:inline-block;font-size:1.6em;min-width:1.6em;background:#fff;color:#b91c1c;border-radius:50%;margin-top:6px;line-height:1.6em">3</b></div>`,'res');sfx2.wrong();o.hold=3000;{const rid=o.res;[1,2].forEach(k=>setTimeout(()=>{if(!OQ||OQ.res!==rid||OQ.mode!=='res')return;const e=OQ.in.querySelector('[data-cd]');if(e){e.textContent=3-k;try{tone(660,.09,0,'square',.05)}catch(x){}}},k*1000))}}}
  if(o.mode==='res'&&now-o.rt<(o.hold||1100))return;
  if(qq){const[id,txt,opts,left,img]=qq;if(o.id!==id||o.mode!=='q'){o.id=id;o.lock=0;const C=['#1e88e5','#f08a1c','#8b3fc4','#16a34a'];
    oqShow(`<div class="oqc"><div class="oqh"><span>❓ سؤالك — أجب لتكمل المغامرة <button data-rd style="border:0;background:#ffd23f;border-radius:99px;padding:2px 10px;font:900 14px Tajawal,sans-serif;cursor:pointer">🔊</button></span><b data-ql>⏱️ ${left}</b></div><div class="oqb"><i data-qb style="width:100%"></i></div><div class="oqq">${img?`<img src="${esc2(img)}" alt="">`:''}${esc2(txt)}</div><div class="oqo">${opts.map((x,k)=>`<button data-o="${k}" style="background:linear-gradient(#ffffff40,#ffffff00 50%),${C[k]}!important"><span style="display:inline-block;width:1.6em;height:1.6em;line-height:1.6em;border-radius:50%;background:#fff;color:#14213d;margin-inline-end:8px;font-size:.8em">${k+1}</span>${esc2(x)}</button>`).join('')}</div></div>`,'q');sfx2.newq();o.max=Math.max(left,1);o.qd=[txt,opts];o.tl=left;setTimeout(()=>{if(OQ&&OQ.mode==='q'&&OQ.id===id)readQ(txt,opts,VC)},350)}
   if(left!==o.tl){o.tl=left;if(left<=5&&left>0)sfx2.tense(left)}
   const ql=o.in.querySelector('[data-ql]'),qb=o.in.querySelector('[data-qb]');if(ql)ql.textContent='⏱️ '+left;if(qb)qb.style.width=Math.round(left/o.max*100)+'%'}
  else if(o.mode==='q'||(o.mode==='res'&&now-o.rt>=(o.hold>1100?6000:(o.hold||1100))))oqHide()})}
/* تحكم الطالب: أزرار ◀ ⬆ ▶ + الأسهم/المسافة + السحب على الشاشة */
let SC=null;
function steerSetup(){if(!V||SC)return;const d=document.createElement('div');d.className='rcov';d.style.cssText='position:absolute;left:0;right:0;z-index:7;display:flex;justify-content:space-between;align-items:center;padding:0 10px;pointer-events:none;direction:ltr';
 d.innerHTML=['◀','⬆','▶'].map((s,i)=>`<button data-s="${i}" style="pointer-events:auto;touch-action:none;width:68px;height:68px;border-radius:50%;border:3px solid #fff;font:900 30px Tajawal,sans-serif;color:#fff;background:${i===1?'radial-gradient(circle at 35% 30%,#5be38a,#15a34a)':'radial-gradient(circle at 35% 30%,#5b9bff,#1650d8)'};box-shadow:0 4px 0 #0006;padding:0;margin:0">${s}</button>`).join('');el.appendChild(d);
 SC={d,dir:0,jq:0,tx:null,ps:0};const set=(i,v)=>{if(i===1){if(v)SC.jq=1}else SC.dir=v?(i===0?1:-1):0};
 SC.pd=e=>{const b=e.target.closest('[data-s]');if(b){e.preventDefault();set(+b.dataset.s,1)}};SC.pu=()=>{SC.dir=0};d.addEventListener('pointerdown',SC.pd);document.addEventListener('pointerup',SC.pu);
 const KM={ArrowLeft:0,a:0,A:0,ArrowRight:2,d:2,D:2,' ':1,ArrowUp:1,w:1,W:1};SC.kd=e=>{if(OQ&&OQ.mode==='q')return;const i=KM[e.key];if(i!=null){e.preventDefault();set(i,1)}};SC.ku=e=>{const i=KM[e.key];if(i!=null&&i!==1)SC.dir=0};document.addEventListener('keydown',SC.kd);document.addEventListener('keyup',SC.ku);
 const cv=R.domElement;SC.cm=e=>{if(!(e.buttons||e.pointerType==='touch'))return;const r=cv.getBoundingClientRect();SC.tx=-((e.clientX-r.left)/r.width-.5)*2*XL};SC.cu=()=>{SC.tx=null};cv.addEventListener('pointerdown',SC.cm);cv.addEventListener('pointermove',SC.cm);cv.addEventListener('pointerup',SC.cu);cv.style.touchAction='none'}
function steerFree(){if(OQ){OQ.d.remove();OQ=null}if(!SC)return;SC.d.remove();document.removeEventListener('pointerup',SC.pu);document.removeEventListener('keydown',SC.kd);document.removeEventListener('keyup',SC.ku);const cv=R.domElement;cv.removeEventListener('pointerdown',SC.cm);cv.removeEventListener('pointermove',SC.cm);cv.removeEventListener('pointerup',SC.cu);SC=null}
function steerLocal(dt){const me=P.find(isMe);if(!me)return;steerSetup();SC.d.style.top=(top+H-80)+'px';SC.d.style.display=OQ&&OQ.mode==='q'?'none':'flex';
 if(SC.tx!=null)me.lxL+=clamp(SC.tx-me.lxL,-12*dt,12*dt);else me.lxL=clamp(me.lxL+SC.dir*11*dt,-XL,XL);me.lxL=clamp(me.lxL,-XL,XL);
 let jumped=0;if(SC.jq){SC.jq=0;if(!(me.jyL>0)){me.vyL=8.6;jumped=1;sfx2.jump()}}me.jyL=(me.jyL||0)+(me.vyL||0)*dt;me.vyL=(me.vyL||0)-24*dt;if(me.jyL<=0){me.jyL=0;me.vyL=0}
 SC.ps+=dt;if(SC.ps>.1||jumped){SC.ps=0;try{NETC.send({t:'a3d',id:uid,qid:'fx',k:Math.round((me.lxL+18)*10)*2+(jumped?1:0)})}catch(e){}}}
/* الكاميرا */
function cameraUpdate(dt,t){const me=V&&P.find(isMe);if(!P.length)return;
 if(me&&me.home){const h=me.home,asp=(W/H)||1,b=clamp(12/Math.min(1,asp*1.25),12,19);tmpW.set(h.x*.85,h.y+b*.85,h.z-b*1.05);ovP.lerp(tmpW,Math.min(1,dt*5));tmpV.set(h.x*.85,EL(h.z+5)+.5,h.z+5);ovL.lerp(tmpV,Math.min(1,dt*5))}
 else{let z0=1e9,z1=-1e9;P.forEach(p=>{z0=Math.min(z0,p.home.z);z1=Math.max(z1,p.home.z)});const cz=(z0+z1)/2,span=Math.max(z1-z0+14,TW*1.5),asp=(W/H)||1,d=clamp(span/Math.min(1,asp*.9),40,230);tmpW.set(0,d*.42+EL(cz),cz-d*.82);ovP.lerp(tmpW,Math.min(1,dt*2.5));tmpV.set(0,EL(cz+4),cz+4);ovL.lerp(tmpV,Math.min(1,dt*2.5))}
 if(introT>0){introT=Math.max(0,introT-dt);const u=ease(1-introT/3.4);tmpW.set(Math.sin((1-u)*2)*90,70-30*u+EL(LEN*(1-u)*.8),LEN*(1-u)*.8);cam.position.copy(tmpW).lerp(ovP,u);cam.lookAt(tmpV.set(0,EL(LEN*(1-u)*.9),LEN*(1-u)*.9).lerp(ovL,u));return}
 cam.position.copy(ovP);cam.lookAt(ovL)}
function hudUpdate(){const sb=hudEl.children[0],bn=hudEl.children[1],mg=hudEl.children[2];const me=V&&P.find(isMe);
 if(me){sb.hidden=false;const t=me.fin?'🏁 المركز '+ordName(me.fin):me.goS?('🧗 '+Math.round(me.d/LEN*100)+'% — ◀ ▶ تفادَ العقبات'):(me.stop?'❓ أجب لتكمل':'🧗 '+Math.round(me.d/LEN*100)+'%');if(sb.textContent!==t)sb.textContent=t}else sb.hidden=true;
 if(!V&&S&&!S.over){const f=rank().filter(p=>p.fin).slice(0,4);const t=S.t0>0?'🏁 استعدوا… '+Math.ceil(S.t0):f.length?'🏆 '+f.map(p=>ordName(p.fin)+': '+p.name).join(' — '):'⚔️ المغامرة جارية — كل طالب يتقدم '+BON+' ث ثم يجيب سؤاله';bn.hidden=false;if(bn.textContent!==t)bn.textContent=t}else if(V&&S&&S.t0s>0){const t='🏁 استعد… '+Math.ceil(S.t0s);bn.hidden=false;if(bn.textContent!==t)bn.textContent=t}else bn.hidden=true;
 if(msgT>0)msgT-=.016,mg.hidden=false;else mg.hidden=true}
if(V&&!RC3D.__oqo){const o=RC3D.show;RC3D.__oqo=o;RC3D.show=function(d){if(d&&d.oq){try{oqRecv(d.oq)}catch(e){}return}return o.call(this,d)}}

/* ===== الربط مع شاشات الطلاب (RC3D) ===== */
RC3D.reg('adv',el,()=>{try{window.__adSend&&window.__adSend()}catch(e){}return S&&{r:S.r,over:S.over,ph:S.ph,bt:+(S.bt||0).toFixed(2),bd:S.bd,bid:S.bid,pz:paused?1:0,run:S.run||[],p:P.map(p=>[p.name,p.pts,p.st,p.n,p.miss,Math.round((p.d||0)*10),p.fin||0,p.stop?1:0,p.dl>0?1:0,Math.round(RSPD*(p.bst>0?1.6:1)*100),Math.round((p.lx||0)*10),(p.jy>.3?1:0)|(p.stb>0?2:0)])}},d=>{
 if(!S||S.r!==d.r){make(d.p.map(x=>x[0]));S={r:d.r,i:0,ph:0,bt:0,bd:d.bd||10,bid:0,run:[],pz:0,got:{},over:false};d.p.forEach((x,i)=>{const p=P[i];if(p)Object.assign(p,{pts:x[1],st:x[2],n:x[3],miss:x[4],ready:x[2]>=3,d:x[5]/10,dS:x[5]/10,fin:x[6],stop:x[7],lx:x[10]/10,lxL:x[10]/10,lxS:x[10]/10})})}
 else d.p.forEach(([,pts,st,n,miss,d10,fin,stp,go,rt,lx10,fl],i)=>{const p=P[i];if(!p)return;const nd=d10/10;if(Math.abs(nd-p.dS)>.6||!go)p.dS=nd;else p.dS=Math.max(p.dS,nd);if(fin&&!p.fin){popup(p.home,'🏁','#ffd23f',3.4);if(isMe(p))sfx.win()}p.fin=fin;p.stop=stp;p.goS=go;p.spdS=rt/100;p.lxS=lx10/10;p.jyS=fl&1;const sb=!!(fl&2);if(sb&&!p.stbS){popup(p.home,'💫','#ffffff',2.2);if(isMe(p))sfx.miss()}p.stbS=sb;if(d.ph!==2&&!p.inRun&&n>p.n)reward(p,Math.max(10,Math.min(15,pts-p.pts)));else if(miss>p.miss){pulse(p);if(isMe(p)){msgMe('💪 لا بأس! استعد للسؤال التالي');sfx.miss()}}
  Object.assign(p,{pts,st,n,miss,ready:st>=3})});
 S.over=!!d.over;S.pz=d.pz;S.bd=d.bd||S.bd;
 if(d.ph===2){S.run=d.run||[];if(!BN||S.bid!==d.bid){S.bid=d.bid;S.ph=2;S.bt=d.bt;initBonus()}else if(Math.abs(S.bt-d.bt)>.45)S.bt=d.bt;else S.bt+=(d.bt-S.bt)*.35}
 else if(BN)cleanBonus();
 S.ph=d.ph},close,()=>{W=0},R,()=>P);
if(!V){if(names.length>1&&bank.length)begin();else{$('.set').hidden=false;$('textarea').value=names.join('\n')}}
};

const sentTo=new WeakSet();
window.__adSend=function(){let code='';try{const a=JSON.parse(localStorage.getItem('rc_plugins')||'[]');const x=a.find(x=>x.id===ID);code=x?x.code:''}catch(e){}if(!code||typeof conns==='undefined')return;
 conns.forEach(c=>{try{if(c.open&&!sentTo.has(c)){c.send({t:'plug',code});sentTo.add(c)}}catch(e){}})};
function hook(){try{if(typeof CAPS!=='undefined')CAPS[KEY]=35}catch(e){}const o=window.rcPlugOpen;if(o&&!o.__ad){const w=function(k,list,who,sec){if(k===KEY&&window.advOpen)return window.advOpen(list,who,sec);return o.apply(this,arguments)};for(const f in o)w[f]=o[f];w.__ad=1;window.rcPlugOpen=w}}
hook();setTimeout(hook,0);setTimeout(hook,500);setInterval(hook,1500);
})();
RCGame.register({
 id:'adv',title:'أصداء الأفق 3D',
 desc:'مغامرة من أربع مراحل: سراديب الألغاز، الجروف الجليدية، معركة الوحوش، ثم قلب السديم؛ كل طالب يتقدم ويجيب سؤاله الخاص ويكمل دون انتظار، وأول من يهزم زيروكس يفوز، بلا خصم ولا إقصاء',
 icon:'⚔️',colors:['#14b8a6','#a855f7'],max:30,
 player(kit,o){const g=kit.kid(o.color);return{group:g}},
 rules:{start:()=>({p:0}),correct(s){s.p++;return 10},wrong(s){}}
});
