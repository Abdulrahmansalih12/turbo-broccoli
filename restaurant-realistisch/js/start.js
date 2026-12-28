/* Rahmen: Vollbild-Vorschau, Sprache, Adresse (#design-1 bis #design-8), Start */
const wide=()=>innerWidth>=1180;
function bar(){$("bar").innerHTML=`<button type="button" data-home aria-label="${t("Alle Designs","كل التصاميم")}">${AR(-1)} <span>${t("Alle Designs","كل التصاميم")}</span></button><div class="wex"><button type="button" class="ib" data-zu="-1" aria-label="${t("Voriges Design","التصميم السابق")}">${AR(-1)}</button><b>${S.m+1} ${M[S.m].n}</b><button type="button" class="ib" data-zu="1" aria-label="${t("Nächstes Design","التصميم الجاي")}">${AR(1)}</button></div><div class="seg" role="group" aria-label="${t("Paket","الباقة")}">${PLAN.map((p,i)=>`<button type="button" data-plan="${i}" ${pr(i===S.plan)}>${p}</button>`).join("")}</div><select class="planw" aria-label="${t("Paket","الباقة")}">${PLAN.map((p,i)=>`<option value="${i}" ${i===S.plan?"selected":""}>${p}</option>`).join("")}</select><div class="seg sd" role="group" aria-label="${t("Ansicht","العرض")}"><button type="button" data-side="k" ${pr(S.side==="k")}>${t("Gast","الضيف")}</button><button type="button" data-side="b" ${pr(S.side==="b")}>${t("Chef","المطعم")}</button><button type="button" id="both" data-side="x" ${pr(S.side==="x")}>${t("Beide","الاثنين")}</button></div><button type="button" class="pickb" data-pick>${t("Auswählen","اختيار")}</button>`}
function side(x){S.side=x;$("panes").className=x;$("kp").hidden=x==="b";$("bp").hidden=x==="k";if(!NUR)bar();if(x!=="b")K();else Szenen.weg();if(x!=="k"){tafel();if(S.hot)jump()}save()}
function planNeu(){if(S.demo){bar();if(S.side!=="b")K();tafel()}else schau();save()}
$("bar").addEventListener("click",e=>{const d=e.target.closest("button")?.dataset;if(!d)return;if("home"in d){location.hash="";return}if("pick"in d)return pickDlg();if(d.zu)return void(location.hash="design-"+((S.m+ +d.zu+8)%8+1));if(d.plan){S.plan=+d.plan;planNeu();toast(`${PLAN[S.plan]}: ${PRICE[S.plan]} € ${t("einmalig","مرة وحدة")}`)}if(d.side)side(d.side)});
$("bar").addEventListener("change",e=>{if(e.target.matches(".planw")){S.plan=+e.target.value;planNeu();toast(`${PLAN[S.plan]}: ${PRICE[S.plan]} € ${t("einmalig","مرة وحدة")}`)}});
/* 3D erst laden, wenn eine Kundenseite offen ist */
let l3=0;const lade3d=()=>{if(l3)return;l3=1;const ls=(u,f)=>{const x=document.createElement("script");x.src=u;x.onload=f;x.onerror=()=>document.documentElement.classList.add("no3");document.body.append(x)};ls("lib/three.min.js?v=20261228b",()=>ls("js/drei.js?v=20261228b",()=>{if(window.DREI&&S.demo&&S.side!=="b")K()}))};
/* Wechsel zwischen den Designs: das neue schiebt sich als Farbfläche herein */
const wechsel=f=>{if(calm||!document.startViewTransition)return f();document.startViewTransition(f)};
function show(){const h=location.hash.match(/^#design-([1-8])$/);
  if(h){const m=+h[1]-1,andr=m!==S.m,auf=!S.demo,los=()=>{if(andr||auf){neu=1;if(andr)(Object.assign(S.B,{more:1,step:0,alt:0,m:-1,ti:-1,d:"",eis:[]}),S.W=[],S.mb=null,S.kf="",Object.assign(S.D,{day:"",kat:0}),Daten.frisch())}S.m=m;S.demo=true;document.body.dataset.m=m;$("home").hidden=true;$("home").innerHTML="";$("demo").hidden=false;document.body.classList.add("demo");side(S.side==="x"&&!wide()?"k":S.side);lade3d()};document.title=`${shopName(m)} – Restaurant Websites`;(andr||auf)&&fertig&&!NUR?wechsel(los):los()}
  else{const raus=S.demo;S.demo=false;Szenen.weg();$("kp").innerHTML="";$("bp").innerHTML="";document.body.classList.remove("demo");$("demo").hidden=true;$("home").hidden=false;document.title="Restaurant Websites";homeP();if(raus)scrollTo({top:0,behavior:"instant"});save()}}
const root=()=>{document.documentElement.lang=S.lang;document.documentElement.dir=ar()?"rtl":"ltr"};
function setLang(){S.lang=ar()?"de":"ar";root();if(S.demo)side(S.side);else homeP();save()}
let fertig=false,tischN=0;
(async()=>{
  if(NUR)document.documentElement.classList.add("nur");
  await Daten.start();const ln=new URLSearchParams(location.search).get("laden");if(ln&&!NUR){Daten.setze(L=>L.marke.name=ln.trim().slice(0,26));history.replaceState(null,"",location.pathname+location.hash)}const ti=+new URLSearchParams(location.search).get("tisch");if(ti&&!NUR){tischN=ti;history.replaceState(null,"",location.pathname+location.hash)}const u=Daten.lies(Daten.K.ui);if(u&&typeof u==="object"){Object.assign(S,u,{demo:false,hot:"",B:{...newB(),...u.B},D:{...S.D,...u.D,q:""}});if(!(S.m>=0&&S.m<8))S.m=0;if(!(S.plan>=0&&S.plan<3))S.plan=EMPF}
  if(NUR){S.side="k";S.demo=true}ableiten();demoFuellen();root();
  let alt="";Daten.beiAenderung(()=>{ableiten();const L=Daten.laden,k=JSON.stringify([L.marke,L.aus,L.karte,L.tische,L.zeiten,L.feiertage,L.zu,L.demoAn,L.angebot,L.dauer]);if(k===alt)return;alt=k;if(S.demo){if(S.side!=="b")K();if(!dg.open)tafel()}else schau()});
  addEventListener("storage",e=>{if([Daten.K.laden,Daten.K.demo].includes(e.key))Daten.abgleichen()});
  addEventListener("hashchange",show);if(tischN){S.side="k";if(S.plan<1)S.plan=1}show();fertig=true;if(tischN&&S.demo)setTimeout(()=>{geh("karte");toast(t("Tisch ","طاولة ")+tischN)},400);
  document.fonts?.ready.then(()=>{passen();if(S.demo)Szenen.frisch()});
  let w=wide(),rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!S.demo)return;passen();if(w!==wide()){w=wide();if(!w&&S.side==="x")side("k")}},160)});
  setInterval(()=>{if(S.demo&&S.side!=="k"&&!dg.open&&["heute","plan","kueche"].includes(S.D.tab))tafel()},60000);
  if(NUR&&parent!==window)parent.postMessage({resto:1,bereit:1},"*")})();
new ResizeObserver(()=>{const p=$("kp");if(p.clientHeight){p.style.setProperty("--ph",p.clientHeight+"px");p.toggleAttribute("data-breit",p.clientWidth>=760&&p.clientWidth/p.clientHeight>=.8)}}).observe($("kp"));
