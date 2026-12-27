/* =====================================================================
   DATENSCHICHT
   Alles, was Website und Barber-Tafel lesen oder speichern, geht hier durch.
   Zwei getrennte Bereiche:
     laden  = echte Eingaben (Einstellungen, eigene Termine, Warteliste, Gutscheine)
     demo   = Beispieltermine, damit die Vorschau nicht leer aussieht
   Beides liegt heute im Browser (localStorage). Für Cloudflare Workers + D1
   wird nur der Speicher getauscht: Daten.nutze(CloudflareSpeicher("https://…")).
   ===================================================================== */
const Daten=(()=>{
  const lies=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
  const leg=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
  const K={laden:"barber.laden.v2",demo:"barber.demo.v2",ui:"barber.ansicht.v2"};

  /* Speicher 1: dieser Browser */
  const BrowserSpeicher={name:"browser",
    lesen:()=>({laden:lies(K.laden),demo:lies(K.demo)}),
    sichern:(bereich,stand)=>leg(K[bereich],stand),
    termin:()=>{}};

  const leer=()=>({v:2,
    marke:{name:"",sinn:"",slogan:"",logo:"",tel:"",wa:"",ig:"",strasse:"",ort:""},
    aus:[],                                            // ausgeblendete Abschnitte der Website
    sv:[{de:"Haare",ar:"شعر",min:30,eur:25,an:1},{de:"Bart",ar:"لحية",min:30,eur:15,an:1},{de:"Haare und Bart",ar:"شعر ولحية",min:60,eur:35,an:1},{de:"Nassrasur",ar:"حلاقة بالموس",min:30,eur:20,an:1},{de:"Pause",ar:"استراحة",min:30,eur:0,an:0,pause:1}],
    team:[
      {n:"Karim",an:1,de:"Fades und Konturen",ar:"فيد وتحديد",kopf:"Skin Fade",zeiten:{},pause:null,frei:[]},
      {n:"Levin",an:1,de:"Locken und längere Haare",ar:"شعر كيرلي وطويل",kopf:"Locken",zeiten:{},pause:[780,30],frei:[]},
      {n:"Sami",an:1,de:"Bart und Nassrasur",ar:"لحية وحلاقة بالموس",kopf:"Vollbart",zeiten:{1:null},pause:null,frei:[]}],
    zeiten:{0:null,1:[600,1140],2:[600,1140],3:[600,1140],4:[600,1140],5:[600,1140],6:[600,1080]},
    feiertage:1,zu:[],                                 // Feiertage Bayern, eigene Schließtage [von,bis]
    termine:[],warte:[],wn:0,gut:[],stempel:{},notiz:{},erinnert:{},demoAn:1});

  let sp=BrowserSpeicher,laden=null,demo=null,index=null,hoerer=new Set,tm={};
  const sichern=b=>{clearTimeout(tm[b]);tm[b]=setTimeout(()=>sp.sichern(b,b==="laden"?laden:demo),60)};
  const neuIndex=()=>index=null;
  const alle=()=>laden.demoAn?demo.termine.concat(laden.termine):laden.termine;
  const melden=()=>hoerer.forEach(f=>f());

  return{K,lies,leg,
    get laden(){return laden},get demo(){return demo},get speicher(){return sp.name},
    nutze(x){sp=x},
    async start(){
      const r=await sp.lesen();laden=Object.assign(leer(),r.laden||{});demo=r.demo?.v===2?r.demo:{v:2,termine:[],tage:{}};
      if(!r.laden){const alt=lies("fuenf-barber"); // eigene Buchungen aus der vorigen Version mitnehmen
        if(Array.isArray(alt?.A))laden.termine=alt.A.filter(a=>/^[kt]\d/.test(a.id)&&a.s<5).map(a=>({id:a.id,d:a.d,m:a.m,b:a.b,s:a.s,n:a.n,tel:a.tel||"",st:a.st,note:a.note||""}));
        if(alt?.shop)laden.marke.name=alt.shop}
    },
    /* Termine */
    termine:alle,
    amTag(d){if(!index){index=new Map;for(const a of alle())(index.get(a.d)||index.set(a.d,[]).get(a.d)).push(a)}return index.get(d)||[]},
    termin(id){return laden.termine.find(a=>a.id===id)||demo.termine.find(a=>a.id===id)},
    neu(a){laden.termine.push(a);neuIndex();sichern("laden");sp.termin("neu",a);return a},
    aendern(id,p){const a=this.termin(id);if(!a)return;Object.assign(a,p);neuIndex();sichern(a.demo?"demo":"laden");if(!a.demo)sp.termin("aendern",a)},
    weg(id){const a=this.termin(id);if(!a)return;const q=a.demo?demo:laden;q.termine=q.termine.filter(x=>x!==a);neuIndex();sichern(a.demo?"demo":"laden");if(!a.demo)sp.termin("weg",a)},
    /* Einstellungen: Funktion bekommt den Stand und ändert ihn */
    setze(f){f(laden);neuIndex();sichern("laden");melden()},
    beiAenderung(f){hoerer.add(f)},
    /* Anderer Tab oder die Vorschau im Rahmen hat gespeichert: Stand neu lesen */
    async abgleichen(){const r=await sp.lesen();if(r.laden)laden=Object.assign(leer(),r.laden);if(r.demo?.v===2)demo=r.demo;neuIndex();melden()},
    /* Beispieltermine: fehlende Tage kommen dazu, vorhandene bleiben unberührt */
    demoTage(tage,bauen,alt){let n=0;for(const d of tage)if(!demo.tage[d]){demo.tage[d]=1;demo.termine.push(...bauen(d));n++}
      const vorher=demo.termine.length;demo.termine=demo.termine.filter(a=>a.d>=alt);for(const d in demo.tage)if(d<alt)delete demo.tage[d];
      if(n||vorher!==demo.termine.length){neuIndex();sichern("demo")}},
    demoNeu(){demo={v:2,termine:[],tage:{}};neuIndex();sichern("demo")},
    demoPflege(f){let n=0;for(const a of demo.termine)if(f(a))n++;if(n){neuIndex();sichern("demo")}},
    allesLoeschen(){laden=leer();neuIndex();sichern("laden");melden()},
    ausgeben(){return JSON.stringify({art:"barber-website",stand:new Date().toISOString(),laden},null,1)},
    einlesen(txt){const o=JSON.parse(txt);if(o?.art!=="barber-website"||!o.laden)throw Error("falsche Datei");laden=Object.assign(leer(),o.laden);neuIndex();sichern("laden");melden()}
  };
})();

/* Speicher 2: Cloudflare Worker mit D1 (vorbereitet, siehe cloudflare/README.md).
   Wird erst benutzt, wenn der Worker läuft und eine Anmeldung davor sitzt. */
const CloudflareSpeicher=(url,schluessel="")=>{
  const ruf=(pfad,o={})=>fetch(url+pfad,{...o,headers:{"content-type":"application/json",...(schluessel?{authorization:"Bearer "+schluessel}:{})}}).then(r=>{if(!r.ok)throw Error("Server "+r.status);return r.status===204?null:r.json()});
  return{name:"cloudflare",
    async lesen(){const[e,t]=await Promise.all([ruf("/api/einstellungen"),ruf("/api/termine")]);return{laden:{...(e||{}),termine:t},demo:null}},
    sichern(bereich,stand){if(bereich!=="laden")return;const{termine,...rest}=stand;return ruf("/api/einstellungen",{method:"PUT",body:JSON.stringify(rest)})},
    termin(art,a){return ruf("/api/termine"+(art==="neu"?"":"/"+a.id),{method:{neu:"POST",aendern:"PATCH",weg:"DELETE"}[art],...(art==="weg"?{}:{body:JSON.stringify(a)})})}}};
