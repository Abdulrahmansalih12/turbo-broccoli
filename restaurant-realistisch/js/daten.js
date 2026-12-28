/* =====================================================================
   DATENSCHICHT
   Alles, was Website und Restaurant-Verwaltung lesen oder speichern, geht hier durch.
     laden  = echte Eingaben (Einstellungen, Karte, eigene Reservierungen und Bestellungen)
     demo   = nur Änderungen an Beispielen. Die Beispiele selbst werden in beispiele.js
              gerechnet und nie gespeichert.
   Beides liegt heute im Browser (localStorage). Ein Server kommt später dazu, indem
   man mit Daten.nutze({lesen, sichern, eintrag}) einen anderen Speicher einsetzt.
   ===================================================================== */
const Daten=(()=>{
  const lies=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  const leg=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
  const K={laden:"resto.laden.v1",demo:"resto.demo.v1",ui:"resto.ansicht.v1"};
  const BrowserSpeicher={name:"browser",lesen:()=>({laden:lies(K.laden),demo:lies(K.demo)}),sichern:(bereich,stand)=>leg(K[bereich],stand),eintrag:()=>{}};
  /* Zehn Tische: Nummer, Plätze, Ort im Plan (0–100), Bereich */
  const TISCHE=[[1,2,12,20,"f"],[2,2,12,46,"f"],[3,2,12,72,"f"],[4,4,36,24,"s"],[5,4,36,62,"s"],[6,4,58,24,"s"],[7,4,58,62,"s"],[8,6,84,17,"t"],[9,8,84,51,"t"],[10,2,84,81,"t"]];
  const leer=()=>({v:1,
    marke:{name:"",sinn:"",slogan:"",logo:"",tel:"",wa:"",ig:"",strasse:"",ort:""},
    aus:[],karte:{},zeiten:null,feiertage:0,zu:[],dauer:120,
    tische:TISCHE.map(([n,s,x,y,z])=>({n,s,x,y,z,an:1})),
    angebot:{},res:[],best:[],nr:40,warte:[],wn:0,gut:[],stempel:{},notiz:{},demoAn:1});
  let sp=BrowserSpeicher,laden=null,demo=null,index=null,hoerer=new Set,tm={};
  const sichern=b=>{clearTimeout(tm[b]);tm[b]=setTimeout(()=>sp.sichern(b,b==="laden"?laden:demo),60)};
  const neuIndex=()=>index=null,melden=()=>hoerer.forEach(f=>f());
  const bsp=(art,d)=>laden.demoAn?Beispiele[art](d).map(a=>demo.st[a.id]?{...a,...demo.st[a.id]}:a):[];
  const tag=(art,d)=>{index=index||new Map;const k=art+S.m+d;let r=index.get(k);if(!r){r=bsp(art,d).concat(laden[art].filter(a=>a.d===d));index.set(k,r)}return r};
  const art=id=>id.includes("r")?"res":"best",finde=id=>{const L=laden[art(id)];return L.find(a=>a.id===id)};
  return{K,lies,leg,get laden(){return laden},get speicher(){return sp.name},nutze(x){sp=x},
    async start(){const r=await sp.lesen();laden=Object.assign(leer(),r.laden||{});demo=r.demo?.v===1?r.demo:{v:1,st:{}};
      const alt=new Date(Date.now()-40*864e5).toISOString().slice(0,10).replace(/-/g,"");for(const id in demo.st)if((id.match(/\d{8}/)||["99999999"])[0]<alt)delete demo.st[id]},
    resAm:d=>tag("res",d),bestAm:d=>tag("best",d),
    /* Einzelne Reservierung oder Bestellung, bei Beispielen steckt der Tag in der Nummer */
    eintrag(id){if(!id)return;const e=finde(id);if(e)return e;const x=id.match(/(\d{4})(\d\d)(\d\d)/);return x?tag(art(id),`${x[1]}-${x[2]}-${x[3]}`).find(a=>a.id===id):undefined},
    neu(a){laden[art(a.id)].push(a);neuIndex();sichern("laden");sp.eintrag("neu",a);return a},
    aendern(id,p){const e=finde(id);if(e){Object.assign(e,p);sichern("laden");sp.eintrag("aendern",e)}else{demo.st[id]={...demo.st[id],...p};sichern("demo")}neuIndex()},
    weg(id){const e=finde(id);if(e){laden[art(id)]=laden[art(id)].filter(x=>x!==e);sichern("laden");sp.eintrag("weg",e);neuIndex()}else this.aendern(id,{st:"weg"})},
    setze(f){f(laden);neuIndex();sichern("laden");melden()},beiAenderung(f){hoerer.add(f)},frisch:neuIndex,
    async abgleichen(){const r=await sp.lesen();if(r.laden)laden=Object.assign(leer(),r.laden);if(r.demo?.v===1)demo=r.demo;neuIndex();melden()},
    demoNeu(){demo={v:1,st:{}};neuIndex();sichern("demo")},
    allesLoeschen(){laden=leer();neuIndex();sichern("laden");melden()},
    ausgeben(){return JSON.stringify({art:"restaurant-website",stand:new Date().toISOString(),laden},null,1)},
    einlesen(txt){const o=JSON.parse(txt);if(o?.art!=="restaurant-website"||!o.laden)throw Error("falsche Datei");laden=Object.assign(leer(),o.laden);neuIndex();sichern("laden");melden()}}})();
