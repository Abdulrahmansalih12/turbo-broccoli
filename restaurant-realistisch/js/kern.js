/* Werkzeuge: Sprache, Zeit, freie Tische */
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),clone=o=>JSON.parse(JSON.stringify(o));
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),fenster=(v,a,b)=>klemm((v-a)/(b-a)),weich=t=>t*t*(3-2*t),aus3=t=>1-(1-t)**3;
const NUR=new URLSearchParams(location.search).has("nur"); // läuft als Vorschau im Geräterahmen
const newB=()=>({p:2,d:"",m:-1,ti:-1,name:"",tel:"",step:0,alt:0,gut:50,gn:"",note:""});
/* Ansicht: was gerade offen ist. Reservierungen, Karte und Einstellungen liegen in Daten. W Warenkorb: [Kennung, Anzahl, Text] */
const S={lang:"de",demo:false,m:0,plan:1,side:"k",thema:"hell",B:newB(),W:[],wz:-1,kf:"",D:{tab:"heute",day:"",art:0,um:1140,wo:0,q:"",kat:0},my:null,mb:null,hot:"",wnr:null,geraet:"handy"};
const save=()=>{if(!NUR)Daten.leg(Daten.K.ui,S)};
const ar=()=>S.lang==="ar",t=(d,a)=>ar()?a:d,sn=s=>s[ar()?"ar":"de"]||s.de||"",mk=()=>Daten.laden.marke,shopName=m=>mk().name.trim()||M[m].shop;
const eur=n=>new Intl.NumberFormat("de-DE",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}).format(n)+"\u00a0€";
/* Karte des Designs, vom Restaurant geändert oder aus den Beispielen */
const karte=(m=S.m)=>Daten.laden.karte[m]||M[m].karte;
const gericht=k=>{const[c,i]=k.split("-");return karte()[c]?.g[i]};
const TI=()=>Daten.laden.tische.filter(x=>x.an);
const ableiten=()=>{};

/* ---------- Zeit ---------- */
const now=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date).map(x=>[x.type,x.value]));return{d:`${p.year}-${p.month}-${p.day}`,m:+p.hour*60+ +p.minute}};
const add=(d,n)=>new Date(Date.parse(d+"T12:00Z")+n*864e5).toISOString().slice(0,10),wd=d=>new Date(d+"T12:00Z").getUTCDay(),hm=m=>(m/60|0)+":"+String(m%60).padStart(2,0),abst=(a,b)=>Math.round((Date.parse(b+"T12:00Z")-Date.parse(a+"T12:00Z"))/864e5);
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c/4|0)-h-c%4)%7,m=(a+11*h+22*l)/451|0,z=h+l-7*m+114;return`${y}-0${z/31|0}-${String(z%31+1).padStart(2,0)}`};
const holi=d=>["01-01","01-06","05-01","10-03","11-01","12-25","12-26"].includes(d.slice(5))||[-2,1,39,50,60].some(n=>add(easter(+d.slice(0,4)),n)===d); // Bayern
const zeiten=()=>Daten.laden.zeiten||M[S.m].zeiten;
const zeitAm=d=>{const L=Daten.laden;if(L.feiertage&&holi(d)||L.zu.some(z=>d>=z[0]&&d<=z[1]))return null;return zeiten()[wd(d)]||null},isOpen=d=>!!zeitAm(d);
const jetztAuf=()=>{const n=now(),z=zeitAm(n.d);return!!z&&n.m>=z[0]&&n.m<z[1]};
const WD0ar=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],WD=()=>t(["So","Mo","Di","Mi","Do","Fr","Sa"],WD0ar),WL=()=>t(["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],WD0ar),WK=()=>t(["So","Mo","Di","Mi","Do","Fr","Sa"],["أحد","اثن","ثلا","أرب","خمي","جمع","سبت"]);
const dm=d=>`\u200e${+d.slice(8)}.${+d.slice(5,7)}${ar()?"":"."}\u200e`;
const nice=d=>{const n=now().d;return d===n?t("heute","اليوم"):d===add(n,1)?t("morgen","بكرة"):d===add(n,-1)?t("gestern","البارحة"):WL()[wd(d)]+" "+dm(d)},gross=s=>s[0].toUpperCase()+s.slice(1);
const LETZTE=75; // letzte Reservierung so viele Minuten vor Ladenschluss
const days=n=>{const o=[],N=now();for(let i=0;o.length<n&&i<200;i++){const d=add(N.d,i),z=zeitAm(d);if(z&&(i||N.m<z[1]-LETZTE-30))o.push(d)}return o};
const step=(d,k)=>{let i=0;do d=add(d,k);while(!isOpen(d)&&++i<60);return d},mo0=d=>add(d,-((wd(d)+6)%7));

/* ---------- Freie Tische: Öffnungszeit, Plätze, Dauer, vorhandene Reservierungen ---------- */
const DAU=()=>Daten.laden.dauer||120;
const belegt=(d,m,n,skip,len=DAU())=>Daten.resAm(d).some(r=>r.ti===n&&r.id!==skip&&!["weg","fertig"].includes(r.st)&&m<r.m+(r.len||DAU())&&r.m<m+len);
const passt=p=>TI().filter(x=>x.s>=p).sort((a,b)=>a.s-b.s||a.n-b.n);
const tischFrei=(d,m,p,ti=-1,skip)=>{const N=now(),z=zeitAm(d);if(!z||d<N.d||d===N.d&&m<N.m+15||m<z[0]||m>z[1]-LETZTE)return-1;return(ti>=0?passt(p).filter(x=>x.n===ti):passt(p)).find(x=>!belegt(d,m,x.n,skip))?.n??-1};
const raster=d=>{const z=zeitAm(d),o=[];if(z)for(let m=z[0];m<=z[1]-LETZTE;m+=30)o.push(m);return o};
const slots=(d,p)=>raster(d).filter(m=>tischFrei(d,m,p)>=0);
const maxP=()=>Math.max(2,...TI().map(x=>x.s));
const jetztBei=n=>{const N=now();return Daten.resAm(N.d).find(r=>r.ti===n&&r.st==="da")};
