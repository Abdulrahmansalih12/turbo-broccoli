/* Vom Scrollen gesteuerte Szenen. GSAP ScrollTrigger liest den Fortschritt, die Bühnen selbst kleben per
   position:sticky, damit auf iPhone und Android nichts springt. Jede Szene ist eine Rechnung aus p (0 bis 1). */
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
const Szenen=(()=>{
  let T=[],ticks=[],ios=[],rt;
  const tick=f=>{gsap.ticker.add(f);ticks.push(f)};
  /* Ein Textblock: a–b kommt, c–d geht */
  const beat=(e,p,a,b,c=2,d=3,weg=40)=>{const i=a<0?1:aus3(fenster(p,a,b)),o=weich(fenster(p,c,d)),z=i*(1-o);e.style.opacity=z;e.style.visibility=z<.01?"hidden":"visible";e.style.transform=`translate3d(0,${(1-i)*weg-o*weg}px,0)`};
  const flaeche=(c,max=2)=>{const q=Math.min(devicePixelRatio||1,max),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*q)||c.height!==Math.round(h*q)){c.width=Math.round(w*q);c.height=Math.round(h*q)}const g=c.getContext("2d");g.setTransform(q,0,0,q,0,0);return[g,w,h]};
  const schrift=e=>getComputedStyle(e).fontFamily;

  /* 1 Säule: in die Streifen hinein, dann hoch zur Lampe */
  const s0=f=>{const[b1,b2,b3]=f.querySelectorAll(".b"),W=[...b2.children];return p=>{beat(b1,p,-1,0,.13,.24);b2.style.visibility=p>.24&&p<.72?"visible":"hidden";
    W.forEach((w,i)=>{const a=.3+i*.12,i1=aus3(fenster(p,a,a+.06)),o=weich(fenster(p,.64,.71));w.style.opacity=i1*(1-o);w.style.transform=`translate3d(${(1-i1)*(i%2?90:-90)}px,0,0) rotate(${(1-i1)*(i%2?6:-6)-3}deg)`});beat(b3,p,.76,.86)}};

  /* 2 Block: die Maschine rasiert den Namen frei */
  const s1=(f,p0)=>{const c=f.querySelector(".haar"),font='"Dela Gothic One",Lalezar,sans-serif';let A,B,key="",last=-1;
    const bau=()=>{const[g,w,h]=flaeche(c,1.6),k=w+"x"+h+shopName(1)+document.fonts.status;if(k===key)return;key=k;last=-1;const name=shopName(1),W=name.split(/\s+/),mach=()=>{const x=document.createElement("canvas");x.width=c.width;x.height=c.height;const y=x.getContext("2d");y.scale(c.width/w,c.height/h);y.textAlign="center";y.textBaseline="middle";return[x,y]};
      const mess=L=>{g.font=`100px ${font}`;const b=Math.max(...L.map(z=>g.measureText(z).width));return Math.min((w*.92)/b*100,h*.42/L.length/.95)};const L=teile(name).reduce((a,b)=>mess(b)>mess(a)*1.04?b:a);const fs=mess(L),Y=h*.3;
      const text=(y,col)=>{y.fillStyle=col;y.font=`${fs}px ${font}`;L.forEach((z,i)=>y.fillText(z,w/2,Y+(i-(L.length-1)/2)*fs*.92))};
      let y;[A,y]=mach();text(y,"#fff");[B,y]=mach();text(y,"#17110d");
      const px=B.getContext("2d").getImageData(0,0,B.width,B.height).data,q=B.width/w,N=Math.round(w*h*.3/ (fs>150?26:15));let r=11;const R=()=>(r=(r*16807)%2147483647)/2147483647;y.strokeStyle="#17110d";y.lineCap="round";
      for(let i=0;i<N;i++){const X=R()*w,Q=Y+(R()-.5)*fs*L.length*1.05;if(px[((Q*q|0)*B.width+(X*q|0))*4+3]<128)continue;const l=fs*(.07+R()*.13),an=-Math.PI/2+(R()-.5)*2.6;y.lineWidth=.8+R()*1.3;y.beginPath();y.moveTo(X,Q);y.quadraticCurveTo(X+Math.cos(an)*l*.6,Q+Math.sin(an)*l*.6,X+Math.cos(an+.7)*l,Q+Math.sin(an+.7)*l);y.stroke()}};
    tick(()=>{if(!f._an)return;bau();const o=window.DREI?.punkt("block"),x=o?(o[2]>.81?1.2:o[0]):fenster(p0(),.06,.8)*1.1;if(Math.abs(x-last)<.0005)return;last=x;const g=c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);const X=klemm(x)*c.width|0;if(X>0)g.drawImage(A,0,0,X,c.height,0,0,X,c.height);if(X<c.width)g.drawImage(B,X,0,c.width-X,c.height,X,0,c.width-X,c.height)});
    return()=>{}};

  /* 3 Herrenzimmer: Licht geht an, vier ruhige Einstellungen */
  const s2=f=>{const K=[...f.querySelectorAll(".kap")],[o,u]=f.querySelectorAll(".lb");return p=>{const n=K.length;K.forEach((k,i)=>beat(k,p,i?i/n+.02:-1,i?i/n+.11:0,i<n-1?(i+1)/n-.08:2,i<n-1?(i+1)/n:3,26));const h=11-7*weich(fenster(p,.02,.3))+7*weich(fenster(p,.86,1));o.style.height=u.style.height=h+"%"}};

  /* 4 Kante: erst die Stühle, dann fällt der Zettel mit den Zeiten ins Bild */
  const s3=f=>{const st=f.querySelector(".stage"),na=f.querySelector(".nam"),wa=f.querySelector(".wahl3"),ze=f.querySelector(".zet");ZE.teil=0;zNeu();
    return p=>{if(!ze)return;const a=weich(fenster(p,.16,.46)),b=aus3(fenster(p,.32,.72));st.style.transform=`translate3d(0,${a*26}%,0) scale(${1-a*.12})`;st.style.opacity=1-a;for(const[e,k]of[[na,-60],[wa,40]]){e.style.opacity=1-a*1.3;e.style.transform=`translate3d(0,${a*k}px,0)`;e.style.visibility=a>.8?"hidden":""}
      ze.style.transform=`translate3d(0,${(1-b)*-125}%,0) rotate(${(1-b)*-9}deg)`;ze.style.visibility=b>.01?"":"hidden";const T=p>.4?1:0;if(T!==ZE.teil){ZE.teil=T;zTafel()}}};

  /* 5 Schaum: der Pegel steigt, bis alles weiß ist */
  const s4=(f,p0)=>{const c=f.querySelector(".blasen"),[b,b2]=f.querySelectorAll(".b"),N=26,L=[...Array(46)].map((_,i)=>[wurf("a"+i),wurf("b"+i),wurf("c"+i)]);let P=0;
    tick((t)=>{if(!f._an)return;P+=(p0()-P)*(calm?1:.14);const[g,w,h]=flaeche(c,1.5);g.clearRect(0,0,w,h);const z=calm?0:t,s=weich(fenster(P,.16,.92)),y=h*(1.07-1.32*s),r=Math.max(34,w/N*1.6);
      for(const[a,b,d]of L){const u=(b+z*(.03+d*.05))%1,X=a*w+Math.sin(z*.8+a*9)*14,Y=y-u*h*.55*(.3+s);if(Y>y)continue;const R=(4+d*15)*(1-u*.5);g.beginPath();g.arc(X,Y,R,0,7);g.fillStyle="rgba(255,255,255,.55)";g.fill();g.beginPath();g.arc(X-R*.3,Y-R*.3,R*.22,0,7);g.fillStyle="#fff";g.fill()}
      for(const[k,al]of[[1,.6],[0,1]]){g.fillStyle=`rgba(255,255,255,${al})`;g.beginPath();for(let i=-1;i<=N;i++){const X=(i+.5+k*.5)*w/(N-1),R=r*(.7+.5*wurf("r"+k+i)),Y=y-k*r*.5+Math.sin(z*1.1+i*1.7)*5;g.moveTo(X+R,Y);g.arc(X,Y,R,0,7)}g.fill();g.fillRect(0,y+(k?r*.2:0),w,h*2)}});
    return p=>{beat(b,p,-1,0,.4,.6,60);beat(b2,p,.72,.86);window.DREI?.kick(.012)}};

  /* 6 Schere: schneidet das Blatt auf */
  const s5=(f,p0)=>{const[o,u]=f.querySelectorAll(".blatt"),b=f.querySelectorAll(".b"),dr=f.querySelector(".drunter"),li=f.querySelector(".linie line"),B=b[0],st=f.querySelector(".stage");
    const mal=()=>{const p=p0(),k=window.DREI?.punkt("schere"),x=klemm(k?k[0]:fenster(p,.08,.78))*100,g=Math.min(9,x*.1),e=weich(fenster(k?k[2]:p,.74,.92));
      o.style.clipPath=`polygon(0 0,100% 0,100% 50%,${x}% 50%,0 ${50-g}%)`;u.style.clipPath=`polygon(0 ${50+g}%,${x}% 50%,100% 50%,100% 100%,0 100%)`;o.style.transform=`translate3d(0,${-e*56}%,0) rotate(${-e*4}deg)`;u.style.transform=`translate3d(0,${e*56}%,0) rotate(${e*3}deg)`;li.setAttribute("x1",x+"%");li.style.opacity=1-e;beat(B,p,-1,0,.5,.62);beat(dr.firstChild,p,.78,.9);dr.style.zIndex=e>.95?5:0;f.closest(".site").classList.toggle("offen",e>.6&&f._an)};
    tick(()=>f._an&&mal());return()=>{}};

  /* 7 Klinge: zieht das Foto frei */
  const s6=(f,p0)=>{const b=f.querySelector(".b"),F=f.querySelector(".foto");tick(()=>{if(!f._an)return;const p=p0(),k=window.DREI?.punkt("messer"),q=k?k[2]:p,x=q<.3?0:q>.8?100:klemm(k?k[0]:fenster(p,.3,.8))*100;F.style.clipPath=`inset(0 ${100-x}% 0 0)`;F.style.setProperty("--zo",1.12-.12*fenster(q,.3,1))});
    return p=>f.querySelectorAll("h1 span").forEach((s,i)=>s.style.transform=`translate3d(${(1-fenster(p,0,.25))*0+Math.max(0,p-.3)*i*(ar()?-34:34)}px,0,0)`)};

  /* 8 Kamm: wilde Strähnen oben glatt, unten wild */
  const FARB=["#5a1f14","#c9401f","#f07b2c","#f6b03c","#ffe7c4","#ffb1cd"];
  const s7=(f,p0)=>{const c=f.querySelector(".strahn"),[ob,un]=f.querySelectorAll(".b");let alt="";tick(t=>{if(!f._an)return;const k=window.DREI?.punkt("kamm"),p=p0(),z=calm?0:t,[g,w,h]=flaeche(c,1.5),Y=(k?k[1]:.35+p*.8)*h,key=[w,h,Math.round(Y),calm?0:z*30|0].join();if(key===alt)return;alt=key;
      g.fillStyle="#ffb1cd";g.fillRect(0,0,w,h);const n=Math.round(klemm(w/11,34,110)),d=w/n;g.lineWidth=d*1.04;g.lineCap="butt";g.lineJoin="round";
      for(let i=-6;i<n+6;i++){const a=wurf("s"+i),b=wurf("u"+i);g.strokeStyle=FARB[((i+60)/(n/12|0||1)|0)%6];g.beginPath();for(let y=-10;y<=h+30;y+=18){const m=weich(fenster(y,Y-6,Y+h*.2)),x=(i+.5)*d+m*(Math.sin(y*.011+a*6.3+z*.35)*d*(5+a*9)+Math.sin(y*.027+b*6.3-z*.5)*d*(2+b*4));y<0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}});
    return p=>{beat(ob,p,-1,0);beat(un,p,-1,0)}};
  const SZ=[s0,s1,s2,s3,s4,s5,s6,s7];

  /* Seitwärts laufende Galerie der Schnitte */
  const band=(r,kp)=>{const ol=r.querySelector("ol"),L=[...ol.children],now=r.querySelector(".now"),rtl=ar();let cur=0;return p=>{const k=fenster(p,.05,.95),w=r.clientWidth,weg=Math.max(0,ol.scrollWidth-w*(w<760?.94:.96)+(w<760?0:ol.offsetLeft));ol.style.transform=`translate3d(${(rtl?1:-1)*k*weg}px,0,0)`;const R=L.map(l=>l.getBoundingClientRect()),m=r.getBoundingClientRect().left+w*(w<760?.5:.6);let best=1e9,j=0;R.forEach((q,i)=>{const o=(q.left+q.width/2-m)/w,a=klemm(Math.abs(o)*1.5);L[i].style.transform=`scale(${1-a*.08})`;L[i].style.opacity=1-a*.4;if(Math.abs(o)<best){best=Math.abs(o);j=i}});if(j!==cur){cur=j;now.textContent=j+1}}};

  const treib=(el,kp,fn)=>{const zieh=s=>fn(s.progress);T.push(ScrollTrigger.create({trigger:el,scroller:kp,start:"top top",end:"bottom bottom",onUpdate:zieh,onRefresh:zieh}))};
  return{
    an(kp,m){const f=kp.querySelector(".film");let p=0;
      const fn=SZ[m](f,()=>p);treib(f,kp,x=>{p=x;window.DREI?.prog(KD[m],x);fn(x)});fn(0);window.DREI?.prog(KD[m],0);
      const io=new IntersectionObserver(e=>{for(const x of e){f._an=x.isIntersecting}},{root:kp});io.observe(f);f._an=true;ios.push(io);
      const re=kp.querySelector(".reel");if(re)treib(re,kp,band(re,kp));
      const hd=kp.querySelector(".hd"),leiste=()=>hd.classList.toggle("fest1",kp.scrollTop>f.offsetHeight-kp.clientHeight+30);kp.addEventListener("scroll",leiste,{passive:true});ios.push({disconnect:()=>kp.removeEventListener("scroll",leiste)});leiste();
      if(!calm)for(const i of kp.querySelectorAll("[data-par] img"))T.push(gsap.fromTo(i,{yPercent:-5},{yPercent:5,ease:"none",scrollTrigger:{trigger:i.closest("[data-par]"),scroller:kp,start:"top bottom",end:"bottom top",scrub:true}}).scrollTrigger);
      const rv=new IntersectionObserver(e=>{for(const x of e)if(x.isIntersecting){x.target.classList.add("da");rv.unobserve(x.target)}},{root:kp,rootMargin:"0px 0px -8% 0px"});kp.querySelectorAll("[data-rv]").forEach(x=>rv.observe(x));ios.push(rv);
      window.DREI?.open(jetztAuf());window.DREI?.scan(kp);if(m===3)zStuehle();
      kp.querySelectorAll("img").forEach(i=>i.complete||i.addEventListener("load",()=>this.frisch(),{once:true}))},
    weg(){T.forEach(x=>x.kill());ticks.forEach(f=>gsap.ticker.remove(f));ios.forEach(i=>i.disconnect());T=[];ticks=[];ios=[]},
    frisch(){clearTimeout(rt);rt=setTimeout(()=>{ScrollTrigger.refresh()},140)}}})();
{let ly=0;$("kp").addEventListener("scroll",()=>{const y=$("kp").scrollTop;window.DREI?.kick(Math.min(.35,Math.abs(y-ly)/260));ly=y},{passive:true})}
