/* Werkzeuge: Sprache, Zeit, freie Zeiten, gezeichnete Köpfe */
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),clone=o=>JSON.parse(JSON.stringify(o));
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),fenster=(v,a,b)=>klemm((v-a)/(b-a)),weich=t=>t*t*(3-2*t),aus3=t=>1-(1-t)**3;
const NUR=new URLSearchParams(location.search).has("nur"); // läuft als Vorschau im Geräterahmen
const newB=()=>({s:0,b:-1,d:"",t:-1,name:"",tel:"",step:0,mon:0,alt:0,gut:35,gn:"",wunsch:"",more:0});
/* Ansicht: was gerade offen ist. Termine und Einstellungen liegen in Daten. */
const S={lang:"de",demo:false,m:0,plan:1,side:"k",thema:"hell",B:newB(),D:{tab:"heute",day:"",art:0,bf:-1,wo:0,q:"",seg:0},my:null,hot:"",wnr:null,geraet:"handy"};
const save=()=>{if(!NUR)Daten.leg(Daten.K.ui,S)};
const ar=()=>S.lang==="ar",en=()=>S.lang==="en",EW=s=>typeof s==="string"?EN[s]??s:Array.isArray(s)?s.map(EW):s,t=(d,a,e)=>ar()?a:en()?e??EW(d):d,sn=s=>ar()&&s.ar||(en()?EW(s.de):s.de),lk=()=>ar()?"ar-IQ-u-nu-latn":en()?"en-GB":"de-DE",mk=()=>Daten.laden.marke,shopName=m=>mk().name.trim()||M[m].shop;

const SPR={de:"Deutsch",en:"English",ar:"Arabisch"},GLOB='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="7.6"/><path d="M2.400 10h15.200M10 2.400c5 5 5 10.200 0 15.200-5-5-5-10.200 0-15.200z"/></svg>';
/* Aus den Einstellungen abgeleitet */
let SV=[],TEAM=[],OPEN=600,CLOSE=1140;const PA=4;
function ableiten(){const L=Daten.laden;SV=L.sv;TEAM=L.team;const z=Object.values(L.zeiten).filter(Boolean);OPEN=z.length?Math.floor(Math.min(...z.map(x=>x[0]))/60)*60:600;CLOSE=z.length?Math.ceil(Math.max(...z.map(x=>x[1]))/60)*60:1140}
const SKs=()=>SV.map((s,i)=>[i,s]).filter(([,s])=>s.an&&!s.pause),BBs=()=>TEAM.map((x,i)=>[i,x]).filter(([,x])=>x.an),bn=b=>TEAM[b]?.n||"–";
const amin=a=>a.min??SV[a.s]?.min??30,aeur=a=>a.eur??SV[a.s]?.eur??0;

/* ---------- Zeit ---------- */
const now=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date).map(x=>[x.type,x.value]));return{d:`${p.year}-${p.month}-${p.day}`,m:+p.hour*60+ +p.minute}};
const add=(d,n)=>new Date(Date.parse(d+"T12:00Z")+n*864e5).toISOString().slice(0,10),wd=d=>new Date(d+"T12:00Z").getUTCDay(),hm=m=>(m/60|0)+":"+String(m%60).padStart(2,0),abst=(a,b)=>Math.round((Date.parse(b+"T12:00Z")-Date.parse(a+"T12:00Z"))/864e5);
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c/4|0)-h-c%4)%7,m=(a+11*h+22*l)/451|0,z=h+l-7*m+114;return`${y}-0${z/31|0}-${String(z%31+1).padStart(2,0)}`};
const holi=d=>["01-01","01-06","05-01","10-03","11-01","12-25","12-26"].includes(d.slice(5))||[-2,1,39,50,60].some(n=>add(easter(+d.slice(0,4)),n)===d); // Bayern
const zeitAm=d=>{const L=Daten.laden;if(L.feiertage&&holi(d)||L.zu.some(z=>d>=z[0]&&d<=z[1]))return null;return L.zeiten[wd(d)]||null},isOpen=d=>!!zeitAm(d);
const jetztAuf=()=>{const n=now(),z=zeitAm(n.d);return!!z&&n.m>=z[0]&&n.m<z[1]};
const WD0ar=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],WD=()=>t(["So","Mo","Di","Mi","Do","Fr","Sa"],WD0ar,["Su","Mo","Tu","We","Th","Fr","Sa"]),WL=()=>t(["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],WD0ar,["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]),WK=()=>t(["So","Mo","Di","Mi","Do","Fr","Sa"],["أحد","اثن","ثلا","أرب","خمي","جمع","سبت"],["Su","Mo","Tu","We","Th","Fr","Sa"]);
const dm=d=>en()?+d.slice(8)+" "+"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[+d.slice(5,7)-1]:`\u200e${+d.slice(8)}.${+d.slice(5,7)}${ar()?"":"."}\u200e`;
const nice=d=>{const n=now().d;return d===n?t("heute","اليوم"):d===add(n,1)?t("morgen","بكرة"):d===add(n,-1)?t("gestern","البارحة"):WL()[wd(d)]+" "+dm(d)},gross=s=>s[0].toUpperCase()+s.slice(1);
const days=n=>{const o=[],N=now();for(let i=0;o.length<n&&i<200;i++){const d=add(N.d,i),z=zeitAm(d);if(z&&(i||N.m<z[1]-60))o.push(d)}return o};
const step=(d,k)=>{let i=0;do d=add(d,k);while(!isOpen(d)&&++i<60);return d},mo0=d=>add(d,-((wd(d)+6)%7));

/* ---------- Freie Zeiten: Öffnungszeit, Arbeitszeit, Pause, Urlaub, Termine ---------- */
const dienst=(d,b)=>{const z=zeitAm(d),T=TEAM[b];if(!z||!T?.an||T.frei.some(f=>d>=f[0]&&d<=f[1]))return null;const a=T.zeiten[wd(d)];if(a===null)return null;return a?[Math.max(a[0],z[0]),Math.min(a[1],z[1])]:z};
const free=(d,m,b,len,skip)=>{const z=dienst(d,b),p=TEAM[b]?.pause;return!!z&&m>=z[0]&&m+len<=z[1]&&!(p&&m<p[0]+p[1]&&p[0]<m+len)&&!Daten.amTag(d).some(a=>a.b===b&&a.id!==skip&&a.st!=="weg"&&m<a.m+amin(a)&&a.m<m+len)};
const whoFree=(d,m,b,len)=>{const N=now();if(d<N.d||d===N.d&&m<N.m+10)return-1;return(b<0?BBs().map(x=>x[0]):[b]).find(x=>free(d,m,x,len))??-1};
const slots=(d,b,len)=>{const z=zeitAm(d),o=[];if(z)for(let m=z[0];m<z[1];m+=30)if(whoFree(d,m,b,len)>=0)o.push(m);return o};
const nextFree=(b,len,n=1)=>{const o=[];for(const d of days(14)){for(const m of slots(d,b,len)){o.push({d,m,b:whoFree(d,m,b,len)});if(o.length>=n)return o}}return o};

/* ---------- Beispieltermine ---------- */
const NM="Murat A.,Jonas W.,Yusuf K.,Felix B.,Ahmad S.,Leon H.,Mehmet D.,Paul R.,Hassan M.,Tim G.,Omar N.,Lukas F.,Ali T.,David P.,Bilal Z.,Max E.,Emre C.,Noah S.,Ibrahim L.,Jan K.,Kerem O.,Simon H.,Tarek B.,Ben M.,Nabil R.,Erik W.,Anas J.,Moritz L.,Cem Y.,Philipp D.,Rami H.,Daniel V.,Serkan T.,Julian N.,Zaid A.,Marco F.,Ismail G.,Fabian S.,Walid E.,Robin P.,Burak K.,Oskar J.,Said M.,Niklas B.,Hamza F.,Tobias R.,Adem S.,Kevin L.".split(",");
const wurf=s=>{let x=2166136261;for(const c of s)x=Math.imul(x^c.charCodeAt(0),16777619);x^=x>>>15;x=Math.imul(x,2246822507);x^=x>>>13;x=Math.imul(x,3266489909);return((x^x>>>16)>>>0)/4294967296};
/* 420 Beispielkunden: jeder kommt in seinem eigenen Abstand (14 bis 34 Tage), jeder neunte ist seit fünf Wochen weg */
const person=k=>({n:NM[k%48].split(" ")[0]+" "+"ABDEFGHKLMNPRSTVWZ"[(k/48|0)%18]+".",tel:"0151 555 "+(1000+k)});
const faellig=(d,fern)=>{const t=Math.round(Date.parse(d+"T12:00Z")/864e5),o=[];for(let k=0;k<420;k++){const P=14+(wurf("p"+k)*21|0);if((t+(wurf("q"+k)*P|0))%P===0&&!(k%9===4&&fern>-35))o.push(k)}o.sort((a,b)=>wurf(d+a)-wurf(d+b));for(let i=0;i<40;i++)o.push(420+(wurf(d+"n"+i)*260|0));return o};
function demoFuellen(){const N=now(),T=[];for(let i=-56;i<=21;i++)T.push(add(N.d,i));
  Daten.demoTage(T,d=>{const o=[],z=zeitAm(d);if(!z)return o;const fern=abst(N.d,d);const Q=faellig(d,fern);let q=0;for(let b=0;b<3;b++){let m=z[0];while(m<z[1]){const r=wurf(d+b+m);if(r<(fern<0?.34:fern<4?.45:.64)||!free(d,m,b,30)){m+=30;continue}
    const v=wurf(m+d+b);let s=v<.52?0:v<.68?1:v<.9?2:3;const len=[30,30,60,30][s];if(!free(d,m,b,len))s=0;const l=[30,30,60,30][s];
    o.push({id:"b"+d.replace(/-/g,"")+b+m,d,m,b,s,...person(Q[q++]),st:"ok",note:"",demo:1});m+=l}}return o},add(N.d,-70));
  // Vergangene Beispieltermine gelten als erledigt, eigene bleiben, wie der Barber sie lässt
  Daten.demoPflege(a=>{if(a.st==="ok"&&(a.d<N.d||a.d===N.d&&a.m+amin(a)<=N.m)){a.st=wurf("w"+a.id)<.05?"weg":"da";return true}});
  if(!Daten.laden.wn&&!Daten.laden.warte.length)Daten.setze(L=>{L.warte=[{n:1,name:"Emre",st:"dran",demo:1},{n:2,name:"Samuel",st:"wait",demo:1},{n:3,name:"Zaid",st:"wait",demo:1}];L.wn=3})}
/* Kundenliste aus den Terminen */
const kunden=()=>{const m=new Map;for(const a of Daten.termine()){if(a.s===PA)continue;const k=a.tel||a.n,c=m.get(k)||{k,n:a.n,tel:a.tel,v:0,w:0,sum:0,last:"",next:"",erst:a.d,L:[],demo:a.demo};c.L.push(a);if(a.d<c.erst)c.erst=a.d;if(a.st==="da"){c.v++;c.sum+=aeur(a);if(a.d>c.last)c.last=a.d}if(a.st==="weg")c.w++;if((a.st==="ok"||a.st==="neu")&&(!c.next||a.d<c.next))c.next=a.d;if(!a.demo)c.demo=0;m.set(k,c)}return[...m.values()]};
/* Frisuren in Millimetern, daraus werden die Köpfe gezeichnet */
const PRE={"Skin Fade":{oben:55,seiten:9,fade:"hoch",dir:"zurueck",bart:4},"French Crop":{oben:28,seiten:6,fade:"mittel",dir:"vorn",bart:0},"Klassisch":{oben:70,seiten:14,fade:"ohne",dir:"zurueck",bart:0},"Buzz Cut":{oben:6,seiten:4,fade:"tief",dir:"vorn",bart:10},"Locken":{oben:80,seiten:8,fade:"mittel",dir:"locken",bart:18},"Taper":{oben:42,seiten:12,fade:"tief",dir:"zurueck",bart:7},"Vollbart":{oben:34,seiten:10,fade:"mittel",dir:"zurueck",bart:30}},PAR={"Skin Fade":"سكن فيد","French Crop":"فرنش كروب","Klassisch":"كلاسيك","Buzz Cut":"على الصفر","Locken":"كيرلي","Taper":"تيبر","Vollbart":"لحية كاملة"};
const lang0=z=>({...z,oben:112,seiten:27,bart:Math.max(z.bart,36),fade:"ohne"}); // derselbe Kopf vor dem Schnitt
/* ---------- Kopf zeichnen (Frisuren) ---------- */
let head;{
const P=s=>new Path2D(s);
const FACE=P("M118 470C120 424 112 392 104 356 78 320 62 270 62 214 62 120 120 62 196 60 256 58 298 92 304 146 306 162 313 168 314 180 314 190 308 194 310 202 318 222 334 240 340 252 342 262 330 266 318 266 322 274 328 278 327 285 326 290 318 291 316 293 324 296 326 304 321 310 314 316 316 322 320 330 324 350 310 368 288 370 262 372 244 376 234 384 232 414 240 440 250 470Z");
const TOP=P("M62 190C62 112 122 60 196 60 250 58 294 86 301 126L286 132C200 112 110 126 64 182Z");
const SIDE=P("M64 178C110 122 200 108 290 124L284 136C270 142 260 152 256 172 238 176 226 186 224 202L222 254 200 254 200 214C196 184 158 184 154 212 152 240 158 258 168 270 152 296 138 332 120 366L106 358C78 322 62 272 62 214Z");
const BEARD=P("M200 250 222 250C230 280 246 298 266 298 280 290 294 270 317 267 322 274 325 279 322 283L304 288C294 296 298 308 314 313L317 320C326 350 310 369 288 370 262 372 246 376 236 382 214 362 202 320 200 250Z");
const FD={tief:[312,244],mittel:[276,176],hoch:[226,136]};
let seed=7;const RN=()=>(seed=(seed*16807)%2147483647)/2147483647;
const probe=document.createElement("canvas").getContext("2d"),pts=(p,n,x0,y0,x1,y1)=>{const a=[];while(a.length<n){const x=x0+RN()*(x1-x0),y=y0+RN()*(y1-y0);if(probe.isPointInPath(p,x,y))a.push([x,y,RN(),RN()])}return a};
probe.canvas.width=400;probe.canvas.height=500;
const pT=pts(TOP,1500,60,56,304,192),pS=pts(SIDE,2600,60,108,292,368),pB=pts(BEARD,1700,198,248,328,384);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
head=function(cv,c){
  const w=cv.clientWidth||110,dp=Math.min(devicePixelRatio||1,2),k=w*dp/400;if(cv.width!==Math.round(w*dp)||cv.height!==Math.round(w*dp*1.25)){cv.width=Math.round(w*dp);cv.height=Math.round(w*dp*1.25)}
  const g=cv.getContext("2d");g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,400,500);g.translate(8,38);
  const ink="#181418",lw=Math.max(1,.55/k);
  g.fillStyle="#fff";g.fill(FACE);
  g.save();g.clip(FACE);g.fillStyle="#cfc8ca";g.fill(P("M96 340C130 380 170 372 200 352 230 380 262 374 300 372L300 480 90 480Z"));g.fillStyle="#e8e2e3";g.fill(P("M60 60H150C108 130 100 240 150 330L130 400 60 400Z"));g.restore();
  g.strokeStyle=ink;g.lineCap="round";g.lineWidth=3;
  g.stroke(P("M276 200C284 193 296 193 304 199M280 205C288 208 296 208 301 204M300 292C306 291 312 292 316 293M318 266C311 268 306 264 306 258"));g.lineWidth=7;g.stroke(P("M266 182C278 173 294 172 306 178"));
  g.fillStyle=ink;g.beginPath();g.arc(296,201,3.6,0,7);g.fill();
  const mmAt=y=>{if(c.fade==="ohne")return c.seiten;const[a,b]=FD[c.fade];return c.seiten*clamp((a-y)/(a-b),0,1)};
  // Seiten
  g.save();g.clip(SIDE);const sg=g.createLinearGradient(0,108,0,368);for(let i=0;i<=10;i++){const y=108+26*i;sg.addColorStop(i/10,`rgba(24,20,24,${clamp(mmAt(y)/13,0,.82)})`)}g.fillStyle=sg;g.fill(SIDE);g.restore();
  g.lineWidth=lw*1.5;for(const[x,y,r,q]of pS){const m=mmAt(y);if(m<.25||r>.35+m/5)continue;const l=(1.2+m*1.25*(.7+q*.5))*(c.fade==="ohne"?clamp((420-y)/170,.35,1):1);g.globalAlpha=clamp(.45+m/9,0,1);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-l*.15,y+l*.5,x-l*(.42+.2*q),y+l*.85);g.stroke()}
  g.globalAlpha=1;
  // Ohr
  g.fillStyle="#fff";g.strokeStyle=ink;g.lineWidth=3;const ear=P("M160 214C158 186 194 182 198 210 200 226 190 234 190 248 188 264 170 266 166 250 164 238 160 228 160 214Z");g.fill(ear);g.stroke(ear);g.stroke(P("M170 214C172 200 188 200 188 214 187 224 178 226 178 238"));
  // Bart
  if(c.bart){const ba=clamp(c.bart/14,.12,.85),bg=g.createLinearGradient(0,248,0,284);bg.addColorStop(0,"rgba(24,20,24,0)");bg.addColorStop(1,`rgba(24,20,24,${ba})`);g.fillStyle=bg;g.fill(BEARD);g.lineWidth=lw*1.6;for(const[x,y,r,q]of pB){if(r>.4+c.bart/8||x<236&&q<(278-y)/30)continue;const low=clamp((y-262)/100,.12,1),l=1.2+c.bart*1.5*low*(.7+q*.5);g.globalAlpha=clamp(.5+c.bart/12,0,1);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.12,y+l*.5,x+l*(.05+.25*q),y+l);g.stroke()}g.globalAlpha=1}
  // Oben
  g.fillStyle=`rgba(24,20,24,${clamp(.3+c.oben/22,0,1)})`;g.fill(TOP);g.lineWidth=lw*1.9;
  const L=c.oben*.92;
  for(const[x,y,r,q]of pT){let nx=x-184,ny=y-205;const h=Math.hypot(nx,ny);nx/=h;ny/=h;const l=L*(.62+q*.45);g.beginPath();
    g.strokeStyle=r>.86&&c.oben>14?"#8b8086":ink;
    if(c.dir==="locken"&&c.oben>12){const o=r*l*.5,a=6+q*5,X=x+nx*o,Y=y+ny*o;g.arc(X,Y,a,q*6.3,q*6.3+4.6)}
    else{const f=c.dir==="vorn"?1:-1,tx=-ny*f,ty=nx*f,up=c.dir==="vorn"?.2:.36;g.moveTo(x,y);
      g.quadraticCurveTo(x+l*(nx*up*1.5+tx*.3),y+l*(ny*up*1.5+ty*.3),x+l*(nx*up*.8+tx*.8),y+l*(ny*up*.8+ty*.8)+l*.1)}
    g.stroke()}
  g.fillStyle=["#c8102e","#17110d","#4d1c10","#111","#0b5a43","#2340ff","#0c0c0d","#7a2414"][S.m]||"#c8102e";g.fill(P("M22 470C44 436 92 424 116 420 160 446 206 446 246 420 290 428 336 442 356 470Z"));g.fillStyle="#fff";g.fill(P("M112 408C160 436 206 436 248 408L252 422C206 450 158 450 110 422Z"));
}

}
const HP={k:"M118 470C120 424 112 392 104 356 78 320 62 270 62 214 62 120 120 62 196 60 256 58 298 92 304 146 306 162 313 168 314 180 314 190 308 194 310 202 318 222 334 240 340 252 342 262 330 266 318 266 322 274 328 278 327 285 326 290 318 291 316 293 324 296 326 304 321 310 314 316 316 322 320 330 324 350 310 368 288 370 262 372 244 376 234 384 232 414 240 440 250 470Z",
 h:"M52 214C46 104 116 34 204 36 276 36 320 80 312 138 300 128 284 134 270 144 258 154 252 168 248 178 236 180 226 188 224 204L222 250 202 250 200 214C196 184 158 184 154 212 152 240 158 258 168 270 150 300 136 332 118 368 80 330 56 280 52 214Z",
 b:"M200 236 224 236C232 280 248 296 268 296 282 288 296 268 319 266 324 274 326 280 322 284L306 289C296 297 300 307 315 313L320 322C332 362 312 396 280 398 250 400 232 392 222 376 206 350 200 310 200 236Z"};
const ic=i=>i===3?`<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 10h34l4 5v13H14q-6 0-6-6z" fill="currentColor" opacity=".45"/><path d="m44 26 6-3 9 27q2 7-4 8-5 1-7-5z" fill="currentColor"/><circle cx="47" cy="25" r="2.600" fill="var(--ib,#fff)"/></svg>`:`<svg class="ic" viewBox="24 20 340 390" aria-hidden="true"><path d="${HP.k}" fill="currentColor" opacity=".28"/>${i!==1?`<path d="${HP.h}" fill="currentColor"/>`:""}${i!==0?`<path d="${HP.b}" fill="currentColor"/>`:""}</svg>`;
