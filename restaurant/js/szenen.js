/* Vom Scrollen gesteuerte Szenen. GSAP ScrollTrigger liest den Fortschritt, die Bühnen kleben per
   position:sticky, damit auf iPhone und Android nichts springt. Jede Szene ist eine Rechnung aus p (0 bis 1). */
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
const Szenen=(()=>{
  let T=[],ticks=[],ios=[],rt;
  const tick=f=>{gsap.ticker.add(f);ticks.push(f)};
  /* Ein Textblock: a–b kommt, c–d geht */
  const beat=(e,p,a,b,c=2,d=3,weg=34)=>{const i=a<0?1:aus3(fenster(p,a,b)),o=weich(fenster(p,c,d)),z=i*(1-o);e.style.opacity=z;e.style.visibility=z<.01?"hidden":"visible";e.style.transform=`translate3d(0,${(1-i)*weg-o*weg}px,0)`};
  const q=(f,s)=>f.querySelector(s),qa=(f,s)=>[...f.querySelectorAll(s)];
  const einzeln=(f,s,p,A,l)=>qa(f,s).forEach((e,i)=>beat(e,p,A[i],A[i]+.05,A[i]+l,A[i]+l+.05,22));
  const SZ=[
   /* Pizza */ f=>{const[a,b]=[q(f,".b1"),q(f,".b3")];return p=>{beat(a,p,-1,0,.1,.2);einzeln(f,".wo span",p,[.2,.32,.44,.54],.07);q(f,".wo").style.visibility=p>.19&&p<.68?"visible":"hidden";beat(b,p,.76,.86)}},
   /* Döner: die Nummer zählt mit jedem Schnitt hoch */ f=>{const L=q(f,"[data-led]"),X=qa(f,"[data-tx]");let n=-1;return p=>{const k=41+Math.min(3,Math.floor(fenster(p,.08,.8)*3.001)),i=p<.3?0:p<.72?1:2;if(k!==n){n=k;L.textContent=k}X.forEach((x,j)=>{x.classList.toggle("an",j===i)})}},
   /* Burger: Namen der Lagen kleben an den Schichten */ (f,p0)=>{const[a,b2,b3]=[q(f,".b1"),q(f,".b2"),q(f,".b3")],ol=q(f,".lagen"),L=[...ol.children];
     tick(()=>{if(!f._an)return;const p=p0(),z=weich(fenster(p,.16,.32))*(1-weich(fenster(p,.68,.74))),m=window.DREI?.marken("burger"),st=q(f,".stage"),w=st.clientWidth,h=st.clientHeight,Y=st.offsetTop,X=st.offsetLeft;ol.style.visibility=z<.02?"hidden":"visible";
       if(m&&m.length){let last=1e9;m.forEach((k,i)=>{const e=L[i],x=X+k[0]*w,y=Math.min(Y+k[1]*h,last-(w<760?22:28));last=y;e.style.transform=`translate3d(${Math.min(x+(w<760?10:22),X+w-e.offsetWidth-6)}px,${y}px,0) translateY(-50%)`;e.style.opacity=klemm(z*1.6-(i%4)*.12)})}});
     return p=>{beat(a,p,-1,0,.1,.18);beat(b2,p,-1,0,.08,.14);beat(b3,p,.85,.92);q(f,".fix").classList.toggle("zu",p>.81)}},
   /* Sushi: Teller fährt vor, die Karte unten nennt Name und Preis */ (f,p0)=>{const a=q(f,".b1"),k=q(f,"#tel");let n=-1,tm;const zeig=i=>{if(i===n)return;n=i;const c=karte()[i];if(!c)return;const g=c.g[0],key=i+"-0";k.style.setProperty("--tf",c.f||"#fff");k.innerHTML=`<i aria-hidden="true"></i><div><b>${gN(g)}</b><span>${gD(g)}</span></div>${preis(g)}${plus(key,g)}`;k.classList.remove("auf");void k.offsetWidth;k.classList.add("auf")};zeig(0);f._neu=()=>{const i=n;n=-1;zeig(i)};
     return p=>{beat(a,p,-1,0,2,3);zeig(klemm(Math.round(fenster(p,.05,.95)*4),0,4))}},
   /* Café */ f=>{const a=q(f,".b1"),Z=qa(f,".zei");return p=>{beat(a,p,-1,0,.1,.18);beat(Z[0],p,-1,0,.2,.26,20);beat(Z[1],p,.3,.38,.6,.67,20);beat(Z[2],p,.76,.85,2,3,20)}},
   /* Sufra: jede ankommende Schale wird genannt */ f=>{const a=q(f,".b1"),b=q(f,".b3"),k=q(f,"#ank"),D=[["Quzi","قوزي"],["Hummus","حمص"],["Taboulé","تبولة"],["Kebab","كباب"],["Samoon","صمون"],["Turschi","طرشي"],["Tschai","چاي"]],A=[.0,.13,.22,.3,.38,.47,.56];let n=-1;return p=>{beat(a,p,-1,0,.07,.13);beat(b,p,.8,.88);let i=-1;A.forEach((x,j)=>{if(p>x+.05)i=j});k.style.opacity=fenster(p,.12,.17)*(1-fenster(p,.74,.79));if(i!==n&&i>=0){n=i;k.innerHTML=`<span lang="de">${D[i][0]}</span><i></i><span lang="ar" dir="rtl">${D[i][1]}</span>`;k.classList.remove("auf");void k.offsetWidth;k.classList.add("auf")}}},
   /* Siebter Gang */ f=>{const[a,b,c,d]=[".b1",".s2",".s3",".s4"].map(s=>q(f,s));return p=>{beat(a,p,-1,0,.08,.16);beat(b,p,.18,.26,.4,.47,18);beat(c,p,.52,.6,.76,.82,18);beat(d,p,.86,.93,2,3,18)}},
   /* Drei Kugeln: mit jeder Kugel kippt die Farbe */ f=>{const a=q(f,".b1"),b=q(f,".b3"),[u,v]=[q(f,".fl1x"),q(f,".fl2x")];return p=>{beat(a,p,-1,0,.09,.16);einzeln(f,".ku span",p,[-1,.24,.44],.13);const s=qa(f,".ku span")[0];beat(s,p,.0,.02,.16,.22,22);s.style.opacity*=fenster(p,.04,.09);u.style.transform=`translate3d(0,${100-100*weich(fenster(p,.17,.3))}%,0)`;v.style.transform=`translate3d(0,${100-100*weich(fenster(p,.37,.5))}%,0)`;beat(b,p,.8,.88)}}];
  const treib=(el,kp,fn)=>{const zieh=s=>fn(s.progress);T.push(ScrollTrigger.create({trigger:el,scroller:kp,start:"top top",end:"bottom bottom",onUpdate:zieh,onRefresh:zieh}))};
  return{
    an(kp,m){const f=kp.querySelector(".film"),kd=M[m].kd;let p=0;
      const fn=SZ[m](f,()=>p);treib(f,kp,x=>{p=x;window.DREI?.prog(kd,x);fn(x)});fn(0);window.DREI?.prog(kd,0);
      const io=new IntersectionObserver(e=>{for(const x of e)f._an=x.isIntersecting},{root:kp});io.observe(f);f._an=true;ios.push(io);
      const hd=kp.querySelector(".hd"),leiste=()=>{const im=f.offsetHeight-kp.clientHeight+30;hd.classList.toggle("fest1",kp.scrollTop>im)};kp.addEventListener("scroll",leiste,{passive:true});ios.push({disconnect:()=>kp.removeEventListener("scroll",leiste)});leiste();
      const rv=new IntersectionObserver(e=>{for(const x of e)if(x.isIntersecting){x.target.classList.add("da");rv.unobserve(x.target)}},{root:kp,rootMargin:"0px 0px -8% 0px"});kp.querySelectorAll("[data-rv]").forEach(x=>rv.observe(x));ios.push(rv);
      window.DREI?.scan(kp);kp.querySelectorAll("img").forEach(i=>i.complete||i.addEventListener("load",()=>this.frisch(),{once:true}))},
    weg(){T.forEach(x=>x.kill());ticks.forEach(f=>gsap.ticker.remove(f));ios.forEach(i=>i.disconnect());T=[];ticks=[];ios=[]},
    frisch(){clearTimeout(rt);rt=setTimeout(()=>ScrollTrigger.refresh(),140)}}})();
{let ly=0;$("kp").addEventListener("scroll",()=>{const y=$("kp").scrollTop;window.DREI?.kick(Math.min(.35,Math.abs(y-ly)/260));ly=y},{passive:true})}
