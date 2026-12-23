/* ===== سباق بناء البرج 3D — لعبة كاملة في ملف واحد =====
   ارفعه من: اللعبة ← ➕ إضافة لعبة جديدة ← 📎 أرفق ملف اللعبة. */
(function(){
const ID='tower',KEY='plg_'+ID;
window.RCTH=window.RCTH||{};window.RCTH[KEY]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 90\"><defs><linearGradient id=\"a\" x2=\"0\" y2=\"1\"><stop stop-color=\"#5b4f9c\"/><stop offset=\".6\" stop-color=\"#ff8c66\"/><stop offset=\"1\" stop-color=\"#ffc38a\"/></linearGradient></defs><rect width=\"160\" height=\"90\" fill=\"url(#a)\"/><rect y=\"74\" width=\"160\" height=\"16\" fill=\"#4b4753\"/><g fill=\"#6a5a8a\"><rect x=\"6\" y=\"40\" width=\"20\" height=\"40\"/><rect x=\"132\" y=\"30\" width=\"22\" height=\"50\"/></g><g><rect x=\"62\" y=\"26\" width=\"30\" height=\"12\" fill=\"#78bfe0\"/><rect x=\"62\" y=\"38\" width=\"30\" height=\"12\" fill=\"#e0765a\"/><rect x=\"62\" y=\"50\" width=\"30\" height=\"12\" fill=\"#f4b04f\"/><rect x=\"62\" y=\"62\" width=\"30\" height=\"12\" fill=\"#93d6a3\"/></g><g stroke=\"#f2b01e\" stroke-width=\"3\" fill=\"none\"><path d=\"M46 80V10M46 12h60M44 80V10\"/></g><path d=\"M77 12v10\" stroke=\"#222\" stroke-width=\"1.5\"/><rect x=\"72\" y=\"20\" width=\"10\" height=\"5\" fill=\"#f2b01e\"/><text x=\"80\" y=\"87\" font-size=\"11\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fff\" font-family=\"Tajawal,sans-serif\">\u0628\u0646\u0627\u0621 \u0627\u0644\u0628\u0631\u062c \ud83c\udfd7\ufe0f</text></svg>");


/* ===== مغامرة الأبطال الجانبية: المغامرة 3D ===== */
window.towerOpen=function(list,who,sec){
if(!window.THREE){alert('تعذّر تحميل مكتبة الرسوم، تحقق من الاتصال');return}
if(document.getElementById('tower'))return;
const T=window.THREE,V=RC3D.v,mine=V?RC3D.myName():'',MAXP=35;
const mix=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
const esc2=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const bank=(list||[]).filter(a=>a&&a.length>2).map(a=>({q:a[0],a:a[1],w:a.slice(2,5),img:a.img}));
let SEC=+sec>0?Math.min(600,Math.max(1,+sec)):20,BON=10,names=(who||[]).map(x=>String(x).trim()).filter(Boolean).slice(0,MAXP);
let P=[],S=null,paused=false,muted=false,ac=null,raf=0,last=performance.now(),W=0,H=0,top=0,parts=[],pops=[],shots=[],BN=null,ovKey='',tickT=0,msgT=0,scrK='',cheer=0;
const ovP=new T.Vector3(),ovL=new T.Vector3(0,1.5,0),tmpV=new T.Vector3(),tmpW=new T.Vector3();
const el=document.createElement('div');el.id='tower';el.dir='rtl';document.body.appendChild(el);document.body.classList.add('toweron');
el.innerHTML=`<style>body.toweron #hbar{display:none!important}
#tower{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;gap:6px;padding:6px;background:radial-gradient(120% 90% at 50% 0%,#ffb35c 0%,#7a3b8f 55%,#1a1030 100%);color:#14213d;font:800 15px/1.4 Tajawal,sans-serif}
#tower *{box-sizing:border-box}#tower [hidden]{display:none!important}
#tower button,#tower textarea,#tower input{font:800 15px Tajawal,sans-serif;border-radius:12px;border:2px solid #ffffffd0;margin:0;width:auto}
#tower button{cursor:pointer;background:linear-gradient(#ff5d8f,#d6245e);color:#fff;padding:5px 12px;box-shadow:0 3px 0 #7a1035,0 6px 12px #0004;transition:transform .1s,filter .1s}
#tower button:hover{filter:brightness(1.1)}#tower button:active{transform:translateY(2px);box-shadow:0 1px 0 #0b2f86}
#tower header{display:flex;gap:8px;justify-content:space-between;align-items:center;color:#fff;flex-wrap:wrap;padding:2px 6px}
#tower h2{margin:0;font:900 1.2rem Tajawal,sans-serif;background:linear-gradient(90deg,#fff,#ffe27a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 2px #0006)}
#tower header span{background:#ffffff26;border:1.5px solid #ffffff60;border-radius:99px;padding:1px 12px;font-size:.9rem;backdrop-filter:blur(6px)}
#tower .card{background:linear-gradient(#fffffff7,#eef5fff2);border:3px solid #fff;border-radius:20px;padding:8px 12px;text-align:center;max-height:44%;overflow:auto;flex:none;box-shadow:0 8px 24px #0005}
#tower h3{margin:0 0 7px;font-size:clamp(1rem,2.6vw,1.7rem);color:#0d1f4d}#tower h3 .qimg{height:clamp(48px,13vh,130px)!important}
#tower .tb{height:8px;margin:-2px 4px 7px;background:#dfe8f8;border-radius:9px;overflow:hidden}#tower .tb i{display:block;height:100%;margin-inline-start:auto;background:linear-gradient(90deg,#22c55e,#ffd23f);border-radius:9px;transition:width .25s linear}
#tower .tb.low i{background:linear-gradient(90deg,#ff3d3d,#ff8a1f)}#tower .card:has(.tb.low) h3 [data-t]{background:#e11d48;color:#fff;animation:gslow .5s infinite alternate}@keyframes gslow{to{transform:scale(1.12)}}
#tower .card.pop h3{animation:gsin .45s cubic-bezier(.2,1.4,.4,1) backwards}#tower .card.pop .os button{animation:gsin .5s cubic-bezier(.2,1.5,.4,1) backwards}#tower .card.pop .os button:nth-child(2){animation-delay:.07s}#tower .card.pop .os button:nth-child(3){animation-delay:.14s}#tower .card.pop .os button:nth-child(4){animation-delay:.21s}
@keyframes gsin{from{opacity:0;transform:translateY(14px) scale(.85)}}
#tower .gsti{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;pointer-events:none;animation:gsti 3.2s forwards;text-align:center}#tower .gsti b{font:900 clamp(2rem,7vw,4.6rem) Tajawal,sans-serif;background:linear-gradient(#fff6c4,#ffc21a 55%,#ff8a1f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 5px 0 #0d1f4d) drop-shadow(0 0 24px #ffb30088)}#tower .gsti span{background:#0d1f4de6;color:#fff;border:3px solid #ffd23f;border-radius:99px;padding:4px 20px;font:900 clamp(1rem,2.6vw,1.4rem) Tajawal,sans-serif}
@keyframes gsti{0%{opacity:0;transform:scale(.4)}12%{opacity:1;transform:scale(1.08)}20%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:scale(1.15)}}
#tower h3 [data-t]{display:inline-block;min-width:2.6em;background:#0d1f4d;color:#ffd23f;border-radius:99px;padding:0 10px;margin-inline-end:6px;font-size:.85em}
#tower .os{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#tower .os button{flex:1 1 130px;max-width:300px;font-size:clamp(1rem,2.2vw,1.3rem);padding:9px 10px;border-radius:16px;background-image:linear-gradient(#ffffff55,#ffffff00 50%);text-shadow:0 1px 2px #0006}
#tower .os button.ok{background-color:#16a34a!important;outline:4px solid #7dffb0;box-shadow:0 0 18px #22c55e}#tower .os button.no{opacity:.35}
#tower .who{display:flex;gap:4px;margin-top:6px;overflow-x:auto;justify-content:safe center}#tower .who button{flex:none;background:#e8f0ff;color:#14213d;padding:1px 10px;font-size:13px;box-shadow:none;border-color:#c9d8f5}#tower .who .on{background:#ffd23f;border-color:#fff}
#tower main{flex:1;display:flex;gap:6px;min-height:0}#tower .st{flex:1;min-width:0;position:relative;border-radius:18px;overflow:hidden;border:3px solid #ffffff80;box-shadow:0 10px 30px #0006}#tower .st canvas{position:absolute;inset:0}
#tower aside{width:215px;background:linear-gradient(#0d1f4df0,#081540f0);color:#fff;border:2px solid #ffffff40;border-radius:16px;padding:8px 10px;overflow:auto}#tower aside>b{display:block;color:#ffd23f;font-size:1.05rem}
#tower aside div.r{display:flex;justify-content:space-between;gap:6px;white-space:nowrap;font-size:13px;line-height:1.7;border-bottom:1px solid #ffffff14}#tower aside div.r span:first-child{overflow:hidden;text-overflow:ellipsis}
#tower aside .pb{height:9px;background:#ffffff26;border-radius:9px;overflow:hidden;margin:4px 0 8px}#tower aside .pb i{display:block;height:100%;background:linear-gradient(to left,#22e07a,#ffd23f);transition:width .4s}
#tower aside .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#ffffff40;margin-inline-end:5px}#tower aside .dot.on{background:#3df08a;box-shadow:0 0 6px #3df08a}
#tower .ctl{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;flex:none;align-items:center}
#tower .bt{display:inline-flex;align-items:center;gap:4px;background:#fff;color:#16306b;border-radius:12px;padding:3px 8px}#tower .bt input{width:54px;text-align:center;color:#14213d;border:1px solid #9ab;padding:2px}#tower .bt button{width:26px;height:26px;padding:0;background:linear-gradient(#ffb547,#f0861c);box-shadow:none}
#tower .set,#tower .end{position:absolute;inset:0;z-index:5;background:radial-gradient(circle at 50% 20%,#1d4fc4f5,#071640f8);color:#fff;display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px;overflow:auto;text-align:center}
#tower .set textarea{width:min(420px,100%);height:40vh;color:#14213d;background:#fff}
#tower .tags{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:820px}#tower .tags span{background:#fff;color:#14213d;border-radius:99px;padding:2px 12px}#tower .tags span:nth-child(-n+3){background:linear-gradient(#ffe27a,#ffc21a)}
#tower .hud{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden}
#tower .sb{position:absolute;right:8px;top:calc(var(--bt,0px) + 8px);background:#0d1f4de6;color:#fff;border:3px solid #ffd23f;border-radius:99px;padding:2px 14px;font:900 1.05rem Tajawal,sans-serif;box-shadow:0 3px 10px #0006}
#tower .bn{position:absolute;inset-inline:0;top:calc(var(--bt,0px) + 8px);margin:auto;width:max-content;max-width:94%;text-align:center;background:linear-gradient(90deg,#ff9a2a,#ffd23f,#ff9a2a);color:#14213d;border:3px solid #fff;border-radius:22px;padding:3px 16px;font:900 clamp(.95rem,3.2vw,1.35rem) Tajawal,sans-serif;box-shadow:0 5px 16px #0007;animation:gsp .9s infinite alternate}
@keyframes gsp{to{transform:scale(1.04)}}
#tower .mg{position:absolute;inset-inline:0;top:calc(var(--bt,0px) + 52px);margin:auto;width:max-content;max-width:90%;background:#e8fbff;color:#0b4a66;border:3px solid #5fd6ff;border-radius:99px;padding:3px 16px;font:800 1rem Tajawal,sans-serif}
@media(max-width:700px){#tower aside{display:none}#tower h2{font-size:.95rem}#tower button{font-size:13px;padding:4px 8px}}
@media(max-height:520px){#tower header{display:none}#tower .card{max-height:48%;padding:3px 6px}#tower h3{font-size:.95rem;margin:0 0 2px}#tower .os button{padding:2px 8px}#tower .who button{font-size:11px}#tower aside{width:150px}#tower .ctl button,#tower .ctl input{font-size:11px!important;padding:1px 6px}}
#tower.rcv{padding:0;display:block;background:#4fb0ff}#tower.rcv canvas{position:absolute;left:0}
body:has(>#tower.rcv.bon) #q3d *{pointer-events:none!important}
body:has(>#tower.rcv.bon) #q3d{opacity:0!important;pointer-events:none!important}
body:has(>#tower.rcv) #q3d #q3t+div{width:min(820px,100%)!important;font-size:clamp(1.3rem,5vw,2rem)!important;font-weight:900!important;line-height:1.5!important;color:#14213d!important;background:#fff!important;border:5px solid #ffd23f!important;border-radius:20px!important;padding:10px 14px!important;box-shadow:0 6px 0 #14213d40!important}
body:has(>#tower.rcv) #q3d #q3t{font-size:1.15rem!important}</style>
<header><h2>🏗️ سباق بناء البرج</h2><span data-r></span><span data-pc></span></header><div class="card" hidden></div>
<main><div class="st"></div><aside></aside></main>
<div class="ctl"><button data-c="pause">⏸️ إيقاف</button><button data-c="next">⏭️ التالي</button><label class="bt">🏗️ عدد الطوابق <button type="button" data-b="-1" aria-label="أنقص">−</button><input data-bon type="number" min="3" max="30" value="10"><button type="button" data-b="1" aria-label="زِد">+</button> ث</label><button data-c="again">🔁 إعادة</button><button data-c="mute">🔊</button><button data-c="end">🏁 إنهاء الجولة</button><button data-c="close">✖ إغلاق</button></div>
<div class="set" hidden><h2>🏗️ أسماء البنّائين (من 2 إلى 35، اسم في كل سطر)</h2><textarea></textarea><label class="bt">🏗️ عدد الطوابق <input data-bon2 type="number" min="3" max="30" value="10"> ث</label><div><button data-c="go">ابدأ البناء 🏗️</button> <button data-c="close">إغلاق</button></div></div><div class="end" hidden></div>`;
const $=s=>el.querySelector(s);
const hudEl=document.createElement('div');hudEl.className='rcov hud';hudEl.innerHTML='<div class="sb" hidden></div><div class="bn" hidden></div><div class="mg" hidden></div>';
/* ===== سباق بناء البرج: ورشة مدينة عند الغروب ===== */
const FLG=[],GATES=[],PADS=[],CMPS=[];
/* ===== المحرك والمشهد: مغامرة جانبية بأسلوب ألعاب المنصات ===== */
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(V?1.5:2,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
/* اللعبة تضبط ألوانها بنفسها حتى لا تحترق داخل المنصة */
R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.5,900);
(V?el:$('.st')).appendChild(R.domElement);(V?el:$('.st')).appendChild(hudEl);
const TEX=[];
const mk=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);TEX.push(t);return t};
const hx=c=>'#'+c.toString(16).padStart(6,'0');
const vgrad=(stops)=>mk(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);stops.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,w,h)});
sc.background=new T.Color(0x7fd0ff);
sc.fog=new T.FogExp2(0x7fd0ff,.004);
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
const mulb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* ===== العالم: ورشة مدينة عند الغروب ===== */
const LEN=100;let TF=10;const FH=2.4,BASE=.35,SP=10,RZ=17,FLAG={};let LAY={n:1,rows:1,cols:1,W:20,D:20,cz:0},CITY=null,SHK=0,thudT=0;
const TWC=[0xf0d9b0,0xe0765a,0x78bfe0,0xf6e7b8,0x93d6a3,0xcfa6e8,0xf4b04f,0xb4c4d6];
const hash2=(a,b)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
cam.far=2400;cam.updateProjectionMatrix();
sc.background=new T.Color(0xf0a27a);sc.fog=new T.FogExp2(0xefa07a,.0046);
HEMI.color.set(0xffdcc0);HEMI.groundColor.set(0x6f5a80);HEMI.intensity=.5;
sun.color.set(0xffd09a);sun.intensity=.8;sun.position.set(-46,42,66);
const rim=new T.DirectionalLight(0xff8f5f,.3);rim.position.set(40,26,-80);sc.add(rim);
/* السماء */
const skyTex=mk(8,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#222c78'],[.22,'#4d4a9a'],[.38,'#b45f9a'],[.47,'#ff8c66'],[.52,'#ffbd86'],[1,'#ffc994']].forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,w,h)});
const sky=new T.Mesh(new T.SphereGeometry(1200,24,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-9;sc.add(sky);
const sunS=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffd08a,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false,fog:false}));sunS.scale.set(620,620,1);sunS.position.set(-300,95,-900);sc.add(sunS);
const sunD=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xfff2d0,transparent:true,opacity:1,blending:T.AdditiveBlending,depthWrite:false,fog:false}));sunD.scale.set(150,150,1);sunD.position.copy(sunS.position);sc.add(sunD);
const cloudTex=mk(256,96,(x,w,h)=>{for(let i=0;i<26;i++){const cx=30+Math.random()*196,cy=30+Math.random()*36,r=14+Math.random()*26,g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}});
const CLOUDS=new T.Group();sc.add(CLOUDS);{const cols=[0xffa07a,0xff8fa8,0xffc29a,0xd78ad0];for(let i=0;i<22;i++){const s=new T.Sprite(new T.SpriteMaterial({map:cloudTex,color:cols[i%4],transparent:true,opacity:.55,depthWrite:false,fog:false}));const a=Math.random()*Math.PI*2,r=700+Math.random()*200;s.position.set(Math.cos(a)*r,90+Math.random()*130,Math.sin(a)*r);s.scale.set(380+Math.random()*260,130+Math.random()*60,1);CLOUDS.add(s)}}
/* الأرض */
const asTex=mk(512,512,(x,w,h)=>{x.fillStyle='#4b4753';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=60+Math.random()*40|0;x.fillStyle=`rgba(${v},${v-4},${v+6},.5)`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}x.strokeStyle='#38343e';x.lineWidth=2;for(let i=0;i<8;i++){x.beginPath();let a=Math.random()*w,b=Math.random()*h;x.moveTo(a,b);for(let k=0;k<5;k++){a+=Math.random()*60-30;b+=Math.random()*60-30;x.lineTo(a,b)}x.stroke()}x.fillStyle='#e0b948';for(let i=0;i<w;i+=64)x.fillRect(i,h/2-3,36,6)});
asTex.wrapS=asTex.wrapT=T.RepeatWrapping;asTex.repeat.set(70,70);asTex.anisotropy=4;
const ground=new T.Mesh(new T.PlaneGeometry(1400,1400),new T.MeshLambertMaterial({map:asTex}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;sc.add(ground);
const conTex=mk(256,256,(x,w,h)=>{x.fillStyle='#bdb5aa';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=150+Math.random()*60|0;x.fillStyle=`rgba(${v},${v-6},${v-16},.45)`;x.fillRect(Math.random()*w,Math.random()*h,2,2)}x.strokeStyle='#8f877c';x.lineWidth=3;x.strokeRect(1,1,w-2,h-2);x.lineWidth=1;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke()});
conTex.wrapS=conTex.wrapT=T.RepeatWrapping;
const hzTex=mk(128,16,(x,w,h)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#1c1c20':'#ffcc1a';x.beginPath();x.moveTo(i*8,h);x.lineTo(i*8+8,h);x.lineTo(i*8+16,0);x.lineTo(i*8+8,0);x.fill()}});hzTex.wrapS=T.RepeatWrapping;
/* واجهات المباني */
function winTex(col,lit,seed){return mk(256,128,(x,w,h)=>{x.fillStyle=lit?'#000':hx(col);x.fillRect(0,0,w,h);if(!lit){for(let i=0;i<500;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*.06})`;x.fillRect(Math.random()*w,Math.random()*h,3,3)}x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,0,w,5);x.fillStyle='rgba(0,0,0,.14)';x.fillRect(0,h-9,w,9)}
 const n=4,gw=38,gh=60,gap=(w-n*gw)/(n+1),wy=26;for(let i=0;i<n;i++){const wx=gap+i*(gw+gap);if(lit){x.fillStyle=hash2(seed*7+i,col)>.38?'#ffd68a':'#000';x.fillRect(wx,wy,gw,gh)}else{const g=x.createLinearGradient(0,wy,0,wy+gh);g.addColorStop(0,'#6fa6cf');g.addColorStop(1,'#223e5c');x.fillStyle=g;x.fillRect(wx,wy,gw,gh);x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.moveTo(wx,wy+gh);x.lineTo(wx+gw*.55,wy);x.lineTo(wx+gw*.8,wy);x.lineTo(wx+gw*.25,wy+gh);x.fill();x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=3;x.strokeRect(wx,wy,gw,gh);x.beginPath();x.moveTo(wx+gw/2,wy);x.lineTo(wx+gw/2,wy+gh);x.moveTo(wx,wy+gh*.5);x.lineTo(wx+gw,wy+gh*.5);x.lineWidth=1.5;x.stroke()}}})}
function bTex(lit,seed){return mk(128,128,(x,w,h)=>{x.fillStyle=lit?'#000':'#cfc6d6';x.fillRect(0,0,w,h);for(let r=0;r<5;r++)for(let c=0;c<4;c++){const wx=6+c*31,wy=6+r*25;if(lit)x.fillStyle=hash2(r*13+c,seed)>.45?'#ffcf80':'#000';else x.fillStyle='#3b3f66';x.fillRect(wx,wy,18,14)}})}
/* المدينة المحيطة + الأرضية + الإضاءة (تُبنى حسب عدد اللاعبين) */
function buildCity(){if(CITY)sc.remove(CITY);CITY=new T.Group();sc.add(CITY);const{W,D,cz}=LAY,rnd2=mulb(77);
 {const padW=W+14,padD=D+18,top=conTex.clone();top.needsUpdate=true;top.repeat.set(padW/9,padD/9);top.wrapS=top.wrapT=T.RepeatWrapping;const sd=new T.MeshLambertMaterial({color:0x948c82}),pad=new T.Mesh(new T.BoxGeometry(padW,.24,padD),[sd,sd,new T.MeshLambertMaterial({map:top}),sd,sd,sd]);pad.position.set(0,.12,cz+1);pad.receiveShadow=true;CITY.add(pad);
  const hz=hzTex.clone();hz.needsUpdate=true;hz.repeat.set(padW/2,1);const hm=new T.MeshLambertMaterial({map:hz});const e1=new T.Mesh(new T.BoxGeometry(padW,.3,.7),hm);e1.position.set(0,.14,cz+1+padD/2-.35);CITY.add(e1);const hz2=hz.clone();hz2.needsUpdate=true;hz2.repeat.set(padD/2,1);const e2=new T.Mesh(new T.BoxGeometry(.7,.3,padD),new T.MeshLambertMaterial({map:hz2}));e2.position.set(-padW/2+.35,.14,cz+1);CITY.add(e2);const e3=e2.clone();e3.position.x=padW/2-.35;CITY.add(e3)}
 sun.shadow.camera.left=-W/2-14;sun.shadow.camera.right=W/2+14;sun.shadow.camera.top=36+D/2;sun.shadow.camera.bottom=-14-D/2;sun.shadow.camera.far=240;sun.position.set(-46-W*.1,42,66+cz*.5);sun.target.position.set(0,6,cz);sc.add(sun.target);sun.shadow.camera.updateProjectionMatrix();
 /* ناطحات الأفق */
 {const HS=[26,38,52,68,86,106],Rc=Math.max(150,Math.hypot(W/2,D/2)+90),wall=bTex(0,1),lit=bTex(1,3);wall.wrapS=wall.wrapT=lit.wrapS=lit.wrapT=T.RepeatWrapping;const buckets=HS.map(h=>{const g=new T.BoxGeometry(16,h,16),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*h/20);const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({map:wall,emissive:0xffffff,emissiveMap:lit}),70);m.count=0;CITY.add(m);return m});
  const dc=[0x7a68a0,0x8a6a9a,0x9a6a78,0x6a78a0,0xa07a7a,0x887a98],M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V3=new T.Vector3(),S3=new T.Vector3();
  for(let i=0;i<190;i++){const a=rnd2()*Math.PI*2,r=Rc+rnd2()*90,b=buckets[Math.min(5,Math.floor(rnd2()*rnd2()*6+ (r>Rc+50?1:0)))];if(b.count>=70)continue;const sx=.8+rnd2()*.8,sz=.8+rnd2()*.8,h=HS[buckets.indexOf(b)];E.set(0,rnd2()*3,0);Q.setFromEuler(E);V3.set(Math.cos(a)*r*1.15,h/2,cz+Math.sin(a)*r);S3.set(sx,1,sz);M.compose(V3,Q,S3);b.setMatrixAt(b.count,M);b.setColorAt(b.count,new T.Color(dc[i%6]));b.count++}
  buckets.forEach(b=>{b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true})}
 /* أعمدة إنارة ومخاريط وبراميل */
 const poleM=S2(0x3b3b44,{metalness:.6,roughness:.4}),headM=new T.MeshBasicMaterial({color:0xfff0c0});
 for(const sx of[-1,1])for(let z=cz-D/2;z<=cz+D/2;z+=15){const x=sx*(W/2+8);mesh(cy(.12,.16,7.4,8),poleM,x,3.7,z,CITY);mesh(bx(1.5,.14,.5),poleM,x-sx*.6,7.4,z,CITY);mesh(bx(1.1,.1,.4),headM,x-sx*.7,7.3,z,CITY);halo(0xffd890,7,.7,CITY,x-sx*.7,7.1,z)}
 {const cg=new T.ConeGeometry(.28,.8,10),cm=new T.MeshLambertMaterial({color:0xff6a1a}),ic=new T.InstancedMesh(cg,cm,64),bg=new T.CylinderGeometry(.5,.5,1.1,12),bm=new T.MeshLambertMaterial({color:0x2f6fb5}),ib=new T.InstancedMesh(bg,bm,24),M=new T.Matrix4();let nc=0,nb=0;
  for(let i=0;i<64;i++){const side=i%4,t=rnd2();let x,z;if(side===0){x=-W/2-1.8+rnd2();z=cz+D/2-t*D}else if(side===1){x=W/2+1.8-rnd2();z=cz+D/2-t*D}else{x=-W/2+t*W;z=cz+D/2+2.6+rnd2()*.8}M.makeTranslation(x,.24+.4,z);ic.setMatrixAt(nc++,M)}
  for(let i=0;i<24;i++){const side=i%2;M.makeTranslation(side?W/2+3.4:-W/2-3.4,.24+.55,cz+D/2-rnd2()*D);ib.setMatrixAt(nb++,M)}
  ic.castShadow=true;ib.castShadow=true;CITY.add(ic);CITY.add(ib)}
}
/* مناطيد */
const BALL=[];{const st=mk(128,32,(x,w,h)=>{const c=['#ff5252','#ffd23f','#4fa8ff','#ffffff'];for(let i=0;i<8;i++){x.fillStyle=c[i%4];x.fillRect(i*16,0,16,h)}});st.wrapS=T.RepeatWrapping;
 [[-120,62,-190,.9],[150,78,-230,1.3],[40,52,-150,.7]].forEach(([x,y,z,s],i)=>{const g=new T.Group(),e=new T.Mesh(new T.SphereGeometry(7,20,14),new T.MeshLambertMaterial({map:st,emissive:0x331a10}));e.scale.set(1,1.2,1);e.position.y=9;g.add(e);const b=new T.Mesh(new T.BoxGeometry(2.4,1.6,2.4),new T.MeshLambertMaterial({color:0x8a5a2a}));b.position.y=-1;g.add(b);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>{const r=new T.Mesh(new T.CylinderGeometry(.04,.04,6,4),BM(0x333333));r.position.set(a*1.4,2.2,c*1.4);r.rotation.z=a*.2;r.rotation.x=-c*.2;g.add(r)});g.position.set(x,y,z);g.scale.setScalar(s*1.8);sc.add(g);BALL.push({g,y,ph:i*2})})}
function parkUpdate(dt,t){sky.position.copy(cam.position);CLOUDS.position.copy(cam.position);CLOUDS.rotation.y+=dt*.002;BALL.forEach((b,i)=>{b.g.position.y=b.y+Math.sin(t*.4+b.ph)*3;b.g.position.x+=dt*(.6+i*.2)*.2;b.g.rotation.y+=dt*.05});trackUpdate(dt,t)}
function drawScr(){}
/* ===== الأبراج: طوابق، رافعة، سطح ===== */
const FW=k=>Math.max(3.4,5.6-Math.floor(k/4)*.45),CRH=()=>BASE+TF*FH+7.2,HIDLE=()=>CRH()-2.7;
const FMAT={},CONC=new T.MeshLambertMaterial({color:0xd6cdbf}),DOORM=new T.MeshLambertMaterial({color:0x2a2f3c,emissive:0x9a7a30}),GLASSR=new T.MeshLambertMaterial({color:0x7fd6e8,transparent:true,opacity:.55}),METAL=S2(0x555c6a,{metalness:.6,roughness:.45}),YEL=new T.MeshLambertMaterial({color:0xf2b01e});
const fmat=ci=>FMAT[ci]||(FMAT[ci]=new T.MeshLambertMaterial({map:winTex(TWC[ci],0,ci),emissive:0xffffff,emissiveMap:winTex(TWC[ci],1,ci)}));
const AWN=new T.MeshLambertMaterial({map:stripe('#e23b3b','#ffffff',8,128,32)});
function mkFloor(p,k){const w=FW(k),h=FH-.22,g=new T.Group(),sm=fmat((p.i+(k>>1))%8);
 const b=new T.Mesh(bx(w,h,w),[sm,sm,CONC,CONC,sm,sm]);b.position.y=h/2;b.castShadow=b.receiveShadow=true;g.add(b);
 const l=mesh(bx(w+.42,.22,w+.42),CONC,0,h+.11,0,g);l.castShadow=l.receiveShadow=true;
 if(k===0){const a=mesh(bx(w*.8,.12,1.4),AWN,0,h-.55,w/2+.55,g);a.rotation.x=.32;a.castShadow=true;mesh(bx(1.1,1.7,.08),DOORM,0,.85,w/2+.05,g)}
 else if(k%3===1){mesh(bx(w*.66,.14,.9),CONC,0,.12,w/2+.42,g).castShadow=true;mesh(bx(w*.66,.55,.05),GLASSR,0,.45,w/2+.85,g)}
 return g}
function mkRoof(p){const k=TF,w=FW(k-1)-.1,g=new T.Group();mesh(bx(w+.3,.3,w+.3),CONC,0,.15,0,g).castShadow=true;[[0,w/2+.08,w+.3,.12],[0,-w/2-.08,w+.3,.12],[w/2+.08,0,.12,w],[-w/2-.08,0,.12,w]].forEach(([x,z,a,c])=>mesh(bx(a,.55,c),CONC,x,.5,z,g));
 mesh(bx(.9,.7,.9),METAL,-w*.28,.65,-w*.2,g);mesh(bx(.7,.5,1.1),METAL,w*.25,.55,-w*.25,g);mesh(cy(.5,.5,.3,12),METAL,w*.2,.6,w*.22,g);
 mesh(cy(.07,.12,5.2,8),METAL,0,2.9,0,g);const lamp=halo(0xff2a2a,1.7,1,g,0,5.6,0);g.userData.lamp=lamp;
 const col=PAL[p.i%8],fl=mk(128,80,(x,W,H)=>{x.fillStyle=hx(col);x.fillRect(0,0,W,H);x.fillStyle='#fff';x.fillRect(0,H*.4,W,H*.2);x.font='46px serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🏆',W/2,H*.5)}),fm=new T.Mesh(new T.PlaneGeometry(1.7,1.06),new T.MeshBasicMaterial({map:fl,side:T.DoubleSide}));fm.position.set(.9,5,0);g.add(fm);g.userData.flag=fm;g.visible=false;return g}
/* الرافعة + المنصة */
const LATM={};function latMat(len,vert){const k=len.toFixed(1)+vert;return LATM[k]||(LATM[k]=(()=>{const t=mk(64,64,(x,w,h)=>{x.strokeStyle='#f2b01e';x.lineWidth=6;x.strokeRect(3,0,w-6,h);x.lineWidth=4;x.beginPath();x.moveTo(3,h);x.lineTo(w-3,0);x.moveTo(3,0);x.lineTo(w-3,h);x.stroke()});t.wrapS=t.wrapT=T.RepeatWrapping;vert?t.repeat.set(1,len/1.2):t.repeat.set(len/1.2,1);return new T.MeshLambertMaterial({map:t,transparent:true,alphaTest:.4,side:T.DoubleSide})})())}
function buildSite(p){const g=new T.Group();g.position.set(p.sx,0,p.sz);sc.add(g);p.tw=g;
 const col=PAL[p.i%8];mesh(bx(8.6,.5,8.6),CONC,0,BASE-.25,0,g).receiveShadow=true;mesh(bx(8.8,.14,8.8),new T.MeshLambertMaterial({color:col,emissive:col,emissiveIntensity:.25}),0,.1,0,g);
 const hz=hzTex.clone();hz.needsUpdate=true;hz.repeat.set(4,1);const fr=mesh(bx(8.8,.28,.2),new T.MeshLambertMaterial({map:hz}),0,.24,4.42,g);
 const Hc=CRH(),mx=-3.6;
 const mast=mesh(bx(.6,Hc,.6),latMat(Hc,1),mx,Hc/2,0,g);mesh(bx(.9,.5,.9),YEL,mx,BASE+.25,0,g);
 const jl=11.2,jc=mx+jl/2-2.6;mesh(bx(jl,.55,.55),latMat(jl,0),jc,Hc+.1,0,g);mesh(bx(1.1,1.0,1.1),YEL,mx,Hc-.4,0,g);mesh(cy(0,.55,1.7,4),YEL,mx,Hc+1.45,0,g);
 mesh(bx(1.6,1.1,1.1),new T.MeshLambertMaterial({color:0x555a66}),mx-3.5,Hc-.1,0,g);mesh(bx(1.1,.9,1),YEL,mx+.2,Hc-1.2,.9,g);p.bl=halo(0xff3030,2,1,g,mx+jl-2.6,Hc+.55,0);
 mesh(bx(.4,.4,.5),METAL,0,Hc-.28,0,g);
 const hk=new T.Group();g.add(hk);p.hk=hk;const cb=mesh(cy(.04,.04,1,5),BM(0x222222),0,0,0,hk);hk.userData.cab=cb;mesh(bx(.5,.45,.5),YEL,0,0,0,hk);
 const sl=new T.Mesh(new T.ConeGeometry(.55,1.8,4,1,true),new T.MeshBasicMaterial({color:0x222222,wireframe:true}));sl.position.y=-1.1;sl.rotation.y=Math.PI/4;hk.add(sl);hk.userData.sl=sl;hk.userData.hy=0;
 p.fg=new T.Group();p.fg.position.y=0;g.add(p.fg);p.fls=[];p.roof=mkRoof(p);g.add(p.roof);p.sl=null;
 hookSet(p,HIDLE());g.traverse(o=>{if(o.isMesh&&!o.castShadow&&o!==mast)o.castShadow=false})}
function hookSet(p,hy){const hk=p.hk;hk.position.y=hy;hk.userData.hy=hy;const top=CRH()-.4,len=Math.max(.1,top-hy),c=hk.userData.cab;c.scale.y=len;c.position.y=len/2}
function addFloor(p,k){const g=mkFloor(p,k);g.position.y=BASE+k*FH;p.fg.add(g);p.fls[k]=g;return g}
function startDrop(p){const k=p.fl,g=mkFloor(p,k),yT=BASE+k*FH,y0=HIDLE()-2.05-FH,dist=Math.max(1,y0-yT);g.position.y=y0;g.scale.setScalar(.2);p.fg.add(g);p.fls[k]=g;
 p.dr={k,g,y0,yT,t:0,dur:clamp(dist/17,.5,1.3),hit:0,hy:0};const w=FW(k)/5.6;p.hk.userData.sl.scale.set(w,1,w)}
function impact(p,k){const w=FW(k),y=BASE+k*FH+.4,now=performance.now();p.fl=k+1;p.wob=Math.min(2.5,p.wob+.9);
 const cx=p.sx,cz=p.sz;spark(new T.Vector3(cx,y,cz+w/2+.4),[0xe6d8c0,0xffffff,0xc9b898],12,-1);spark(new T.Vector3(cx-w/2-.3,y,cz),[0xe6d8c0,0xffffff],6,-1);spark(new T.Vector3(cx+w/2+.3,y,cz),[0xe6d8c0,0xffffff],6,-1);
 const mine=V&&isMe(p);SHK=Math.max(SHK,mine?1:V?.12:.35);if((V?mine:true)&&now-thudT>140){thudT=now;try{tone(70,.24,0,'sine',.24,38);noise(.18,520,110,.13);tone(1250,.05,.02,'square',.025)}catch(e){}}
 towerLand(p)}
function towerLand(p){if(p.fl>=TF){p.roof.visible=true;p.roofT=0;p.roof.position.y=BASE+TF*FH;p.roof.scale.setScalar(.01);
  if(!V&&!p.fin){S.fc=(S.fc||0)+1;p.fin=S.fc;p.d=100;const b=FIN_B[p.fin-1]||20;p.pts+=b;p.q=null;popup(p.home,'🏆 +'+b,'#ffd23f',3.6);const tp=new T.Vector3(p.sx,BASE+TF*FH+9,p.sz+1);firework(tp,[0xffd23f,0xff5d9e,0x3b9cff],36);sfx2.cheer();annFinish(p);if(p.fin===1){flare(p);S.endT=18;S.fx={p,t:6}}hud();card();if(P.every(q=>q.fin)){S.endT=4;musicStop()}}}}
function dropStep(p,dt){const d=p.dr,g=d.g;d.t+=dt;const A=.3,B=d.dur,C=.1,D=.32;
 if(d.t<A){g.scale.setScalar(.2+.8*ease(d.t/A));g.position.y=d.y0;g.position.x=0;hookSet(p,g.position.y+FH+2.05)}
 else if(d.t<A+B){const u=(d.t-A)/B,e=u<.5?2*u*u:1-2*(1-u)*(1-u);g.scale.setScalar(1);g.position.y=d.y0+(d.yT+.28-d.y0)*e;g.position.x=Math.sin(d.t*3.4)*.22*(1-u);g.rotation.z=Math.sin(d.t*2.6)*.03*(1-u);hookSet(p,g.position.y+FH+2.05)}
 else if(d.t<A+B+C){const u=(d.t-A-B)/C;g.position.y=d.yT+.28*(1-u*u);g.position.x=0;g.rotation.z=0;hookSet(p,g.position.y+FH+2.05)}
 else{if(!d.hit){d.hit=1;g.position.set(0,d.yT,0);g.rotation.z=0;d.hy=g.position.y+FH+2.05;impact(p,d.k)}const u=clamp((d.t-A-B-C)/D,0,1),s=Math.sin(u*Math.PI)*(1-u);g.scale.set(1+.06*s,1-.09*s,1+.06*s);hookSet(p,d.hy+(HIDLE()-d.hy)*ease(u));if(u>=1){g.scale.setScalar(1);p.dr=null}}}
function towerStep(p,dt,t){if(!p.fg)return;
 while(p.flT-p.fl>1&&!p.dr){addFloor(p,p.fl);p.fl++}
 if(!p.dr&&p.fl<p.flT&&p.fl<TF)startDrop(p);
 if(p.dr)dropStep(p,dt);else if(p.hk){const hy=HIDLE()+Math.sin(t*1.1+p.i)*.12;hookSet(p,hy);p.hk.position.x=Math.sin(t*.8+p.i)*.1}
 if(p.wob>0){p.fg.rotation.z=Math.sin(t*13+p.i)*.011*p.wob;p.fg.rotation.x=Math.cos(t*10+p.i)*.006*p.wob;p.wob*=Math.exp(-dt*2.2);if(p.wob<.01){p.wob=0;p.fg.rotation.z=p.fg.rotation.x=0}}
 const r=p.roof;if(r&&r.visible){p.roofT=Math.min(1,(p.roofT||0)+dt*1.6);const u=p.roofT,s=u<1?(1+.25*Math.sin(u*Math.PI))*ease(u):1;r.scale.setScalar(Math.max(.01,s));const lp=r.userData.lamp;if(lp)lp.material.opacity=.45+.55*(Math.sin(t*5)>0?1:.2);const fm=r.userData.flag;if(fm){fm.rotation.y=Math.sin(t*3+p.i)*.3;fm.position.y=3.2+Math.min(1,p.roofT)*1.8}
  if(p.fin&&!p.sl){p.sl=new T.Group();[0,Math.PI].forEach(a=>{const c=new T.Mesh(new T.CylinderGeometry(.1,2.4,34,12,1,true),new T.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));c.position.y=17;const h=new T.Group();h.add(c);h.rotation.y=a;h.rotation.z=.35;p.sl.add(h)});p.sl.position.y=5.3;r.add(p.sl)}
  if(p.sl)p.sl.rotation.y+=dt*1.4}
 if(p.bl)p.bl.material.opacity=.4+.6*(Math.sin(t*3)>0?1:.1)}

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
 /* خط كرتوني حول الشخصية حتى تبرز من الخلفية */if(n<=14||isMe(p)){const OL=M.outl||(M.outl=new T.MeshBasicMaterial({color:0x0b1020,side:T.BackSide}));const ms=[];c.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type!=='PlaneGeometry'&&!o.material.transparent)ms.push(o)});ms.forEach(o=>{const q=new T.Mesh(o.geometry,OL);q.scale.setScalar(1.12);o.add(q)})}
 if(isMe(p)){const hb=new T.Sprite(hmat(0xfff07a,.55));hb.scale.set(4.2,5,1);hb.position.set(0,1.8,0);hb.renderOrder=-1;g.add(hb)}
 if(!V||isMe(p))c.traverse(o=>{if(o.isMesh)o.castShadow=true});
 return g}
function layout(){const n=P.length;if(!n)return;const c1=n<=14?n:Math.round(n*.42),c2=n-c1;
 P.forEach((p,i)=>{const rg=i<c1?0:1,idx=rg?i-c1:i,cnt=rg?c2:c1,RX=rg?28.5:(n<=14?Math.max(13,Math.min(22,n*1.75)):19.5),RZ=rg?20.5:(n<=14?Math.max(9.5,Math.min(15.5,n*1.25)):13.5),a=Math.PI/2+(idx+(rg?.5:0))/cnt*Math.PI*2,x=Math.cos(a)*RX,z=Math.sin(a)*RZ;
  p.yaw=Math.atan2(-x,-z);p.g.position.set(x,0,z);p.g.rotation.y=p.yaw;p.g.updateMatrixWorld(true);p.home=new T.Vector3(x,.4,z)});ovKey=''}
function disposeObj(o){const seen=new Set();o.traverse(q=>{if(q.isMesh||q.isSprite){[].concat(q.material||[]).forEach(m=>{if(m&&!seen.has(m)&&!Object.values(M).includes(m)){seen.add(m);m.map&&!TEX.includes(m.map)&&m.map.dispose();m.dispose()}})}})}
function freeKid(p){if(!p||!p.g)return;if(p.tw){sc.remove(p.tw);p.tw=null}if(p.hk){sc.remove(p.hk);p.hk=null}if(p.kb)sc.remove(p.kb);p.g.parent&&p.g.parent.remove(p.g);disposeObj(p.g);[p.tex,p.nt,p.youTex,p.shirtT].forEach(t=>{if(t){t.dispose();const k=TEX.indexOf(t);if(k>=0)TEX.splice(k,1)}})}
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
 else if(a==='dig'){const q=Math.sin(k*9);ra=-2.4+Math.max(0,q)*2.6;la=-.4;lean=.35;ll=-.3;rl=.3;by=.05}
 else if(a==='fall'){la=ra=-3+Math.sin(k*20)*.2;ll=-.4;rl=.4;lz=-.5;rz=.5;by=.2}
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
 make(names);introT=V?0:3.4;{const ti=document.createElement('div');ti.className='gsti';ti.innerHTML='<b>⚔️ مغامرة الأبطال الجانبية</b><span>اقفز ⬆ وتسلّق واحفر واسقط عبر أربع مغامرات! أجب سؤالك لتكمل، وأول من يهزم زيروكس يفوز 🏆</span>';hudEl.appendChild(ti);setTimeout(()=>ti.remove(),3300)}S={i:0,r:Math.random(),deck:mix(bank),over:false,ph:0,bt:0,bd:BON,bid:0,run:[],w:0,got:{},nb:0};sfx.whistle();ask()}
function ask(){const item=S.deck[S.i];Object.assign(S,{item,opts:mix([item.a,...item.w]),left:SEC,ph:0,shown:false,got:{},first:false,sel:null,w:0,run:[]});
 RC3D.ask(S,SEC,P.map(p=>({name:p.name})),'سباق بناء البرج');S.tot=S.left;const h=document.getElementById('rc3dh');if(h){h.style.top='auto';h.style.bottom='2px'}card();hud()}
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
function win(){if(!S||S.over)return;try{musicStop();stopRead()}catch(e){}S.over=S.shown=true;S.ph=4;RC3D.fin();window.rcRec&&rcRec(P);try{RCW.win()}catch(e){}sfx.win();cheer=1.6;const r=rank(),w=winners(),e=$('.end'),an=P.filter(p=>p.ans).length,wp=P.find(p=>p.fin===1)||r[0];
 if(wp)S.fx={p:wp,t:30};[[-14,16,0],[14,18,-4],[0,20,-12],[-8,14,6],[8,15,4]].forEach((q,k)=>setTimeout(()=>{if(!closed&&wp)firework(new T.Vector3(wp.sx+q[0],BASE+TF*FH+q[1],wp.sz+q[2]),[[0xffd23f,0xff6bd6],[0x5ad8ff,0xffffff],[0x7dff9a,0xffd23f]][k%3],46)},k*380));
 const sv=[...P].sort((a,b)=>b.n-a.n)[0],bd=[];if(sv&&sv.n>0)bd.push('✅ أكثر إجابات صحيحة: '+esc2(sv.name)+' ('+sv.n+')');
 e.hidden=false;e.innerHTML=`${window.RCW?RCW.h(w):''}<h2>🏆 ${w.length?(w.length>1?'الفائزون: ':'الفائز: ')+esc2(w.join(' و ')):'بناء رائع للجميع'}</h2><div>🏗️ شارك ${an} من ${P.length} (${P.length?Math.round(an/P.length*100):0}%) — إجابات صحيحة: ${P.reduce((s,p)=>s+p.n,0)}</div>${bd.length?`<div class="tags">${bd.map(b=>`<span>${b}</span>`).join('')}</div>`:''}<div class="tags">${r.map((p,i)=>`<span>${i+1}. ${p.fin?'🏁':''}${esc2(p.name)} — ${p.pts} (${p.flT}/${TF} طابق)</span>`).join('')}</div><div><button data-c="again">🔁 إعادة</button> <button data-c="close">✖ إغلاق</button></div>`;hud()}
let endT=0,introT=0;
const setBon=v=>{BON=clamp(Math.round(+v||10),3,20);el.querySelectorAll('[data-bon],[data-bon2]').forEach(x=>x.value=BON)};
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
 R.dispose();try{R.forceContextLoss()}catch(e){}try{ac&&ac.close()}catch(e){}ac=null;el.remove();document.body.classList.remove('toweron')}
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
const FIN_B=[50,40,30],RSPD=9,ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر'];
const ordName=n=>n<=10?ORD[n-1]:('رقم '+n);
function layout(){const n=P.length;if(!V)TF=clamp(Math.round(+BON||10),3,20);const rows=n<=10?1:n<=24?2:3,cols=Math.ceil(n/rows);LAY={n,rows,cols,W:(cols-1)*SP+11,D:(rows-1)*RZ+11,cz:-(rows-1)*RZ/2};buildCity();
 P.forEach((p,i)=>{const c=i%cols,r=Math.floor(i/cols),cnt=r===rows-1?n-r*cols:cols;
  ['d','dl','stb','bst','qT','wait','fl','flT','wob','dS','gcool','roofT'].forEach(k=>{p[k]=0});p.fin=0;p.dr=null;p.sl=null;
  p.sx=(c-(cnt-1)/2)*SP;p.sz=-r*RZ;p.sk=.55+((i*37)%10)/25;
  if(n>14&&p.lab){p.lab.scale.set(2.2,.83,1);p.lab.position.y=3.5}
  if(p.base){p.base.children.forEach(ch=>{ch.visible=p.orbs.includes(ch)?false:ch===p.ring})}
  buildSite(p);const sc2=n>14?1.35:1.6;p.g.rotation.y=0;p.g.scale.setScalar(sc2);p.g.position.set(p.sx+3.15,BASE,p.sz+3.3);p.home=new T.Vector3(p.sx+3.15,BASE+3.3*sc2/1.6,p.sz+3.3)});ovKey=''}
function reward(p,g){p.rw={t:0,d:1.1,g,ly:0,fired:1};spark(p.home,[0xffe45c,0x5ad8ff,0xff6bd6],g>10?26:16);popup(p.home,'+'+g,g>10?'#ffd23f':'#8dffb0');if(g>10)popup(new T.Vector3(p.home.x,p.home.y+1.1,p.home.z),'⚡ سريع','#ff9ad5',3.2);p.stop=0;if(!V||isMe(p))sfx.ok(g)}
function pulse(p){p.pu=1;p.stop=1;if(!V)sfx.miss()}
function rewardMove(p){return p.runA||'celebrate'}
function afterReveal(){}function goNext(){}function reveal(){}function startBonus(){}function initBonus(){}function cleanBonus(){BN=null}function endBonus(){}function bnRep(){return null}
/* الترتيب: من وصل أولاً، ثم الأبعد مسافة */
function rank(){return[...P].sort((a,b)=>((a.fin||999)-(b.fin||999))||(b.d-a.d)||(b.pts-a.pts))}
function winners(){const f=P.filter(p=>p.fin===1);if(f.length)return f.map(p=>p.name);const m=Math.max(0,...P.map(p=>p.d));return m>0?P.filter(p=>Math.abs(p.d-m)<.01).map(p=>p.name):[]}
function begin(){window.rcAnsReset&&rcAnsReset();paused=false;$('.set').hidden=$('.end').hidden=true;$('[data-c="pause"]').textContent='⏸️ إيقاف';
 const rv=Math.random();TF=clamp(Math.round(+BON||10),3,20);make(names);introT=V?0:3.4;
 {const ti=document.createElement('div');ti.className='gsti';ti.innerHTML='<b>🏗️ سباق بناء البرج</b><span>أجب صح فتهبط الرافعة طابقًا جديدًا فوق برجك — أول من يكمل '+TF+' طوابق يفوز!</span>';hudEl.appendChild(ti);setTimeout(()=>ti.remove(),3300)}
 S={i:0,r:rv,over:false,ph:5,bt:0,bd:BON,bid:0,run:[],w:0,got:{},nb:0,seq:0,fc:0,t0:3.6,sel:null,item:{q:''},opts:[],endT:0,fx:null,fxw:0};
 P.forEach(p=>{p.deck=mix(bank.map((_,k)=>k));p.qi=0;p.q=null;p.wait=0;p.res=null;p.fin=0});sfx.whistle();hud();card()}
function giveQ(p){if(!bank.length)return;if(p.qi>=p.deck.length){p.deck=mix(bank.map((_,k)=>k));p.qi=0}const it=bank[p.deck[p.qi++]];p.q={it,opts:mix([it.a,...it.w]),id:++S.seq};p.qT=0;p.stop=1;if(S.sel==null)S.sel=P.indexOf(p);card()}
/* إجابة طالب على سؤاله الخاص (من جهازه أو باختيار المعلم) */
function answer(i,k){const p=P[i];if(!S||S.over||paused||!p||!p.q)return null;const ok=k>=0&&p.q.opts[k]===p.q.it.a;window.rcAns&&rcAns(p,p.q.it,k>=0?p.q.opts[k]:'');p.ans=1;
 if(ok){const g=p.qT<=SEC*.35?15:10;p.pts+=g;p.n++;p.st=Math.min(3,p.st+1);p.res=[1,p.q.id,g];p.q=null;reward(p,g);p.flT=Math.min(TF,p.flT+1);p.d=p.flT/TF*100;p.stop=0;p.wait=2.6}
 else{p.miss++;p.st=0;p.res=[2,p.q.id,0];p.q=null;p.wait=3.3;pulse(p);p.wob=Math.max(p.wob,2.6);popup(p.home,'💥','#ff6b6b',3)}
 if(S.sel===i)S.sel=null;hud();card();return ok}
function next(){if(S&&S.sel!=null&&P[S.sel]&&P[S.sel].q)answer(S.sel,-1)}
function tm(){const t=$('[data-t]');const p=S&&S.sel!=null?P[S.sel]:null;if(t)t.textContent=p&&p.q?'⏱️'+Math.ceil(Math.max(0,SEC-p.qT)):''}
/* بطاقة المعلم: من ينتظر سؤالاً، وسؤال الطالب المختار (وضع الفصل) */
function card(){const c=$('.card');if(!S||V)return;c.hidden=false;const wait=P.map((p,i)=>[p,i]).filter(([p])=>p.q);if(S.sel!=null&&!(P[S.sel]&&P[S.sel].q))S.sel=wait.length?wait[0][1]:null;
 const p=S.sel!=null?P[S.sel]:null,C=['#1e88e5','#f08a1c','#8b3fc4','#d63a5a'];
 if(p&&S.spk!==p.q.id){S.spk=p.q.id;readQ(p.q.it.q,p.q.opts,vcNow())}
 c.innerHTML=(p?`<h3><span data-t></span> ${esc2(p.name)}: ${esc2(p.q.it.q)}</h3><div class="os">${p.q.opts.map((o,k)=>`<button data-k="${k}" style="background-color:${C[k]}">${k+1}. ${esc2(o)}</button>`).join('')}</div>`:`<h3>🏗️ البناء جارٍ — كل طالب يجيب على أسئلته من جهازه</h3>`)
 +`<div class="who">${P.map((q,i)=>`<button data-p="${i}" class="${S.sel===i?'on':''}">${q.fin?'🏁 ':q.q?'❓ ':'🧗 '}${esc2(q.name)}</button>`).join('')}</div>`;tm()}
function hud(){if(!S)return;const fc=P.filter(p=>p.fin).length,cr=P.reduce((s,p)=>s+p.n,0);$('[data-r]').textContent=`🏁 وصل ${fc} من ${P.length}`;$('[data-pc]').textContent=`✅ إجابات صحيحة: ${cr}`;
 $('aside').innerHTML=`<b>🏆 الترتيب</b><div class="pb"><i style="width:${P.length?Math.round(fc/P.length*100):0}%"></i></div>`+rank().map((p,i)=>`<div class="r"><span><i class="dot ${p.q?'':'on'}"></i>${i+1}. ${p.fin?'🏁':''}${esc2(p.name)}</span><span>${p.fin?ordName(p.fin):Math.round(p.d/LEN*100)+'%'} · ${p.pts}</span></div>`).join('')}
function flare(p){if(FLAG.dead)return;FLAG.dead=1;const f=p?new T.Vector3(p.sx,BASE+TF*FH+14,p.sz):new T.Vector3(0,30,0);[0,1,2,3,4,5].forEach(k=>setTimeout(()=>{if(closed)return;firework(new T.Vector3(f.x+(k-2.5)*5,f.y+k%3*3,f.z-k),[[0xffd23f,0xffffff],[0xff5d9e,0xffffff],[0x2dd4bf,0xfde68a]][k%3],46);try{tone(220+k*80,.25,0,'triangle',.07)}catch(e){}},k*280))}
function zoneBanner(txt,col){const d=document.createElement('div');d.className='rcov';d.style.cssText='position:absolute;inset-inline:0;top:16%;margin:auto;width:max-content;max-width:92%;z-index:9;pointer-events:none;text-align:center;font:900 clamp(1.1rem,5vw,2rem) Tajawal,sans-serif;color:#fff;background:linear-gradient(#b45309e6,#78350fe6);border:3px solid '+(col||'#ffd23f')+';border-radius:20px;padding:8px 20px;box-shadow:0 0 30px '+(col||'#ffd23f');d.textContent=txt;el.appendChild(d);try{[392,523,659].forEach((f,k)=>tone(f,.2,k*.12,'triangle',.07))}catch(e){}setTimeout(()=>d.remove(),3200)}
function annFinish(p){const b=document.createElement('div');b.style.cssText='position:absolute;inset-inline:0;top:30%;margin:auto;width:max-content;max-width:92%;z-index:9;text-align:center;background:linear-gradient(#ffe27a,#ffb300);color:#5a2a00;border:5px solid #fff;border-radius:26px;padding:10px 26px;font:900 clamp(1.2rem,3.6vw,2.2rem) Tajawal,sans-serif;box-shadow:0 10px 30px #0007;animation:gsp .5s 4 alternate';
 b.textContent='🏆 '+p.name+' أتمّ بناء البرج — المركز '+ordName(p.fin)+'!';$('.st').appendChild(b);setTimeout(()=>b.remove(),2800)}
/* رسائل الطالب: التوجيه + الإجابة */
function steerMsg(){return null}
function ownAns(nm,k,qid){const i=P.findIndex(x=>x.name===nm),p=P[i];if(!p||!p.q||qid!=='oq'+p.q.id)return null;answer(i,+k);return null}
function trackUpdate(dt,t){if(!S||!P.length)return;const now=performance.now(),live=!(V?S.pz:paused)&&!S.over;
 if(!V&&live){if(S.t0>0){S.t0-=dt;const c=Math.max(0,Math.ceil(S.t0-.6));if(c!==S.cdL){S.cdL=c;if(c<=3){sfx2.cd(c);if(!c)musicStart()}}}else if(!MU&&!muted)musicStart();if(S.endT>0&&(S.endT-=dt)<=0)win();
  if(MU){const lead=Math.max(0,...P.map(p=>p.d))/100;MU.bpm=lead>.8?156:lead>.5?144:132}}
 if(S.fx&&S.fx.t>0)S.fx.t-=dt;
 const go0=!V?S.t0<=0:true;
 P.forEach((p,i)=>{if(!p.g)return;
  if(!V){if(live&&go0&&!p.fin){if(p.q){p.qT+=dt;if(p.qT>=SEC)answer(i,-1)}else{if(p.wait>0){p.wait-=dt;if(p.wait<=0)p.stop=0}if(p.wait<=0&&p.flT<TF&&!p.dr&&p.fl>=p.flT)giveQ(p)}}p.d=p.flT/TF*100}
  else p.d+=(p.dS-p.d)*Math.min(1,dt*5);
  towerStep(p,dt,t);
  p.runA=p.fin?'celebrate':p.dr?'celebrate':null;
  if(p.stopS==null){p.stopS=new T.Sprite(new T.SpriteMaterial({map:popTex('❓','#ffffff'),transparent:true,depthTest:false}));p.stopS.renderOrder=12;p.stopS.position.set(0,3,0);p.c.add(p.stopS)}
  p.stopS.visible=!!p.stop&&!p.fin&&!p.dr&&!(V&&!isMe(p))});
 if(!V)oqBroadcast(dt)}
/* بثّ سريع من المعلم: موقع كل طالب، وسؤاله الحالي، ونتيجة آخر إجابة */
let oqT=0;
function oqBroadcast(dt){if(!S)return;oqT+=dt;if(oqT<.25)return;oqT=0;const s=P.map((p,i)=>[i,p.flT,(!p.fin&&S.t0<=0?4:0)|((p.q||p.wait>0)?16:0),p.q?[p.q.id,p.q.it.q,p.q.opts,Math.max(0,Math.ceil(SEC-p.qT)),p.q.it.img&&/^https?:/.test(p.q.it.img)?p.q.it.img:0]:0,p.res||0,p.fin||0,p.pts,p.miss]);
 try{RC3D.bc({t:'q3d',oq:{r:S.r,t0:Math.max(0,S.t0),vc:vcNow(),tf:TF,s}})}catch(e){}}
/* جهاز الطالب: بطاقة السؤال المميزة وسط الشاشة */
let OQ=null;
function oqUI(){if(OQ)return OQ;const d=document.createElement('div');d.className='rcov';d.style.cssText='position:absolute;inset:0;z-index:20;display:none;align-items:flex-end;justify-content:center;padding:10px 10px 12px;background:linear-gradient(transparent 35%,#0b1640b0 100%);direction:rtl';
 d.innerHTML=`<style>@keyframes oqin{from{opacity:0;transform:scale(.6) translateY(30px)}60%{transform:scale(1.04)}}@keyframes oqok{0%{transform:scale(.4)}60%{transform:scale(1.15)}100%{transform:scale(1)}}@keyframes oqsh{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}
.oqc{width:min(620px,100%);background:linear-gradient(#ffffff,#eef4ff);border:5px solid #ffd23f;border-radius:28px;padding:14px;box-shadow:0 0 0 4px #ff5d9e,0 18px 40px #000a;text-align:center;animation:oqin .45s cubic-bezier(.2,1.4,.4,1)}
.oqh{display:flex;justify-content:space-between;align-items:center;font:900 15px Tajawal,sans-serif;color:#5a2a00;margin-bottom:6px}.oqh b{background:#ffd23f;border-radius:99px;padding:2px 12px}
.oqb{height:9px;background:#dfe8f8;border-radius:9px;overflow:hidden;margin-bottom:10px}.oqb i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#ffd23f);border-radius:9px;transition:width .3s linear;margin-inline-start:auto}
.oqq{font:900 clamp(1.2rem,5vw,1.8rem) Tajawal,sans-serif;color:#14213d;margin:4px 0 12px;line-height:1.45}.oqq img{display:block;max-height:22vh;max-width:100%;margin:0 auto 8px;border-radius:12px}
.oqo{display:grid;grid-template-columns:1fr 1fr;gap:12px}#tower .oqo button{border:3px solid #fff!important;border-radius:20px!important;padding:20px 8px!important;min-height:74px;font:900 clamp(1.15rem,5vw,1.6rem) Tajawal,sans-serif!important;color:#fff;cursor:pointer;box-shadow:0 6px 0 #0004!important;transition:transform .1s;text-shadow:0 2px 3px #0006}#tower .oqo button:active{transform:translateY(3px)}#tower .oqo button:disabled{opacity:.55}
.oqr{font:900 clamp(1.6rem,8vw,2.8rem) Tajawal,sans-serif;padding:20px 10px;border-radius:24px;color:#fff;animation:oqok .5s}
.oqw{width:min(560px,100%);text-align:center;color:#fff;font:900 clamp(1.3rem,6vw,2.4rem) Tajawal,sans-serif;text-shadow:0 5px 0 #5a2a00,0 0 30px #ffb300;animation:oqin .6s cubic-bezier(.2,1.4,.4,1)}
.oqw small{display:block;font-size:.42em;margin-top:10px;text-shadow:0 2px 6px #000a}.oqw .tr{font-size:1.6em;line-height:1.1;filter:drop-shadow(0 8px 16px #000a);animation:oqok 1s infinite alternate}</style><div data-in></div>`;
 el.appendChild(d);OQ={d,in:d.querySelector('[data-in]'),id:0,res:0,fin:0,lock:0,rt:0};
 OQ.in.addEventListener('click',e=>{if(e.target.closest('[data-rd]')){if(OQ.qd)readQ(OQ.qd[0],OQ.qd[1],VC);return}const b=e.target.closest('[data-o]');if(!b||OQ.lock)return;stopRead();OQ.lock=1;OQ.in.querySelectorAll('[data-o]').forEach(x=>x.disabled=true);b.style.outline='5px solid #14213d';try{NETC.send({t:'a3d',id:uid,qid:'oq'+OQ.id,k:+b.dataset.o})}catch(x){}tone(660,.08,0,'triangle',.08)});return OQ}
function oqShow(html,mode){const o=oqUI();o.d.style.display='flex';o.d.style.alignItems='flex-end';o.in.innerHTML=html;o.mode=mode}
function oqHide(){if(OQ){OQ.d.style.display='none';OQ.mode=''}}
function oqRecv(q){if(!S||q.r!==S.r)return;const now=performance.now();S.t0s=q.t0;VC=q.vc||VC;{const c=Math.max(0,Math.ceil(q.t0-.6));if(q.t0>0||S.cdS>0){if(c!==S.cdS){S.cdS=c;if(c<=3)sfx2.cd(c)}}}
 q.s.forEach(([i,fl,f,qq,res,fin,pts,miss])=>{const p=P[i];if(!p)return;
  p.goS=!!(f&4);p.flT=Math.max(p.flT,fl);p.dS=fl/TF*100;p.pts=pts;p.miss=miss;p.stop=!!qq||!!(f&16);p.qS=!!qq;
  if(p.rsId===undefined)p.rsId=res?res[1]:0;else if(res&&res[1]!==p.rsId){p.rsId=res[1];if(res[0]===2){p.wob=Math.max(p.wob,2.6);popup(p.home,'💥','#ff6b6b',3);if(isMe(p))p.pu=1}}
  if(fin&&!p.fin){p.fin=fin;if(fin===1){flare(p);S.fx={p,t:6}}popup(p.home,'🏁 '+ordName(fin),'#ffd23f',3.4);firework(new T.Vector3(p.sx,BASE+TF*FH+9,p.sz+1),[0xffd23f,0xff5d9e,0x3b9cff],24)}
  if(!isMe(p))return;const o=oqUI();
  if(p.goS&&!S.hint){S.hint=1;zoneBanner('🏗️ أجب إجابة صحيحة لتهبط الرافعة طابقًا جديدًا فوق برجك!','#ffd23f')}
  if(fin){if(o.fin!==fin){o.fin=fin;stopRead();sfx2.cheer();oqShow(`<div class="oqw"><div class="tr">${fin===1?'🏆':fin===2?'🥈':fin===3?'🥉':'🏅'}</div>مبروك يا ${esc2(p.name)}!<br>أتممت بناء البرج — المركز ${ordName(fin)} 🏗️<small>⭐ ${pts} نقطة — تابع زملاءك حتى النهاية</small></div>`,'win');setTimeout(()=>{if(OQ&&OQ.mode==='win')oqHide()},6000)}return}
  if(res&&res[1]!==o.res){o.res=res[1];o.rt=now;if(res[0]===1){stopRead();o.hold=1100;oqShow(`<div class="oqr" style="background:linear-gradient(#22c55e,#15803d)">✅ صح! +${res[2]}<br><small style="font-size:.5em">طابق جديد يرتفع في برجك 🏗️</small></div>`,'res');sfx2.right();setTimeout(()=>sfx2.whoosh(),350)}
   else{stopRead();oqShow(`<div class="oqr" style="background:linear-gradient(#ef4444,#b91c1c);animation:oqsh .5s">❌ خطأ — اهتز البرج!<br><small style="font-size:.5em">فكّر جيدًا… يمكنك المتابعة بعد</small><br><b data-cd style="display:inline-block;font-size:1.6em;min-width:1.6em;background:#fff;color:#b91c1c;border-radius:50%;margin-top:6px;line-height:1.6em">3</b></div>`,'res');sfx2.wrong();o.hold=3000;{const rid=o.res;[1,2].forEach(k=>setTimeout(()=>{if(!OQ||OQ.res!==rid||OQ.mode!=='res')return;const e=OQ.in.querySelector('[data-cd]');if(e){e.textContent=3-k;try{tone(660,.09,0,'square',.05)}catch(x){}}},k*1000))}}}
  if(o.mode==='res'&&now-o.rt<(o.hold||1100))return;
  if(qq){const[id,txt,opts,left,img]=qq;if(o.id!==id||o.mode!=='q'){o.id=id;o.lock=0;const C=['#1e88e5','#f08a1c','#8b3fc4','#16a34a'];
    oqShow(`<div class="oqc"><div class="oqh"><span>🏗️ أجب لتبني الطابق التالي <button data-rd style="border:0;background:#ffd23f;border-radius:99px;padding:2px 10px;font:900 14px Tajawal,sans-serif;cursor:pointer">🔊</button></span><b data-ql>⏱️ ${left}</b></div><div class="oqb"><i data-qb style="width:100%"></i></div><div class="oqq">${img?`<img src="${esc2(img)}" alt="">`:''}${esc2(txt)}</div><div class="oqo">${opts.map((x,k)=>`<button data-o="${k}" style="background:linear-gradient(#ffffff40,#ffffff00 50%),${C[k]}!important"><span style="display:inline-block;width:1.6em;height:1.6em;line-height:1.6em;border-radius:50%;background:#fff;color:#14213d;margin-inline-end:8px;font-size:.8em">${k+1}</span>${esc2(x)}</button>`).join('')}</div></div>`,'q');sfx2.newq();o.max=Math.max(left,1);o.qd=[txt,opts];o.tl=left;setTimeout(()=>{if(OQ&&OQ.mode==='q'&&OQ.id===id)readQ(txt,opts,VC)},350)}
   if(left!==o.tl){o.tl=left;if(left<=5&&left>0)sfx2.tense(left)}
   const ql=o.in.querySelector('[data-ql]'),qb=o.in.querySelector('[data-qb]');if(ql)ql.textContent='⏱️ '+left;if(qb)qb.style.width=Math.round(left/o.max*100)+'%'}
  else if(o.mode==='q'||(o.mode==='res'&&now-o.rt>=(o.hold||1100)))oqHide()})}
/* تحكم الطالب: أزرار ◀ ⬆ ▶ + الأسهم/المسافة + السحب على الشاشة */
let SC=null;
function steerSetup(){}
function steerFree(){if(OQ){OQ.d.remove();OQ=null}try{cam.clearViewOffset()}catch(e){}}
function steerLocal(){}
/* الكاميرا */
let VO=0;
function towerCam(p,t,asp,out,look){const fl=Math.max(1,p.fl),H=BASE+fl*FH,Dh=1.75*(H+5.5),Dw=6.2/(.4245*Math.min(asp,1.5));let D=Math.max(15,Dh,Dw),ang=-.42+Math.sin(t*.23+p.i)*.3,ty=(H+2.5)/2+Math.min(3,H*.04),el2=.15+.1*clamp(H/30,0,1);
 if(p.fin){ang=t*.42;D*=1.28;ty+=3;el2=.3}
 out.set(p.sx+Math.sin(ang)*D,ty+D*el2,p.sz+Math.cos(ang)*D);look.set(p.sx,ty,p.sz)}
function ovFitTw(asp){const key=W+'|'+H+'|'+top+'|'+P.length+'|'+TF;if(key===ovKey||!W||!H)return;ovKey=key;cam.fov=44;cam.updateProjectionMatrix();const{W:lw,D:ld,cz}=LAY,Hc=CRH()+2,c=new T.Vector3(0,Hc*.36,cz),dir=new T.Vector3(0,.5,1).normalize(),v=new T.Vector3();
 const pts=[];[-1,1].forEach(sx=>[-1,1].forEach(sz=>{pts.push(new T.Vector3(sx*(lw/2+2),0,cz+sz*(ld/2+1)),new T.Vector3(sx*(lw/2+1),Hc,cz+sz*(ld/2)))}));
 for(let d=30;d<1200;d*=1.015){cam.position.copy(c).addScaledVector(dir,d);cam.lookAt(c);cam.updateMatrixWorld();if(pts.every(q=>{v.copy(q).project(cam);return Math.abs(v.x)<.97&&v.y>-.92&&v.y<.9&&v.z<1}))break}
 ovP.copy(cam.position);ovL.copy(c);LAY.fd=ovP.distanceTo(c)}
function cameraUpdate(dt,t){const me=V&&P.find(isMe);if(!P.length)return;const asp=(W/H)||1;let vt=0;
 if(me){if(cam.fov!==46){cam.fov=46;cam.updateProjectionMatrix()}towerCam(me,t,asp,tmpW,tmpV);if(!me.camI){me.camI=1;ovP.copy(tmpW);ovL.copy(tmpV);VO=.04}const k=Math.min(1,dt*2.6);ovP.lerp(tmpW,k);ovL.lerp(tmpV,Math.min(1,dt*3.2));vt=OQ&&OQ.mode==='q'?.21:OQ&&OQ.mode==='res'?.13:.04;cam.position.copy(ovP);cam.lookAt(ovL)}
 else{ovFitTw(asp);const d=LAY.fd||60;tmpW.copy(ovP);tmpW.x+=Math.sin(t*.17)*d*.07;tmpW.y+=Math.sin(t*.13)*d*.02;
  if(introT>0){introT=Math.max(0,introT-dt);const u=ease(1-introT/3.4);tmpV.set(-(LAY.W*.55+26)*(1-u),7+10*u,LAY.cz+LAY.D*.5+30+d*.2*u);cam.position.copy(tmpV).lerp(tmpW,u);cam.lookAt(new T.Vector3(0,3+ovL.y*u,LAY.cz).lerp(ovL,u));return}
  const fx=S&&S.fx&&S.fx.t>0&&S.fx.p;if(S)S.fxw+=((fx?1:0)-S.fxw)*Math.min(1,dt*2.2);
  if(S&&S.fxw>.01){const fp=S.fx.p;towerCam(fp,t,asp,tmpV,ovL.clone().set(0,0,0));const lk=new T.Vector3(fp.sx,(BASE+fp.fl*FH+2.5)/2+3,fp.sz),w=ease(clamp(S.fxw,0,1));cam.position.copy(tmpW).lerp(tmpV,w);cam.lookAt(new T.Vector3().copy(ovL).lerp(lk,w))}
  else{cam.position.copy(tmpW);cam.lookAt(ovL)}}
 VO+=(vt-VO)*Math.min(1,dt*4);if(VO>.004)cam.setViewOffset(W,H,0,Math.round(VO*H),W,H);else if(cam.view&&cam.view.enabled)cam.clearViewOffset();
 if(SHK>.01){const s=SHK*.42;cam.position.x+=(Math.random()-.5)*s;cam.position.y+=(Math.random()-.5)*s;SHK*=Math.exp(-dt*7)}else SHK=0}
function hudUpdate(){const sb=hudEl.children[0],bn=hudEl.children[1],mg=hudEl.children[2];const me=V&&P.find(isMe);
 if(me){sb.hidden=false;const rk=rank().indexOf(me)+1;const t=me.fin?'🏁 المركز '+ordName(me.fin):me.goS?('🏗️ '+me.flT+'/'+TF+' طابق — المركز '+rk+' من '+P.length):(me.stop?'🏗️ أجب لتبني الطابق':'⏳ استعد…');if(sb.textContent!==t)sb.textContent=t;sb.style.right='8px';sb.style.top='calc(var(--bt,0px) + 8px)'}else sb.hidden=true;
 if(!V&&S&&!S.over){const f=rank().filter(p=>p.fin).slice(0,4);const t=S.t0>0?'🏁 استعدوا… '+Math.ceil(S.t0):f.length?'🏆 '+f.map(p=>ordName(p.fin)+': '+p.name).join(' — '):'🏗️ أجيبوا لتبنوا الطوابق — أول من يكمل '+TF+' طوابق يفوز';bn.hidden=false;if(bn.textContent!==t)bn.textContent=t}else if(V&&S&&S.t0s>0){const t='🏁 استعد… '+Math.ceil(S.t0s);bn.hidden=false;if(bn.textContent!==t)bn.textContent=t}else bn.hidden=true;
 if(msgT>0)msgT-=.016,mg.hidden=false;else mg.hidden=true}
if(V&&!RC3D.__oqo){const o=RC3D.show;RC3D.__oqo=o;RC3D.show=function(d){if(d&&d.oq){try{oqRecv(d.oq)}catch(e){}return}return o.call(this,d)}}

/* ===== الربط مع شاشات الطلاب (RC3D) ===== */
RC3D.reg('tower',el,()=>{try{window.__twSend&&window.__twSend()}catch(e){}return S&&{r:S.r,over:S.over,ph:S.ph,bt:0,bd:0,bid:0,tf:TF,pz:paused?1:0,run:[],p:P.map(p=>[p.name,p.pts,p.st,p.n,p.miss,Math.round((p.d||0)*10),p.fin||0,p.stop?1:0,p.q||p.wait>0?0:1,0,p.flT])}},d=>{
 if(d.tf)TF=d.tf;
 if(!S||S.r!==d.r){make(d.p.map(x=>x[0]));S={r:d.r,i:0,ph:0,bt:0,bd:0,bid:0,run:[],pz:0,got:{},over:false,fx:null,fxw:0};d.p.forEach((x,i)=>{const p=P[i];if(p)Object.assign(p,{pts:x[1],st:x[2],n:x[3],miss:x[4],d:x[5]/10,dS:x[5]/10,fin:x[6],stop:x[7],flT:x[10]})})}
 else d.p.forEach(([,pts,st,n,miss,d10,fin,stp,,,fl],i)=>{const p=P[i];if(!p)return;p.fin=fin;p.dS=d10/10;p.pts=pts;p.st=st;p.n=n;p.miss=miss;p.flT=Math.max(p.flT,fl)});
 S.over=!!d.over;S.pz=d.pz;S.ph=d.ph},close,()=>{W=0},R,()=>P);
if(!V){if(names.length>1&&bank.length)begin();else{$('.set').hidden=false;$('textarea').value=names.join('\n')}}
};

const sentTo=new WeakSet();
window.__twSend=function(){let code='';try{const a=JSON.parse(localStorage.getItem('rc_plugins')||'[]');const x=a.find(x=>x.id===ID);code=x?x.code:''}catch(e){}if(!code||typeof conns==='undefined')return;
 conns.forEach(c=>{try{if(c.open&&!sentTo.has(c)){c.send({t:'plug',code});sentTo.add(c)}}catch(e){}})};
function hook(){try{if(typeof CAPS!=='undefined')CAPS[KEY]=35}catch(e){}const o=window.rcPlugOpen;if(o&&!o.__tw){const w=function(k,list,who,sec){if(k===KEY&&window.towerOpen)return window.towerOpen(list,who,sec);return o.apply(this,arguments)};for(const f in o)w[f]=o[f];w.__tw=1;window.rcPlugOpen=w}}
hook();setTimeout(hook,0);setTimeout(hook,500);setInterval(hook,1500);
})();
RCGame.register({
 id:'tower',title:'سباق بناء البرج 3D',
 desc:'مدينة عند الغروب: كل طالب يبني برجه الخاص، وكل إجابة صحيحة تُنزل له رافعة طابقًا جديدًا بحركة سينمائية، والخطأ يهزّ البرج. أول من يُكمل الطوابق ويرفع العلم يفوز',
 icon:'🏗️',colors:['#f59e0b','#7c3aed'],max:30,
 player(kit,o){const g=kit.kid(o.color);return{group:g}},
 rules:{start:()=>({p:0}),correct(s){s.p++;return 10},wrong(s){}}
});
