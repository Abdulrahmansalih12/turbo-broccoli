{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LS={g(k,d){try{const v=JSON.parse(localStorage.getItem('shat.'+k));return v??d}catch(e){return d}},s(k,v){try{v==null?localStorage.removeItem('shat.'+k):localStorage.setItem('shat.'+k,JSON.stringify(v))}catch(e){}}};
const SV=p=>`<svg viewBox="0 0 24 24"><path d="${p}"/></svg>`,I={undo:'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',hint:'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.3 1 2.5h6c0-1.200.3-1.800 1-2.500A6 6 0 0012 3z',flip:'M7 4v16M7 4L3 8M7 4l4 4M17 20V4M17 20l-4-4M17 20l4-4',flag:'M5 21V4M5 4h13l-3 4 3 4H5',draw:'M4 9h16M4 15h16',chat:'M4 5h16v11H9l-5 4z',neu:'M12 5v14M5 12h14',mic:'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM6 11a6 6 0 0012 0M12 17v4',moff:'M9 6a3 3 0 016 0v5M9 9v2a3 3 0 004 2.800M6 11a6 6 0 009 5.200M18 11v1M12 17v4M4 4l16 16'};
const FIG={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞'};
const LV=[{t:tx('مبتدئ'),x:tx('يغلط هواي، زين للبداية'),p:1,o:{depth:1,noise:120,slip:.22}},{t:tx('هاوي'),x:tx('يشوف الأكلات السهلة'),p:2,o:{depth:2,noise:45,ms:1500}},{t:tx('قوي'),x:tx('يعاقبك على كل غلطة'),p:4,o:{depth:4,ms:500}},{t:tx('أستاذ'),x:tx('يفكر ثانيتين ويحسب بعيد'),p:5,o:{ms:2000}}];
const TC=[[0,0,tx('بدون وكت')],[5,0,tx('5 دقايق')],[10,0,tx('10 دقايق')],[3,2,tx('3 + 2ث')]];
const WHY={mate:tx('كش مات'),stale:tx('بات: ماكو نقلة'),poor:tx('القطع ما تكفي للمات'),fifty:tx('50 نقلة بدون أكل'),three:tx('نفس الوضع تكرر 3 مرات'),resign:tx('انسحاب'),flag:tx('خلص الوكت'),agree:tx('اتفقتوا على التعادل')};
const VAL=[0,1,3,3,5,9,0];
if(LANG==='de'){document.documentElement.lang='de';document.documentElement.dir='ltr';document.title=tx('طاولة شطرنج');for(const [k,L] of [['LEARN',LEARN],['TRICKS',TRICKS]])L.forEach((l,i)=>{l.t=l.n;l.n='';l.s.forEach((s,j)=>{const d=LES_DE[k][i][j];s.x=d[0];if(d[1])s.h=d[1];if(d[2])s.says=d[2]})});
 const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const t=w.currentNode,k=t.data.trim();if(DE[k])t.data=DE[k]}for(const e of document.querySelectorAll('[aria-label]'))e.setAttribute('aria-label',tx(e.getAttribute('aria-label')))}
let cfg={tb:'qahwa',v3:true,snd:true,nm:'',col:0,tc:0,acol:1,...LS.g('cfg',{})},prog={L:{},T:{},Z:{},...LS.g('prog',{})};if(!TABLES[cfg.tb])cfg.tb='qahwa';
const save=()=>{LS.s('cfg',cfg);LS.s('prog',prog)};
const E=Chess(),B2=Board2D($('pb')),BL=Board2D($('lbd')),B3=Board3D();if(!B3)cfg.v3=false;
/* ---- sound ---- */
let ac=null;const snd=k=>{if(!cfg.snd)return;try{ac=ac||new (window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime,tone=(f,d,v,w='sine',at=0)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.setValueAtTime(f,t+at);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+at+d);o.connect(g).connect(ac.destination);o.start(t+at);o.stop(t+at+d)};
 if(k==='mv'){tone(210,.07,.35,'triangle');tone(95,.1,.4)}if(k==='cap'){tone(300,.05,.35,'square');tone(120,.14,.5,'triangle')}if(k==='chk'){tone(520,.12,.2,'triangle');tone(700,.16,.2,'triangle',.09)}if(k==='ok')[523,659,784].forEach((f,i)=>tone(f,.22,.18,'triangle',i*.09));if(k==='bad')tone(150,.22,.25,'sawtooth');if(k==='msg')tone(880,.1,.12)}catch(e){}};
/* ---- computer, in a worker when possible ---- */
let wk=null,wid=0;const wait=new Map();try{wk=new Worker('engine.js');wk.onmessage=e=>{const f=wait.get(e.data.id);wait.delete(e.data.id);f&&f(e.data.r)};wk.onerror=()=>{wk=null;for(const f of wait.values())f(null);wait.clear()}}catch(e){wk=null}
const think=async(fen,mv,opt)=>{let r=null;if(wk)r=await new Promise(ok=>{const id=++wid;wait.set(id,ok);wk.postMessage({id,fen,mv,opt})});if(!r){const c=Chess();c.load(fen);for(const u of mv)c.play(u);r=c.best({...opt,ms:Math.min(opt.ms||600,600)})}return r};
/* ---- table look ---- */
function theme(k){cfg.tb=k;const t=TABLES[k],s=document.documentElement.style;for(const [a,b] of Object.entries({bg:t.bg,card:t.card,ink:t.ink,mut:t.mut,acc:t.acc,ai:t.ai,L:t.L,D:t.D,F:t.F,W:t.W,B:t.B}))s.setProperty('--'+a,b);document.body.style.colorScheme=k==='rukham'?'light':'dark';document.querySelector('meta[name=theme-color]').content=t.bg;if(B3)B3.theme(t);save()}
/* ---- screens ---- */
let cur='home',pageK='';
function show(s){cur=s;for(const i of ['home','page','play','less'])$(i).hidden=i!==s;if(B3){if(s==='home'){B3.attach($('hb'),true);B3.set(HERO,true)}else if(s==='play'&&cfg.v3)B3.attach($('pb'));else B3.attach(null)}if(!B3)$('hb').hidden=true;B2.show(!(B3&&cfg.v3));scrollTo(0,0);if(s==='home')menu()}
const HERO={pc:{},flip:false};{E.load('r4rk1/1pp2ppp/p1nq1n2/3pp3/2B1P1b1/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 10');HERO.pc=E.pieces()}
const ar=n=>String(n);
function menu(){const c=(o,n)=>`${ar(Object.keys(o).length)}${tx(' من ')}${ar(n)}`;$('ml').textContent=c(prog.L,LEARN.length)+tx(' مرحلة');$('mt').textContent=c(prog.T,TRICKS.length)+tx(' تريك');$('mz').textContent=c(prog.Z,PUZ.length)+tx(' لغز');$('mb').textContent=TABLES[cfg.tb].t;
 const g=LS.g('game',null),n=LS.g('net',null);$('mres').hidden=!(n&&CAN_LINK||g&&g.mv.length&&!g.rs);$('mrest').textContent=n&&CAN_LINK?tx('طاولة ')+n.code:g?(g.mode==='ai'?tx('ضد ')+LV[g.lvl].t:tx('اثنين بجهاز'))+tx('، ')+ar(g.mv.length)+tx(' نقلة'):''}
const head=t=>`<div class="top"><button class="ic" data-go="home" aria-label="${tx('رجوع')}">${SV('M9 5l7 7-7 7')}</button><h2>${t}</h2></div>`;
const mini=(f,b)=>{const c=Chess();c.load(f);const p=c.pieces();let o='';for(let y=0;y<8;y++)for(let x=0;x<8;x++){const s='abcdefgh'[b?7-x:x]+(b?y+1:8-y);o+=`<i class="${(x+y)%2?'da':'li'}">${p[s]?icon(p[s]):''}</i>`}return `<div class="mb">${o}</div>`};
const seg=(k,o)=>`<div class="seg">${o.map(([v,t])=>`<button data-set="${k}" data-v="${v}" class="${cfg[k]==v?'on':''}" aria-pressed="${cfg[k]==v}">${t}</button>`).join('')}</div>`;
let NS=null;
const PAGES={
 ai:()=>head(tx('ضد الكمبيوتر'))+`<p class="lb">${tx('لونك')}</p>${seg('acol',[[1,tx('أبيض')],[-1,tx('أسود')],[0,tx('حظ')]])}<div class="lvl">${LV.map((l,i)=>`<button data-lvl="${i}">${icon(i%2?-l.p:l.p)}<div><b>${l.t}</b><span>${l.x}</span></div></button>`).join('')}</div>`,
 two:()=>head(tx('اثنين بجهاز'))+`<p class="note">${tx('حطوا الجهاز بيناتكم. الطاولة تدور لحالها على اللي عليه الدور.')}</p><p class="lb">${tx('الوكت')}</p>${seg('tc',TC.map((t,i)=>[i,t[2]]))}<p class="lb">${tx('تدوير الطاولة')}</p>${seg('rot',[[1,tx('تدور كل نقلة')],[0,tx('ثابتة')]])}<button class="btn p" data-a="start2" style="width:100%;margin-top:22px">${tx('ابدي')}</button>`,
 online:()=>head(tx('العب وية ربعك'))+(NS&&!NS.ready?waitView():`${CAN_LINK?'':`<p class="warn"><b>${tx('الأونلاين ما يشتغل من داخل Claude.')}</b>${tx(' هنا الصفحة ممنوعة تتصل بتلفونات ثانية. العب من ')}<a href="https://abdulrahmansalih12.github.io/turbo-broccoli/shatranj/" style="color:var(--acc);font-weight:700">${tx('الموقع نفسه')}</a>${tx(' وية ربعك، بالكود وبالصوت.')}</p>`}
 <label for="nm">${tx('اسمك')}</label><input type="text" id="nm" maxlength="16" autocomplete="off" value="${esc(cfg.nm)}" placeholder="${tx('شنو يشوفون ربعك؟')}"><div class="two"><section class="pan"><p class="lb" style="margin-top:22px"></p><h3>${tx('افتح طاولة جديدة')}</h3><p class="lb">${tx('لونك')}</p>${seg('col',[[1,tx('أبيض')],[-1,tx('أسود')],[0,tx('حظ')]])}<p class="lb">${tx('الوكت')}</p>${seg('tc',TC.map((t,i)=>[i,t[2]]))}<p class="lb">${tx('التلميح')}</p>${seg('oh',[[0,tx('ممنوع')],[1,tx('مسموح للاثنين')]])}<button class="btn p" data-a="mk" style="width:100%;margin-top:18px" ${CAN_LINK?'':'disabled'}>${tx('افتح الطاولة')}</button></section>
 <section class="pan"><p class="lb" style="margin-top:22px"></p><h3>${tx('عندك كود؟')}</h3><label for="jc">${tx('كود الطاولة')}</label><input type="text" id="jc" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="K7M4P" value="${esc(joinCode)}"><button class="btn p" data-a="jn" style="width:100%;margin-top:18px" ${CAN_LINK?'':'disabled'}>${tx('اكعد على الطاولة')}</button><p class="note" style="margin-top:12px">${tx('إذا الطاولة بيها اثنين، تدخل متفرج وتشوف اللعبة مباشر.')}</p></section></div>`),
 tables:()=>head(tx('الطاولات'))+`<div class="tabs">${Object.entries(TABLES).map(([k,t])=>`<button data-tb="${k}" class="${cfg.tb===k?'on':''}" style="background:${t.T};color:${t.ink}" aria-pressed="${cfg.tb===k}"><div class="sw" style="border-color:${t.F}">${[...Array(8)].map((_,i)=>`<i style="background:${(i+(i>>2))%2?t.D:t.L}"></i>`).join('')}</div><b>${t.t}</b><span>${t.x}</span></button>`).join('')}</div><p class="lb">${tx('الصوت')}</p>${seg('snd',[['true',tx('شغّال')],['false',tx('مطفي')]])}`,
 learn:()=>head(tx('تعلّم من الصفر'))+`<p class="note">${tx('كل مرحلة بيها شرح وتمرين على الطاولة. ابدي من الأولى إذا جديد.')}</p><div class="path">${LEARN.map((l,i)=>`<button data-les="L${i}" class="${prog.L[i]?'ok':''}">${icon([4,3,5,6,2,1,5,-6,-6,-6,6,1,3,4][i])}<b>${ar(i+1)}. ${l.t}</b><small>${l.n}</small></button>`).join('')}</div>`,
 tricks:()=>head(tx('تريكات وفخاخ'))+`<p class="note">${tx('حركات تاكل بيها قطع أو تخلّص اللعبة فجأة.')}</p><div class="path">${TRICKS.map((l,i)=>{const s=l.s.find(x=>x.f!==START)||l.s[0];return `<button data-les="T${i}" class="${prog.T[i]?'ok':''}">${mini(s.f,s.b)}<b>${l.t}</b><small>${l.n}</small></button>`}).join('')}</div>`,
 puz:()=>head(tx('ألغاز كش مات'))+`<p class="note">${tx('كل لغز إله حل واحد بس.')}</p>${[[1,tx('مات بنقلة وحدة')],[3,tx('مات بنقلتين')]].map(([n,t])=>`<p class="lb">${t}</p><div class="dots">${PUZ.map((p,i)=>p.d.length===n?`<button data-les="Z${i}" class="${prog.Z[i]?'ok':''}">${ar(i+1)}</button>`:'').join('')}</div>`).join('')}`};
if(cfg.rot==null)cfg.rot=1;if(cfg.oh==null)cfg.oh=0;
let joinCode='';
const page=k=>{pageK=k;$('page').innerHTML=PAGES[k]();show('page')};
const repage=()=>{if(cur==='page'){const n=$('nm'),j=$('jc');if(n)cfg.nm=n.value.trim();if(j)joinCode=j.value.toUpperCase();const y=scrollY;$('page').innerHTML=PAGES[pageK]();scrollTo(0,y)}};
/* ---- dialogs ---- */
let dlgEsc=null;const dlg=(h,esc)=>{dlgEsc=esc||null;$('ov').innerHTML=`<div class="dlg" role="dialog" aria-modal="true"><div>${h}</div></div>`;$('ov').querySelector('button,input')?.focus({preventScroll:true})},shut=()=>{$('ov').innerHTML='';dlgEsc=null};
let tt=0;const toast=(s,ms=2600)=>{document.querySelector('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=s;document.body.append(d);clearTimeout(tt);tt=setTimeout(()=>d.remove(),ms)};
const ask=(t,x,yes,f)=>{dlg(`<h2 style="font-size:22px">${t}</h2><p class="note">${x}</p><div class="acts"><button class="btn p" data-d="y">${yes}</button><button class="btn" data-d="n">${tx('لا')}</button></div>`,()=>{});dlgYes=f};let dlgYes=null;
const promo=c=>new Promise(ok=>{dlg(`<h2 style="font-size:22px">${tx('شتريد تسويه؟')}</h2><div class="prm">${[5,4,3,2].map(k=>`<button data-pr="${' pnbrq'[k]}" aria-label="${['','',tx('حصان'),tx('فيل'),tx('قلعة'),tx('ملكة')][k]}">${icon(k*c)}</button>`).join('')}</div>`,()=>ok(null));promo.ok=ok});

/* ================= game ================= */
let G=null,sel=null,hintA=null,peek=null,busy=0;
const newG=o=>({mode:'two',me:0,lvl:0,tc:[0,0],ck:[0,0],t0:Date.now(),mv:[],rs:null,no:1,...o});
function sync(){E.load(START);G.sn=[];G.cp={w:[],b:[]};for(const u of G.mv){const r=E.play(u);if(!r){G.mv=G.mv.slice(0,G.sn.length);break}G.sn.push(r.san);if(r.cap)(r.cap>0?G.cp.w:G.cp.b).push(r.cap)}sel=null;hintA=null;peek=null}
const store=()=>{if(G&&G.mode!=='net')LS.s('game',G.rs?null:{mode:G.mode,me:G.me,lvl:G.lvl,tc:G.tc,ck:G.ck,mv:G.mv,t0:G.t0,rs:null})};
function start(o){G=newG(o);if(!o.ck)G.ck=[G.tc[0]*6e4,G.tc[0]*6e4];sync();show('play');busy++;draw();store();aiTurn()}
const mine=()=>G&&!G.rs&&peek==null&&(G.me===0&&G.mode==='two'||G.me===E.turn())&&(G.mode!=='net'||NS&&NS.ready);
const flip=()=>G.fl!=null?G.fl:G.mode==='two'?(cfg.rot==1&&E.turn()<0):G.me===-1;
const left=i=>{let v=G.ck[i];if(G.tc[0]&&!G.rs&&G.mv.length>1&&(E.turn()>0?0:1)===i)v-=Date.now()-G.t0;return Math.max(0,v)};
const fmt=m=>{const s=m<1e4?Math.floor(m/100)/10:Math.ceil(m/1e3);return m<1e4?'0:0'+s.toFixed(1):Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const figs=s=>s.replace(/[KQRBN]/g,c=>FIG[c]+'\ufe0e');
function nameOf(c){if(G.mode==='ai')return c===G.me?tx('إنت'):tx('الكمبيوتر · ')+LV[G.lvl].t;if(G.mode==='two')return c>0?tx('الأبيض'):tx('الأسود');if(NS){if(G.me&&c===G.me)return cfg.nm||tx('إنت');const hc=NS.hc;return c===hc?NS.hn:NS.gn||'…'}return ''}
function bar(el,c){const t=E.turn()===c&&!G.rs,cap=(c>0?G.cp.b:G.cp.w).slice().sort((a,b)=>Math.abs(a)-Math.abs(b)),val=a=>a.reduce((x,p)=>x+VAL[Math.abs(p)],0);let pt=0;for(const p of Object.values(E.pieces()))pt+=Math.sign(p)*VAL[Math.abs(p)];pt*=c;const i=c>0?0:1;
 el.className='bar'+(t?' turn':'');el.innerHTML=`${G.mode==='net'&&c!==G.me?`<i class="dt ${NS&&alive(c)?'on':''}" title="${NS&&alive(c)?tx('متصل'):tx('مو متصل')}"></i>`:''}<div class="who"><div class="nm">${esc(nameOf(c))}</div></div>${G.mode==='net'&&CAN_VOICE?`<span class="vm" data-vc="${c}" role="img" hidden></span>`:''}<div class="cp">${cap.map(icon).join('')}${pt>0?`<em>+${pt}</em>`:''}</div>${G.tc[0]?`<div class="ck" id="ck${i}"></div>`:''}`}
function tick(){if(cur!=='play'||!G||!G.tc[0])return;for(const i of [0,1]){const e=$('ck'+i);if(!e)continue;const l=left(i);e.textContent=fmt(l);e.className='ck'+((E.turn()>0?0:1)===i&&!G.rs?l<2e4?' low':' on':'')}
 if(!G.rs&&G.mv.length>1){const c=E.turn(),i=c>0?0:1;if(left(i)<=0){if(G.mode!=='net'||G.me===c)over({r:-c,why:'flag'});else if(G.me===-c&&Date.now()-G.t0-G.ck[i]>6e3)over({r:-c,why:'flag'})}}}
setInterval(tick,100);
function draw(pop){if(!G||cur!=='play')return;const f=flip();let pcs=E.pieces(),last=G.mv.length?G.mv[G.mv.length-1]:null,cap=G.cp,chk=null;
 if(peek!=null){const c=Chess();cap={w:[],b:[]};for(let i=0;i<peek;i++){const r=c.play(G.mv[i]);if(r.cap)(r.cap>0?cap.w:cap.b).push(r.cap)}pcs=c.pieces();last=peek?G.mv[peek-1]:null}else if(E.status().chk)chk=E.king();
 const ms=mine()?E.moves():[],dots=sel?[...new Set(ms.filter(m=>m.startsWith(sel)).map(m=>m.slice(2,4)))]:[];
 const st={pc:pcs,flip:f,sel,dots,can:[...new Set(ms.map(m=>m.slice(0,2)))],last:last?[last.slice(0,2),last.slice(2,4)]:null,chk,ar:hintA?[hintA]:[],cap};
 if(B3&&cfg.v3)B3.set(st,pop);else B2.set(st);
 const low=f?-1:1;bar($('bo'),-low);bar($('bm'),low);$('bo').style.direction=$('bm').style.direction='';
 $('pt').textContent=G.mode==='net'?(NS?tx('طاولة ')+NS.code:''):G.rs?tx('خلصت'):G.thinking?tx('الكمبيوتر يفكر…'):E.status().chk?tx('كش!'):tx('الدور على ')+(E.turn()>0?tx('الأبيض'):tx('الأسود'));
 $('vb').textContent=cfg.v3?'2D':'3D';$('vb').setAttribute('aria-label',cfg.v3?tx('منظر مسطح'):tx('منظر ثلاثي الأبعاد'));$('vb').hidden=!B3;
 const at=peek==null?G.sn.length:peek;$('mv').innerHTML=G.sn.map((s,i)=>(i%2?'':`<span class="n">${i/2+1}.</span>`)+`<span data-ply="${i+1}" class="${i+1===at?'on':''}">${figs(s)}</span>`).join('')||`<span class="n">${tx('النقلات تطلع هنا')}</span>`;{const o=$('mv').querySelector('.on');if(o)$('mv').scrollLeft=o.offsetLeft-$('mv').clientWidth/2}
 const b=(a,i,t,d)=>`<button data-a="${a}" ${d?'disabled':''}>${SV(I[i])}${t}</button>`;
 $('tl').innerHTML=G.mode==='net'?(CAN_VOICE?micBtn():'')+(G.me&&NS&&NS.ht&&!G.rs?b('hint','hint',tx('تلميح'),!mine()):'')+(G.me?(G.rs?b('re','neu',tx('لعبة ثانية')):b('draw','draw',tx('تعادل'),G.mv.length<2)+b('resign','flag',tx('انسحب'),!NS||!NS.ready)):'')+b('chat','chat',tx('حجي'))+b('flip','flip',tx('اقلب')):b('undo','undo',tx('رجّع'),!G.mv.length||G.thinking)+(G.mode==='ai'?b('hint','hint',tx('تلميح'),!mine()):'')+b('flip','flip',tx('اقلب'))+b(G.rs?'again':'resign',G.rs?'neu':'flag',G.rs?tx('من جديد'):tx('انسحب'),!G.rs&&!G.mv.length);tick();voiceUi()}
async function tap(s){if(!G||peek!=null){if(peek!=null){peek=null;draw()}return}if(!mine())return;const ms=E.moves(),p=E.at(s);
 if(sel){const c=ms.filter(m=>m.startsWith(sel+s));if(c.length){let u=c[0];const no=G.mv.length;if(c.length>1){const q=await promo(E.turn());if(!q||G.mv.length!==no)return;u=u.slice(0,4)+q}move(u);return}}
 sel=p*E.turn()>0&&sel!==s?s:null;draw()}
B2.onTap=tap;if(B3)B3.onTap=tap;
function move(u,remote){const w=E.turn()>0?0:1,l=left(w),r=E.play(u);if(!r)return false;if(G.tc[0]&&!remote)G.ck[w]=G.mv.length>1?l+G.tc[1]*1e3:G.ck[w];G.t0=Date.now();G.mv.push(u);G.sn.push(r.san);if(r.cap)(r.cap>0?G.cp.w:G.cp.b).push(r.cap);sel=null;hintA=null;peek=null;G.dr=null;
 const st=E.status();snd(st.chk?'chk':r.cap?'cap':'mv');if(st.over)over(st,1);else draw();store();if(G.mode==='net'&&!remote)pub();aiTurn();return true}
function over(s,q){if(G.rs)return;G.rs={r:s.r,why:s.why};G.thinking=false;busy++;draw();store();if(G.mode==='net'&&!q)pub();const g=G;setTimeout(()=>{if(G===g&&G.rs)endDlg()},q?900:200)}
function endDlg(){const{r,why}=G.rs,win=G.me&&r===G.me,lose=G.me&&r===-G.me;snd(lose?'bad':'ok');const t=!r?tx('تعادل'):win?tx('فزت!'):lose?tx('خسرت'):r>0?tx('فاز الأبيض'):tx('فاز الأسود');
 dlg(`<h2>${t}</h2><p class="note">${WHY[why]||''}${lose&&G.mode==='ai'?tx('. رجّع كم نقلة وشوف وين غلطت.'):''}</p><div class="acts">${G.mode==='net'&&!G.me?'':`<button class="btn p" data-a="${G.mode==='net'?'re':'again'}">${G.mode==='net'?tx('لعبة ثانية'):tx('من جديد')}</button>`}<button class="btn" data-d="n">${tx('شوف الطاولة')}</button></div>`,()=>{})}
async function aiTurn(){if(!G||G.mode!=='ai'||G.rs||E.turn()===G.me)return;const k=++busy,g=G;G.thinking=true;draw();const t=Date.now(),r=await think(START,G.mv,LV[G.lvl].o);await new Promise(z=>setTimeout(z,Math.max(0,650-(Date.now()-t))));if(k!==busy||G!==g||!r)return;G.thinking=false;move(r.mv)}

/* ================= online ================= */
const AB='23456789ABCDEFGHJKMNPQRSTUVWXYZ',rid=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>AB[x%31]).join('');
const QK=[tx('عاشت إيدك!'),tx('شنو هالنقلة'),tx('يلا استعجل'),tx('دير بالك على الملكة'),tx('حظ بس'),tx('خوش لعبة')];
const alive=c=>NS&&Date.now()-(c===NS.hc?NS.seenH:NS.seenG)<9000;
const pid=c=>c===NS.hc?(NS.host?NS.id:NS.hid):NS.gid;
const micBtn=()=>{const on=NS&&NS.vo&&NS.vo.on;return `<button data-a="mic" id="micb" class="${on?'on':''}" aria-pressed="${!!on}">${SV(on?I.mic:I.moff)}${on?tx('المايك مفتوح'):tx('افتح المايك')}</button>`};
function voiceUi(){if(cur!=='play'||!NS||!NS.vo)return;for(const e of document.querySelectorAll('[data-vc]')){const k=pid(+e.dataset.vc),me=k===NS.id,s=me?{mic:NS.vo.on,link:true}:NS.vo.state(k),c='vm'+(s.mic?s.link?' on':' wait':'')+(s.loud?' loud':'');if(e.className!==c||!e.innerHTML){e.className=c;e.innerHTML=SV(s.mic?I.mic:I.moff);e.setAttribute('aria-label',s.mic?s.link?tx('المايك مفتوح'):tx('الصوت جاي يربط'):tx('المايك مسدود'))}e.hidden=!s.mic}}
setInterval(voiceUi,200);
function voiceChanged(){if(cur==='play'&&NS&&G&&G.mode==='net'){const b=$('micb');if(b)b.outerHTML=micBtn();voiceUi()}}
const waitView=()=>NS.host?`<p class="note" style="margin-top:10px">${tx('دز الكود لصديقك. أول ما يدخل تبدي اللعبة لحالها.')}</p><div class="code">${NS.code}</div><div class="acts"><button class="btn p" data-a="share">${tx('دز الرابط')}</button><button class="btn" data-a="copy">${tx('انسخ')}</button></div><p class="warn" id="ws" role="status">${netLine()}</p><button class="btn" data-a="leave" style="width:100%;margin-top:12px">${tx('سد الطاولة')}</button>`:`<div class="code">${NS.code}</div><p class="warn" id="ws" role="status">${netLine()}</p><button class="btn" data-a="leave" style="width:100%;margin-top:12px">${tx('اطلع')}</button>`;
const netLine=()=>!NS.net||!NS.net.online()?tx('جاي نتصل…'):NS.host?tx('الطاولة مفتوحة. ننتظر صديقك…'):Date.now()-NS.t>12e3?tx('ما لكينا الطاولة. تأكد من الكود، وخلّي صديقك فاتح الصفحة.'):tx('دخلنا. ندوّر على الطاولة…');
const link=()=>location.origin+location.pathname+'#'+(NS?NS.code:'');
const keep=()=>{if(NS)LS.s('net',{code:NS.code,host:NS.host,id:NS.id,hc:NS.hc,hn:NS.hn,gid:NS.gid,gn:NS.gn,tc:NS.tc,ht:NS.ht,at:Date.now(),g:G&&G.mode==='net'?{mv:G.mv,ck:G.ck,rs:G.rs,no:G.no,t0:G.t0,me:G.me}:null})};
function pub(){if(!NS||!NS.net)return;const g=G&&G.mode==='net'?G:null;if(!NS.host&&g&&!g.me){NS.net.send({id:NS.id,nm:cfg.nm,w:1,ch:NS.ch,vo:NS.vo?NS.vo.flag():null});return}keep();
 NS.net.send({id:NS.id,nm:cfg.nm,ch:NS.ch,vo:NS.vo?NS.vo.flag():null,...(NS.host?{h:1,set:{hc:NS.hc,gid:NS.gid,gn:NS.gn,tc:NS.tc,ht:NS.ht}}:{}),...(g?{no:g.no,mv:g.mv.join(' '),ck:g.ck,rs:g.rs,dr:g.dr??null,re:g.re||0}:{})})}
function netGame(me,old){NS.ready=true;const o=old||{};start({mode:'net',me,tc:NS.tc,no:o.no||1,mv:o.mv||[],ck:o.ck,rs:o.rs||null,t0:o.t0||Date.now()});shut()}
async function open(o){closeNet();G=G&&G.mode==='net'?null:G;NS={ready:false,seenH:0,seenG:0,t:Date.now(),hn:'',gn:'',gid:null,hc:1,tc:[0,0],ht:0,chs:{},...o};const me=NS;if(!NS.re){page('online')}
 try{const n=await NetOpen(NS.code,m=>NS===me&&hear(m),()=>{if(NS===me){line();pub()}});if(NS!==me){n.close();return}me.net=n;if(CAN_VOICE)me.vo=Voice({id:me.id,send:(to,v)=>n.send({id:me.id,to,v}),changed:voiceChanged,blocked:()=>{if(!navigator.userActivation||!navigator.userActivation.isActive)toast(tx('صديقك يحجي! المس الشاشة حتى تسمعه.'),9000)},failed:()=>toast(tx('الصوت ما كدر يربط بين الشبكتين. جربوا واي فاي بدل نت الموبايل.'))});pub();me.iv=setInterval(()=>{pub();line();if(cur==='play'&&G&&G.mode==='net')dotsUpd()},2500)}catch(e){toast(tx('ما كدرنا نتصل. شيّك الإنترنت وجرّب مرة ثانية.'));if(NS===me){NS=null;page('online')}}}
const line=()=>{const w=$('ws');if(w&&NS)w.textContent=netLine()};
function dotsUpd(){const f=flip()?-1:1;for(const [e,c] of [[$('bo'),-f],[$('bm'),f]]){const d=e.querySelector('.dt');if(d)d.classList.toggle('on',!!alive(c))}}
function closeNet(){if(NS){clearInterval(NS.iv);NS.vo&&NS.vo.stop();NS.net&&NS.net.close();NS=null}}
const okck=c=>Array.isArray(c)&&c.length===2&&c.every(x=>Number.isFinite(x)&&x>=0&&x<4e6);
function hear(m){if(typeof m.id!=='string'||m.id===NS.id||m.id.length>20)return;if(m.v){if(m.to===NS.id&&NS.vo)NS.vo.signal(m.id,m.v);return}if(NS.vo)NS.vo.seen(m.id,m.vo);const nm=String(m.nm||tx('صديقك')).slice(0,16),T=Date.now();let fromOpp=false;
 if(NS.host){if(m.h)return;if(!NS.gid||m.id!==NS.gid&&nm===NS.gn&&T-NS.seenG>15e3){NS.gid=m.id;NS.gn=nm;NS.seenG=T;if(!NS.ready){netGame(NS.hc);snd('ok');toast(nm+tx(' كعد على الطاولة'))}pub()}
  if(m.id===NS.gid){NS.seenG=T;NS.gn=nm;fromOpp=true}}
 else if(m.h){NS.seenH=T;NS.hid=m.id;const s=m.set||{},h0=NS.ht;NS.ht=s.ht===1?1:0;if(h0!==NS.ht&&NS.ready)draw();NS.hn=nm;NS.hc=s.hc===-1?-1:1;NS.gid=s.gid;NS.gn=String(s.gn||'').slice(0,16);if(Array.isArray(s.tc)&&TC.some(t=>t[0]===s.tc[0]&&t[1]===s.tc[1]))NS.tc=s.tc;if(!s.gid)return;
  const me=s.gid===NS.id?-NS.hc:0;if(!m.no)return;if(!NS.ready||!G||G.mode!=='net'||G.no!==m.no||G.me!==me){const same=G&&G.mode==='net'&&G.no===m.no&&G.me===me;netGame(me,same?G:{no:m.no,mv:[],ck:okck(m.ck)?m.ck:null});if(!me)toast(tx('الطاولة مليانة، إنت متفرج'))}
  fromOpp=true}
 else if(m.id===NS.gid){NS.seenG=T;fromOpp=!G||!G.me}
 if(m.ch&&m.ch.n&&NS.chs[m.id]!==m.ch.n){NS.chs[m.id]=m.ch.n;if(T-m.ch.n<2e4){toast(nm+': '+String(m.ch.t).slice(0,80));snd('msg')}}
 if(!fromOpp||!NS.ready||!G||G.mode!=='net'||m.no!==G.no||typeof m.mv!=='string')return;
 const a=m.mv?m.mv.split(' '):[];if(a.length>G.mv.length&&a.length<700&&G.mv.every((u,i)=>a[i]===u)){const many=a.length-G.mv.length>1;if(okck(m.ck))G.ck=m.ck;if(many){const ok=G.mv.slice();G.mv=a;sync();if(G.mv.length<a.length){G.mv=ok;sync()}else{G.t0=T;const s=E.status();if(s.over)over(s,1);else draw(true)}keep()}else{const x=a[a.length-1];move(x,true);keep()}}
 if(!G.rs&&m.rs&&a.length===G.mv.length){const r=m.rs.r,w=m.rs.why,snd1=NS.host||m.id===NS.gid?-NS.hc:NS.hc;
  if(!G.me||w==='resign'&&r===-snd1||w==='agree'&&G.dr===G.mv.length||w==='flag'&&(r===-snd1||left(G.me>0?0:1)<3000&&E.turn()===G.me))over({r:r===1||r===-1?r:0,why:WHY[w]?w:'agree'},1)}
 if(G.me&&!G.rs&&m.dr===G.mv.length&&G.dr!==m.dr&&G.dx!==m.dr){G.dx=m.dr;const g=G,n=G.mv.length;ask(tx('تعادل؟'),esc(nm)+tx(' يعرض عليك تعادل.'),tx('موافق'),()=>{if(G===g&&G.mv.length===n)over({r:0,why:'agree'})})}
 if(G.rs&&m.re===G.no&&!G.opRe){G.opRe=1;if(!G.re)toast(nm+tx(' يريد لعبة ثانية'))}
 if(NS.host&&G.rs&&G.re&&G.opRe){NS.hc=-NS.hc;netGame(NS.hc,{no:G.no+1});pub()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&NS)pub()});
function resumeNet(){const n=LS.g('net',null);if(!n||!CAN_LINK)return false;open({...n,g:null,re:1});NS.re=0;if(n.g){netGame(n.g.me,n.g)}else page('online');return true}

/* ================= lessons, tricks, puzzles ================= */
let Ls=null;const C=Chess();
function lesson(k,i){const d=k==='Z'?{t:tx('لغز ')+ar(i+1),s:[{...PUZ[i],do:PUZ[i].d,b:PUZ[i].f.includes(' b '),x:`${PUZ[i].f.includes(' b ')?tx('إنت الأسود'):tx('إنت الأبيض')}${tx('. كش مات ')}${PUZ[i].d.length>1?tx('بنقلتين'):tx('بنقلة وحدة')}.`,h:tx('دوّر أول شي على كل الكشات.')}]}:(k==='L'?LEARN:TRICKS)[i];Ls={k,i,d,j:0};show('less');step()}
function step(){const s=Ls.d.s[Ls.j];Object.assign(Ls,{s,n:0,sel:null,done:!s.do&&!s.stars,ar:s.ar||[],st:s.stars?[...s.stars]:[],last:null,tip:0,lock:false,r:(Ls.r||0)+1});C.load(s.f);say(s.x);if(s.pre){Ls.lock=true;const r=Ls.r;setTimeout(()=>{if(!Ls||Ls.r!==r)return;C.play(s.pre);snd('mv');Ls.last=s.pre;Ls.lock=false;ldraw()},1100)}ldraw()}
const say=(x,c='',b='')=>{$('ls').className='say '+c;$('ls').innerHTML=(b?`<b>${esc(b)}</b>`:'')+esc(x)};
function lmoves(){const s=Ls.s;if(Ls.done||Ls.lock)return[];if(s.stars){C.setTurn(1);const k=' PNBRQK'.indexOf(s.pc);return C.moves().filter(m=>C.at(m.slice(0,2))===k)}return C.moves()}
function ldraw(){const s=Ls.s,ms=lmoves(),st=C.status();$('lt').textContent=Ls.d.t;$('ln').textContent=Ls.d.n||'';$('lp').innerHTML=Ls.d.s.length>1?Ls.d.s.map((_,i)=>`<i class="${i<Ls.j||i===Ls.j&&Ls.done?'on':''}"></i>`).join(''):'';
 BL.set({pc:C.pieces(),flip:!!s.b,sel:Ls.sel,dots:Ls.sel?[...new Set(ms.filter(m=>m.startsWith(Ls.sel)).map(m=>m.slice(2,4)))]:[],stars:Ls.st,ar:Ls.ar,last:Ls.last?[Ls.last.slice(0,2),Ls.last.slice(2,4)]:null,chk:!s.stars&&st.chk?C.king():null});
 const end=Ls.j===Ls.d.s.length-1;$('la').innerHTML=Ls.done?`<button class="btn" data-a="lre">${tx('عيدها')}</button><button class="btn p" data-a="lnx">${end?(nextL()==null?tx('خلصت'):tx('التالي: ')+nextT()):tx('كمّل')}</button>`:`<button class="btn" data-a="lre">${tx('من الأول')}</button><button class="btn" data-a="lhint">${tx('تلميح')}</button>`}
const listOf=()=>Ls.k==='L'?LEARN:Ls.k==='T'?TRICKS:PUZ,nextL=()=>Ls.i+1<listOf().length?Ls.i+1:null,nextT=()=>Ls.k==='Z'?tx('لغز ')+ar(Ls.i+2):listOf()[Ls.i+1].t;
function ldone(){Ls.done=true;Ls.sel=null;snd('ok');const P=[tx('عاشت إيدك!'),tx('برافو!'),tx('صح عليك!'),tx('خوش نقلة!')];say(C.status().why==='mate'&&!Ls.s.stars?tx('كش مات.'):Ls.s.ok||tx('هاي هي.'),'ok',P[(Ls.i+Ls.j)%4]);if(Ls.j===Ls.d.s.length-1){prog[Ls.k][Ls.i]=1;save()}ldraw()}
BL.onTap=async s=>{if(!Ls)return;const ms=lmoves();if(Ls.sel){const c=ms.filter(m=>m.startsWith(Ls.sel+s));if(c.length){let u=c[0];if(c.length>1){const r=Ls.r,q=await promo(C.turn());if(!q||Ls.r!==r)return;u=u.slice(0,4)+q}lplay(u);return}}Ls.sel=ms.some(m=>m.startsWith(s))&&Ls.sel!==s?s:null;ldraw()};
function lplay(u){const s=Ls.s,r=C.play(u);Ls.sel=null;Ls.ar=[];
 if(s.stars){snd(r.cap?'cap':'mv');Ls.last=u;const i=Ls.st.indexOf(u.slice(2,4));if(i>=0){Ls.st.splice(i,1);snd('msg')}C.setTurn(1);if(!Ls.st.length)ldone();else{ldraw();if(!C.moves().some(m=>C.at(m.slice(0,2))===' PNBRQK'.indexOf(s.pc))){say(tx('علكت! جرّب من الأول.'),'bad');Ls.lock=true}}return}
 const st=C.status(),want=[].concat(s.do[Ls.n]),mate=st.why==='mate',lastN=Ls.n===s.do.length-1,ok=want.includes(u)||mate&&(s.mate||Ls.k==='Z'||lastN&&matey(s));
 if(!ok){snd('bad');Ls.last=u;Ls.lock=true;ldraw();say(st.why==='stale'?tx('هاي بات! ما عنده نقلة وما مضروب، يعني تعادل.'):tx('مو هاي. فكّر مرة ثانية.'),'bad');const k=Ls.r;setTimeout(()=>{if(!Ls||Ls.r!==k)return;C.undo();Ls.last=null;Ls.lock=false;Ls.tip++;if(Ls.tip>1)tip();ldraw()},900);return}
 snd(st.chk?'chk':r.cap?'cap':'mv');Ls.last=u;Ls.n++;Ls.tip=0;if(mate||Ls.n>=s.do.length){ldone();return}
 Ls.lock=true;ldraw();const k=Ls.r;setTimeout(()=>{if(!Ls||Ls.r!==k)return;const v=s.do[Ls.n],q=C.play(v);snd(C.status().chk?'chk':q.cap?'cap':'mv');Ls.last=v;Ls.n++;Ls.lock=false;if(Ls.n>=s.do.length)ldone();else{say((s.says&&s.says[Ls.n-1+0])||(s.says&&s.says[Ls.n])||tx('زين! كمّل.'));ldraw()}},750)}
const matey=s=>{const c=Chess();c.load(s.f);for(const m of s.do)c.play([].concat(m)[0]);return c.status().why==='mate'};
function tip(){const s=Ls.s;if(s.stars){const c=Object.entries(C.pieces()).find(p=>p[1]===' PNBRQK'.indexOf(s.pc));Ls.ar=[[c[0],Ls.st[0]]];say(s.x);return}const m=[].concat(s.do[Ls.n])[0];Ls.ar=[[m.slice(0,2),m.slice(2,4)]];say(s.h||s.x,'',tx('تلميح'))}

/* ================= clicks ================= */
const A={
 lang(){cfg.lang=LANG==='de'?'ar':'de';save();keep();location.reload()},
 exit(){if(G&&G.mode==='net'&&NS&&G.me&&!G.rs)ask(tx('تطلع من الطاولة؟'),tx('اللعبة تبقى محفوظة وتكدر ترجعلها من «كمّل لعبتك».'),tx('اطلع'),()=>{keep();closeNet();G=null;show('home')});else{if(NS){closeNet();if(!G||G.rs||!G.me)LS.s('net',null)}busy++;G=null;show('home')}},
 view(){cfg.v3=!cfg.v3;save();B2.show(!cfg.v3);B3.attach(cfg.v3?$('pb'):null);draw(true)},flip(){G.fl=!flip();draw()},
 undo(){busy++;G.thinking=false;const n=G.mode==='ai'?(E.turn()===G.me?2:1):1;G.rs=null;G.mv=G.mv.slice(0,Math.max(0,G.mv.length-n));G.t0=Date.now();sync();draw();store();aiTurn()},
 async hint(){if(!mine()||G.mode==='net'&&!NS.ht)return;const g=G,n=G.mv.length;toast(tx('خليني أشوف…'));const r=await think(START,G.mv,{ms:900});if(G===g&&G.mv.length===n&&r){document.querySelector('.toast')?.remove();hintA=[r.mv.slice(0,2),r.mv.slice(2,4)];draw()}},
 resign(){ask(tx('تنسحب؟'),tx('تنحسب خسارة.'),tx('انسحب'),()=>{if(G&&!G.rs)over({r:-(G.me||E.turn()),why:'resign'})})},
 again(){shut();start({mode:G.mode,me:G.mode==='ai'&&cfg.acol==0?(Math.random()<.5?1:-1):G.me,lvl:G.lvl,tc:G.tc})},
 start2(){start({mode:'two',me:0,tc:TC[cfg.tc].slice(0,2)})},
 draw(){G.dr=G.mv.length;toast(tx('دزينا عرض التعادل'));pub()},
 re(){shut();if(!G||!G.rs)return;G.re=G.no;toast(tx('ننتظر موافقة صديقك…'));if(NS.host&&G.opRe){NS.hc=-NS.hc;netGame(NS.hc,{no:G.no+1})}pub()},
 async mic(){if(!NS||!NS.vo)return;try{await NS.vo.toggle();toast(NS.vo.on?tx('المايك مفتوح، يسمعوك هسه'):tx('المايك انسد'));pub()}catch(e){toast(e&&e.name==='NotAllowedError'?tx('المتصفح مانع المايك. اسمحله من إعدادات الصفحة.'):tx('ما لكينا مايك شغّال'))}},
 hush(){NS.vo.hush(!NS.vo.deaf);shut();toast(NS.vo.deaf?tx('سكّتنا صوتهم عندك'):tx('رجع صوتهم'))},
 chat(){dlg(`<h2 style="font-size:22px">${tx('شتكول؟')}</h2><div class="qk">${QK.map(q=>`<button class="btn" data-q="${q}">${q}</button>`).join('')}</div><form id="cf" class="acts"><input type="text" id="ci" maxlength="80" aria-label="${tx('رسالة')}" placeholder="${tx('اكتب…')}" autocomplete="off"><button class="btn p" style="flex:none">${tx('دز')}</button></form>${NS&&NS.vo?`<button class="btn" data-a="hush">${NS.vo.deaf?tx('رجّع صوتهم'):tx('سكّت صوتهم عندي')}</button>`:''}`,()=>{})},
 mk(){cfg.nm=$('nm').value.trim();save();if(!cfg.nm){toast(tx('اكتب اسمك أول'));$('nm').focus();return}const id=rid(10);LS.s('net',null);open({host:true,code:rid(5),id,hc:cfg.col==0?(Math.random()<.5?1:-1):+cfg.col,hn:cfg.nm,tc:TC[cfg.tc].slice(0,2),ht:cfg.oh==1?1:0})},
 jn(){cfg.nm=$('nm').value.trim();const c=$('jc').value.trim().toUpperCase();joinCode=c;save();if(!cfg.nm){toast(tx('اكتب اسمك أول'));$('nm').focus();return}if(!/^[2-9A-Z]{5}$/.test(c)){toast(tx('الكود خمس حروف وأرقام'));$('jc').focus();return}const n=LS.g('net',null);if(n&&n.code===c){resumeNet();return}open({host:false,code:c,id:rid(10)})},
 async share(){const t=tx('تعال نلعب شطرنج! الكود: ')+NS.code;try{if(navigator.share){await navigator.share({text:t,url:link()});return}}catch(e){if(e.name==='AbortError')return}A.copy()},
 async copy(){try{await navigator.clipboard.writeText(tx('تعال نلعب شطرنج! الكود: ')+NS.code+'\n'+link());toast(tx('انتسخ. الزكه لصديقك'))}catch(e){toast(tx('الكود: ')+NS.code)}},
 leave(){closeNet();LS.s('net',null);page('online')},
 lexit(){const k=Ls.k;Ls=null;page(k==='L'?'learn':k==='T'?'tricks':'puz')},lre(){step()},lhint(){tip();ldraw()},
 lnx(){if(Ls.j<Ls.d.s.length-1){Ls.j++;step()}else{const n=nextL();n==null?A.lexit():lesson(Ls.k,n)}}};
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-ply]');if(!b){if(e.target.classList?.contains('dlg')&&dlgEsc){const f=dlgEsc;shut();f()}return}const d=b.dataset;
 if(d.pr){const f=promo.ok;shut();f(d.pr);return}if(d.d){const y=dlgYes;dlgYes=null;shut();if(d.d==='y'&&y)y();return}
 if(d.q){talk(d.q);return}if(d.ply){const n=+d.ply;peek=n===G.mv.length?null:n;sel=null;draw();return}
 if(d.go){if(d.go==='home'){if(NS&&!NS.ready){closeNet();LS.s('net',null)}show('home')}else if(d.go==='resume'){if(!resumeNet()){const g=LS.g('game',null);if(g)start({...g,t0:Date.now()})}}else page(d.go);return}
 if(d.set){cfg[d.set]=d.v==='true'?true:d.v==='false'?false:+d.v;repage();save();return}if(d.tb){theme(d.tb);repage();return}
 if(d.lvl){start({mode:'ai',lvl:+d.lvl,me:cfg.acol==0?(Math.random()<.5?1:-1):cfg.acol});return}if(d.les){lesson(d.les[0],+d.les.slice(1));return}
 if(d.a&&A[d.a])A[d.a]()});
const talk=t=>{shut();if(!NS)return;NS.ch={n:Date.now(),t};toast(tx('إنت: ')+t);pub()};
document.addEventListener('submit',e=>{e.preventDefault();const t=$('ci')?.value.trim();if(t)talk(t)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dlgEsc){const f=dlgEsc;shut();f()}if(cur==='play'&&G&&!$('ov').innerHTML&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){const n=(peek==null?G.mv.length:peek)+(e.key==='ArrowLeft'?-1:1);if(n>=0&&n<=G.mv.length){peek=n===G.mv.length?null:n;draw()}}});
addEventListener('beforeunload',()=>{keep()});
theme(cfg.tb);{const b=$('lg');b.textContent=LANG==='de'?'العربية':'Deutsch';b.lang=LANG==='de'?'ar':'de'}
const hashGo=()=>{const h=location.hash.slice(1).toUpperCase();if(CAN_LINK&&/^[2-9A-Z]{5}$/.test(h)){if(NS&&NS.code===h)return true;try{history.replaceState(null,'',location.pathname)}catch(e){}joinCode=h;const n=LS.g('net',null);if(n&&n.code===h)return resumeNet();page('online');if(cfg.nm)A.jn();return true}return false};
addEventListener('hashchange',hashGo);
if(!hashGo()){const n=LS.g('net',null);if(!(n&&Date.now()-(n.at||0)<36e5&&resumeNet()))show('home')}
window.__sh={get G(){return G},get NS(){return NS},E,B2,B3,BL,C,get Ls(){return Ls},tap,lesson};
}
