/* Two boards with one interface: Board2D (flat, for lessons and quick play) and Board3D (a real table, three.js).
   set({pc,flip,sel,dots,last,chk,stars,ar,capW,capB}) draws a position; onTap(square) reports touches. */
const TABLES={
 qahwa:{t:tx('مقهى بغداد'),x:tx('خشب جوز دافي'),bg:'#2b1710',card:'#432619',ink:'#fdf0dd',mut:'#d3b295',acc:'#35cdbd',ai:'#06302c',L:'#e3bd88',D:'#8a4f2b',F:'#4a2614',T:'#5b2f1a',W:'#f6e3c0',B:'#3a1d12',grain:1,rough:.42,metal:0},
 rukham:{t:tx('مرمر'),x:tx('أبيض وأسود، بارد ونظيف'),bg:'#e8e4de',card:'#ffffff',ink:'#1d1a1a',mut:'#67605c',acc:'#b3182c',ai:'#ffffff',L:'#f4f1ec',D:'#6f6d72',F:'#2a282b',T:'#cfc8bf',W:'#fffdf8',B:'#29272b',grain:2,rough:.16,metal:0},
 dijla:{t:tx('ليل دجلة'),x:tx('أزرق غامق وضو مرجاني'),bg:'#08293a',card:'#0f3d54',ink:'#e9f8fc',mut:'#98c3d1',acc:'#ff8f66',ai:'#3a1204',L:'#a9d8e2',D:'#2b7089',F:'#06202e',T:'#0d3a50',W:'#f4fbff',B:'#0a2a3d',grain:0,rough:.12,metal:.15},
 butula:{t:tx('البطولة'),x:tx('أخضر وكريمي مثل البطولات'),bg:'#173f2e',card:'#22573f',ink:'#f8f5e2',mut:'#b3cfb9',acc:'#ffd94f',ai:'#2c2400',L:'#eeebd3',D:'#5f8f4e',F:'#20392c',T:'#1d4d38',W:'#fbf7e6',B:'#26302b',grain:0,rough:.5,metal:0},
 qasr:{t:tx('القصر'),x:tx('أحمر ملوكي ومعدن لمّاع'),bg:'#4d0c1a',card:'#6d1527',ink:'#fff0e8',mut:'#e3aaa8',acc:'#ffc4d1',ai:'#4d0c1a',L:'#f2cfc0',D:'#a3344a',F:'#3a0712',T:'#611020',W:'#f3d9a8',B:'#5d5a68',grain:0,rough:.24,metal:.85}};
/* turned outlines: [radius,height]; shared by the 3D lathe and the flat icons */
const BASE=[[0,0],[.36,0],[.375,.05],[.34,.1],[.3,.12],[.31,.16],[.25,.2]];
const PROF={
 1:[...BASE,[.15,.3],[.115,.44],[.2,.49],[.2,.52],[.1,.55]],
 4:[...BASE,[.2,.3],[.18,.58],[.21,.66],[.28,.7],[.285,.94],[.2,.94],[.19,.86],[0,.86]],
 3:[...BASE,[.15,.34],[.115,.62],[.22,.67],[.22,.7],[.12,.73],[.19,.83],[.195,.9],[.14,1.02],[.05,1.12],[0,1.13]],
 5:[...BASE,[.17,.36],[.12,.78],[.25,.84],[.25,.87],[.14,.91],[.18,1.02],[.29,1.2],[.23,1.18],[.1,1.25],[0,1.27]],
 6:[...BASE,[.18,.36],[.135,.82],[.27,.88],[.27,.91],[.16,.95],[.21,1.1],[.26,1.23],[.14,1.3],[0,1.32]]};
const KNP='M-20,-18 L24,-18 C36,-50 34,-88 8,-101 L2,-114 L-6,-101 C-18,-97 -24,-84 -37,-68 C-41,-62 -37,-52 -29,-51 C-21,-58 -13,-58 -4,-61 C-6,-46 -22,-40 -24,-28 Z';
const ICON=(()=>{const o={},H={1:.84,2:1.14,3:1.16,4:.96,5:1.34,6:1.52},S={1:.74,2:.8,3:.8,4:.76,5:.9,6:.93};
 for(const k of [1,2,3,4,5,6]){const s=40*S[k]/H[k],w=40*(k===1?.72:.88),x=r=>(r*w).toFixed(1),y=h=>(42.5-h*s).toFixed(1);let g='';
  const pr=PROF[k]||[...BASE];const pts=[...pr.map(p=>[-p[0],p[1]]),...pr.slice().reverse()].map(p=>x(p[0])+' '+y(p[1]));
  if(k===2)g=`<path d="M${pts.join('L')}Z"/><path transform="translate(1.5 42.5) scale(${(w/100*1.06).toFixed(3)} ${(s/100).toFixed(3)})" d="${KNP}" vector-effect="non-scaling-stroke"/><circle class="d" cx="${x(-.13)}" cy="${y(.84)}" r="1.5"/>`;
  else g=`<path d="M${pts.join('L')}Z"/>`;
  if(k===1)g+=`<circle cx="0" cy="${y(.68)}" r="6"/>`;
  if(k===3)g+=`<circle cx="0" cy="${y(1.17)}" r="2.1"/><path class="l" d="M${x(.02)} ${y(1)}L${x(.13)} ${y(.87)}"/>`;
  if(k===4)g+=`<path class="l" d="M${x(-.1)} ${y(.94)}V${y(.85)}M${x(.1)} ${y(.94)}V${y(.85)}M${x(-.27)} ${y(.72)}H${x(.27)}"/>`;
  if(k===5)g+=[-.3,-.16,0,.16,.3].map((r,i)=>`<path d="M${x(r*.55)} ${y(1.02)}L${x(r)} ${y([1.25,1.3,1.33,1.3,1.25][i])}L${x(r*.55+.07)} ${y(1.04)}Z"/><circle cx="${x(r)}" cy="${y([1.27,1.33,1.36,1.33,1.27][i])}" r="1.9"/>`).join('');
  if(k===6)g+=`<path d="M-1.3 ${y(1.3)}v-2.4h-2.4v-2.6h2.4v-2.4h2.6v2.4h2.4v2.6h-2.4v2.4Z"/>`;
  g+=`<path class="l" d="M${x(-.3)} ${y(.13)}H${x(.3)}"/><path class="h" d="M${x(-.08)} ${y(k===1?.52:.62)}L${x(-.19)} ${y(.22)}"/>`;
  o[k]=`<svg viewBox="-22.5 0 45 45" aria-hidden="true">${g}</svg>`}
 return o})();
const icon=p=>`<i class="pc ${p>0?'w':'b'}">${ICON[Math.abs(p)]}</i>`;
const ALLSQ=[];for(let r=1;r<9;r++)for(const f of 'abcdefgh')ALLSQ.push(f+r);
const xy=s=>[s.charCodeAt(0)-97,s.charCodeAt(1)-49];
/* decide which existing piece goes to which square, so that moves slide instead of jumping */
function matchPieces(have,want){const mv=[],add=[],free=new Map(have);for(const [s,p] of want)if(free.get(s)===p)free.delete(s);
 for(const [s,p] of want){if(have.get(s)===p)continue;let best=null;for(const [q,pp] of free)if(pp===p){const A=q.length===2?xy(q):[9,9],B=s.length===2?xy(s):[9,9],d=Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1]);if(!best||d<best[1])best=[q,d]}
  if(!best&&s.length===2)for(const [q,pp] of free)if(Math.abs(pp)===1&&pp*p>0&&q.length===2&&(s[1]==='8'||s[1]==='1')&&Math.abs(xy(q)[1]-xy(s)[1])===1){best=[q,0];break}
  if(best){mv.push([best[0],s]);free.delete(best[0])}else add.push(s)}
 return{mv,add,del:[...free.keys()]}}

function Board2D(host){
 const el=document.createElement('div');el.className='b2';el.dir='ltr';host.append(el);
 const sq={},els=new Map();let st={pc:{}},drag=null;
 for(const s of ALLSQ){const d=document.createElement('div'),[x,y]=xy(s);d.className='sq '+((x+y)%2?'li':'da');el.append(d);sq[s]=d}
 const arr=document.createElementNS('http://www.w3.org/2000/svg','svg');arr.setAttribute('viewBox','0 0 8 8');arr.setAttribute('class','ar');el.append(arr);
 const pos=s=>{const [x,y]=xy(s);return st.flip?[7-x,y]:[x,7-y]},tr=s=>{const [x,y]=pos(s);return `translate(${x*100}%,${y*100}%)`};
 const fit=()=>{const w=Math.floor(Math.min(host.clientWidth,host.clientHeight)/8)*8;if(w>0)el.style.width=el.style.height=w+'px'};
 const ro=new ResizeObserver(fit);ro.observe(host);
 const at=e=>{const r=el.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*8),y=Math.floor((e.clientY-r.top)/r.height*8);if(x<0||y<0||x>7||y>7)return null;return st.flip?'abcdefgh'[7-x]+(y+1):'abcdefgh'[x]+(8-y)};
 el.addEventListener('pointerdown',e=>{const s=at(e);if(!s)return;const was=st.sel;api.onTap&&api.onTap(s);if(st.sel===s&&els.get(s)){drag={s,x:e.clientX,y:e.clientY,el:els.get(s),on:false,was};try{el.setPointerCapture(e.pointerId)}catch(_){}}});
 el.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.on&&Math.hypot(dx,dy)<7)return;drag.on=true;drag.el.classList.add('dr');drag.el.style.transform=tr(drag.s)+` translate(${dx}px,${dy}px) scale(1.25)`});
 const up=e=>{if(!drag)return;const d=drag;drag=null;d.el.classList.remove('dr');if(d.on){const s=e.type==='pointerup'?at(e):null;if(els.get(d.s)===d.el)d.el.style.transform=tr(d.s);if(s&&s!==d.s)api.onTap&&api.onTap(s)}};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 const api={el,onTap:null,show(v){el.style.display=v?'':'none';if(v)fit()},
 set(n){const fl=!!n.flip!==!!st.flip;st=n;const have=new Map([...els].map(([s,e])=>[s,e.p])),m=matchPieces(have,Object.entries(n.pc));
  const mvd=m.mv.map(([a,b])=>[b,els.get(a),a]);for(const [a] of m.mv)els.delete(a);for(const s of m.del){els.get(s).remove();els.delete(s)}
  for(const [b,e] of mvd)els.set(b,e);for(const s of m.add){const e=document.createElement('div');e.className='p';el.append(e);els.set(s,e);e.style.transition='none';e.style.transform=tr(s);e.offsetWidth;e.style.transition=''}
  for(const [s,e] of els){const p=n.pc[s];if(e.p!==p){e.p=p;e.innerHTML=icon(p)}if(!(drag&&drag.on&&drag.el===e))e.style.transform=tr(s)}
  for(const s of ALLSQ){const d=sq[s],[x,y]=pos(s);if(fl||!d.style.left){d.style.left=x*12.5+'%';d.style.top=y*12.5+'%';d.dataset.r=x===0?s[1]:'';d.dataset.f=y===7?s[0]:''}
   d.className='sq '+((xy(s)[0]+xy(s)[1])%2?'li':'da')+(n.sel===s?' sel':'')+(n.last&&n.last.includes(s)?' last':'')+(n.chk===s?' chk':'')+(n.dots&&n.dots.includes(s)?n.pc[s]?' cap':' dot':'')+(n.stars&&n.stars.includes(s)?' star':'')}
  arr.innerHTML=(n.ar||[]).map(([a,b])=>{const A=pos(a),B=pos(b),x1=A[0]+.5,y1=A[1]+.5,x2=B[0]+.5,y2=B[1]+.5,l=Math.hypot(x2-x1,y2-y1),u=(x2-x1)/l,v=(y2-y1)/l,hx=x2-u*.42,hy=y2-v*.42;return `<path d="M${x1+u*.3} ${y1+v*.3}L${hx} ${hy}" class="as"/><path d="M${x2-u*.05} ${y2-v*.05}L${hx-v*.24} ${hy+u*.24}L${hx+v*.24} ${hy-u*.24}Z"/>`}).join('')}};
 return api}

/* ---------- 3D table ---------- */
function Board3D(){
 if(!window.THREE)return null;let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch(e){return null}
 const cv=R.domElement;cv.className='b3';cv.setAttribute('aria-label',tx('طاولة شطرنج ثلاثية الأبعاد'));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.5,90),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const sun=new THREE.DirectionalLight('#fff3e0',2.3);sun.position.set(-5,11,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:2,far:26});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=4;sc.add(sun,new THREE.HemisphereLight('#ffffff','#6b5546',.55));
 {const e=new THREE.Scene(),bx=(c,i,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.background=new THREE.Color('#3a3330');bx('#fff4e2',9,5,3,-6,7,3);bx('#dfeaff',5,3,6,8,4,-3);bx('#ffe2c0',3,8,1.5,0,5,-9);bx('#8a7767',1,20,20,0,-6,0);const g=new THREE.PMREMGenerator(R);sc.environment=g.fromScene(e,.03).texture;g.dispose()}
 const geo={};{const lat=k=>{const g=new THREE.LatheGeometry(PROF[k].map(p=>new THREE.Vector2(p[0],p[1])),44);return g},join=gs=>{let n=0;gs=gs.map(g=>g.index?g.toNonIndexed():g);for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;for(const g of gs){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length}const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));return r};
  const ball=(r,y,x=0,z=0)=>new THREE.SphereGeometry(r,26,18).translate(x,y,z),box=(w,h,d,x,y,z,a=0)=>new THREE.BoxGeometry(w,h,d).rotateY(a).translate(x,y,z);
  geo[1]=join([lat(1),ball(.17,.68)]);geo[3]=join([lat(3),ball(.055,1.16)]);
  geo[4]=join([lat(4),...[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3;return box(.13,.11,.1,Math.sin(a)*.235,.985,Math.cos(a)*.235,a)})]);
  geo[5]=join([lat(5),ball(.07,1.3),...[...Array(8)].map((_,i)=>ball(.05,1.23,Math.sin(i*Math.PI/4)*.27,Math.cos(i*Math.PI/4)*.27))]);
  geo[6]=join([lat(6),box(.07,.26,.07,0,1.43,0),box(.2,.07,.07,0,1.46,0)]);
  const s=new THREE.Shape();s.moveTo(-.2,.16);s.lineTo(.24,.16);s.bezierCurveTo(.36,.5,.34,.88,.08,1.01);s.lineTo(.02,1.14);s.lineTo(-.06,1.01);s.bezierCurveTo(-.18,.97,-.24,.84,-.37,.68);s.bezierCurveTo(-.41,.62,-.37,.52,-.29,.51);s.bezierCurveTo(-.21,.58,-.13,.58,-.04,.61);s.bezierCurveTo(-.06,.46,-.22,.4,-.24,.28);
  geo[2]=join([new THREE.LatheGeometry([...BASE,[.22,.22],[0,.22]].map(p=>new THREE.Vector2(p[0],p[1])),44),new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelThickness:.07,bevelSize:.045,bevelSegments:5,curveSegments:16}).translate(0,0,-.07)])}
 let T=TABLES.qahwa,MW,MB;const grp=new THREE.Group();sc.add(grp);const pcs=new Map();let marks=new THREE.Group();grp.add(marks);let bd,tb;
 const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
 const grain=(g,x,y,w,h,k,sd)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();let r=sd*9301+49297;const rn=()=>(r=(r*9301+49297)%233280)/233280;
  if(k===1)for(let i=0;i<w/5;i++){g.strokeStyle=rn()>.45?`rgba(50,20,5,${.05+rn()*.13})`:`rgba(255,225,180,${.04+rn()*.08})`;g.lineWidth=.6+rn()*2.4;const a=x+rn()*w;g.beginPath();g.moveTo(a,y);g.bezierCurveTo(a+rn()*14-7,y+h*.3,a+rn()*14-7,y+h*.7,a+rn()*10-5,y+h);g.stroke()}
  if(k===2)for(let i=0;i<3;i++){g.strokeStyle=`rgba(${sd%2?'255,255,255':'90,85,95'},${.08+rn()*.2})`;g.lineWidth=.6+rn()*2;let a=x+rn()*w,b=y;g.beginPath();g.moveTo(a,b);while(b<y+h){a+=rn()*40-17;b+=12+rn()*16;g.lineTo(a,b)}g.stroke()}g.restore()};
 function theme(t){T=t;for(const o of [bd,tb])if(o){grp.remove(o);o.traverse(m=>{if(m.isMesh){m.geometry.dispose();[].concat(m.material).forEach(x=>{x.map&&x.map.dispose();x.dispose()})}})}
  const P=1224,S=128,O=100,top=tex(P,P,g=>{g.fillStyle=T.F;g.fillRect(0,0,P,P);grain(g,0,0,P,P,T.grain===1?1:0,3);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const l=(x+y)%2===0;g.fillStyle=l?T.L:T.D;g.fillRect(O+x*S,O+y*S,S,S);grain(g,O+x*S,O+y*S,S,S,T.grain,x*8+y*2+(l?0:1))}
   g.strokeStyle=T.acc;g.globalAlpha=.75;g.lineWidth=4;g.strokeRect(O-12,O-12,S*8+24,S*8+24);g.globalAlpha=1;g.fillStyle=T.L;g.font='600 40px sans-serif';g.textAlign='center';g.textBaseline='middle';for(let i=0;i<8;i++){g.fillText('abcdefgh'[i],O+(i+.5)*S,P-44);g.fillText(8-i,44,O+(i+.5)*S);g.save();g.translate(O+(i+.5)*S,44);g.rotate(Math.PI);g.fillText('abcdefgh'[i],0,0);g.restore();g.save();g.translate(P-44,O+(i+.5)*S);g.rotate(Math.PI);g.fillText(8-i,0,0);g.restore()}});
  const sd=new THREE.MeshStandardMaterial({color:T.F,roughness:T.rough+.1}),W=P/S;bd=new THREE.Mesh(new THREE.BoxGeometry(W,.42,W),[sd,sd,new THREE.MeshStandardMaterial({map:top,roughness:T.rough+.06}),sd,sd,sd]);bd.position.y=-.21;bd.castShadow=bd.receiveShadow=true;grp.add(bd);
  tb=new THREE.Group();const tt=tex(1024,1024,g=>{g.fillStyle=T.T;g.fillRect(0,0,1024,1024);if(T.grain===1){for(let i=0;i<4;i++)grain(g,i*256,0,256,1024,1,i+5);g.fillStyle='rgba(0,0,0,.35)';for(let i=1;i<4;i++)g.fillRect(i*256-2,0,3,1024)}else grain(g,0,0,1024,1024,T.grain,4)});
  const tm=new THREE.Mesh(new THREE.CylinderGeometry(9.6,9.3,.6,96),[new THREE.MeshStandardMaterial({color:T.F,roughness:.5}),new THREE.MeshStandardMaterial({map:tt,roughness:Math.min(.75,T.rough+.3)}),sd]);tm.position.y=-.73;tm.receiveShadow=true;const rim=new THREE.Mesh(new THREE.TorusGeometry(9.55,.1,12,120).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:T.acc,roughness:.3,metalness:.6}));rim.position.y=-.45;tb.add(tm,rim);grp.add(tb);
  MW=new THREE.MeshPhysicalMaterial({color:T.W,roughness:T.rough,metalness:T.metal,clearcoat:.5,clearcoatRoughness:.2});MB=new THREE.MeshPhysicalMaterial({color:T.B,roughness:T.rough,metalness:T.metal,clearcoat:.6,clearcoatRoughness:.2});for(const o of pcs.values())o.material=o.p>0?MW:MB;wake()}
 const place=s=>{if(s[0]==='x'){const w=s[1]==='w',i=+s.slice(2),me=w?1:-1;return[me*(3.9-(i%16)*.52),-.43,me*-5.35,.62]}const [x,y]=xy(s);return[x-3.5,0,3.5-y,1.14]};
 let st={pc:{}},yaw=0,pit=1.02,host=null,dirty=2,raf=0,sway=false,fl=0,dist=20;const anim=new Set();
 function wake(){dirty=2;if(!raf&&host)raf=requestAnimationFrame(loop)}
 const V=new THREE.Vector3();
 function fitCam(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const pr=Math.min(devicePixelRatio||1,2);if(cv.width!==Math.floor(w*pr)||cv.height!==Math.floor(h*pr)){R.setPixelRatio(pr);R.setSize(w,h,false)}cam.aspect=w/h;cam.updateProjectionMatrix();
  const a=yaw+fl,home=host.dataset.hero;let lo=8,hi=70;const pts=[];const e=home?4.55:4.5;for(const x of [-e,e])for(const z of [-4.5,4.5])pts.push([x,0,z],[x*.85,1.3,z*.8]);if(!home&&st.cap)for(const x of [-4,4])pts.push([x,-.4,5.7],[x,0,-5.7]);
  for(let i=0;i<16;i++){const d=(lo+hi)/2;cam.position.set(Math.sin(a)*Math.cos(pit)*d,Math.sin(pit)*d,Math.cos(a)*Math.cos(pit)*d);cam.lookAt(0,0,0);cam.updateMatrixWorld();let ok=true;for(const p of pts){V.set(...p).project(cam);if(Math.abs(V.x)>(home?1.02:.985)||Math.abs(V.y)>.97){ok=false;break}}if(ok)hi=d;else lo=d}
  dist=hi;cam.position.set(Math.sin(a)*Math.cos(pit)*dist,Math.sin(pit)*dist,Math.cos(a)*Math.cos(pit)*dist);cam.lookAt(0,0,0)}
 function loop(t){raf=0;if(!host||!host.isConnected)return;if(sway&&!calm){yaw=.5+Math.sin(t/5200)*.32;dirty=2}
  const ft=st.flip?Math.PI:0;if(Math.abs(fl-ft)>.001){fl=calm?ft:fl+(ft-fl)*.14;if(Math.abs(fl-ft)<.003)fl=ft;dirty=2}
  for(const f of anim){dirty=2;if(!f(t))anim.delete(f)}
  if(dirty-->0){fitCam();R.render(sc,cam)}if(dirty>0||anim.size||sway&&!calm)raf=requestAnimationFrame(loop)}
 const slide=(o,to,pop)=>{const a=o.position.clone(),s0=o.scale.x,s1=to[3];if(o.an)anim.delete(o.an);if(calm||pop){o.position.set(to[0],to[1],to[2]);o.scale.setScalar(s1);return}let t0=0;const L=Math.hypot(to[0]-a.x,to[2]-a.z),D=260+L*38,hop=o.type2===2||s1<1||L>6?.9:.22;
  o.an=t=>{t0=t0||t;let k=Math.min(1,(t-t0)/D);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;o.position.set(a.x+(to[0]-a.x)*e,a.y+(to[1]-a.y)*e+Math.sin(Math.PI*k)*hop,a.z+(to[2]-a.z)*e);o.scale.setScalar(s0+(s1-s0)*e);return k<1};anim.add(o.an)};
 const mg={f:new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),d:new THREE.CircleGeometry(.17,28).rotateX(-Math.PI/2),r:new THREE.RingGeometry(.4,.48,40).rotateX(-Math.PI/2)};
 const mark=(s,g,c,o)=>{const m=new THREE.Mesh(mg[g],new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,toneMapped:false}));const p=place(s);m.position.set(p[0],g==='f'?.006:.012,p[2]);marks.add(m)};
 const arrow=([a,b])=>{const A=place(a),B=place(b),l=Math.hypot(B[0]-A[0],B[2]-A[2]),m=new THREE.MeshBasicMaterial({color:T.acc,transparent:true,opacity:.9,toneMapped:false}),g=new THREE.Group(),q=new THREE.Mesh(new THREE.BoxGeometry(.16,.04,l-.55),m),c=new THREE.Mesh(new THREE.ConeGeometry(.28,.5,3).rotateX(Math.PI/2).scale(1,.15,1),m);q.position.z=(l-.55)/2;c.position.z=l-.32;g.add(q,c);g.position.set(A[0],.07,A[2]);g.rotation.y=Math.atan2(B[0]-A[0],B[2]-A[2]);marks.add(g)};
 const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0);
 const pick=e=>{const r=cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);const c=[],h=ray.intersectObjects([...pcs.values()],false)[0];if(h&&h.object.sq&&h.object.sq.length===2)c.push(h.object.sq);if(ray.ray.intersectPlane(pl,V)){const x=Math.floor(V.x+4),y=Math.floor(4-V.z);if(x>=0&&x<8&&y>=0&&y<8)c.push('abcdefgh'[x]+(y+1))}const d=st.dots||[];return c.find(s=>d.includes(s))||c.find(s=>(st.can||[]).includes(s))||c[0]};
 let dn=null;cv.addEventListener('pointerdown',e=>{if(host.dataset.hero)return;dn={x:e.clientX,y:e.clientY,yaw,pit,o:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(!dn)return;const x=e.clientX-dn.x,y=e.clientY-dn.y;if(!dn.o&&Math.hypot(x,y)<10)return;dn.o=true;yaw=Math.max(-.8,Math.min(.8,dn.yaw-x*.006));pit=Math.max(.6,Math.min(1.5,dn.pit+y*.005));wake()});
 cv.addEventListener('pointerup',e=>{if(!dn)return;const d=dn;dn=null;if(d.o)return;const s=pick(e);if(s&&api.onTap)api.onTap(s)});cv.addEventListener('pointercancel',()=>dn=null);
 const ro=new ResizeObserver(()=>{wake()});
 const api={el:cv,onTap:null,theme,wake,pos:s=>{const p=place(s);V.set(p[0],0,p[2]).project(cam);const r=cv.getBoundingClientRect();return[r.left+(V.x+1)/2*r.width,r.top+(1-V.y)/2*r.height]},
 attach(h,hero){if(host)ro.unobserve(host);host=h;if(!h){cv.remove();return}h.append(cv);ro.observe(h);sway=!!hero;if(!hero){yaw=0;pit=h.clientHeight>h.clientWidth*1.12?1:.9}else pit=.62;dirty=2;wake()},
 set(n,pop){st=n;const want={...n.pc};if(n.cap){n.cap.w.forEach((p,i)=>want['xw'+i]=p);n.cap.b.forEach((p,i)=>want['xb'+i]=p)}
  const have=new Map([...pcs].map(([s,o])=>[s,o.p])),m=matchPieces(have,Object.entries(want)),mvd=m.mv.map(([a,b])=>[b,pcs.get(a)]);for(const [a] of m.mv)pcs.delete(a);for(const s of m.del){grp.remove(pcs.get(s));pcs.delete(s)}
  for(const [s,o] of mvd){pcs.set(s,o);o.sq=s;if(o.p!==want[s]){o.p=want[s];o.type2=Math.abs(o.p);o.geometry=geo[o.type2]}slide(o,place(s),pop)}
  for(const s of m.add){const p=want[s],k=Math.abs(p),o=new THREE.Mesh(geo[k],p>0?MW:MB);o.p=p;o.type2=k;o.sq=s;o.castShadow=o.receiveShadow=true;if(k===2)o.rotation.y=p>0?-.75:Math.PI-.75;const q=place(s);o.position.set(q[0],q[1],q[2]);o.scale.setScalar(q[3]);grp.add(o);pcs.set(s,o)}
  marks.traverse(o=>{if(o.isMesh)o.material.dispose()});marks.clear();for(const s of n.last||[])mark(s,'f',T.acc,.3);if(n.sel)mark(n.sel,'f',T.acc,.6);if(n.chk)mark(n.chk,'f','#ff2b2b',.65);for(const s of n.dots||[])n.pc[s]?mark(s,'r',T.acc,1):mark(s,'d',T.acc,.95);for(const a of n.ar||[])arrow(a);wake()}};
 theme(T);return api}
