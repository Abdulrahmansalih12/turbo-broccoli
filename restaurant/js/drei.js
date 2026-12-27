/* 3D für alle Restaurant-Designs, reine three.js-Geometrie ohne Modelldateien. Ein WebGL-Renderer zeichnet jede sichtbare Bühne und kopiert sie in ihr <canvas data-3d>. */
(function(){
const T=window.THREE;let R,env;
try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"})}catch(e){document.documentElement.classList.add("no3");return}
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,PI=Math.PI;
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.98;R.setScissorTest(true);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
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
const base=()=>{const s=new T.Scene();s.environment=env;const g=new T.Group();s.add(g);const d=new T.DirectionalLight(0xffffff,.75);d.position.set(-3.2,7,4.2);d.castShadow=true;d.shadow.mapSize.set(1024,1024);{const c=d.shadow.camera;c.left=c.bottom=-4;c.right=c.top=4;c.near=.5;c.far=20}d.shadow.bias=-.0012;d.shadow.normalBias=.03;d.shadow.radius=5;s.add(d);s.add(new T.HemisphereLight(0xffffff,0xd8b48a,.28));return{s,g,spin:0,ry:0,w:2,h:4,cy:0,fov:26,px:0}};
let open=true,clock=null,kick=0,poke={};const P={};
const e3=t=>t*t*(3-2*t),kl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),fe=(v,a,b)=>kl((v-a)/(b-a));
/* Kamerafahrt: Liste [Fortschritt, y, Zoom, fx, fy], dazwischen weich */
const fahrt=(K,p)=>{let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const a=K[i],b=K[i+1],e=e3(kl((p-a[0])/(b[0]-a[0])));return a.map((v,j)=>v+(b[j]-v)*e)};
const setzC=(C,k)=>{C.y=k[1];C.z=k[2];C.fx=k[3];C.fy=k[4]};

/* Zufall mit festem Start, damit jedes Gericht immer gleich aussieht */
const wuerfel=(q=7)=>()=>(q=(q*16807)%2147483647)/2147483647;
const krumm=(x,y,z)=>Math.sin(x*3.1+y*1.7)*Math.cos(z*2.7-x*1.3)+.5*Math.sin(x*7.3-z*5.1+y*6.2)+.25*Math.sin(x*15.1+z*13.7+y*11.3);
/* Oberfläche unruhig machen: Teig, Fleisch, Eis */
const rauh=(g,k,f=1,n=1)=>{const p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=krumm(x*f,y*f,z*f)*k;p.setXYZ(i,x+q.getX(i)*d,y+q.getY(i)*d*n,z+q.getZ(i)*d)}g.computeVertexNormals();return g};
/* wie rauh, aber nur nach Ort: Deckel und Seite bleiben dicht zusammen */
const rauhR=(g,k,f=1)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=krumm(x*f,y*f,z*f)*k,r=Math.hypot(x,z)||1;p.setXYZ(i,x+x/r*d*Math.min(1,r*2),y+krumm(z*f+3,x*f,y*f)*k*.45,z+z/r*d*Math.min(1,r*2))}g.computeVertexNormals();return g};
/* gleicher Abstand, egal wie hoch die Kamera steht */
const nah=(o,C)=>{C.z*=Math.sqrt(1+(o.up||0)**2)/Math.sqrt(1+C.up**2);return C};
const glanz=(c,r=.3,o={})=>new T.MeshPhysicalMaterial({color:col(c),roughness:r,clearcoat:.7,clearcoatRoughness:.18,...o});
const blattF=(w,h)=>{const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(w,h*.2,w*.9,h*.75,0,h);s.bezierCurveTo(-w*.9,h*.75,-w,h*.2,0,0);const g=new T.ShapeGeometry(s,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)/h;p.setZ(i,Math.abs(x)*.55+Math.sin(y*3.1)*h*.16)}g.computeVertexNormals();return g};
const fleck=(x,X,Y,r,c,a=.8)=>{const q=x.createRadialGradient(X,Y,1,X,Y,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);x.fillStyle=q;x.fillRect(X-r,Y-r,r*2,r*2)};
const boden=(g,y,r,o)=>{const m=shade(g,y,r,o);m.userData.ohne=1;return m};
const fall=(p,a,b)=>{const u=kl((p-a)/(b-a));return u<.72?1-(u/.72)**2:-.05*Math.sin((u-.72)/.28*PI)*(1-(u-.72)/.28)}; // 1 oben, 0 gelandet, kurzes Nachfedern

const make={
/* 1  Pizza: Belag fällt, dann kommt ein Stück heraus */
pizza(){const o=base(),{g}=o,W=wuerfel(11),N=8,w=PI*2/N,Rk=1.98;o.w=4.5;o.h=3.5;o.cy=.1;o.fov=24;o.up=1.05;
  const tx=srgb(tex(1024,1024,(x,S)=>{const c=S/2;x.fillStyle="#d8a25a";x.fillRect(0,0,S,S);const q=x.createRadialGradient(c,c,60,c,c,c*.86);q.addColorStop(0,"#d6401a");q.addColorStop(.86,"#c22f10");q.addColorStop(1,"#a8300f");x.fillStyle=q;x.beginPath();for(let a=0;a<=64;a++){const f=a/64*PI*2,r=c*(.845+.014*Math.sin(f*7)+.01*Math.sin(f*13));x.lineTo(c+Math.cos(f)*r,c+Math.sin(f)*r)}x.fill();
    for(let i=0;i<70;i++){const a=W()*PI*2,r=Math.sqrt(W())*c*.8;fleck(x,c+Math.cos(a)*r,c+Math.sin(a)*r,18+W()*50,i%3?"255,150,40":"120,16,4",.35)}
    for(let i=0;i<34;i++){const a=W()*PI*2,r=Math.sqrt(W())*c*.76,X=c+Math.cos(a)*r,Y=c+Math.sin(a)*r,s=34+W()*44;x.fillStyle="#f7e2a8";x.beginPath();for(let k=0;k<=20;k++){const f=k/20*PI*2,q2=s*(.8+.2*Math.sin(f*3+i)+.08*Math.sin(f*7+i));x.lineTo(X+Math.cos(f)*q2,Y+Math.sin(f)*q2*.86)}x.fill();fleck(x,X,Y,s*.8,"255,250,228",.9);if(i%3===0)fleck(x,X+s*.2,Y-s*.1,s*.5,"200,120,30",.75)}}));
  const rand=srgb(tex(512,128,(x,A,B)=>{const q=x.createLinearGradient(0,0,0,B);q.addColorStop(0,"#e0a85e");q.addColorStop(.5,"#d08c3c");q.addColorStop(1,"#ecc88c");x.fillStyle=q;x.fillRect(0,0,A,B);for(let i=0;i<46;i++)fleck(x,W()*A,W()*B*.8,5+W()*17,i%4?"92,44,14":"30,12,4",.75);for(let i=0;i<30;i++)fleck(x,W()*A,W()*B,14+W()*22,"255,232,186",.5)},1));rand.repeat.set(.5,1);
  const mt=new T.MeshStandardMaterial({map:tx,roughness:.42,envMapIntensity:.75}),mr=new T.MeshStandardMaterial({map:rand,roughness:.82}),mu=mat("#ecca90",.9),kr=mat("#f3dcaa",.95);
  const sl=[];for(let i=0;i<N;i++){const s=new T.Group();g.add(s);sl.push(s);const a=i*w,g0=new T.CircleGeometry(1.8,18,-a-w,w);g0.rotateX(-PI/2);const p=g0.attributes.position,u=g0.attributes.uv;for(let k=0;k<p.count;k++)u.setXY(k,.5+p.getX(k)/Rk/2*.99,.5-p.getZ(k)/Rk/2*.99);add(s,g0,mt,0,.13);
    const pr=[[1.6,.12],[1.68,.2],[1.78,.3],[1.9,.31],[1.99,.22],[2,.1],[1.94,.02],[1.8,0],[0,0]].map(v=>new T.Vector2(...v)),L=rauh(new T.LatheGeometry(new T.SplineCurve(pr.slice(0,8)).getPoints(22).concat(pr[8]),14,PI/2-a-w,w),.028,3.2);add(s,L,mr);
    for(const f of[a,a+w]){const q=new T.Shape();q.moveTo(0,0);q.lineTo(1.9,0);q.quadraticCurveTo(2.02,.12,1.9,.29);q.quadraticCurveTo(1.76,.32,1.64,.13);q.lineTo(0,.12);const m=add(s,new T.ShapeGeometry(q,8),new T.MeshStandardMaterial({color:kr.color,roughness:.95,side:T.DoubleSide}));m.rotation.y=-f}s.mitte=a+w/2}
  // Belag
  const B=[],tom=srgb(tex(256,256,(x,S)=>{const c=S/2;x.fillStyle="#d92a16";x.beginPath();x.arc(c,c,c,0,7);x.fill();x.fillStyle="#f2553a";x.beginPath();x.arc(c,c,c*.86,0,7);x.fill();for(let i=0;i<5;i++){x.save();x.translate(c,c);x.rotate(i*PI*.4);x.fillStyle="#f9a06a";x.beginPath();x.ellipse(0,-c*.5,c*.2,c*.27,0,0,7);x.fill();x.fillStyle="#ffe0a0";for(let k=0;k<5;k++){x.beginPath();x.ellipse((k-2)*9,-c*(.45+.1*(k%2)),5,8,0,0,7);x.fill()}x.restore()}}));
  const mto=[glanz("#c81f10",.3),new T.MeshPhysicalMaterial({map:tom,roughness:.25,clearcoat:.9}),new T.MeshPhysicalMaterial({map:tom,roughness:.25})],mb=new T.MeshPhysicalMaterial({color:col("#2f7d23"),roughness:.45,side:T.DoubleSide,clearcoat:.35}),mo=glanz("#1d1a22",.22),mz=glanz("#fffaf0",.38);
  const setz=(m,r,a,y,i,rx=0)=>{const s=sl[Math.floor(((a%(PI*2))+PI*2)%(PI*2)/w)%N];s.add(m);m.position.set(Math.cos(a)*r,y,Math.sin(a)*r);m.y0=y;m.rx=rx;m.ry0=W()*6;m.t0=.13+i*.0105;m.h=1.15+W()*1.1;m.q=W()*6;m.rotation.set(rx,m.ry0,0);B.push(m)};
  let i=0;const tg=cyl(.27,.27,.05,34),og=new T.TorusGeometry(.085,.045,12,26),zg=rauh(new T.SphereGeometry(.2,22,16),.03,4);
  for(let k=0;k<N;k++){const a=k*w+w/2;setz(new T.Mesh(tg,mto),1.18,a+.02,.165,i++);const z=new T.Mesh(zg,mz);z.scale.set(1.15,.42,1);setz(z,.72,a-.12,.16,i++);const b=new T.Group();b.add(new T.Mesh(blattF(.15,.46),mb));b.children[0].rotation.x=-PI/2+.18;b.children[0].position.z=.2;setz(b,.98+W()*.35,a+.22,.2,i++);setz(new T.Mesh(og,mo),1.5,a-.2,.175,i++,PI/2);if(k%2)setz(new T.Mesh(og,mo),.42,a,.175,i++,PI/2)}
  // Käsefäden zwischen Stück und Pizza
  const kf=[...Array(6).keys()].map(k=>{const m=add(g,cyl(.022,.022,1,8),mz);m.u=.7+k*.18;m.s=k%2?1:-1;m.visible=false;return m});
  const br=srgb(tex(512,512,(x,S)=>{x.fillStyle="#9a6536";x.fillRect(0,0,S,S);for(let k=0;k<260;k++){x.fillStyle=`rgba(${k%2?"70,36,12":"206,150,92"},${.05+W()*.12})`;x.fillRect(0,W()*S,S,1+W()*5)}}));const bt=add(g,cyl(2.4,2.4,.12,90),new T.MeshStandardMaterial({map:br,roughness:.7}),0,-.07);add(g,rb(1.5,.6,.12,.05),bt.material,-2.75,-.07,0,-PI/2);boden(g,-.135,3.4,.4);
  let dreh=0,zup=0;poke.pizza=()=>zup=1.6;o.tick=(t,dt)=>{zup=Math.max(0,zup-dt);const p=o.filmt?o.fp:.62,z=e3(fe(p,.74,.93));dreh+=dt*.1*(1-z)+o.spin*dt*2;g.rotation.set(0,dreh*(1-z)+(w/2-.62)*z,0);
    for(const b of B){const f=fall(p,b.t0,b.t0+.17),h=Math.max(-.05,f)*b.h*1.5;b.visible=p>b.t0-.012;b.position.y=b.y0+h+(f>.02?Math.sin(t*1.3+b.q)*.05*f:0);b.rotation.set(b.rx+f*(1.2+b.q*.2),b.ry0+f*(t*.4+b.q),f*.7)}
    const s=sl[0],d=z*1.25,L=z*.8;s.position.set(Math.cos(s.mitte)*d,L,Math.sin(s.mitte)*d);
    for(const m of kf){const k=z;m.visible=z>.05&&z<.9;const a=s.mitte+m.s*w/2,x0=Math.cos(a)*m.u,z0=Math.sin(a)*m.u,A=new T.Vector3(x0,.14,z0),E=new T.Vector3(x0+Math.cos(s.mitte)*d,L+.14,z0+Math.sin(s.mitte)*d),l=A.distanceTo(E);m.position.copy(A).lerp(E,.5);m.scale.set(1/(1+l*1.7),l,1/(1+l*1.7));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),E.sub(A).normalize())}};
  o.film=(C,p,a)=>{const h=a<.8,q=e3(fe(p,.7,.95));C.up=1.05-q*.3;C.z=(h?.94:1.12)+q*(h?.2:.14);nah(o,C);C.fx=h?-.05*q:.22;C.fy=h?.2:0;C.y=.3+q*.05};return o},

/* 2  Drehspieß: dreht sich vor der Glut, das Messer schneidet ins Brot */
spiess(){const o=base(),{s,g}=o,W=wuerfel(5),c=chrome();o.w=3.5;o.h=5.6;o.cy=.25;o.fov=24;o.up=.1;
  const G=new T.CylinderGeometry(1,1,3.5,120,170,true),p=G.attributes.position,fa=[],R0=y=>.72+(y+1.75)/3.5*.5+Math.sin((y+1.75)/3.5*PI)*.12,c1=new T.Color("#5a230c").convertSRGBToLinear(),c2=new T.Color("#c8793a").convertSRGBToLinear(),c3=new T.Color("#1c0903").convertSRGBToLinear(),c4=new T.Color("#e9a765").convertSRGBToLinear(),C0=new T.Color;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),l=y*7.4+Math.sin(a*2+y)*.6,rill=Math.abs(Math.sin(l*PI*.5)),n=krumm(Math.cos(a)*2.2,y*2.4,Math.sin(a)*2.2),r=R0(y)*(1+.05*Math.pow(rill,.6)+.03*n+.014*Math.sin(a*23+y*30));p.setXYZ(i,Math.cos(a)*r,y,Math.sin(a)*r);C0.copy(c1).lerp(c2,kl(rill*.75+n*.28)).lerp(c4,kl(krumm(x*5,y*7,z*5)*.5-.15)).lerp(c3,kl(-n*.55-.05+(1-rill)*.45));fa.push(C0.r,C0.g,C0.b)}
  G.setAttribute("color",new T.Float32BufferAttribute(fa,3));G.computeVertexNormals();const dr=new T.Group();g.add(dr);add(dr,G,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.5,clearcoatRoughness:.3}),0,.35);
  const dk=mat("#6b2d10",.5);add(dr,rauh(new T.SphereGeometry(1.2,60,24,0,PI*2,0,PI/2),.03,2.4),new T.MeshPhysicalMaterial({color:col("#8a3f17"),roughness:.4,clearcoat:.5}),0,2.08).scale.y=.24;add(dr,cyl(.72,.7,.05,60),dk,0,-1.42);
  add(dr,cyl(.05,.05,5.3,20),c,0,.35);const to=glanz("#d8301a",.25);add(dr,new T.SphereGeometry(.4,36,26),to,0,2.6).scale.y=.8;add(dr,cyl(.02,.05,.14,8),mat("#3c7a2a",.7),0,2.96);add(dr,cyl(.95,1.02,.07,70),c,0,-1.6);
  // Glut
  const H=new T.Group();H.position.set(-.35,.35,-1.9);H.rotation.y=.18;g.add(H);add(H,rb(3,4,.3,.08),mat("#b9bfc6",.35,.9),0,0,-.22);const gl=[];for(let i=0;i<4;i++){const m=new T.MeshStandardMaterial({color:col("#3a0a02"),emissive:col("#ff4a0a"),emissiveIntensity:1.5,roughness:.7});gl.push(m);add(H,rb(2.5,.72,.1,.04),m,0,1.35-i*.9,0);for(let k=0;k<13;k++)add(H,rb(.03,.72,.04,.01),mat("#4a1204",.8),-1.14+k*.19,1.35-i*.9,.06)}
  const li=new T.PointLight(col("#ff6a20"),2.2,7,1.6);li.position.set(-.3,.6,-1.35);s.add(li);const l2=new T.PointLight(col("#ff8a3a"),.8,8,1.6);l2.position.set(-2.4,.5,.6);s.add(l2);
  // Messer
  const K=new T.Group();g.add(K);const ks=new T.Shape();ks.moveTo(-.12,0);ks.lineTo(.13,0);ks.quadraticCurveTo(.17,1.6,.1,2.3);ks.quadraticCurveTo(.03,2.55,-.12,2.62);ks.closePath();add(K,new T.ExtrudeGeometry(ks,{depth:.02,bevelEnabled:true,bevelThickness:.012,bevelSize:.02,bevelSegments:2}),mat("#eef2f7",.2,.9));add(K,rb(.24,.95,.17,.07),mat("#16181b",.45),0,-.46,.01);for(const y of[-.2,-.46,-.72])add(K,cyl(.03,.03,.19,14),c,0,y,.01,PI/2);
  // Brot
  const Br=new T.Group();Br.position.set(1.05,-2.12,.75);g.add(Br);const bt=srgb(tex(256,256,(x,S)=>{x.fillStyle="#e6b877";x.fillRect(0,0,S,S);for(let i=0;i<60;i++)fleck(x,W()*S,W()*S,8+W()*24,i%3?"150,84,30":"255,236,196",.4)}));const bm=new T.MeshStandardMaterial({map:bt,roughness:.85,side:T.DoubleSide});
  const bh=(z,ry,rx)=>{const q=new T.SphereGeometry(1,46,22,0,PI*2,0,PI/2);const m=add(Br,rauh(q,.012,3),bm,0,0,z);m.scale.set(1.15,.26,.86);m.rotation.set(rx,ry,0);return m};bh(-.12,0,-.62);const vo=bh(.4,0,1.28);vo.position.y=-.1;
  const gr=glanz("#6fae3a",.5,{side:T.DoubleSide}),rk=glanz("#7c2350",.4),sa=glanz("#fffdf6",.3);for(let i=0;i<16;i++){const m=add(Br,blattF(.2,.36),gr,-.8+i*.107,.2+W()*.1,.12+W()*.16,-.5+W()*.6,W()*6,W());m.scale.setScalar(.9+W()*.5)}for(let i=0;i<12;i++)add(Br,new T.TorusGeometry(.12+W()*.07,.017,8,20,PI*1.2),rk,-.7+W()*1.4,.28+W()*.08,.2+W()*.18,W()*3,W()*3,0);for(let i=0;i<5;i++)add(Br,cyl(.15,.15,.04,24),to,-.6+i*.3,.24,.34,1.1,W()*.4,0);
  // Fleischstreifen
  const Ng=54,sg=(()=>{const q=new T.BoxGeometry(.42,.035,.13,8,1,2),v=q.attributes.position;for(let i=0;i<v.count;i++){const x=v.getX(i);v.setY(i,v.getY(i)+x*x*.7+.02*Math.sin(x*20))}q.computeVertexNormals();return q})(),F=new T.InstancedMesh(sg,new T.MeshPhysicalMaterial({color:col("#9a4c1e"),roughness:.45,clearcoat:.4}),Ng),M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,Sk=new T.Vector3,ziel=[];F.frustumCulled=false;F.castShadow=true;g.add(F);for(let i=0;i<Ng;i++)ziel.push([1.05+(W()-.5)*1.5,-1.86+(i/Ng)*.34+W()*.06,.98+(W()-.5)*.34,W()*6,W()*.7,.75+W()*.5]);
  boden(g,-2.42,2.6,.4);let kn=0;poke.spiess=()=>kn=1;o.tick=(t,dt)=>{dr.rotation.y+=dt*(.55+kick*3)+o.spin*dt*3;const p=o.filmt?o.fp:.5,u=fe(p,.08,.8),hub=u*3,ph=hub%1,y=1.9-ph*3.1,ab=e3(fe(p,.8,.94));K.position.set(1.22+Math.max(0,y)*.07+ab*1.8+(u<=0?.35:0),y-1.0+(u<=0?.4:0),.62);K.rotation.set(-.08,-.7,-.1+Math.sin(t*9)*.012*(u>0&&u<1?1:0));
    for(const[i,m]of gl.entries())m.emissiveIntensity=1.35+.35*Math.sin(t*2.1+i*1.7);li.intensity=2.1+.35*Math.sin(t*3.3);
    for(let i=0;i<Ng;i++){const z=ziel[i],st=i/Ng*.92,f=kl((u-st)/.08),q=f*f,an=u>st?1:0,sy=1.9-(st*3%1)*3.1;V.set(1.1+(z[0]-1.1)*f+Math.sin(f*PI)*.18,sy+(z[1]-sy)*q,.8+(z[2]-.8)*f);E.set(z[4]+(1-f)*4,z[3]+(1-f)*3,(1-f)*2);Q.setFromEuler(E);Sk.setScalar(an*z[5]);M.compose(V,Q,Sk);F.setMatrixAt(i,M)}F.instanceMatrix.needsUpdate=true};
  o.film=(C,p,a)=>{const h=a<.8,q=e3(fe(p,.76,.97));C.z=(h?.98:1)-q*(h?.42:.38);C.y=.25-q*1.85;C.fx=h?-.08*q:(.21+.04*q);C.fy=0;C.up=.1+q*.35;if(h)C.fx=-.22*q};return o},

/* 3  Burger: geht in seine Schichten auseinander und wieder zusammen */
burger(){const o=base(),{g}=o,W=wuerfel(21),L=[];o.w=3.6;o.h=4.4;o.cy=.0;o.fov=22;o.up=.2;
  const sch=(n,y,h)=>{const q=new T.Group();g.add(q);q.y0=y;q.i=L.length;q.hh=h;L.push(q);return q};
  const bt=srgb(tex(512,512,(x,S)=>{const q=x.createLinearGradient(0,0,0,S);q.addColorStop(0,"#b2611c");q.addColorStop(.55,"#c97a2b");q.addColorStop(.85,"#e2a458");q.addColorStop(1,"#f3d29a");x.fillStyle=q;x.fillRect(0,0,S,S);for(let i=0;i<120;i++)fleck(x,W()*S,W()*S*.8,10+W()*40,i%2?"120,58,14":"240,180,100",.16)}));
  const bm=new T.MeshPhysicalMaterial({map:bt,roughness:.42,clearcoat:.35,clearcoatRoughness:.35}),kr=mat("#f6dfb2",.95);
  const pf=(a,n=30)=>lathe(new T.SplineCurve(a.map(v=>new T.Vector2(...v))).getPoints(n).map(v=>[Math.max(0,v.x),v.y]),84);
  const ub=sch("b",-1.02,.4);add(ub,pf([[0,0],[.9,0],[1.26,.05],[1.36,.2],[1.32,.34],[1.24,.38]]),bm);add(ub,cyl(1.25,1.25,.02,70),kr,0,.38);
  const so=glanz("#f6c53a",.25),s1=sch("s",-.63,.05);{const q=rauhR(cyl(1.16,1.2,.06,70),.03,2.2);add(s1,q,so)}for(let i=0;i<6;i++){const a=i*1.05+.4;add(s1,new T.SphereGeometry(.1,16,12),so,Math.cos(a)*1.17,-.05,Math.sin(a)*1.17).scale.set(.8,1.5,.7)}
  const sa=sch("l",-.53,.12);const sg=new T.RingGeometry(.1,1.52,140,10);sg.rotateX(-PI/2);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x),k=kl((r-.8)/.7);p.setY(i,k*(.13*Math.sin(a*13)+.08*Math.sin(a*29+1))-k*k*.12);p.setX(i,x*(1+k*.05*Math.sin(a*7)));p.setZ(i,z*(1+k*.05*Math.sin(a*7)))}sg.computeVertexNormals()}
  const sm=glanz("#6db52f",.42,{side:T.DoubleSide});add(sa,sg,sm);const sb=add(sa,sg,glanz("#8cc94a",.42,{side:T.DoubleSide}),0,.05);sb.rotation.y=.3;sb.scale.setScalar(.95);
  const pt=()=>{const q=rauhR(new T.CylinderGeometry(1.27,1.22,.34,90,6),.04,4.6),m=new T.MeshPhysicalMaterial({color:col("#5b2a14"),roughness:.6,clearcoat:.45,clearcoatRoughness:.35});return[q,m]};
  const p1=sch("p",-.24,.36);add(p1,...pt());const kg=()=>{const q=new T.PlaneGeometry(2.36,2.36,40,40);q.rotateX(-PI/2);const p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),d=Math.max(0,r-1.2);p.setY(i,-d*d*1.5-d*.42);const f=1-d*.35;p.setX(i,x*f);p.setZ(i,z*f)}q.computeVertexNormals();return q},km=glanz("#ffb01e",.32,{side:T.DoubleSide});
  const k1=sch("k",-.03,.05);add(k1,kg(),km).rotation.y=.35;add(k1,kg(),km,0,-.03).rotation.y=.35;
  const p2=sch("p",.18,.36);add(p2,...pt()).rotation.y=2;const k2=sch("k",.39,.05);add(k2,kg(),km).rotation.y=1.0;add(k2,kg(),km,0,-.03).rotation.y=1.0;
  const to=sch("t",.47,.1),tt=srgb(tex(256,256,(x,S)=>{const c=S/2;x.fillStyle="#cf2414";x.fillRect(0,0,S,S);x.fillStyle="#ee4a30";x.beginPath();x.arc(c,c,c*.88,0,7);x.fill();for(let i=0;i<6;i++){x.save();x.translate(c,c);x.rotate(i*PI/3);x.fillStyle="#f79a66";x.beginPath();x.ellipse(0,-c*.52,c*.17,c*.27,0,0,7);x.fill();x.fillStyle="#ffdf9e";for(let k=0;k<4;k++){x.beginPath();x.ellipse((k-1.5)*9,-c*(.44+.12*(k%2)),4,7,0,0,7);x.fill()}x.restore()}})),tm=[glanz("#c61f10",.22),new T.MeshPhysicalMaterial({map:tt,roughness:.22,clearcoat:.9}),new T.MeshPhysicalMaterial({map:tt,roughness:.22})];
  for(const[x,z]of[[-.5,.42],[.56,.36],[.02,-.58]])add(to,cyl(.6,.6,.09,46),tm,x,.02+W()*.02,z);
  const zw=sch("z",.58,.08);for(let i=0;i<5;i++)add(zw,new T.TorusGeometry(.32+i%3*.12,.035,10,50),glanz(i%2?"#f3e7f0":"#8a2a5c",.3),Math.cos(i*1.3)*.5,i*.012,Math.sin(i*1.3)*.5,PI/2);
  const go=sch("g",.67,.06);for(let i=0;i<5;i++){const a=i*1.257+.3;add(go,cyl(.24,.24,.05,30),glanz("#6f8f1f",.3),Math.cos(a)*.62,0,Math.sin(a)*.62,.05,0,.04)}
  const ob=sch("b",.76,.85);add(ob,pf([[1.24,-.02],[1.36,.06],[1.4,.24],[1.26,.55],[.9,.8],[.45,.92],[0,.95]]),bm);add(ob,cyl(1.24,1.24,.03,70),kr,0,-.02);
  {const n=130,q=new T.SphereGeometry(.05,10,8);q.scale(.62,.4,1);const I=new T.InstancedMesh(q,mat("#fbeecb",.6),n),M=new T.Matrix4,V=new T.Vector3,Z=new T.Vector3(0,1,0),Q=new T.Quaternion,Q2=new T.Quaternion;for(let i=0;i<n;i++){const a=i*2.399,r=Math.sqrt((i+.5)/n)*1.12,y=.95*Math.sqrt(Math.max(0,1-(r/1.44)**2.3))-.0;V.set(Math.cos(a)*r,y,Math.sin(a)*r);const N=new T.Vector3(V.x*.62,1-r*.35,V.z*.62).normalize();Q.setFromUnitVectors(Z,N);Q2.setFromAxisAngle(Z,W()*6);Q.multiply(Q2);M.compose(V,Q,new T.Vector3(1,1,1));I.setMatrixAt(i,M)}I.castShadow=true;ob.add(I)}
  const bo=boden(g,-1.03,2.4,.45);o.marken=()=>L.map(q=>q.localToWorld(new T.Vector3(0,q.hh/2-.05,0)).add(new T.Vector3(1.4,0,.2)));
  let au=0,zs=0;poke.burger=()=>zs=2.2;o.tick=(t,dt)=>{zs=Math.max(0,zs-dt);const p=o.filmt?o.fp:0,z=Math.max(e3(fe(p,.06,.34))*(1-fe(p,.74,.82)**2),e3(kl(Math.min(zs,2.2-zs)*1.6)));au=z;o.ry+=o.spin*dt*3;g.rotation.set(.0,-.35+Math.sin(t*.35)*.18+o.ry+p*1.6,0);const n=L.length,qu=fe(p,.8,.86)*(1-fe(p,.86,.93));
    for(const q of L){const k=q.i-(n-1)/2;q.position.y=q.y0+k*z*.335+Math.sin(t*1.1+q.i)*.02*z;q.rotation.y=k*z*.12;q.rotation.z=Math.sin(t*.8+q.i*1.3)*.035*z}g.position.y=-.1;g.scale.set(1+qu*.05,1-qu*.12,1+qu*.05);bo.position.y=-1.03-1.85*z;bo.material.opacity=1-z*.6};
  o.film=(C,p,a)=>{const h=a<.8,z=au;C.z=(h?1.0:.95)+z*(h?.48:.5);C.fx=h?-.17*z:.22-.07*z;C.fy=h?.08*(1-z)+.02*z:0;C.up=.2-z*.12;C.y=.05};return o},

/* 4  Laufband */
sushi(){const o=base(),{g}=o,W=wuerfel(33),AB=3.5,P=[];o.w=4.1;o.h=2.8;o.cy=.35;o.fov=22;o.up=.55;
  const reis=()=>{const q=rb(1.02,.5,.5,.2),p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){const d=.014*Math.sin(p.getX(i)*61)*Math.cos(p.getY(i)*57+p.getZ(i)*49);p.setXYZ(i,p.getX(i)+n.getX(i)*d,p.getY(i)+n.getY(i)*d,p.getZ(i)+n.getZ(i)*d)}q.computeVertexNormals();return q},rt=tex(256,256,(x,S)=>{x.fillStyle="#808080";x.fillRect(0,0,S,S);for(let i=0;i<620;i++){x.save();x.translate(W()*S,W()*S);x.rotate(W()*6);x.fillStyle=`rgba(${W()>.5?255:40},${W()>.5?255:40},${W()>.5?255:40},.55)`;x.beginPath();x.ellipse(0,0,8,3.4,0,0,7);x.fill();x.restore()}},1);rt.repeat.set(1.3,1.3);
  const rm=new T.MeshStandardMaterial({color:col("#fffdf6"),roughness:.6,bumpMap:rt,bumpScale:.025,emissive:col("#fff4e0"),emissiveIntensity:.08}),nori=mat("#14201a",.55,.05);
  const strf=(a,b,n=9)=>srgb(tex(256,128,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.strokeStyle=b;for(let i=0;i<n;i++){x.lineWidth=5+W()*4;x.beginPath();x.moveTo(i*w/n-20,h+8);x.quadraticCurveTo(i*w/n+18,h/2,i*w/n+16,-8);x.stroke()}},1));
  const belag=(m,w=1.24,h=.15,d=.6)=>{const q=new T.BoxGeometry(w,h,d,26,3,8),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=Math.abs(x)/(w/2),y=p.getY(i);p.setY(i,y*(1-.35*k*k)-Math.pow(k,3)*.17-Math.pow(Math.abs(z)/(d/2),4)*.05);p.setZ(i,z*(1-.16*k*k))}q.computeVertexNormals();return new T.Mesh(q,m)};
  const lm=(a,b,r=.28)=>new T.MeshPhysicalMaterial({map:strf(a,b),roughness:r,clearcoat:.8,clearcoatRoughness:.2});
  const nigiri=(m,x,z,r)=>{const q=new T.Group();q.position.set(x,.26,z);q.rotation.y=r;add(q,reis(),rm,0,.02);const b=belag(m);b.position.y=.31;q.add(b);return q};
  const mk=srgb(tex(256,256,(x,S)=>{const c=S/2;x.fillStyle="#fffdf6";x.fillRect(0,0,S,S);for(let i=0;i<220;i++){x.save();x.translate(W()*S,W()*S);x.rotate(W()*6);x.fillStyle=i%2?"rgba(214,204,184,.7)":"#fff";x.beginPath();x.ellipse(0,0,10,4.5,0,0,7);x.fill();x.restore()}x.lineWidth=20;x.strokeStyle="#14201a";x.beginPath();x.arc(c,c,c-9,0,7);x.stroke()}));
  const maki=(f,x,z,rx=0)=>{const q=new T.Group();q.position.set(x,.25,z);add(q,cyl(.33,.33,.46,40),[nori,new T.MeshStandardMaterial({map:mk,roughness:.6}),new T.MeshStandardMaterial({map:mk,roughness:.6})]);for(const[k,cx,cz]of f)add(q,rb(.15,.06,.15,.025),glanz(k,.3),cx,.235,cz);q.rotation.x=rx;return q};
  const lachs=lm("#ff7a3c","#ffc79c"),thun=lm("#b3142e","#cc3a4c",.25),ei=glanz("#ffc93a",.45),garn=lm("#ffb08a","#ff6a3a",.35);
  const T0=["#1f5fae","#f3f1ea","#c8321f","#23262b","#2f8a63"];
  for(let i=0;i<5;i++){const q=new T.Group();g.add(q);P.push(q);const m=glanz(T0[i],.18);add(q,lathe([[0,-.14],[.5,-.14],[.56,-.02],[.95,.03],[1.24,.1],[1.27,.13],[1.22,.15],[.92,.07],[0,.05]],80),m,0,0);const I=new T.Group();q.add(I);
    if(i===0){I.add(nigiri(lachs,-.02,-.36,.22),nigiri(lachs,.04,.36,.22))}
    if(i===1){for(const[x,z]of[[-.4,-.36],[.36,-.4],[-.36,.36],[.4,.32]])I.add(maki([["#ff7a3c",-.05,-.04],["#ff8f50",.06,.05],["#8fc45a",.06,-.08]],x,z))}
    if(i===2){I.add(nigiri(thun,-.02,-.36,.22),nigiri(thun,.04,.36,.22))}
    if(i===3){for(const z of[-.36,.36]){const n=nigiri(ei,0,z,.22);n.remove(n.children[1]);add(n,rb(1.12,.17,.52,.05),ei,0,.36);add(n,rb(.2,.62,.56,.02),nori,0,.17);I.add(n)}}
    if(i===4){for(const[x,z]of[[-.4,-.36],[.36,-.4],[-.36,.36],[.4,.32]])I.add(maki([["#6faa3a",0,0],["#9ccc62",.05,.05]],x,z))}
    const ig=new T.Group();ig.position.set(.86,.12,.0);for(let k=0;k<4;k++){const v=add(ig,cyl(.17-.02*k,.18-.02*k,.018,22),glanz("#ffb9b0",.35,{side:T.DoubleSide}),W()*.05,.02+k*.02,W()*.05,W()*.5,0,W()*.5)}if(i!==1&&i!==4)q.add(ig)}
  // Band aus Gliedern
  const bm=mat("#2b2f36",.5,.45),BL=[];const bg=(()=>{const s=new T.Shape();s.absarc(0,0,.62,-PI/2,PI/2,false);s.lineTo(-.1,.62);s.absarc(-.1,0,.62,PI/2,-PI/2,true);return new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:2,curveSegments:20})})();bg.rotateX(-PI/2);bg.scale(1,1,2.1);for(let i=0;i<22;i++){const m=add(g,bg,bm,0,-.25);BL.push(m)}
  for(const z of[-1.52,1.52]){add(g,rb(30,.34,.16,.06),mat("#dfe4ea",.25,.85),0,-.2,z)}add(g,rb(30,.12,3.4,.05),mat("#1a1d22",.7),0,-.4);
  o.nr=0;let x0=0;poke.sushi=()=>o.spin+=1.2;o.tick=(t,dt)=>{const p=o.filmt?o.fp:.02,z=e3(fe(p,.03,.12))*0+fe(p,.05,.95)*4,i=Math.floor(z),f=z-i,ruck=i+e3(kl((f-.28)/.44));x0+=o.spin*dt*1.4;x0*=1-dt*.8;const X=-ruck*AB+x0+Math.sin(t*.5)*.05;o.nr=Math.round(ruck);
    P.forEach((q,k)=>{q.position.x=X+k*AB;q.rotation.y=-.12+Math.sin(t*.4+k)*.06});BL.forEach((m,k)=>{m.position.x=((((X*1+k*.7)%15.4)+15.4)%15.4)-7.7})};
  o.film=(C,p,a)=>{const h=a<.8;C.z=h?.86:1.2;C.fx=h?0:.0;C.fy=h?.0:.13;C.up=.62;C.y=.2};return o},

/* 5  Zweite Tasse: Milch läuft ein, das Muster entsteht */
tasse(){const o=base(),{g}=o,W=wuerfel(9);o.w=4.2;o.h=3.4;o.cy=.55;o.fov=22;o.up=.35;
  const po=new T.MeshPhysicalMaterial({color:col("#fdfbff"),roughness:.16,clearcoat:1,clearcoatRoughness:.05}),gl=(p,n=44)=>new T.SplineCurve(p.map(a=>new T.Vector2(...a))).getPoints(n).map(v=>[Math.max(0,v.x),v.y]);
  add(g,lathe([[0,0],[.62,0],[.7,.04],...gl([[.72,.05],[1.2,.1],[1.72,.24],[1.78,.28]]),[1.74,.31],...gl([[1.7,.3],[1.2,.16],[.8,.1]]),[0,.1]],100),po);
  add(g,lathe([[0,.12],[.52,.12],[.56,.2],...gl([[.6,.24],[.95,.45],[1.17,.85],[1.24,1.28]]),[1.2,1.31],...gl([[1.17,1.27],[1.1,.88],[.9,.55],[.5,.34]]),[0,.32]],100),po);
  add(g,tube([[1.17,1.12,0],[1.6,1.16,0],[1.78,.86,0],[1.56,.54,0],[.98,.52,0]],.085,60),po);
  const cv=document.createElement("canvas");cv.width=cv.height=512;const kt=srgb(new T.CanvasTexture(cv)),x=cv.getContext("2d");let last=-1;
  const herz=(X,Y,s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(X,Y+s);x.bezierCurveTo(X-s*1.5,Y-.1*s,X-s*.8,Y-s,X,Y-s*.42);x.bezierCurveTo(X+s*.8,Y-s,X+s*1.5,Y-.1*s,X,Y+s);x.fill()};
  const male=q=>{if(Math.abs(q-last)<.008)return;last=q;const r=x.createRadialGradient(256,256,20,256,256,256);r.addColorStop(0,"#a8642e");r.addColorStop(.8,"#8a4a1c");r.addColorStop(1,"#5c2c0e");x.fillStyle=r;x.fillRect(0,0,512,512);if(q<=0){for(let i=0;i<24;i++)fleck(x,256+Math.cos(i*2.4)*200,256+Math.sin(i*2.4)*200,18,"214,150,90",.4);kt.needsUpdate=true;return}
    x.save();x.translate(256,262);x.lineJoin="round";for(let i=0;i<7;i++){const a=kl(q*7-i);if(!a)continue;const k=1-(i/7),s=(190*k+18)*(.35+.65*a),Y=70-i*34;x.fillStyle="#fbf1e2";x.strokeStyle="#9a5622";x.lineWidth=9;x.beginPath();x.moveTo(0,Y+s*.42);x.bezierCurveTo(-s*1.02,Y+s*.32,-s*1.05,Y-s*.42,-s*.34,Y-s*.46);x.quadraticCurveTo(-s*.08,Y-s*.44,0,Y-s*.2);x.quadraticCurveTo(s*.08,Y-s*.44,s*.34,Y-s*.46);x.bezierCurveTo(s*1.05,Y-s*.42,s*1.02,Y+s*.32,0,Y+s*.42);x.fill();x.stroke()}x.restore();
    if(q>.96)herz(256,96,34,"#fbf1e2");kt.needsUpdate=true};male(0);
  const ko=add(g,new T.CircleGeometry(1.14,70),new T.MeshPhysicalMaterial({map:kt,roughness:.35,clearcoat:.5,clearcoatRoughness:.3}),0,1.1,0,-PI/2);
  // Milchkanne und Strahl
  const K=new T.Group();g.add(K);const st=mat("#dfe4ea",.18,1);add(K,lathe([[0,0],[.62,0],[.7,.06],...gl([[.72,.12],[.74,.5],[.6,1],[.52,1.25],[.6,1.5]]),[.57,1.5],...gl([[.49,1.25],[.56,1],[.7,.5],[.66,.12]]),[0,.1]],80),st);add(K,tube([[-.55,1.35,0],[-1.05,1.3,0],[-1.15,.8,0],[-.72,.35,0]],.06,40),st);{const q=new T.ConeGeometry(.24,.42,24,1,true);add(K,q,new T.MeshStandardMaterial({color:st.color,roughness:.18,metalness:1,side:T.DoubleSide}),.6,1.42,0,0,0,-2.1)}
  const mi=glanz("#fffaf0",.25),sr=add(g,cyl(1,1,1,20),mi);
  // Croissant
  const cr=new T.Group();cr.position.set(-1.95,.26,1.0);cr.rotation.set(0,.5,0);g.add(cr);const ct=srgb(tex(256,256,(x,S)=>{const q=x.createLinearGradient(0,0,S,0);q.addColorStop(0,"#8a4312");q.addColorStop(.5,"#cf8430");q.addColorStop(1,"#f0bd6e");x.fillStyle=q;x.fillRect(0,0,S,S);for(let i=0;i<40;i++){x.fillStyle=`rgba(90,38,8,${W()*.18})`;x.fillRect(W()*S,0,2+W()*6,S)}})),cm=new T.MeshPhysicalMaterial({map:ct,roughness:.4,clearcoat:.4});
  for(let i=0;i<9;i++){const u=(i-4)/4,a=u*1.15,r=.44*(1-.62*u*u)+.06,q=rauh(new T.SphereGeometry(r,30,20),.012,5);const m=add(cr,q,cm,Math.sin(a)*.98,.02,Math.cos(a)*.98-.9);m.scale.set(.62,.82,1);m.rotation.set(0,a,.0)}
  for(let i=0;i<5;i++){const m=add(g,new T.SphereGeometry(.11,20,14),glanz("#3a1a0a",.35),1.75+W()*.5,.09,1.2+W()*.5);m.scale.set(1,.68,1.4);m.rotation.y=W()*6}
  boden(g,-.01,3.2,.32);
  const da=srgb(tex(128,128,q=>fleck(q,64,64,62,"255,255,255",.55))),D=[...Array(9).keys()].map(i=>{const m=new T.Sprite(new T.SpriteMaterial({map:da,transparent:true,opacity:0,depthWrite:false}));m.u=i/9;m.a=i*2.1;g.add(m);return m});
  let gi=0;poke.tasse=()=>gi=2.6;o.tick=(t,dt)=>{gi=Math.max(0,gi-dt);const p=o.filmt?o.fp:.8,q=fe(p,.2,.66),an=e3(fe(p,.05,.2))*(1-e3(fe(p,.66,.8)));male(q);o.ry=(o.ry+o.spin*dt*2)*(1-dt*.5);g.rotation.y=-.3+Math.sin(t*.35)*.08+o.ry+p*.3;
    K.position.set(-1.25-(1-an)*3.2,2.15+(1-an)*1.6,-.1);K.rotation.z=-.95*an-.1;K.visible=an>.01;const auf=q>0&&q<1,X=Math.sin(q*26)*.16;sr.visible=auf;if(auf){const A=new T.Vector3(.28,2.42,-.1),B=new T.Vector3(.05+X*.5,1.1,.5-q*.75),l=A.distanceTo(B);sr.position.copy(A).lerp(B,.5);sr.scale.set(.05,l,.05);sr.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())}
    for(const m of D){m.u+=dt*.16;if(m.u>1)m.u-=1;m.position.set(Math.sin(m.a+m.u*4)*.32,1.35+m.u*1.7,Math.cos(m.a)*.3);m.scale.setScalar(.6+m.u*1.1);m.material.opacity=Math.sin(m.u*PI)*.34*(1-e3(fe(p,.3,.6))*.7)}};
  o.film=(C,p,a)=>{const h=a<.8,q=e3(fe(p,.12,.62)),r=e3(fe(p,.8,1));C.up=.35+q*2.1-r*.9;C.z=(h?1.04:1.26)-q*(h?.12:.12)+r*(h?.06:.14);nah(o,C);C.y=.55+q*.5;C.fx=h?0:.27;C.fy=h?.08*r:0};return o},

/* 6  Sufra: der Tisch füllt sich */
sufra(){const o=base(),{g}=o,W=wuerfel(17),Dn=[];o.w=5.4;o.h=4;o.cy=.1;o.fov=24;o.up=.75;
  const tt=srgb(tex(1024,1024,(x,S)=>{const c=S/2;x.fillStyle="#fbf3e0";x.fillRect(0,0,S,S);const st=(r,n,f1,f2,w)=>{for(let i=0;i<n;i++){x.save();x.translate(c,c);x.rotate(i/n*PI*2);x.fillStyle=i%2?f1:f2;x.beginPath();x.moveTo(0,-r+w);x.lineTo(w*.55,-r);x.lineTo(0,-r-w);x.lineTo(-w*.55,-r);x.fill();x.restore()}};x.lineWidth=16;x.strokeStyle="#1c3f94";x.beginPath();x.arc(c,c,c*.95,0,7);x.stroke();x.lineWidth=5;x.strokeStyle="#e8a81c";x.beginPath();x.arc(c,c,c*.91,0,7);x.stroke();st(c*.82,36,"#1c3f94","#c8321f",34);x.lineWidth=5;x.strokeStyle="#e8a81c";x.beginPath();x.arc(c,c,c*.72,0,7);x.stroke();
    for(const k of[0,1]){x.save();x.translate(c,c);x.rotate(k*PI/8);x.strokeStyle="#1c3f94";x.lineWidth=7;for(let i=0;i<4;i++){x.rotate(PI/8*0+PI/4*i*0+(i?PI/4/2:0));const r=c*.5;x.strokeRect(-r/1.414,-r/1.414,r*1.414,r*1.414)}x.restore()}}));
  add(g,cyl(2.55,2.5,.12,110),[mat("#7c4a20",.45),new T.MeshStandardMaterial({map:tt,roughness:.7}),mat("#5a3010",.7)],0,-.06);boden(g,-.3,3.7,.4);
  const po=glanz("#fdfaf2",.2),bl=glanz("#1c4fae",.18),ku=mat("#c8762c",.26,.95),gl=(p,n=30)=>new T.SplineCurve(p.map(a=>new T.Vector2(...a))).getPoints(n).map(v=>[Math.max(0,v.x),v.y]);
  const schale=(r,h,m)=>lathe([[0,0],[r*.5,0],...gl([[r*.55,.02],[r*.86,h*.45],[r,h]]),[r*.95,h+.01],...gl([[r*.93,h*.95],[r*.78,h*.45],[r*.4,h*.2]]),[0,h*.18]],60);
  const setz=(q,x,z,t0,ry=0)=>{q.position.set(x,0,z);q.rotation.y=ry;q.t0=t0;g.add(q);Dn.push(q);return q};
  // Reis mit Lamm in der Mitte
  {const q=new T.Group();add(q,lathe([[0,0],[.7,0],[1.1,.05],[1.24,.13],[1.2,.16],[1.05,.1],[0,.07]],80),ku);const hu=new T.SphereGeometry(1,70,30,0,PI*2,0,PI/2),m=add(q,rauh(hu,.03,6),new T.MeshStandardMaterial({color:col("#f3c55a"),roughness:.8,bumpMap:tex(256,256,(x,S)=>{x.fillStyle="#777";x.fillRect(0,0,S,S);for(let i=0;i<900;i++){x.save();x.translate(W()*S,W()*S);x.rotate(W()*6);x.fillStyle=W()>.5?"#ddd":"#333";x.fillRect(-6,-1.5,12,3);x.restore()}},1),bumpScale:.05}),0,.08);m.scale.set(1.04,.42,1.04);
    for(let i=0;i<6;i++){const a=i*1.05,l=add(q,rauh(rb(.42,.26,.3,.1),.03,5),glanz("#7a3514",.45),Math.cos(a)*.34,.47,Math.sin(a)*.34,W()*.5,W()*6,W()*.5)}for(let i=0;i<34;i++){const a=i*2.4,r=.35+Math.sqrt(W())*.55,y=.08+.42*Math.sqrt(Math.max(0,1-(r/1.04)**2));const n=i%3;const e=add(q,new T.SphereGeometry(n?.05:.045,12,8),n===0?glanz("#4a1c10",.4):n===1?mat("#f2d6a0",.6):glanz("#3f8a2c",.5),Math.cos(a)*r,y+.02,Math.sin(a)*r,W()*3,W()*3,0);e.scale.set(1.6,.7,.9)}setz(q,0,0,.0)}
  // Hummus
  {const q=new T.Group();add(q,schale(.62,.26),bl);const h=new T.CircleGeometry(.55,60,0,PI*2),pr=[];const hg=lathe([...Array(26).keys()].map(j=>{const i=25-j;return[i/25*.56,.2+.035*Math.sin(i*1.25)+.03*(i/25)]}),70);add(q,hg,mat("#ecd29a",.6),0,0);add(q,new T.CircleGeometry(.2,30),glanz("#c9a11e",.1),0,.205,0,-PI/2);for(let i=0;i<7;i++)add(q,new T.SphereGeometry(.05,14,10),mat("#e0b56a",.6),Math.cos(i*.9)*.12,.24,Math.sin(i*.9)*.12);for(let i=0;i<18;i++)add(q,new T.SphereGeometry(.014,6,5),mat("#c22a10",.6),Math.cos(i*2.4)*(.2+W()*.28),.25,Math.sin(i*2.4)*(.2+W()*.28));setz(q,-1.5,.72,.1)}
  // Taboulé
  {const q=new T.Group();add(q,schale(.6,.28),po);const K=[["#3f8f2a",60],["#5fae3c",50],["#d8301a",18],["#f6ecd2",22]];for(const[c,n]of K){const m=c==="#d8301a"?glanz(c,.3):mat(c,.7);for(let i=0;i<n;i++){const a=W()*6.3,r=Math.sqrt(W())*.5;const e=add(q,new T.SphereGeometry(.055,7,5),m,Math.cos(a)*r,.24+.17*(1-(r/.5)**2)+W()*.04,Math.sin(a)*r,W()*3,W()*3,0);e.scale.set(1,.45,.8)}}setz(q,1.52,.7,.18)}
  // Kebabspieße
  {const q=new T.Group();add(q,rb(1.7,.95,.07,.03),po,0,.05,0,-PI/2);for(let i=0;i<3;i++){const z=-.28+i*.28;add(q,cyl(.018,.018,2.1,8),chrome(),0,.2,z,0,0,PI/2);const k=rauh(new T.CylinderGeometry(.115,.115,1.35,24,20),.022,8);add(q,k,glanz("#7b3413",.42),0,.2,z,0,0,PI/2)}for(let i=0;i<5;i++)add(q,cyl(.12,.12,.05,20),glanz("#d8301a",.3),-.7+i*.34,.12,.47,.2,0,.1);setz(q,.35,-1.62,.26,.12)}
  // Samoon, das irakische Rautenbrot
  const sb=new T.MeshStandardMaterial({map:srgb(tex(256,256,(x,S)=>{x.fillStyle="#d99a4a";x.fillRect(0,0,S,S);for(let i=0;i<50;i++)fleck(x,W()*S,W()*S,10+W()*36,i%2?"140,72,20":"250,214,150",.35)})),roughness:.75});
  for(const[x,z,r,t0]of[[-1.42,-1.02,.5,.34],[-.95,-1.52,.9,.38]]){const q=new T.Group(),e=new T.SphereGeometry(.5,46,24),p=e.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),s=Math.abs(X)+Math.abs(Z),k=s>.001?.5/Math.max(.5,s/.92):1;p.setXYZ(i,X*1.5*(.72+.55*Math.abs(X)),p.getY(i)*.46,Z*.98)}e.computeVertexNormals();add(q,e,sb,0,.2);setz(q,x,z,t0,r)}
  // Turschi, Oliven
  {const q=new T.Group();add(q,schale(.42,.22),po);for(let i=0;i<16;i++){const c=i%3?"#d8246a":"#e56a9a";add(q,rb(.09,.34,.09,.03),glanz(c,.3),(W()-.5)*.44,.24+W()*.06,(W()-.5)*.44,PI/2+W()*.4,W()*3,0)}setz(q,1.72,-.5,.44)}
  {const q=new T.Group();add(q,schale(.36,.2),bl);for(let i=0;i<16;i++){const a=W()*6.3,r=Math.sqrt(W())*.24;add(q,new T.SphereGeometry(.075,16,12),glanz(i%2?"#2b2030":"#7d8a24",.2),Math.cos(a)*r,.2+W()*.05,Math.sin(a)*r)}setz(q,-1.92,-.22,.48)}
  // Istikan: Teegläser
  const gt=new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.26,roughness:.03,clearcoat:1,envMapIntensity:2,depthWrite:false});
  for(const[x,z,t0]of[[-.55,1.78,.54],[.45,1.86,.58],[2.02,.12+.0,.62]]){const q=new T.Group();add(q,lathe([[0,0],[.2,0],[.32,.05],[.33,.07],[0,.04]],40),po);add(q,lathe(gl([[.12,.05],[.17,.12],[.125,.26],[.19,.44]],24),36),gt);add(q,lathe([[0,.07],...gl([[.11,.07],[.155,.13],[.115,.26],[.165,.38]],20),[0,.38]],36),new T.MeshPhysicalMaterial({color:col("#8a2a08"),roughness:.1,clearcoat:1,emissive:col("#6a1a02"),emissiveIntensity:.35}));add(q,new T.TorusGeometry(.19,.008,8,40),brass(),0,.44,0,PI/2);setz(q,x,z,t0)}
  let ne=0;poke.sufra=()=>ne=1.4;o.tick=(t,dt)=>{ne=Math.max(0,ne-dt);const p=o.filmt?o.fp:1;o.ry+=o.spin*dt*2;g.rotation.y=.25+Math.sin(t*.25)*.06+o.ry-p*.9;for(const q of Dn){const a=.03+q.t0*1.02,f=q.t0===0?0:fall(p,a,a+.13);q.visible=q.t0===0||p>a;q.position.y=Math.max(-.05,f)*2.6;q.scale.setScalar(1-Math.max(0,f)*.15)}};
  o.film=(C,p,a)=>{const h=a<.8,q=e3(fe(p,.1,.85));C.up=.62+q*.85;C.z=(h?.98:1.14)-q*.12;nah(o,C);C.fx=h?0:.23;C.fy=0;C.y=.15-q*.1};return o},

/* 7  Die Glocke hebt sich */
glocke(){const o=base(),{s,g}=o,W=wuerfel(3),si=mat("#eceff4",.1,1,{envMapIntensity:1.15}),gl=(p,n=40)=>new T.SplineCurve(p.map(a=>new T.Vector2(...a))).getPoints(n).map(v=>[Math.max(0,v.x),v.y]);o.w=4.6;o.h=4;o.cy=.9;o.fov=22;o.up=.2;
  const po=new T.MeshPhysicalMaterial({color:col("#faf7f8"),roughness:.18,clearcoat:1,clearcoatRoughness:.06});add(g,lathe([[0,0],[1.2,0],[1.3,.05],...gl([[1.36,.07],[1.8,.12],[2.2,.24]]),[2.21,.27],...gl([[2.16,.27],[1.7,.16],[1.3,.12]]),[0,.1]],120),po);add(g,new T.TorusGeometry(2.19,.018,10,130),si,0,.262,0,PI/2);
  const G=new T.Group();g.add(G);add(G,lathe(gl([[1.62,0],[1.62,.12],[1.56,.5],[1.3,.98],[.8,1.34],[.3,1.47],[0,1.49]],70),130),new T.MeshStandardMaterial({color:si.color,metalness:1,roughness:.1,side:T.DoubleSide,envMapIntensity:1.15}));add(G,lathe([[1.58,-.02],[1.68,-.02],[1.7,.03],[1.66,.08],[1.6,.09]],120),si);add(G,lathe([[0,1.46],[.16,1.47],[.09,1.56],[.07,1.64],[.15,1.72],[.19,1.83],[.14,1.94],[0,1.98]],50),si);G.position.y=.14;
  // Das Gericht: Jakobsmuschel, Erbsencreme, Kräuter, Blattgold
  const E=new T.Group();E.position.y=.11;g.add(E);{const q=rauhR(cyl(.92,.96,.05,70),.03,2.4);add(E,q,glanz("#8fb54a",.22),0,.025)}
  const mt=srgb(tex(256,256,(x,S)=>{x.fillStyle="#f6ead2";x.fillRect(0,0,S,S);fleck(x,128,128,128,"178,92,24",.95);fleck(x,110,140,90,"120,52,10",.6);x.strokeStyle="rgba(90,36,6,.35)";x.lineWidth=5;for(let i=-3;i<9;i++){x.beginPath();x.moveTo(i*36,0);x.lineTo(i*36+60,S);x.stroke()}}));
  for(const[x,z,r]of[[-.4,.1,.3],[.32,.3,.27],[.12,-.36,.29]]){const q=rauhR(new T.CylinderGeometry(r,r*1.04,.3,46,5),.014,6);add(E,q,[mat("#f8efdc",.5),new T.MeshPhysicalMaterial({map:mt,roughness:.35,clearcoat:.6}),mat("#f8efdc",.6)],x,.2,z)}
  for(let i=0;i<13;i++){const a=i*2.4,r=.2+W()*.5;const m=add(E,new T.SphereGeometry(.052,18,14),glanz(i%4?"#5a9a2e":"#e8c23a",.25),Math.cos(a)*r,.09,Math.sin(a)*r)}
  const kr=glanz("#3f7d2a",.45,{side:T.DoubleSide}),lila=glanz("#7a2f8a",.4,{side:T.DoubleSide});for(let i=0;i<11;i++){const x=[-.4,.32,.12][i%3]+(W()-.5)*.2,z=[.1,.3,-.36][i%3]+(W()-.5)*.2;const m=add(E,blattF(.055,.32+W()*.16),i%4?kr:lila,x,.35,z,-.4+W()*.8,W()*6,(W()-.5)*.9)}for(let i=0;i<7;i++){const m=add(E,rb(.09,.07,.006,.002),brass(),(W()-.5)*.9,.37,(W()-.5)*.8,W()*3,W()*3,W()*3)}
  for(let i=0;i<9;i++){const a=-.6+i*.21;add(g,new T.SphereGeometry(.1-.008*i,20,14),glanz("#7a0f2c",.12),Math.cos(a)*1.17,.13,Math.sin(a)*1.17).scale.y=.35}
  const sp=new T.PointLight(col("#ffd9a8"),0,8,1.4);sp.position.set(.4,1.9,.8);s.add(sp);boden(g,-.02,3.6,.6);
  const da=srgb(tex(128,128,q=>fleck(q,64,64,62,"255,248,250",.5))),D=[...Array(16).keys()].map(i=>{const m=new T.Sprite(new T.SpriteMaterial({map:da,transparent:true,opacity:0,depthWrite:false}));m.u=i/16;m.a=i*2.4;g.add(m);return m});
  let zu=0;poke.glocke=()=>zu=2;o.tick=(t,dt)=>{zu=Math.max(0,zu-dt);const p=o.filmt?o.fp:.8,z=Math.max(e3(fe(p,.14,.62)),o.filmt?0:0);G.position.set(z*.35,.14+z*2.15+(zu>0?Math.sin(zu*PI/2)*.35:0),0);G.rotation.set(-z*.22,0,-z*.32);sp.intensity=z*1.5;o.ry+=o.spin*dt*2;g.rotation.y=Math.sin(t*.3)*.12+o.ry+p*1.1;
    const ne=kl(fe(p,.13,.3))*(1-fe(p,.6,.85));for(const m of D){m.u+=dt*.13;if(m.u>1)m.u-=1;const r=.5+m.u*1.5;m.position.set(Math.cos(m.a+t*.05)*r,.3+m.u*.8,Math.sin(m.a+t*.05)*r);m.scale.setScalar(1+m.u*1.6);m.material.opacity=Math.sin(m.u*PI)*.5*ne}};
  o.film=(C,p,a)=>{const h=a<.8,q=e3(fe(p,.1,.6)),r=e3(fe(p,.62,.98));C.up=.16+q*.28+r*.5;C.z=(h?.9:1.02)+q*.1-r*(h?.28:.36);C.y=.85+q*.25-r*.72;C.fx=h?0:.2;C.fy=h?-.05*r:0};return o},

/* 8  Drei Kugeln */
eis(){const o=base(),{g}=o,W=wuerfel(29),Kn=[];o.w=3.1;o.h=5.5;o.cy=.25;o.fov=22;o.up=.12;
  const wt=tex(512,512,(x,S)=>{x.fillStyle="#e0a050";x.fillRect(0,0,S,S);const n=8,k=S/n;for(let i=-n;i<n*2;i++){for(const d of[1,-1]){x.strokeStyle="#a8641e";x.lineWidth=15;x.beginPath();x.moveTo(i*k,0);x.lineTo(i*k+d*S,S);x.stroke();x.strokeStyle="#f4c884";x.lineWidth=5;x.beginPath();x.moveTo(i*k+9,0);x.lineTo(i*k+9+d*S,S);x.stroke()}}},1);srgb(wt);wt.repeat.set(3,1.4);const wb=wt.clone();wb.needsUpdate=true;
  const wm=new T.MeshStandardMaterial({map:wt,roughness:.65,bumpMap:wt,bumpScale:.05,side:T.DoubleSide});const co=new T.Group();g.add(co);add(co,new T.CylinderGeometry(.82,.05,2.75,80,1,true),wm,0,-1.3);
  const F=[["#fff0cf","#f4dcae"],["#ff8fa8","#e8627f"],["#a9d67c","#7fb552"]],S0=[.32,1.18,2.0],R=[.88,.8,.72];
  for(let i=0;i<3;i++){const q=new T.Group();g.add(q);const e=new T.SphereGeometry(R[i],80,60),p=e.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),a=Math.atan2(z,x),n=krumm(x*3.4,y*6,z*3.4)*.026+.012*Math.sin(y*26+Math.sin(a*3)*2),u=kl((-y/R[i]-.28)/.34),sk=u*(1-fe(-y/R[i],.72,1))*(.16+.05*Math.sin(a*9+i)+.03*Math.sin(a*17)),f=1+n+sk;p.setXYZ(k,x*f,y<-.45*R[i]?-.45*R[i]+(y+.45*R[i])*.4:y*(1+n),z*f)}e.computeVertexNormals();
    add(q,e,new T.MeshPhysicalMaterial({color:col(F[i][0]),roughness:.62,clearcoat:.22,clearcoatRoughness:.4,emissive:col(F[i][1]),emissiveIntensity:.1}));q.y0=S0[i];Kn.push(q);
    if(i===0)for(let k=0;k<26;k++){const a=W()*6.3,h=W()*1.05-.3,r=R[0]*Math.sqrt(1-(h/R[0])**2);add(q,new T.SphereGeometry(.014,6,5),mat("#3a1c08",.6),Math.cos(a)*r*1.02,h,Math.sin(a)*r*1.02)}
    if(i===1)for(let k=0;k<13;k++){const a=k*2.4,h=-.2+W()*.7,r=R[1]*Math.sqrt(1-(h/R[1])**2);add(q,rauh(new T.SphereGeometry(.09,12,10),.02,9),glanz("#c81c3c",.35),Math.cos(a)*r*.98,h,Math.sin(a)*r*.98)}
    if(i===2)for(let k=0;k<16;k++){const a=k*2.4,h=-.2+W()*.6,r=R[2]*Math.sqrt(1-(h/R[2])**2);add(q,rb(.1,.06,.07,.02),mat(k%2?"#7a9c34":"#5c3a1c",.6),Math.cos(a)*r,h,Math.sin(a)*r,W()*3,W()*3,0)}}
  // Soße, Streusel, Kirsche
  const T3=new T.Group();g.add(T3);const sg=new T.SphereGeometry(.755,90,40,0,PI*2,0,PI*.5),sp=sg.attributes.position;for(let k=0;k<sp.count;k++){const x=sp.getX(k),y=sp.getY(k),z=sp.getZ(k),a=Math.atan2(z,x),v=1-y/.755,l=.62+.3*Math.pow(Math.abs(Math.sin(a*3.5+.6)),3)+.16*Math.sin(a*5),t2=v*l*1.25,th=t2*PI*.5;sp.setXYZ(k,Math.cos(a)*Math.sin(th)*.765,Math.cos(th)*.765,Math.sin(a)*Math.sin(th)*.765)}sg.computeVertexNormals();const sm=glanz("#4a1c0c",.12,{side:T.DoubleSide});const sx=add(T3,sg,sm);
  {const FC=["#ff4d6d","#ffd23d","#3fb6e8","#ffffff","#7bd36a"];for(let i=0;i<60;i++){const a=i*2.4,th=Math.sqrt((i+.5)/60)*.8;const m=add(T3,cyl(.018,.018,.11,8),mat(FC[i%5],.4),Math.cos(a)*Math.sin(th)*.785,Math.cos(th)*.785,Math.sin(a)*Math.sin(th)*.785,W()*3,W()*3,W()*3)}}
  const Ki=new T.Group();g.add(Ki);add(Ki,new T.SphereGeometry(.24,34,26),glanz("#c4102e",.12));add(Ki,tube([[0,.2,0],[.05,.45,0],[.2,.68,.02]],.018,20),mat("#5a7d2a",.6));
  const Wa=new T.Group();g.add(Wa);add(Wa,rb(.34,1.3,.13,.03),wm,0,0,0);
  let sprung=0;poke.eis=()=>sprung=1.2;o.tick=(t,dt)=>{sprung=Math.max(0,sprung-dt);const p=o.filmt?o.fp:1;o.ry+=o.spin*dt*3;g.rotation.set(0,-.3+Math.sin(t*.4)*.2+o.ry+p*2.2,.06*Math.sin(t*.7)*(1-p*.5));
    const f=[0,fall(p,.12,.28),fall(p,.32,.48)];Kn.forEach((q,i)=>{const h=Math.max(-.05,f[i]);q.position.y=q.y0+h*(i===1?2.1:3.4)+(sprung?Math.sin(sprung*9+i)*.05*sprung:0)+Math.sin(t*1.4+i)*.04*kl(h);q.rotation.set(f[i]*.4,i*1.3+f[i]*1.6,f[i]*-.3);const st=i<2&&f[i+1]<0?f[i+1]:0;q.scale.set(1-st*.6,1+st*1.4,1-st*.6)});
    const s=e3(fe(p,.52,.66));T3.position.y=S0[2];T3.scale.setScalar(.001+s);T3.scale.y=.001+s;const k=fall(p,.66,.78);Ki.position.set(.05,S0[2]+.9+Math.max(-.05,k)*2.6,.05);Ki.visible=p>.6;const w=fall(p,.7,.82);Wa.position.set(-.5,S0[2]+.62+Math.max(-.05,w)*2.8,-.25);Wa.rotation.z=.42;Wa.visible=p>.62};
  o.film=(C,p,a)=>{const h=a<.8,q=e3(fe(p,.08,.7));C.z=(h?.72:.82)+q*(h?.34:.38);C.y=-.0+q*.52;C.fx=h?0:.2;C.fy=h?.03+.05*e3(fe(p,.7,.85)):0};return o}
};
const bau=k=>{const o=make[k]();o.g.traverse(m=>{if(m.isMesh&&!m.userData.ohne&&!m.material.transparent){m.castShadow=true;m.receiveShadow=true}});return o};
const S={},L=new Set,cam=new T.PerspectiveCamera(26,1,.1,60);let bw=0,bh=0;
const io=new IntersectionObserver(es=>{for(const e of es)e.target._vis=e.isIntersecting});
const V3=new T.Vector3(),klein=matchMedia("(max-width:820px)").matches;
function draw(cv,dt,t){const k=cv.dataset["3d"],o=S[k]||(S[k]=bau(k)),cw=cv.clientWidth,ch=cv.clientHeight,film=cv.dataset.film!==undefined;if(!cw||!ch)return;
  const q=Math.min(devicePixelRatio||1,2,Math.sqrt((klein?1.05e6:2.3e6)/(cw*ch))),w=Math.round(cw*q),h=Math.round(ch*q);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}if(w>bw||h>bh){bw=Math.max(bw,w);bh=Math.max(bh,h);R.setPixelRatio(1);R.setSize(bw,bh,false)}
  if(o.t!==t){if(film){const z=P[k]||0;o.fp=o.fp===undefined||calm?z:o.fp+(z-o.fp)*Math.min(1,dt*9)}o.filmt=film;o.tick(t,dt);o.spin*=1-Math.min(1,dt*2.2);o.t=t}
  const C={y:o.cy,z:1,up:o.up||0,fx:0,fy:0},asp=w/h;if(film&&o.film)o.film(C,o.fp||0,(cv.closest("#kp")?!cv.closest("[data-breit]"):cw<760)?Math.min(asp,.79):Math.max(asp,.81));
  cam.fov=o.fov;cam.aspect=asp;const f=Math.tan(o.fov*PI/360),d=Math.max(o.h/2/f,o.w/2/f/asp)*C.z+.6,vh=2*d*f,X=-C.fx*vh*asp,Y=C.y+C.fy*vh;cam.position.set(X,Y+d*C.up,d);cam.lookAt(X,Y,0);cam.updateProjectionMatrix();
  if(film&&o.spitze){o.s.updateMatrixWorld();const v=o.spitze(V3).project(cam);o.px=(v.x+1)/2;o.py=(1-v.y)/2}
  if(film&&o.marken){o.s.updateMatrixWorld();o.mk=o.marken().map(v=>{v.project(cam);return[(v.x+1)/2,(1-v.y)/2]})}
  R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.setClearColor(0,0);R.clear();R.render(o.s,cam);const x=cv.getContext("2d");x.clearRect(0,0,w,h);x.drawImage(R.domElement,0,bh-h,w,h,0,0,w,h)}
let last=0,T0=0;function loop(n){requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1000);last=n;kick*=1-Math.min(1,dt*3);if(document.hidden)return;T0+=dt;for(const c of L){if(!c.isConnected){L.delete(c);io.unobserve(c);continue}if(c._vis&&!(calm&&c._done&&!c._drag)){draw(c,dt,T0);c._done=1}}}
function scan(r){for(const c of r.querySelectorAll("canvas[data-3d]"))if(!L.has(c)){L.add(c);c._vis=true;io.observe(c);draw(c,.016,T0+=.0001);let x=null;c.onpointerdown=e=>{x=e.clientX;c._drag=1;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(x===null)return;const k=S[c.dataset["3d"]];k.spin=Math.max(-3,Math.min(3,k.spin+(e.clientX-x)*.012));x=e.clientX};c.onpointerup=c.onpointercancel=()=>{x=null;setTimeout(()=>c._drag=0,1500)}}}
window.DREI={scan,open:v=>open=v,prog:(k,v)=>{P[k]=v;if(calm)for(const c of L)if(c.dataset["3d"]===k)c._done=0},punkt:k=>S[k]?.px===undefined?null:[S[k].px,S[k].py,S[k].fp||0],marken:k=>S[k]?.mk||null,stand:k=>S[k]?.fp||0,bild:(k,cv)=>draw(cv,.016,T0+=.001),kick:v=>kick=Math.min(1.6,kick+v),poke:k=>poke[k]?.()};
requestAnimationFrame(loop);
})();
