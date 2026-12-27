/* 3D für alle Designs, reine three.js-Geometrie ohne Modelldateien. Ein WebGL-Renderer zeichnet jede sichtbare Bühne und kopiert sie in ihr <canvas data-3d>. */
(function(){
const T=window.THREE;let R,env;
try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"})}catch(e){document.documentElement.classList.add("no3");return}
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,PI=Math.PI;
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.98;R.setScissorTest(true);
const col=h=>new T.Color(h).convertSRGBToLinear();
{ // Studiolicht für Spiegelungen
  const s=new T.Scene();s.add(new T.Mesh(new T.BoxGeometry(20,12,20),new T.MeshBasicMaterial({color:0x101013,side:T.BackSide})));
  const l=(x,y,z,w,h,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c,c,c),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  l(-7,3,5,2.6,8,9);l(7,2,4,1.2,9,8);l(0,5.8,1,8,3,4.5);l(3,1,-9,3,8,3);l(-8,-1,-4,2,5,2.5);l(0,-5.8,3,9,3,.5);l(1.5,1,9.5,5,2.5,1.1);
  const p=new T.PMREMGenerator(R);env=p.fromScene(s,.03).texture;p.dispose()}
const mat=(c,r=.5,m=0,o={})=>new T.MeshStandardMaterial({color:col(c),roughness:r,metalness:m,...o});
const chrome=()=>mat("#e9edf2",.12,1),brass=()=>mat("#d9a54a",.24,1);
const lathe=(p,n=72)=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n),cyl=(a,b,h,n=48)=>new T.CylinderGeometry(a,b,h,n);
const tube=(p,r,n=60)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),n,r,14);
function rb(w,h,d,r){r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);const s=new T.Shape(),a=w/2-r,b=h/2-r,q=r*.6;s.moveTo(-a,-b-q);s.lineTo(a,-b-q);s.quadraticCurveTo(a+q,-b-q,a+q,-b);s.lineTo(a+q,b);s.quadraticCurveTo(a+q,b+q,a,b+q);s.lineTo(-a,b+q);s.quadraticCurveTo(-a-q,b+q,-a-q,b);s.lineTo(-a-q,-b);s.quadraticCurveTo(-a-q,-b-q,-a,-b-q);
  const e=r*.4+.0001,g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:e,bevelSegments:7,curveSegments:9});g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();return g}
const tex=(w,h,f,rep)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const srgb=t=>(t.encoding=T.sRGBEncoding,t);
const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o};
const shade=(p,y,r,o=.55)=>add(p,new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map:tex(128,128,g=>{const q=g.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,`rgba(0,0,0,${o})`);q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(0,0,128,128)}),transparent:true,depthWrite:false}),0,y,0,-PI/2);
const base=()=>{const s=new T.Scene();s.environment=env;const g=new T.Group();s.add(g);const d=new T.DirectionalLight(0xffffff,.75);d.position.set(-4,6,6);s.add(d);return{s,g,spin:0,ry:0,w:2,h:4,cy:0,fov:26,px:0}};
let open=true,clock=null,kick=0,poke={};const P={};
const e3=t=>t*t*(3-2*t),kl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),fe=(v,a,b)=>kl((v-a)/(b-a));
/* Kamerafahrt: Liste [Fortschritt, y, Zoom, fx, fy], dazwischen weich */
const fahrt=(K,p)=>{let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],e=e3(kl((p-a[0])/(b[0]-a[0])));return a.map((v,j)=>v+(b[j]-v)*e)};
const setzC=(C,k)=>{C.y=k[1];C.z=k[2];C.fx=k[3];C.fy=k[4]};

const make={
/* 1  Barber-Säule */
saeule(){const o=base(),{g}=o,c=chrome();o.w=1.9;o.h=5.5;o.cy=.16;
  const st=srgb(tex(1024,1024,(x,W,H)=>{const im=x.createImageData(W,H),C=[[255,255,255],[205,16,42],[255,255,255],[24,52,150]];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=((i+j)/W*4)%4,q=C[p|0],k=(j*W+i)*4;im.data[k]=q[0];im.data[k+1]=q[1];im.data[k+2]=q[2];im.data[k+3]=255}x.putImageData(im,0,0)},1));st.repeat.set(1,1.7);st.anisotropy=8;
  o.rot=add(g,cyl(.5,.5,3.3,72),new T.MeshStandardMaterial({map:st,roughness:.42,emissive:0xffffff,emissiveMap:st,emissiveIntensity:.06}));
  add(g,new T.CylinderGeometry(.64,.64,3.34,72,1,true),new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.12,roughness:.03,metalness:0,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.6,depthWrite:false}));
  const cap=[[0,0],[.74,0],[.8,.05],[.8,.13],[.72,.18],[.72,.3],[.78,.34],[.78,.42],[.66,.52],[.42,.62],[.3,.72],[.27,.8],[0,.8]];
  add(g,lathe(cap),c,0,1.62);add(g,lathe(cap),c,0,-1.62,0,PI);
  o.lamp=add(g,new T.SphereGeometry(.36,40,30),new T.MeshStandardMaterial({color:0xffffff,emissive:col("#fff1d2"),emissiveIntensity:.9,roughness:.25}),0,2.62);add(g,lathe([[0,0],[.3,0],[.33,.06],[.22,.12],[0,.12]]),c,0,2.33);
  add(g,new T.SphereGeometry(.17,30,20),c,0,-2.5);
  for(const y of[1.75,-1.75]){add(g,tube([[0,y,-.7],[0,y,-1.1],[0,y+.04,-1.35]],.075),c);add(g,cyl(.24,.24,.07),c,0,y+.04,-1.37,PI/2)}
  o.v=2.2;poke.saeule=()=>o.v=24;o.tick=(t,dt)=>{const z=open?2.2+kick*9:0;o.v+=(z-o.v)*Math.min(1,dt*1.5);o.rot.rotation.y+=(o.v+o.spin*6)*dt;o.lamp.material.emissiveIntensity=open?.95:.12;g.rotation.set(.05,-.35+Math.sin(t*.4)*.1,.035*(1-(o.fp||0)))};
  o.film=(C,p,a)=>{const h=a<.8;setzC(C,fahrt([[0,.16,h?.93:.98,h?0:.23,h?-.1:.02],[.12,.16,h?.9:.95,h?0:.23,h?-.1:.02],[.36,.1,h?.17:.11,0,0],[.6,-.5,h?.17:.11,0,0],[.8,2.35,h?.6:.5,h?0:.2,h?-.14:0],[1,2.35,h?.6:.5,h?0:.2,h?-.14:0]],p))};return o},

/* 2  Haarschneidemaschine */
block(){const o=base(),{g}=o,bk=mat("#17181b",.38,.25,{envMapIntensity:1.4}),or=mat("#ff6a0a",.34,0),c=chrome(),dk=mat("#08080a",.6,0);o.w=3.6;o.h=4.5;o.cy=.1;
  const b=new T.Group();g.add(b);const body=add(b,lathe([[0,-1.95],[.3,-1.94],[.42,-1.84],[.47,-1.5],[.45,-1],[.41,-.4],[.43,.2],[.5,.75],[.53,1],[.5,1.12],[0,1.14]],80),bk);body.scale.z=.74;
  const band=add(b,lathe([[.455,-.12],[.49,-.1],[.5,.02],[.49,.14],[.46,.16]],80),or,0,.62);band.scale.z=.76;
  for(let i=0;i<9;i++){const q=add(b,new T.TorusGeometry(.445-.004*i,.018,8,60),dk,0,-1.45+i*.12,0,PI/2);q.scale.y=.76}
  add(b,rb(.5,.95,.08,.04),or,0,.02,.33,-.03);add(b,rb(.2,.42,.1,.045),c,0,.16,.385,-.03);add(b,rb(.15,.12,.08,.03),dk,0,.08,.44,-.03);
  const led=add(b,new T.SphereGeometry(.032,16,12),new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1.6}),0,-.32,.385);
  const hd=new T.Group();hd.position.set(0,1.18,.05);hd.rotation.x=-.16;b.add(hd);
  add(hd,rb(1.02,.42,.5,.07),bk,0,.02,-.03);add(hd,rb(1.12,.42,.085,.03),c,0,.33,.16,-.12);add(hd,rb(1.04,.24,.06,.02),mat("#b9c0c9",.2,1),0,.44,.235,-.12);
  const teeth=(n,w,h,d,m)=>{const x=new T.InstancedMesh(new T.BoxGeometry(w/n*.52,h,d),m,n),M=new T.Matrix4();for(let i=0;i<n;i++){M.setPosition(-w/2+w/n*(i+.5),0,0);x.setMatrixAt(i,M)}return x};
  const t1=teeth(30,1.1,.17,.05,c);t1.position.set(0,.6,.13);t1.rotation.x=-.12;hd.add(t1);const t2=teeth(20,1,.13,.045,mat("#aab2bd",.18,1));t2.position.set(0,.6,.205);t2.rotation.x=-.12;hd.add(t2);
  for(const x of[-.36,.36])add(hd,cyl(.045,.045,.03,20),dk,x,.3,.215,PI/2-.12);
  const lv=add(b,rb(.09,.62,.12,.04),c,.53,.78,.02,0,0,-.12);add(b,cyl(.08,.08,.14,24),c,.52,.52,.02,0,0,PI/2);
  add(b,tube([[0,-1.9,0],[0,-2.35,.02],[.3,-2.9,.2],[1,-3.2,.1],[1.9,-3.1,-.6],[2.8,-3.6,-1]],.075,90),dk);add(b,cyl(.13,.1,.4,24),dk,0,-2.05);
  const N=110,H=new T.InstancedMesh(new T.BoxGeometry(.016,.2,.016),mat("#2a1408",.7,0),N),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),one=new T.Vector3(1,1,1),P=[];H.frustumCulled=false;o.s.add(H);
  const born=(p,first)=>{V.set((Math.random()-.5)*1,.68,.2);hd.localToWorld(V);p.x=V.x;p.y=V.y;p.z=V.z;const a=Math.random()*PI*2,f=.6+Math.random()*1.5;p.vx=Math.cos(a)*f*.8+.5;p.vy=1+Math.random()*2;p.vz=Math.sin(a)*f*.5+.4;p.r=[Math.random()*6,Math.random()*6,Math.random()*6];p.l=.7+Math.random()*1.1;if(first)p.age=-Math.random()*3;else p.age=0};
  for(let i=0;i<N;i++){const p={};P.push(p);p.age=-i*.03;p.x=p.z=0;p.y=-99;p.vx=p.vy=p.vz=0;p.r=[0,0,0];p.l=0}
  o.spitze=v=>hd.localToWorld(v.set(0,.6,.1));g.rotation.set(.1,-.5,-.42);poke.block=()=>{for(const p of P){born(p);p.vx*=1.9;p.vy*=1.7;p.vz*=1.6;p.l+=.5}};o.tick=(t,dt)=>{t2.position.x=Math.sin(t*75)*.03;b.position.x=Math.sin(t*60)*.004;b.position.y=Math.sin(t*1.3)*.07;o.ry+=o.spin*dt*3;g.rotation.y=-.5+Math.sin(t*.55)*.45+o.ry;g.rotation.z=-.42+Math.sin(t*.8)*.05;g.updateMatrixWorld(true);
    for(let i=0;i<N;i++){const p=P[i];p.age+=dt;if(p.age>p.l&&p.age>0){born(p)}if(p.age>0){p.vy-=5.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r[0]+=dt*7;p.r[2]+=dt*5}E.set(...p.r);Q.setFromEuler(E);V.set(p.x,p.y,p.z);M.compose(V,Q,one);H.setMatrixAt(i,M)}H.instanceMatrix.needsUpdate=true};
  o.film=(C,p,a)=>{const h=a<.8,q=e3(fe(p,.06,.8));C.z=h?1.95:1.5;C.y=.1;const z=e3(fe(p,.84,.98));C.fx=((h?-.46:-.4)+q*(h?.98:.86))*(1-z)+(h?0:.24)*z;C.fy=h?.2:.03};return o},

/* 3  Barberstuhl */
stuhl(){const o=base(),{s,g}=o,c=chrome(),br=brass(),dk=mat("#15100e",.55,.2),po=mat("#f4eee4",.2,0,{envMapIntensity:1.2});o.w=3.2;o.h=4.5;o.cy=1.72;o.fov=24;
  const bump=tex(512,512,(x,W)=>{x.filter="blur(5px)";x.fillStyle="#cfcfcf";x.fillRect(0,0,W,W);const k=W/4;for(let j=-1;j<6;j++)for(let i=-1;i<6;i++){const X=i*k+(j%2?k/2:0),Y=j*k/1;x.strokeStyle="#555";x.lineWidth=13;x.beginPath();x.moveTo(X,Y);x.lineTo(X+k/2,Y+k);x.moveTo(X,Y);x.lineTo(X-k/2,Y+k);x.stroke();const r=x.createRadialGradient(X,Y,2,X,Y,40);r.addColorStop(0,"#111");r.addColorStop(1,"rgba(17,17,17,0)");x.fillStyle=r;x.fillRect(X-40,Y-40,80,80)}},1);bump.repeat.set(.72,.72);bump.offset.set(.5,.5);
  const L=mat("#84300f",.4,0,{envMapIntensity:.5}),LT=mat("#84300f",.38,0,{envMapIntensity:.5,bumpMap:bump,bumpScale:.035});
  add(g,cyl(1.55,1.6,.14,90),mat("#1c0e0a",.25,.3),0,-.07);add(g,new T.TorusGeometry(1.56,.03,12,100),br,0,0,0,PI/2);shade(g,-.15,3,.7);
  add(g,lathe([[0,0],[.95,0],[1,.05],[.95,.11],[.55,.2],[.3,.3],[.24,.42],[.24,.8],[.34,.9],[.34,.98],[0,.98]]),c,0,.01);for(const y of[.5,.62,.74])add(g,new T.TorusGeometry(.25,.018,10,50),br,0,y,0,PI/2);
  add(g,rb(1.5,1.4,.16,.05),dk,0,1.05,0,-PI/2);add(g,rb(1.5,1.45,.36,.15),L,0,1.32,.03,-PI/2);add(g,rb(1.52,.1,.1,.04),br,0,1.12,.74);
  const k=new T.Group();k.position.set(0,1.42,-.62);k.rotation.x=-.17;g.add(k);add(k,rb(1.44,1.7,.12,.05),dk,0,.88,-.17);add(k,rb(1.46,1.72,.34,.15),LT,0,.9,0);
  for(let j=0;j<4;j++)for(let i=0;i<(j%2?3:4);i++)add(k,new T.SphereGeometry(.032,16,12),br,(i-(j%2?1:1.5))*.347,.36+j*.347,.165);
  for(const x of[-.18,.18])add(k,cyl(.03,.03,.5,20),c,x,1.9,-.06);add(k,rb(.84,.38,.27,.12),L,0,2.18,0);
  for(const q of[-1,1]){add(g,tube([[q*.86,1,-.62],[q*.9,1.45,-.62],[q*.9,1.78,-.5],[q*.9,1.82,0],[q*.9,1.74,.55],[q*.88,1.35,.68],[q*.84,1,.6]],.055),c);add(g,rb(.27,1.15,.17,.075),po,q*.9,1.93,.02,-PI/2);add(g,tube([[q*.42,1,.62],[q*.42,.8,1],[q*.42,.42,1.25]],.045),c)}
  add(g,rb(1.15,.5,.09,.04),c,0,.4,1.32,-1.05);add(g,rb(.95,.32,.06,.028),dk,0,.45,1.35,-1.05);add(g,cyl(.035,.035,1.1,20),c,.62,.86,.1,0,0,1.25);add(g,new T.SphereGeometry(.085,24,16),po,1.14,1.03,.1);
  const sp=new T.PointLight(col("#ffb36b"),1.5,14,1.4);sp.position.set(2.6,4.6,2.6);s.add(sp);const r2=new T.PointLight(col("#ff5a2a"),1.1,12,1.4);r2.position.set(-3,2,-2.4);s.add(r2);
  o.p=0;let tw=0;poke.stuhl=()=>tw=PI*2;o.tick=(t,dt)=>{const w=tw*Math.min(1,dt*2.4);tw-=w;o.ry+=w;o.p=o.fp||0;{const l=.18+.82*e3(fe(o.p,.02,.2));sp.intensity=1.6*l;r2.intensity=1.2*l};o.ry+=(o.spin*3)*dt;{const A=[-.62,PI*2-.3,PI*2+.95,PI*4-.62],q=o.p*3,i=Math.min(2,q|0),f=q-i,e=f*f*(3-2*f);g.rotation.y=A[i]+(A[i+1]-A[i])*e+Math.sin(t*.35)*.12+o.ry}};
  o.film=(C,pp,asp)=>{const p=pp*3,K=[[0,1.72,1,.1],[0,2.75,.52,.1],[.35,1.85,.55,.12],[0,.75,.62,.2]],i=Math.min(2,p|0),f=p-i,e=f*f*(3-2*f),a=K[i],b=K[i+1];C.y=a[1]+(b[1]-a[1])*e;C.z=a[2]+(b[2]-a[2])*e;C.up=a[3]+(b[3]-a[3])*e;C.z*=asp<.8?.86:1.02;C.fy=0;C.fx=asp<.8?0:.2};return o},

/* 4  Klappzahlenuhr */
uhr(){const o=base(),{g}=o,hs=mat("#131313",.35,.1,{envMapIntensity:1.3}),DW=1.04,DH=1.62;o.w=6.1;o.h=2.9;o.cy=-.02;o.fov=22;
  const D=[...Array(10).keys()].map(n=>srgb(tex(256,400,()=>{}))),paint=()=>D.forEach((t,n)=>{const c=t.image,x=c.getContext("2d"),q=x.createLinearGradient(0,0,0,400);q.addColorStop(0,"#34342f");q.addColorStop(.49,"#1e1e1b");q.addColorStop(.5,"#2b2b27");q.addColorStop(1,"#191917");x.fillStyle=q;x.fillRect(0,0,256,400);x.fillStyle="#fffdf2";x.font='700 372px "Familjen Grotesk",Arial,sans-serif';x.textAlign="center";x.textBaseline="alphabetic";x.fillText(n,128,330);t.needsUpdate=true});
  paint();document.fonts?.load('700 100px "Familjen Grotesk"').then(paint,()=>{});
  add(g,rb(5.35,2.24,.95,.2),hs,0,0,-.12);add(g,rb(5.05,1.94,.1,.04),mat("#050505",.8,0),0,0,.33);for(const x of[-1.7,1.7])add(g,cyl(.16,.2,.2,30),chrome(),x,-1.2,-.1);shade(g,-1.31,3.2,.38);
  add(g,cyl(.16,.16,.3,30),chrome(),2.82,0,-.12,0,0,PI/2);
  const half=(top)=>{const q=new T.PlaneGeometry(DW,DH/2-.012),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,top?.5+u.getY(i)/2:u.getY(i)/2);q.translate(0,(top?1:-1)*(DH/4+.006),0);return q};
  const gT=half(1),gB=half(0),gBb=half(0).rotateX(PI),mt=()=>new T.MeshStandardMaterial({roughness:.45,map:D[0],envMapIntensity:.7});
  const X=[-1.86,-.76,.76,1.86],W=X.map((x,i)=>{const w=new T.Group();w.position.set(x,0,.42);g.add(w);const a=add(w,gT,mt()),b=add(w,gB,mt()),f=new T.Group();f.position.z=.012;w.add(f);const c=add(f,gT,mt()),d=add(f,gBb,mt());for(const q of[-1,1])add(w,cyl(.035,.035,.1,16),chrome(),q*(DW/2+.02),0,.02,0,0,PI/2);return{a,b,c,d,f,cur:0,to:0,p:0,wait:i*.12}});
  for(const y of[-.3,.3])add(g,rb(.17,.17,.08,.035),mat("#fffdf2",.4,0),0,y,.42);
  const setM=w=>{const n=w.cur===w.to?w.cur:(w.cur+1)%10;w.a.material.map=D[n];w.d.material.map=D[n];w.b.material.map=D[w.cur];w.c.material.map=D[w.cur]};
  clock=(s,now)=>{const v=s.replace(":","").padStart(4,"0");W.forEach((w,i)=>{w.to=+v[i];if(now||calm)w.cur=w.to;w.wait=i*.1;setM(w)})};clock("0000",1);
  o.tick=(t,dt)=>{for(const w of W){if(w.cur!==w.to){if(w.wait>0){w.wait-=dt;continue}w.p+=dt*8.5;if(w.p>=1){w.p=0;w.cur=(w.cur+1)%10;setM(w)}}else w.p=0;const e=w.p*w.p;w.f.rotation.x=e*PI;w.f.visible=w.p>0}o.ry=(o.ry+o.spin*dt*2)*(1-dt*.8);g.rotation.set(.13+Math.sin(t*.7)*.015,-.3+Math.sin(t*.45)*.16+o.ry+(o.fp||0)*.5,0)};
  o.film=(C,p,a)=>{C.z=a<.8?1.16:Math.max(1.75,1.2*a);C.fx=a<.8?0:-.22;C.fy=a<.8?-.105:.14};return o},

/* 5  Rasierpinsel im Seifentopf */
pinsel(){const o=base(),{g}=o,em=new T.MeshPhysicalMaterial({color:col("#0d6b50"),roughness:.22,clearcoat:1,clearcoatRoughness:.05}),wh=mat("#fbfdfc",.25),br=brass(),gl=(p,n=40)=>new T.SplineCurve(p.map(a=>new T.Vector2(...a))).getPoints(n).map(v=>[Math.max(0,v.x),v.y]);o.w=3.3;o.h=4.5;o.cy=1.72;o.fov=24;o.up=.2;
  shade(g,-.02,2,.26);add(g,lathe([[0,0],[.6,0],[.66,.05],...gl([[.62,.12],[.98,.3],[1.24,.62],[1.34,.98],[1.36,1.08]])],90),em);add(g,new T.TorusGeometry(1.35,.05,16,100),wh,0,1.09,0,PI/2);add(g,lathe([[0,.2],[.7,.32],[1.1,.62],[1.3,1.08]],80),new T.MeshStandardMaterial({color:col("#fbfdfc"),roughness:.3,side:T.DoubleSide}));
  add(g,tube([[1.2,.86,0],[1.72,.95,0],[1.86,.62,0],[1.62,.34,0],[1.02,.36,0]],.085,50),em);
  const fo=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,emissive:0xffffff,emissiveIntensity:.13,envMapIntensity:.75}),sg=new T.SphereGeometry(1,30,22),F=new T.Group();F.position.y=1.02;g.add(F);const fl=[];
  const ball=(x,y,z,r)=>{const b=add(F,sg,fo,x,y,z);b.r=r;b.q=Math.random()*6;b.y0=y;b.scale.setScalar(r);fl.push(b)};
  for(const[n,R0,y,r]of[[11,.92,.02,.36],[8,.6,.16,.4],[5,.3,.27,.42]])for(let k=0;k<n;k++){const a=k/n*PI*2+R0*5;ball(Math.cos(a)*R0,y+Math.sin(k*2.3)*.05,Math.sin(a)*R0,r*(.86+.24*Math.abs(Math.sin(k*1.7))))}ball(1.12,-.06,.62,.27);ball(1.2,-.28,.6,.17);
  const P0=new T.Group();g.add(P0);const ha=srgb(tex(512,256,(x,W,H)=>{const q=x.createLinearGradient(0,0,0,H);q.addColorStop(0,"#8a6a4a");q.addColorStop(.3,"#2a1a10");q.addColorStop(.62,"#3a2618");q.addColorStop(.85,"#f3e9da");q.addColorStop(1,"#fffaf0");x.fillStyle=q;x.fillRect(0,0,W,H);for(let i=0;i<900;i++){x.fillStyle=i%2?"rgba(255,246,230,.13)":"rgba(20,10,4,.16)";x.fillRect(Math.random()*W,0,1.4,H)}}));
  add(P0,lathe(gl([[0,0],[.26,.04],[.45,.2],[.53,.46],[.5,.8],[.4,1.08],[.31,1.24]]),80),mat("#ffffff",.85,0,{map:ha,envMapIntensity:.6}));add(P0,lathe([[.3,1.2],[.37,1.22],[.38,1.3],[.37,1.38],[.3,1.4]],70),br);
  const holz=new T.MeshPhysicalMaterial({color:col("#8a3a12"),roughness:.32,clearcoat:1,clearcoatRoughness:.06});add(P0,lathe(gl([[.3,1.38],[.36,1.46],[.34,1.62],[.21,1.82],[.19,1.96],[.27,2.16],[.36,2.36],[.36,2.54],[.25,2.7],[0,2.75]],60),80),holz);add(P0,new T.TorusGeometry(.2,.022,12,60),br,0,1.92,0,PI/2);
  const bm=new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.3,roughness:.02,clearcoat:1,envMapIntensity:2,depthWrite:false}),bu=[...Array(22).keys()].map(i=>{const b=add(g,sg,bm,0,-9);b.u=i/22;b.a=i*2.4;b.r=.045+.075*Math.abs(Math.sin(i*4.1));return b});
  let ph=0,fast=0,gr=0;poke.pinsel=()=>fast=2.4;o.tick=(t,dt)=>{fast=Math.max(0,fast-dt);gr+=((fast?1:0)-gr)*Math.min(1,dt*(fast?2.4:.5));ph+=dt*(fast?9:1.1)+kick*dt*5;const R1=.24+gr*.2;P0.position.set(Math.cos(ph)*R1,1.12+Math.sin(ph*2)*.03,Math.sin(ph)*R1);P0.rotation.set(-Math.sin(ph)*.13+.06,0,Math.cos(ph)*.13-.3);
    for(const b of fl){const k=b.r*(1+.05*Math.sin(t*1.2+b.q)+gr*.3);b.scale.setScalar(k);b.position.y=b.y0+gr*.12}
    for(const b of bu){b.u+=dt*(.09+gr*.3);if(b.u>1){b.u=0;b.a=Math.random()*6.3}const u=b.u;b.position.set(Math.cos(b.a+u*2)*(.7+u*.75),1.25+u*2.6,Math.sin(b.a+u*2)*(.6+u*.4));b.scale.setScalar(b.r*Math.min(1,u*7)*(u>.93?(1-u)/.07:1)+.0001)}
    o.ry=(o.ry+o.spin*dt*3)*(1-dt*.5);g.rotation.y=-.35+Math.sin(t*.35)*.2+o.ry+(o.fp||0)*2.2;P0.position.y+=(o.fp||0)*(o.fp||0)*1.1};
  o.film=(C,p,a)=>{const h=a<.8;C.z=(h?.92:1.08)-p*(h?.08:.24);C.fx=h?0:.22*(1-e3(fe(p,.3,.8)));C.fy=h?.02:.0};return o}
};

/* ---------- Bühnen ---------- */
Object.assign(make,{
/* 6  Schere */
schere(){const o=base(),{g}=o,c=chrome(),hell=mat("#f1f4fa",.3,.5,{envMapIntensity:1.1}),rot=mat("#ffd23d",.3,.1);o.w=3.1;o.h=5.1;o.cy=.12;
  const halb=q=>{const h=new T.Group(),x=v=>v*q,s=new T.Shape();s.moveTo(x(-.03),-.32);s.lineTo(x(.17),-.2);s.quadraticCurveTo(x(.27),.55,x(.2),1.3);s.quadraticCurveTo(x(.14),2,x(.015),2.62);s.lineTo(x(-.035),2.45);s.closePath();
    const b=new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelThickness:.022,bevelSize:.024,bevelSegments:4,curveSegments:26});add(h,b,hell,0,0,q>0?.02:-.075);
    const z=q>0?.04:-.055;add(h,tube([[x(.05),-.1,z],[x(-.04),-.5,z],[x(-.2),-.95,z*.7],[x(-.33),-1.28,0]],.088),c);const e=add(h,new T.TorusGeometry(.37,.088,20,70),c,x(-.46),-1.66,0);e.scale.y=1.14;add(h,new T.TorusGeometry(.3,.04,14,60),rot,x(-.46),-1.66,0).scale.y=1.16;
    if(q<0)add(h,tube([[x(-.76),-1.92,0],[x(-.98),-2.12,.02],[x(-1.08),-2.34,.12]],.05),c);g.add(h);return h};
  const A=halb(1),B=halb(-1);add(g,cyl(.15,.15,.2,40),c,0,0,-.01,PI/2);add(g,cyl(.115,.115,.05,40),rot,0,0,.105,PI/2);add(g,rb(.18,.03,.03,.01),mat("#1a2bd0",.5),0,0,.135,0,0,.6);
  o.spitze=v=>g.localToWorld(v.set(0,1.1,0));let ph=0,fast=0;poke.schere=()=>fast=1.6;o.tick=(t,dt)=>{fast=Math.max(0,fast-dt);ph+=dt*(fast?3.4:.85)+kick*dt*4;const u=ph%2,w=u<1?Math.abs(Math.sin(u*PI*2)):Math.abs(Math.sin((u-1)*PI)),a=.05+w*.34;const fi=o.filmt,aa=fi?.04+.36*Math.abs(Math.sin(o.fp*PI*7)):a;A.rotation.z=-aa;B.rotation.z=aa;o.ry+=o.spin*dt*3;g.rotation.set(.12+Math.sin(t*.6)*.05,-.45+Math.sin(t*.5)*.5+o.ry,-.32+Math.sin(t*.7)*.06);g.position.y=Math.sin(t*1.1)*.05;if(fi)g.rotation.set(.16,-.28+Math.sin(t*.5)*.12+o.ry,-PI/2+Math.sin(t*.7)*.02)};
  o.film=(C,p,a)=>{const h=a<.8,q=fe(p,.08,.78);C.z=h?1.5:1.75;C.y=0;C.fx=(h?-.93:-.6)+q*(h?1.88:1.4);C.fy=0};return o},

/* 7  Rasiermesser */
messer(){const o=base(),{g}=o,c=mat("#eef2f8",.26,.55,{envMapIntensity:1.15}),lack=new T.MeshPhysicalMaterial({color:col("#141416"),roughness:.3,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.1}),br=brass();o.w=3.3;o.h=4.5;o.cy=0;
  const k=new T.Group();g.add(k);k.rotation.z=.98;k.position.set(-.05,-.1,0);
  const s=new T.Shape();s.moveTo(-.2,-.02);s.quadraticCurveTo(-.22,.2,0,.21);s.quadraticCurveTo(1.35,.38,2.5,.2);s.quadraticCurveTo(2.78,.12,2.72,-.08);s.quadraticCurveTo(2.62,-.24,2.36,-.2);s.quadraticCurveTo(1.3,-.02,.1,-.2);s.quadraticCurveTo(-.17,-.22,-.2,-.02);
  const ge=()=>new T.ExtrudeGeometry(s,{depth:.045,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:6,curveSegments:40});add(k,ge(),lack,0,0,.085);add(k,ge(),lack,0,0,-.13);
  add(k,rb(.34,.2,.17,.04),mat("#e9e3d5",.35),2.45,.0,0);for(const[x,y]of[[0,0],[1.28,.1],[2.5,.0]]){add(k,cyl(.055,.055,.36,26),br,x,y,0,PI/2);add(k,new T.SphereGeometry(.06,18,12),br,x,y,.18).scale.z=.45}
  const bl=new T.Group();k.add(bl);const b=new T.Shape();b.moveTo(-.62,.02);b.quadraticCurveTo(-.5,.13,-.2,.1);b.lineTo(.5,.1);b.quadraticCurveTo(.62,.27,.72,.28);b.lineTo(2.3,.28);b.quadraticCurveTo(2.46,.26,2.46,.1);b.lineTo(2.46,-.26);b.lineTo(.74,-.26);b.quadraticCurveTo(.66,-.12,.5,-.1);b.lineTo(-.2,-.1);b.quadraticCurveTo(-.45,-.12,-.62,.02);
  add(bl,new T.ExtrudeGeometry(b,{depth:.02,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:3,curveSegments:26}),c,0,0,-.01);add(bl,rb(1.72,.09,.135,.035),c,1.56,.27,0);add(bl,rb(1.6,.012,.092,.004),br,1.56,.16,0);
  o.spitze=v=>bl.localToWorld(v.set(1.5,-.2,0));let u=0,fast=0;poke.messer=()=>{fast=2.4};o.tick=(t,dt)=>{fast=Math.max(0,fast-dt);u=(u+dt*(fast?.85:.13)+kick*dt*.6)%1;const e=x=>x*x*(3-2*x),v=u<.18?e(u/.18):u<.78?1:u<.94?1-e((u-.78)/.16):0;const fi=o.filmt,V=fi?e3(fe(o.fp,.02,.3)):v;bl.rotation.z=-.03+V*(PI*.985);k.rotation.z=fi?.98+(PI/2-.98)*e3(fe(o.fp,.2,.36)):.98;bl.position.z=0;o.ry+=o.spin*dt*3;g.rotation.set(.1,-.3+Math.sin(t*.45)*.45+o.ry,Math.sin(t*.6)*.05);g.position.y=Math.sin(t*.9)*.06;if(fi){const w=1-e3(fe(o.fp,.2,.36));g.rotation.y=(-.3+Math.sin(t*.45)*.45)*w+.32*(1-w)+o.ry;g.rotation.z*=w}};
  o.film=(C,p,a)=>{const h=a<.8;setzC(C,fahrt([[0,0,h?1.02:1.1,h?.04:.2,0],[.3,0,h?1.2:1.15,h?-.42:-.4,0],[.82,0,h?1.2:1.15,h?.62:.6,0],[1,0,h?1.2:1.15,h?.62:.6,0]],p))};return o},

/* 8  Kamm aus Schildpatt */
kamm(){const o=base(),{g}=o;o.w=4.9;o.h=2.7;o.cy=0;o.fov=24;
  const ho=srgb(tex(512,512,x=>{x.fillStyle="#c9701c";x.fillRect(0,0,512,512);let q=7;const z=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<70;i++){const X=z()*512,Y=z()*512,r=22+z()*62,g=x.createRadialGradient(X,Y,2,X,Y,r);const c=i%4?"44,14,4":"240,160,60";g.addColorStop(0,`rgba(${c},.8)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;for(const a of[-512,0,512])for(const b of[-512,0,512]){x.setTransform(1,0,0,1,a,b);x.beginPath();x.arc(X,Y,r,0,7);x.fill()}x.setTransform(1,0,0,1,0,0)}},1));ho.repeat.set(.42,.42);
  const m=new T.MeshPhysicalMaterial({map:ho,roughness:.2,clearcoat:1,clearcoatRoughness:.04,emissive:col("#a04a10"),emissiveMap:ho,emissiveIntensity:.16,envMapIntensity:1.1});
  const s=new T.Shape();s.moveTo(-2.2,.12);s.lineTo(-2.2,.38);s.quadraticCurveTo(-2.18,.62,-1.9,.7);s.quadraticCurveTo(0,1.12,1.9,.7);s.quadraticCurveTo(2.18,.62,2.2,.38);s.lineTo(2.2,.12);s.closePath();
  const X={depth:.13,bevelEnabled:true,bevelThickness:.045,bevelSize:.045,bevelSegments:5,curveSegments:40};add(g,new T.ExtrudeGeometry(s,X),m,0,0,-.065);
  const Z=[],N=30,zg=(w,h)=>{const q=new T.Shape();q.moveTo(-w,.08);q.lineTo(w,.08);q.lineTo(w*.62,-h+.05);q.quadraticCurveTo(0,-h-.05,-w*.62,-h+.05);q.closePath();return new T.ExtrudeGeometry(q,{depth:.07,bevelEnabled:true,bevelThickness:.03,bevelSize:.012,bevelSegments:3,curveSegments:8})},a=zg(.043,1.15),e=zg(.13,1.2);
  for(let i=0;i<N;i++){const v=i===0||i===N-1,x=v?(i?2.1:-2.1):-1.86+3.72*(i-1)/(N-3);const z=add(g,v?e:a,m,x,.12,-.035);z.x0=x;Z.push(z)}
  o.spitze=v=>g.localToWorld(v.set(0,-.35,0));let p=-1,w=2;poke.kamm=()=>{p=-.15};o.tick=(t,dt)=>{w-=dt;if(p<0&&p>-.5||p>=0)p+=dt*.85;if(p>1.3){p=-1;w=3.5}if(w<0&&p<=-.5){p=-.15;w=9}
    for(let i=0;i<N;i++){const u=i/(N-1)-p,q=p>-.5?(u>0?Math.exp(-u*u*260)*-.2:Math.exp(u*7)*Math.sin(u*70)*.12):0;Z[i].rotation.z=q+Math.sin(t*22+i)*kick*.03}
    o.ry=(o.ry+o.spin*dt*3)*(1-dt*.4);g.rotation.set(.16+Math.sin(t*.7)*.1,-.3+Math.sin(t*.5)*.38+o.ry,-.13+Math.sin(t*.6)*.05);g.position.y=Math.sin(t*1.1)*.05;if(o.filmt){g.rotation.set(.1+Math.sin(t*.7)*.04,Math.sin(t*.5)*.1+o.ry,Math.sin(t*.6)*.015);g.position.y=0}};
  o.film=(C,p,a)=>{const q=e3(fe(p,.05,.95));C.z=a<.8?1.12:1.3;C.fy=a<.8?.02+q*.66:.1+q*.74};return o}});
const S={},L=new Set,cam=new T.PerspectiveCamera(26,1,.1,60);let bw=0,bh=0;
const io=new IntersectionObserver(es=>{for(const e of es)e.target._vis=e.isIntersecting});
const V3=new T.Vector3(),klein=matchMedia("(max-width:820px)").matches;
function draw(cv,dt,t){const k=cv.dataset["3d"],o=S[k]||(S[k]=make[k]()),cw=cv.clientWidth,ch=cv.clientHeight,film=cv.dataset.film!==undefined;if(!cw||!ch)return;
  const q=Math.min(devicePixelRatio||1,2,Math.sqrt((klein?1.05e6:2.3e6)/(cw*ch))),w=Math.round(cw*q),h=Math.round(ch*q);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}if(w>bw||h>bh){bw=Math.max(bw,w);bh=Math.max(bh,h);R.setPixelRatio(1);R.setSize(bw,bh,false)}
  if(o.t!==t){if(film){const z=P[k]||0;o.fp=o.fp===undefined||calm?z:o.fp+(z-o.fp)*Math.min(1,dt*9)}o.filmt=film;o.tick(t,dt);o.spin*=1-Math.min(1,dt*2.2);o.t=t}
  const C={y:o.cy,z:1,up:o.up||0,fx:0,fy:0},asp=w/h;if(film&&o.film)o.film(C,o.fp||0,cw<760?Math.min(asp,.79):asp);
  cam.fov=o.fov;cam.aspect=asp;const f=Math.tan(o.fov*PI/360),d=Math.max(o.h/2/f,o.w/2/f/asp)*C.z+.6,vh=2*d*f,X=-C.fx*vh*asp,Y=C.y+C.fy*vh;cam.position.set(X,Y+d*C.up,d);cam.lookAt(X,Y,0);cam.updateProjectionMatrix();
  if(film&&o.spitze){o.s.updateMatrixWorld();const v=o.spitze(V3).project(cam);o.px=(v.x+1)/2;o.py=(1-v.y)/2}
  R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.setClearColor(0,0);R.clear();R.render(o.s,cam);const x=cv.getContext("2d");x.clearRect(0,0,w,h);x.drawImage(R.domElement,0,bh-h,w,h,0,0,w,h)}
let last=0,T0=0;function loop(n){requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1000);last=n;kick*=1-Math.min(1,dt*3);if(document.hidden)return;T0+=dt;for(const c of L){if(!c.isConnected){L.delete(c);io.unobserve(c);continue}if(c._vis&&!(calm&&c._done&&!c._drag)){draw(c,dt,T0);c._done=1}}}
function scan(r){for(const c of r.querySelectorAll("canvas[data-3d]"))if(!L.has(c)){L.add(c);c._vis=true;io.observe(c);draw(c,.016,T0+=.0001);let x=null;c.onpointerdown=e=>{x=e.clientX;c._drag=1;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(x===null)return;const k=S[c.dataset["3d"]];k.spin=Math.max(-3,Math.min(3,k.spin+(e.clientX-x)*.012));x=e.clientX};c.onpointerup=c.onpointercancel=()=>{x=null;setTimeout(()=>c._drag=0,1500)}}}
window.DREI={scan,time:(s,now)=>{if(!S.uhr)S.uhr=make.uhr();clock(s,now)},open:v=>open=v,prog:(k,v)=>{P[k]=v;if(calm)for(const c of L)if(c.dataset["3d"]===k)c._done=0},punkt:k=>S[k]?.px===undefined?null:[S[k].px,S[k].py,S[k].fp||0],bild:(k,cv)=>draw(cv,.016,T0+=.001),kick:v=>kick=Math.min(1.6,kick+v),poke:k=>poke[k]?.()};
requestAnimationFrame(loop);
})();
