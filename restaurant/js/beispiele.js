/* Beispiele, damit die Vorschau lebt. Alles wird aus Tag und Design gerechnet, nichts davon gespeichert. */
const wurf=s=>{let x=2166136261;for(const c of s)x=Math.imul(x^c.charCodeAt(0),16777619);x^=x>>>15;x=Math.imul(x,2246822507);x^=x>>>13;x=Math.imul(x,3266489909);return((x^x>>>16)>>>0)/4294967296};
const Beispiele=(()=>{
  const NN="Weber,Kaya,Hofmann,Al-Hakim,Schneider,Yılmaz,Fischer,Haddad,Wagner,Demir,Becker,Nasser,Koch,Rossi,Richter,Aydın,Klein,Salman,Wolf,Petrov,Neumann,Jafar,Braun,Costa,Krüger,Mansour,Vogel,Öztürk,Lang,Farah,Busch,Novak,Kraus,Said,Brandt,Amin,Horn,Lopez,Seidel,Karim".split(",");
  const V="ABCDEFGHJKLMNPRSTVWZ";
  /* 90 Stammgäste machen gut ein Drittel der Besuche aus, der Rest kommt selten */
  const wer=r=>r<.36?Math.floor(r/.36*90):90+Math.floor((r-.36)/.64*2400);
  const gast=k=>({n:V[(k*7)%20]+". "+NN[k%40],tel:"0151 555 "+(2000+k)});
  const zeitW=m=>{const h=m/60;return h<11?.32:h<14?.5:h<17?.14:h<18?.34:h<20.5?.72:h<22?.4:.12};
  const res=d=>{const z=zeitAm(d),o=[];if(!z)return o;const N=now(),fern=abst(N.d,d);if(fern>28)return o;const we=[5,6].includes(wd(d))?1.25:wd(d)===0?1:.8,vor=fern<=0?1:fern<3?.8:fern<8?.55:.3;let q=0;
    for(const T of Daten.laden.tische.filter(x=>x.an)){let m=z[0];while(m<=z[1]-LETZTE){const w=wurf("r"+S.m+d+T.n+m);if(w>zeitW(m)*we*vor*.62){m+=30;continue}
      if(Daten.laden.res.some(r=>r.d===d&&r.ti===T.n&&r.st!=="weg"&&m<r.m+(r.len||DAU())&&r.m<m+DAU())){m+=30;continue}
      const id="b"+d.replace(/-/g,"")+"r"+T.n+"-"+m,len=DAU(),g=gast(wer(wurf("g"+S.m+d+q++))),p=Math.max(1,T.s-(wurf(id+"p")<.45?1:0)-(T.s>4&&wurf(id+"q")<.5?1:0));
      const vorbei=fern<0||fern===0&&N.m>=m+len,da=fern===0&&N.m>=m&&!vorbei;
      o.push({id,d,m,p,ti:T.n,...g,st:wurf(id+"w")<.05&&(vorbei||da)?"weg":vorbei?"fertig":da?"da":"ok",note:wurf(id+"n")<.12?["Geburtstag","Kinderstuhl","Fensterplatz, wenn es geht","Nussallergie am Tisch"][Math.floor(wurf(id+"o")*4)]:"",demo:1});m+=len}}
    return o.sort((a,b)=>a.m-b.m)};
  const best=d=>{const z=zeitAm(d),o=[];if(!z)return o;const N=now(),fern=abst(N.d,d);if(fern>0&&d!==days(3).find(x=>x>N.d))return o;const K=karte(),L=K.flatMap((c,ci)=>c.g.map((g,gi)=>[ci+"-"+gi,g])).filter(([,g])=>g.p),we=[5,6].includes(wd(d))?1.35:wd(d)===0?1.1:.85;let nr=0;
    for(let m=z[0]+30;m<z[1]-20;m+=15){if(fern===0&&m>N.m+30||fern>0&&o.length>3)break;const w=wurf("b"+S.m+d+m);if(w>zeitW(m)*we)continue;const id="b"+d.replace(/-/g,"")+"o"+m,g=gast(wer(wurf(id+S.m))),n=1+Math.floor(wurf(id+"z")*3),pos=[];
      for(let i=0;i<n;i++){const r=wurf(id+"i"+i),[k,x]=L[Math.floor(Math.pow(r,1.45)*L.length)],e=pos.find(y=>y.k===k),c=wurf(id+"c"+i)<.3?2:1;e?e.c+=c:pos.push({k,de:x.de,ar:x.ar,p:x.p,c})}
      const alt=fern<0?1e3:fern>0?-1e3:N.m-m;o.push({id,nr:++nr,d,m,auf:m-25,...g,pos,st:alt>12?"fertig":alt>0?"bereit":alt>-14?"arbeit":"neu",demo:1})}
    return o};
  return{res,best,gast}})();
/* Warteliste mit drei Beispielen beginnen */
function demoFuellen(){if(!Daten.laden.wn&&!Daten.laden.warte.length)Daten.setze(L=>{L.warte=[{n:1,name:"Kaya",p:2,st:"dran",demo:1},{n:2,name:"Fischer",p:4,st:"wait",demo:1},{n:3,name:"Haddad",p:2,st:"wait",demo:1}];L.wn=3})}
const summe=b=>b.pos.reduce((x,q)=>x+q.p*q.c,0);
/* Gästeliste aus Reservierungen und Bestellungen der letzten acht Wochen */
let gM=null,gK="";
const gaeste=()=>{const N=now(),k=[S.m,N.d,JSON.stringify(Daten.laden.res).length,Daten.laden.best.length,Daten.laden.demoAn,JSON.stringify(Daten.laden.karte).length].join();if(k===gK)return gM;gK=k;const m=new Map;
  const g=(a,f)=>{const q=a.tel||a.n;let c=m.get(q);if(!c){c={k:q,n:a.n,tel:a.tel,v:0,w:0,sum:0,last:"",next:"",L:[],demo:a.demo};m.set(q,c)}f(c);c.L.push(a);if(!a.demo)c.demo=0};
  for(let i=-56;i<=14;i++){const d=add(N.d,i);for(const a of Daten.resAm(d))g(a,c=>{if(a.st==="fertig"||a.st==="da"){c.v++;if(d>c.last)c.last=d}if(a.st==="weg")c.w++;if((a.st==="ok"||a.st==="neu")&&(!c.next||d<c.next))c.next=d});for(const a of Daten.bestAm(d))g(a,c=>{if(a.st==="weg")return;c.sum+=summe(a);if(a.st==="fertig"){c.v++;if(d>c.last)c.last=d}})}
  return gM=[...m.values()]};
