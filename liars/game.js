// Rules, turns, online table and interface. The 3D scene lives in scene.js.
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),R=Math.random,
// every deal, every bullet place and every special card comes from the browser's cryptographic random source, without bias
ri=n=>{const g=globalThis.crypto;if(!g?.getRandomValues)return Math.floor(R()*n);const u=new Uint32Array(1),m=4294967296-4294967296%n;do g.getRandomValues(u);while(u[0]>=m);return u[0]%n},shuf=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},S3=window.Stage;
const ls={get(k){try{return JSON.parse(localStorage.getItem('kb_'+k))}catch{return null}},set(k,v){try{localStorage.setItem('kb_'+k,JSON.stringify(v))}catch{}}};
// words come from lang.js. The objects below are only filled there, so a change of language reaches every place at once
let W=window.I18N[window.LNG]||window.I18N.ar;const T=k=>W[k];
const CH=[],ORD=[4,1,0,5,7],fitC=c=>ORD.includes(c|0)?c|0:ORD[Math.abs(c|0)%5],nxt=c=>ORD[(ORD.indexOf(c)+1)%5];
const port=i=>S3.portrait(i)?`<img src="${S3.portrait(i)}" alt="">`:`<span class="nop">${CH[i][0]}</span>`;

/* ---------- cards ---------- */
const K={A:'A',K:'K',Q:'Q',7:'7',J:'J'},SY={A:'A',K:'K',Q:'Q',7:'7',J:'★'},CO={A:'#1a1012',K:'#7c1622',Q:'#4e1f66',7:'#b3261c',J:'#0d544b'};
const dia=(x,y,s=8)=>`<path d="M${x} ${y-s*1.35}q${s*.3} ${s*.75} ${s} ${s*1.35}q-${s*.7} ${s*.6}-${s} ${s*1.35}q-${s*.3}-${s*.75}-${s}-${s*1.35}q${s*.7}-${s*.6} ${s}-${s*1.35}z"/>`;
const GO='#b98a35',ser='font-family="Georgia,\'Noto Serif\',\'Times New Roman\',serif" font-weight="700"';
const frame=c=>`<rect x="9" y="9" width="82" height="122" rx="3" fill="none" stroke="${c}" stroke-width="1.1"/><rect x="11.5" y="11.5" width="77" height="117" rx="2" fill="none" stroke="${GO}" stroke-width=".7"/>`+[[14,14,1,1],[86,14,-1,1],[14,126,1,-1],[86,126,-1,-1]].map(([x,y,a,b])=>`<path transform="translate(${x} ${y}) scale(${a} ${b})" d="M0 0h13q-9 2-11 11zM4 4q8 0 9 8-8-1-9-8z" fill="${c}"/>`).join('');
const crown=(y,c,q)=>`<g transform="translate(50 ${y})"><path d="${q?'M-24 0q-3-14-7-19 9 4 13 9 2-9 6-14 5 6 6 12 2-12 6-17 4 5 6 17 1-6 6-12 4 5 6 14 4-5 13-9-4 5-7 19z':'M-24 0l-5-25 14 13 6-21 9 17 9-17 6 21 14-13-5 25z'}" fill="${GO}"/><path d="M-24 2h48v7h-48z" fill="${c}"/><g fill="${c}">${(q?[-31,-12,0,12,31]:[-29,-9,9,29]).map((x,i)=>`<circle cx="${x}" cy="${q?[-20,-26,-31,-26,-20][i]:[-27,-35,-35,-27][i]}" r="2.9"/>`).join('')}</g><g fill="#fff8ec"><circle cx="-15" cy="5.5" r="1.7"/><circle cx="0" cy="5.5" r="2.1"/><circle cx="15" cy="5.5" r="1.7"/></g></g>`;
const laurel=c=>`<g fill="none" stroke="${c}" stroke-width="1.3">`+[-1,1].map(s=>`<path d="M50 117q${s*22}-2 ${s*27}-26"/>`+[0,1,2,3].map(i=>`<ellipse cx="${50+s*(9+i*6)}" cy="${115-i*i*1.9-i*1.2}" rx="5" ry="2" fill="${c}" stroke="none" transform="rotate(${-s*(20+i*18)} ${50+s*(9+i*6)} ${115-i*i*1.9-i*1.2})"/>`).join('')).join('')+'</g>';
const art={
A:frame('#1a1012')+'<path d="M50 24q31 30 31 53a17 17 0 0 1-27.500 13.500q1 14 9.500 22H37q8.500-8 9.500-22A17 17 0 0 1 19 77q0-23 31-53z" fill="#1a1012"/><path d="M50 37q19 20 19 36a9 9 0 0 1-16 5.500L50 74l-3 4.500A9 9 0 0 1 31 73q0-16 19-36z" fill="none" stroke="#b98a35" stroke-width="1.4"/><circle cx="50" cy="60" r="5.500" fill="#b98a35"/><circle cx="50" cy="60" r="2.600" fill="#1a1012"/>',
K:frame('#7c1622')+crown(50,'#7c1622')+`<text x="50" y="107" text-anchor="middle" ${ser} font-size="56" fill="#7c1622">K</text>`+laurel(GO),
Q:frame('#4e1f66')+crown(50,'#4e1f66',1)+`<text x="50" y="105" text-anchor="middle" ${ser} font-size="52" fill="#4e1f66">Q</text>`+laurel(GO),
7:frame('#b3261c')+`<g fill="#b3261c">${dia(32,34,9)+dia(68,34,9)+dia(50,52,9)+dia(32,70,9)+dia(68,70,9)+dia(32,106,9)+dia(68,106,9)}</g>`,
J:frame('#0d544b')+'<path d="M20 74Q8 40 33 40q11 6 17-20 6 26 17 20 25 0 13 34z" fill="#0d544b"/><path d="M50 20q6 26 17 20 25 0 13 34H50z" fill="#7c1622"/><path d="M50 74V26M33 42q-4 14 3 32M67 42q4 14-3 32" stroke="#b98a35" stroke-width="1.2" fill="none"/><path d="M18 73h64l-6 10-10-7-8 9-8-9-8 9-8-9-10 7z" fill="#b98a35"/><g fill="#b98a35"><circle cx="17" cy="49" r="4"/><circle cx="50" cy="18" r="4"/><circle cx="83" cy="49" r="4"/></g><path d="M50 92l3.600 8.200 8.900.9-6.700 5.900 1.900 8.700-7.700-4.500-7.700 4.500 1.900-8.700-6.700-5.900 8.900-.9z" fill="#0d544b"/>'};
const cface=k=>`<svg viewBox="0 0 100 140" role="img" aria-label="${K[k]}">${art[k]}</svg>`;
const cback='<svg viewBox="0 0 100 140" aria-hidden="true"><path d="M0 0h100v140H0z" fill="#efe3cb"/><path d="M6 6h88v128H6z" fill="#7c1622"/><path d="M10 10h80v120H10z" fill="none" stroke="#efe3cb"/><circle cx="50" cy="70" r="22" fill="#efe3cb"/><circle cx="50" cy="70" r="19" fill="#7c1622"/></svg>';

const paint=()=>{for(const k in K){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=300;c.height=420;const g=c.getContext('2d');g.beginPath();const q=26;g.moveTo(q,0);g.arcTo(300,0,300,420,q);g.arcTo(300,420,0,420,q);g.arcTo(0,420,0,0,q);g.arcTo(0,0,300,0,q);g.closePath();const p=g.createRadialGradient(150,190,60,150,210,280);p.addColorStop(0,'#f6ecd6');p.addColorStop(1,'#e2d2b0');g.fillStyle=p;g.fill();g.save();g.clip();for(let i=0;i<1400;i++){g.fillStyle=`rgba(${R()<.5?'120,90,50':'255,250,235'},.06)`;g.fillRect(R()*300,R()*420,2+R()*5,1)}g.restore();g.lineWidth=4;g.strokeStyle='#bfa983';g.stroke();
 g.drawImage(im,14,42,272,381);g.fillStyle='#efe2c6';g.fillRect(212,6,76,84);g.fillStyle=CO[k];g.font='700 78px Georgia,"Noto Serif","Times New Roman",serif';g.textBaseline='alphabetic';g.direction='ltr';g.textAlign='center';g.fillText(SY[k],249,74);S3.face(k,c)};
 im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="672" viewBox="0 0 100 140">${art[k]}</svg>`)}};
paint();document.fonts?.load('84px Lalezar').then(paint).catch(()=>{});

/* ---------- sound ---------- */
let ac,out,mute=!!ls.get('mute');
// Layered, physical-sounding effects: filtered noise, pitch-dropping body, and a room reverb tail.
function rig(c){const m=c.createDynamicsCompressor();m.threshold.value=-10;m.ratio.value=6;m.attack.value=.001;m.release.value=.18;const v=c.createGain();v.gain.value=.8;m.connect(v);v.connect(c.destination);
 const n=Math.floor(c.sampleRate*1.9),ir=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let y=0;for(let i=0;i<n;i++){const t=i/n;y+=((R()*2-1)-y)*(.55-.48*t);d[i]=y*Math.exp(-6.2*t)*(i<c.sampleRate*.012?0:1)}for(const e of[.017,.029,.043,.061])d[Math.floor(c.sampleRate*(e+k*.003))]+=.7}
 const rv=c.createConvolver();rv.buffer=ir;rv.connect(m);return{m,rv}}
function play(c,o,k,t){
 const send=(g,w)=>{g.connect(o.m);if(w){const x=c.createGain();x.gain.value=w;g.connect(x);x.connect(o.rv)}};
 const noise=(at,d,v,type,f0,f1,q=.7,w=0,shape)=>{const n=Math.max(1,Math.floor(c.sampleRate*d)),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=R()*2-1;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t+at);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1||f0),t+at+d);g.gain.setValueAtTime(shape?.001:v,t+at);if(shape)g.gain.linearRampToValueAtTime(v,t+at+d*.4);g.gain.exponentialRampToValueAtTime(.0008,t+at+d);s.connect(f);f.connect(g);send(g,w);s.start(t+at)};
 const tone=(at,d,v,f0,f1,w=0,type='sine')=>{const s=c.createOscillator(),g=c.createGain();s.type=type;s.frequency.setValueAtTime(f0,t+at);s.frequency.exponentialRampToValueAtTime(f1,t+at+d);g.gain.setValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+at+d);s.connect(g);send(g,w);s.start(t+at);s.stop(t+at+d)};
 const tick=(at,v,f)=>{noise(at,.018,v*3.2,'bandpass',f,f*.8,2,.3);tone(at,.03,v*.3,f*.9,f*.7,.1);noise(at,.035,v*.5,'lowpass',700,200,.7,.1)};
 ({bang(){noise(0,.03,2.6,'highpass',1800,1200,.6,.5);noise(0,.16,2.6,'lowpass',9000,900,.5,1.1);noise(.008,.55,1.5,'lowpass',2200,120,.6,1);tone(0,.34,2.4,165,36,.5);tone(0,.09,1.1,420,70,.4,'triangle');noise(.09,1.3,.22,'lowpass',900,90,.5,.9)},
 cock(){tick(0,.8,2300);tick(.075,.45,3300);tick(.13,1.1,1700);tone(.13,.05,.25,210,120,.1)},
 spin(){let a=0;for(let i=0;i<15;i++){a+=.026+i*i*.00042;tick(a,.55-.02*i,2500+R()*500)}},
 click(){tick(0,4.5,2600);tone(0,.05,1.2,240,110,.2);tick(.045,.3,3800)},
 beat(){tone(0,.16,1.1,72,40);noise(0,.06,.18,'lowpass',160,60)},
 card(){noise(0,.075,.35,'bandpass',3800,1700,.8,.06,1);noise(.06,.03,.3,'lowpass',900,300,.7,.05)},
 call(){tone(0,.22,1.5,125,46,.4);noise(0,.09,1,'lowpass',1500,250,.7,.5);for(const[a,f]of[[.05,2900],[.09,3700],[.15,3100]])tone(a,.12,.06,f,f*.98,.5)},
 throw(){noise(0,.26,.3,'bandpass',500,1700,1.2,.05,1)},
 shoe(){noise(0,.045,1.5,'lowpass',2600,500,.7,.3);tone(0,.11,1,190,70,.2);noise(.01,.02,.6,'highpass',2500,2000,.7,.2)},
 tomato(){noise(0,.17,1.1,'lowpass',1300,220,2,.15);tone(0,.1,.6,150,60);noise(.05,.16,.35,'bandpass',900,380,3,.1)},
 bottle(){noise(0,.05,1.3,'highpass',2500,3500,.7,.4);tone(0,.07,.5,260,120,.2);for(let i=0;i<11;i++){const f=2400+R()*5200;tone(i*.022+R()*.03,.08+R()*.2,.13*(1-i/14),f,f*.985,.5)}noise(.08,.4,.22,'highpass',4500,6000,.7,.4)},
 win(){for(const a of[0,.16,.38])for(const[f,v]of[[1870,.2],[3120,.13],[4890,.07]]){tone(a,.75,v,f*(1+a*.06),f*(1+a*.06)*.997,.5)}tone(.0,.12,.4,140,70,.2)}}[k]||(()=>{}))()}
// The gun is a real recording: S&W 642 .38 Special from The Free Firearm Sound Library (CC0), mixed for a small room.
const seq=(n,k)=>Array.from({length:k},(_,i)=>n+(i+1)),REC={bang:seq('shot',3),cock:['cock'],click:['dry'],place:seq('place',4),slide:seq('slide',3),flip:['slide1','place2'],fan:['fan'],shuffle:['shuffle'],ooh:['ooh'],laugh:seq('laugh',2),ow:seq('ow',4),fall:['fall'],scrape:['scrape']},VOL={place:.55,slide:.3,flip:.6,fan:.4,shuffle:.35,ooh:.5,laugh:.45,ow:.75,scrape:.45},raw={},buf={};
for(const f of new Set(Object.values(REC).flat()))raw[f]=fetch('snd/'+f+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
// a silent room: nothing plays by itself, only soft music that one button turns off; it drops away while a gun is raised or somebody talks
let quiet=ls.get('quiet')??false;const bed={};
const loop=k=>{if(!buf[k]||bed[k])return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[k];s.loop=true;g.gain.value=0;s.connect(g);g.connect(ac.destination);s.start();bed[k]=g;mixBed()};
const mixBed=()=>{if(!ac)return;const tense=V&&(V.ph=='shoot'||V.ph=='shot'),set=(k,v)=>bed[k]?.gain.setTargetAtTime(mute?0:v,ac.currentTime,.5);set('music',quiet?0:tense?.06:voiceT>Date.now()?.08:.2)};
const wake=()=>{if(ac)return;try{ac=new (window.AudioContext||webkitAudioContext)();out=rig(ac);for(const f in raw)raw[f].then(b=>b&&ac.decodeAudioData(b)).then(b=>{if(b)buf[f]=b}).catch(()=>{});music()}catch{}};
// the tune is loaded only by someone who wants to hear it
let tune=null;const music=()=>{if(quiet||!ac)return;if(buf.music)return loop('music');tune??=fetch('snd/music.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{buf.music=b;loop('music')}).catch(()=>{tune=null})};
addEventListener('pointerdown',()=>{wake();ac?.resume?.()},true);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?!mic&&ac.suspend():ac.resume()});
const snd=(k,rate)=>{if(mute||document.hidden)return;try{wake();ac.resume();const l=(REC[k]||[]).filter(f=>buf[f]);if(l.length){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[l[ri(l.length)]];s.playbackRate.value=rate||(k=='bang'||k=='place'||k=='slide'||k=='flip'?.94+R()*.1:1);g.gain.value=VOL[k]??1;s.connect(g);g.connect(ac.destination);s.start()}else play(ac,out,k,ac.currentTime+.005)}catch{}};
S3.onSound=k=>{if(k=='slam')snd('call');else if(k=='glass')snd('bottle');else if(k=='laugh')snd(V?.rev?.lie?'ooh':'laugh');else snd(k)};
window.__buf=buf;
window.__snd={rig,play};
// a heart that speeds up for as long as the gun is raised
let bt=0;setTimeout(function beat(){let w=300;if(V&&V.ph=='shoot'){if(!bt)bt=Date.now();if(!document.hidden){snd('beat');setTimeout(()=>snd('beat'),170)}w=Math.max(520,1000-(Date.now()-bt)*.075)}else bt=0;setTimeout(beat,w)},900);

/* ---------- rules engine ---------- */
const HAND=7,TRIES=6,MODES=['','',''],PLACES=['bar','prison','dark','ship','tent','grave','garage'];
// special cards. aim: needs a player; hit: also when I am the one who got caught
const SP={eye:{aim:1},shield:{hit:1},mirror:{hit:2},swap:{},thief:{aim:1},skip:{},spin:{hit:1},bullet:{aim:1}},SK=Object.keys(SP);
// in the wild mode the trouble-making cards come more often than the protecting ones, so games stay short
const BAG=['eye','eye','swap','swap','thief','thief','skip','shield','mirror','mirror','spin','bullet','bullet','bullet','bullet'];
const EV={dark:'',fast:'',two:''};
const alive=G=>G.P.filter(p=>p.alive),has=p=>p.alive&&p.hand.length>0,ok=(c,r)=>c==r||c=='J';
const next=(G,i,f)=>{for(let k=1;k<=4;k++){const j=(i+k)%4;if(f(G.P[j]))return j}return i};
const forced=G=>!!G.last&&G.P.filter(has).length==1,sort=h=>h.sort((a,b)=>'AKQ7J'.indexOf(a)-'AKQ7J'.indexOf(b)),least=(G,p)=>G.ev=='two'?Math.min(2,p.hand.length):1;
// a fresh gun: one bullet in one of six chambers. bs holds every loaded chamber, b the first of them that will come up
const load=p=>{p.bs=[ri(TRIES)];p.b=p.bs[0];p.n=0};
// each round has exactly two jokers in play; with four players two of the other ranks get a seventh card
function deal(G,s){const n=HAND*alive(G).length-2,d=shuf([...shuf([...'AAAAAAKKKKKKQQQQQQ777777']),...shuf([...'AKQ7']).slice(0,2)].slice(0,n).concat('J','J'));
 G.P.forEach(p=>{p.hand=p.alive?sort(d.splice(0,HAND)):[];p.k=null});G.rank='AKQ7'[ri(4)];G.last=null;G.rev=null;G.shot=null;G.pile=0;G.rd++;G.ph='play';G.u=false;G.turn=G.P[s].alive?s:next(G,s,p=>p.alive);
 G.ev=null;if(G.m==2){if(G.rd>1&&ri(100)<55){const o=Object.keys(EV).filter(e=>e!=G.le);G.ev=G.le=o[ri(o.length)]}for(const p of G.P)if(p.alive&&p.s.length<3)p.s.push(BAG[ri(BAG.length)])}}
function mk(ps,m=0,pl='bar'){const G={ver:3,m,pl,fn:0,P:ps.map(p=>{const q={...p,alive:true,hand:[],s:m==1?shuf(SK.filter(k=>k!='bullet')).slice(0,2):[],g:false};load(q);return q}),rd:0,v:1};deal(G,ri(4));return G}
// can player i use special card s now? In his turn (one per turn), or, for some, while he is the one about to be shot
const caught=(G,i)=>(G.ph=='reveal'||G.ph=='shoot')&&G.rev.loser==i;
function usable(G,i,s){const p=G.P[i],c=SP[s];if(!G.m||!c||!p.alive)return false;const turn=G.ph=='play'&&G.turn==i&&!G.u,hit=caught(G,i);if(c.hit==2?!hit:!(turn||c.hit&&hit))return false;return s=='shield'?!p.g:s=='spin'?p.n>0||(p.x??p.bs.length)>1:s=='skip'?!forced(G)&&next(G,i,has)!=i:true}
const target_=(G,i,s,t)=>{const q=G.P[t];return Number.isInteger(t)&&t!=i&&!!q?.alive&&(s=='bullet'?TRIES-q.n>(q.x??q.bs.filter(c=>c>=q.n).length):q.hand.length>0)};
function special(G,i,a){const p=G.P[i],s=a.s,x=p.s.indexOf(s);if(x<0||!usable(G,i,s)||SP[s].aim&&!target_(G,i,s,a.t))return false;const q=G.P[a.t],turn=G.ph=='play';p.s.splice(x,1);G.fn++;G.fx={n:G.fn,k:s,p:i,t:SP[s].aim?a.t:null};if(turn)G.u=true;
 if(s=='eye')p.k={n:G.fn,t:a.t,h:q.hand.join('')};
 if(s=='shield')p.g=true;
 if(s=='spin')load(p);
 if(s=='mirror'){const r=G.rev;[r.loser,r.sh]=[r.sh,r.loser];G.rx=false}
 if(s=='swap'){const o=[...'AKQ7'].filter(c=>c!=G.rank);G.rank=o[ri(3)]}
 if(s=='thief'){const c=Number.isInteger(a.c)&&a.c>=0&&a.c<p.hand.length?a.c:ri(p.hand.length),d=ri(q.hand.length);[p.hand[c],q.hand[d]]=[q.hand[d],p.hand[c]];sort(p.hand);sort(q.hand)}
 if(s=='skip'){G.turn=next(G,i,has);G.u=false;p.k=null;if(G.last?.p==G.turn)G.last=null}
 if(s=='bullet'){const o=[0,1,2,3,4,5].filter(c=>c>=q.n&&!q.bs.includes(c));q.bs.push(o[ri(o.length)]);q.b=Math.min(...q.bs.filter(c=>c>=q.n))}
 return true}
function act(G,i,a){
 if(a.k=='sp')return special(G,i,a);
 if(a.k=='play'){if(G.ph!='play'||G.turn!=i||forced(G)||!Array.isArray(a.c))return false;const p=G.P[i],h=p.hand,c=[...new Set(a.c)].filter(x=>Number.isInteger(x)&&x>=0&&x<h.length);if(c.length<least(G,p)||c.length>3||!c.length)return false;
  G.last={p:i,r:G.rank,cards:c.map(x=>h[x])};p.hand=h.filter((_,x)=>!c.includes(x));p.k=null;G.pile+=c.length;G.turn=next(G,i,has);G.u=false;return true}
 // one wrong card among the played ones already makes the whole claim a lie; it is judged by the card that was asked for when it went down
 if(a.k=='call'){if(G.ph!='play'||G.turn!=i||!G.last)return false;const p=G.last.p,r=G.last.r,lie=G.last.cards.some(c=>!ok(c,r));G.rev={by:i,p,r,cards:G.last.cards,lie,loser:lie?p:i,sh:lie?i:p};G.P[i].k=null;G.rx=false;G.ph='reveal';return true}
 // the loser's own gun in the other one's hand: b is the chamber with the bullet, drawn once per gun and never sent to anyone.
 // one pull per penalty: the phase changes at once, so a second message finds nothing to do
 if(a.k=='fire'){if(G.ph!='shoot'||G.rev.sh!=i||!G.P[i].alive)return false;const p=G.P[G.rev.loser],hit=p.n>=p.b,saved=hit&&p.g,was=TRIES-p.n;p.n=Math.min(TRIES,p.n+1);if(saved){p.g=false;load(p)}else if(hit)p.alive=false;G.shot={p:G.rev.loser,bang:hit&&!saved,saved,was};G.ph='shot';return true}
 return false}
function adv(G){if(G.ph=='reveal')G.ph='shoot';else if(G.ph=='shot'){const a=alive(G);if(a.length==1){G.ph='over';G.win=G.P.indexOf(a[0])}else deal(G,next(G,G.rev.by,p=>p.alive))}}
function brain(G,i){if(G.ph=='shoot')return{k:'fire'};const me=G.P[i],h=me.hand,m=least(G,me),t=h.map((c,x)=>x).filter(x=>ok(h[x],G.rank)).sort((a,b)=>(h[a]=='J')-(h[b]=='J')),f=h.map((c,x)=>x).filter(x=>!ok(h[x],G.rank));
 if(G.last){const n=G.last.cards.length,own=h.filter(c=>ok(c,G.last.r)).length,saw=me.k?.t==G.last.p?[...me.k.h].filter(c=>ok(c,G.last.r)).length:0;if(forced(G)||own+saw+n>8||R()<n*.085+own*.04+(G.P[G.last.p].hand.length?0:.2))return{k:'call'}}
 let c;if(t.length&&f.length&&R()<.22)c=[t[0],f[0]];else if(t.length&&(R()<.68||!f.length))c=t.slice(0,1+ri(Math.min(3,t.length)));else c=f.slice(0,R()<.25?2:1);
 for(const x of[...t,...f])if(c.length<m&&!c.includes(x))c.push(x);return{k:'play',c}}
// a bot's special card: only when it helps him
function trick(G,i){const p=G.P[i];if(!G.m||!p.s.length)return null;const u=p.s.filter(s=>usable(G,i,s)),to=s=>{const o=[0,1,2,3].filter(j=>target_(G,i,s,j));return o.length?o[ri(o.length)]:null},go=s=>SP[s].aim?(t=>t==null?null:{k:'sp',s,t})(to(s)):{k:'sp',s};
 if(caught(G,i)){if(p.g)return null;for(const s of['mirror','shield','spin'])if(u.includes(s)&&(s!='spin'||p.n>1)&&R()<.4+p.n*.15)return go(s);return null}
 if(!u.length||R()<.45)return null;const good=p.hand.filter(c=>ok(c,G.rank)).length,s=u[ri(u.length)];
 if((s=='swap'||s=='skip')&&good||s=='thief'&&good==p.hand.length||s=='spin'&&p.n<3||s=='shield'&&p.n<2)return null;
 if(s=='thief'){const a=go(s);if(a)a.c=p.hand.findIndex(c=>!ok(c,G.rank));return a}
 if(s=='eye'&&G.last&&target_(G,i,s,G.last.p))return{k:'sp',s,t:G.last.p};return go(s)}
// 15 seconds a turn (5 in a fast round, and a little more right after the deal). Out of time: honest cards go down if there are any, else the first ones
const turnMs=()=>V?.ev=='fast'?5000:15000,grace=()=>V&&V.ph=='play'&&!V.pile?V.ev?3600:2500:0;
function late(G,i){if(G.ph=='shoot')return{k:'fire'};if(forced(G))return{k:'call'};const h=G.P[i].hand,w=c=>c==G.rank?0:c=='J'?1:2;return{k:'play',c:h.map((c,x)=>x).sort((a,b)=>w(h[a])-w(h[b])||a-b).slice(0,least(G,G.P[i]))}}
window.__engine={mk,act,adv,brain,alive,trick,late,usable,SK,SP};

/* ---------- session ---------- */
let mode='',G=null,V=null,t0=0,wait=2000,pid=ls.get('pid'),room=null,code='',seen={},sel=[],unlocked=-1,ch=fitC(ls.get('ch')??4),ems={},lastV='',offs=[],lost=false,run=0,armed='',coolT=0,row=0,nextFx=0;
const opt={m:0,pl:'bar'};{const o=ls.get('opt');if(o&&[0,1,2].includes(o.m))opt.m=o.m;if(o&&PLACES.includes(o.pl))opt.pl=o.pl}
// the chosen place has to be in before the cards are dealt
const begin=ps=>{const my=run;window.menuOn=false;window.loadShow?.();return room3(opt.pl).then(()=>{if(my==run)start(ps)})};
if(!pid){pid=R().toString(36).slice(2,10);ls.set('pid',pid)}
const bots=[],drv=()=>mode!='join',net2=()=>mode=='host'||mode=='join';
const ic=d=>`<svg class="ic" viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`,st='fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const IC={shield:ic('<path d="M16 3l11 4v8q0 9-11 14Q5 24 5 15V7z" fill="#8fc4ff"/>'),shoe:ic('<path d="M3 21q0-5 6-5 9 1 13-2 7-3 7 4t-8 6H8q-5 0-5-3z" fill="#d9812c"/><path d="M12 16q3-7 9-3" fill="none" stroke="#7fb0f0" stroke-width="3.4" stroke-linecap="round"/>'),
bottle:ic('<path d="M13 3h6v7q4 2 4 7v10q0 2-2 2H11q-2 0-2-2V17q0-5 4-7z" fill="#4fb382"/><path d="M9 18h14v6H9z" fill="#fff1e3"/>'),
tomato:ic('<ellipse cx="16" cy="19" rx="12" ry="10.5" fill="#ff5140"/><path d="M16 11l-7-3 5-1 2-4 2 4 5 1z" fill="#58c07a"/>'),
mic:ic(`<path d="M16 4a4 4 0 0 1 4 4v7a4 4 0 0 1-8 0V8a4 4 0 0 1 4-4zM7 15a9 9 0 0 0 18 0M16 24v5" ${st}/>`),micoff:ic(`<path d="M12 8a4 4 0 0 1 8 0v7a4 4 0 0 1-8 0zM7 15a9 9 0 0 0 18 0M16 24v5M5 5l22 22" ${st}/>`),note:ic(`<path d="M12 24V7l14-3v17" ${st}/><circle cx="8.5" cy="24" r="3.6" fill="currentColor"/><circle cx="22.5" cy="21" r="3.6" fill="currentColor"/>`),nonote:ic(`<path d="M12 24V7l14-3v17M5 4l22 25" ${st}/>`),film:ic(`<path d="M4 12h24v14H4zM4 12l3-6 21 0-2 6M12 6l-2 6M20 6l-2 6" ${st}/>`),
eye:ic(`<path d="M3 16q13-17 26 0-13 17-26 0z" ${st}/><circle cx="16" cy="16" r="4" ${st}/>`),fan:ic(`<path d="M12 8h10v17H12zM12 10l-7 3 6 14 3-1" ${st}/>`),
chat:ic(`<path d="M5 6h22v15H15l-6 6v-6H5z" ${st}/>`),back:ic(`<path d="M8 8l16 16M24 8L8 24" ${st}/>`),
cam:ic(`<path d="M26 16a10 10 0 1 1-3-7M24 3v7h-7" ${st}/>`),seat:ic(`<path d="M10 4v14h12v10M10 18v10M22 18V9" ${st}/>`),
on:ic(`<path d="M5 12h5l7-6v20l-7-6H5zM22 11q3 5 0 10M26 8q5 8 0 16" ${st}/>`),off:ic(`<path d="M5 12h5l7-6v20l-7-6H5zM22 12l6 8M28 12l-6 8" ${st}/>`),
fire:ic(`<circle cx="16" cy="16" r="9" ${st}/><path d="M16 2v8M16 22v8M2 16h8M22 16h8" ${st}/><circle cx="16" cy="16" r="1.6" fill="currentColor"/>`),no:ic(`<path d="M10 17V8q0-2 2-2t2 2v7V5q0-2 2-2t2 2v10V6q0-2 2-2t2 2v11l2-3q2-2 3 0l-4 9q-2 5-8 5-7 0-7-8z" ${st}/>`),again:ic(`<path d="M6 16a10 10 0 1 0 3-7M8 3v7h7" ${st}/>`),menu:ic(`<path d="M6 9h20M6 16h20M6 23h20" ${st}/>`),
y:ic('<path d="M6 17l7 7L26 8" fill="none" stroke="currentColor" stroke-width="5"/>'),n:ic('<path d="M8 8l16 16M24 8L8 24" fill="none" stroke="currentColor" stroke-width="5"/>')};
const EM=[['','angry'],['','smug'],['','happy'],['','scared'],['','angry'],['','no']],TH={shoe:'',bottle:'',tomato:''};
const pub=()=>({ver:3,m:G.m,pl:G.pl,ev:G.ev,u:G.u,fx:G.fx||null,rd:G.rd,v:G.v,ph:G.ph,turn:G.turn,rank:G.rank,pile:G.pile,win:G.win,rev:G.rev,shot:G.shot,g:G.g,last:G.last&&{p:G.last.p,r:G.last.r,n:G.last.cards.length},P:G.P.map(p=>({id:p.id,name:p.name,ch:p.ch,bot:p.bot,alive:p.alive,n:p.n,g:p.g,x:p.bs.length,s:[...p.s],k:p.k,hand:p.hand.join('')}))});
// keep: the running scene goes on, only something in it changed
function commit(keep){G.v++;if(!keep)t0=Date.now();wait=2000+R()*2200+(G.ph=='play'&&!G.pile?2300:0);ls.set('seat',{mode,code,G,at:t0});V=pub();if(mode=='host')publish();draw()}
function start(ps){G=mk(ps,opt.m,opt.pl);G.g=ri(1e9);G.K=Object.fromEntries(ps.filter(p=>p.key).map(p=>[p.id,p.key]));G.P.forEach(p=>delete p.key);unlocked=-1;commit()}
const fill=q=>{const used=new Set(),ps=q.map(p=>{let c=fitC(p.ch);while(used.has(c))c=nxt(c);used.add(c);return{...p,ch:c}});while(ps.length<4){let c=ORD[ri(5)];while(used.has(c))c=nxt(c);used.add(c);ps.push({id:'b'+ps.length,name:bots[c],ch:c,bot:true})}return ps};
const here=id=>id==pid||room?.peers().some(p=>p.presence.pid===id);
function tick(){if(!G||!drv()||!V)return;const now=Date.now(),e=now-t0,on=mode=='host';
 if(G.ph=='play'&&now>nextFx){if(nextFx&&R()<.6){const b=G.P.map((p,i)=>i).filter(i=>G.P[i].bot&&G.P[i].alive),a=G.P.map((p,i)=>i).filter(i=>G.P[i].alive);if(b.length){const f=b[ri(b.length)],o=a.filter(i=>i!=f);botFx(R()<.55?{f,k:Object.keys(TH)[ri(3)],to:o[ri(o.length)]}:{f,e:ri(5)})}}nextFx=now+7000+R()*9000}
 if(G.ph=='reveal'&&e>6100||G.ph=='shot'&&e>4900){adv(G);commit();return}
 // a caught bot may pull a card out of his sleeve before the shot
 if(G.ph=='shoot'&&!G.rx&&e>900&&G.P[G.rev.loser].bot){G.rx=true;const a=trick(G,G.rev.loser);if(a&&act(G,G.rev.loser,a)){commit();return}}
 const i=G.ph=='play'?G.turn:G.ph=='shoot'?G.rev.sh:-1;if(i<0)return;const p=G.P[i];
 if(p.bot?e>(G.ev=='fast'&&G.ph=='play'?Math.min(wait,2600+(G.pile?0:2300)):wait)+(G.ph=='shoot'?(G.P[G.rev.loser].n?900:2100)+(G.m?1300:0):0):mode!='hot'&&!(mode=='solo'&&document.hidden)&&(e>(G.ph=='shoot'?20000:turnMs()+grace()+(p.id==pid?0:700))||on&&e>12000&&!here(p.id))){if(p.bot&&G.ph=='play'){const q=trick(G,i);if(q&&act(G,i,q)){commit();return}}const a=p.bot?brain(G,i):late(G,i),lie=a.k=='play'&&a.c.some(x=>!ok(G.P[i].hand[x],G.rank));act(G,i,a);commit();
 // a bluffing bot sometimes gives itself away; an honest one rarely looks nervous
 if(p.bot&&a.k=='play')setTimeout(()=>V&&G&&V.ph=='play'&&botFx({f:i,m:lie?(R()<.45?'nervous':'smug'):R()<.1?'nervous':R()<.5?'smug':'calm'}),950)}}
setInterval(tick,250);
// the red bar runs down with the turn, and the last five seconds can be heard
let warn=[];function clock(){warn.forEach(clearTimeout);warn=[];const S=V,m=meIdx(),mine=S&&S.ph=='play'&&S.turn==m&&mode!='hot';if(!mine){$('tw').innerHTML='';return}const d=grace(),T=turnMs();$('tw').innerHTML=`<div id="time" style="animation:sh ${T}ms ${d}ms linear forwards,hot .5s ${T+d-5000}ms infinite alternate"></div>`;const k=lastV;for(let i=5;i>0;i--)warn.push(setTimeout(()=>{if(lastV==k&&V.ph=='play')snd('beat')},T+d-i*1000))}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode=='solo'&&V?.ph=='play'){t0=Date.now();clock()}});
function send(a){const i=a.k=='sp'?spIdx():meIdx();if(i<0)return;if(drv()){const w=G.ph;if(act(G,i,a)){sel=[];commit(a.k=='sp'&&w=='reveal')}}else{const m={v:V.v,g:V.g};(async()=>{const k=myKey&&await keyFor(hostKey);if(k)m.e=await seal(k,a,`a${m.g}:${m.v}:${pid}`);else m.a=a;await room?.presence({act:m})})().catch(()=>{});sel=[];$('play').disabled=$('call').disabled=true}}
const humans=()=>V.P.filter(p=>!p.bot&&p.alive).length;
function meIdx(){if(!V)return -1;if(mode=='hot'){const i=V.ph=='shoot'?V.rev.sh:V.turn;return V.P[i].bot?-1:i}return V.P.findIndex(p=>p.id==pid)}
// whose special cards this device shows: mine, or on one shared phone the player who is up or who got caught
const spIdx=()=>{if(!V||!V.m)return -1;const i=mode!='hot'?V.P.findIndex(p=>p.id==pid):V.ph=='play'?V.turn:V.ph=='reveal'||V.ph=='shoot'?V.rev.loser:-1;return i>=0&&!V.P[i].bot&&V.P[i].alive?i:-1};
const vpIdx=()=>{const m=meIdx();return m>=0?m:mode=='hot'?Math.max(0,unlocked):0};

/* ---------- throwing and talking: harmless, never touches the rules ---------- */
function showThrow(k,f,to){if(!V||!(k in TH)||f==to||!V.P[f]?.alive||!V.P[to]?.alive)return;S3.throwAt(k,f,to);snd('throw')}
function showEm(f,i){const e=EM[i];if(!e||!V?.P[f]?.alive)return;ems[f]={t:e[0],u:Date.now()+2800};S3.emote(f,e[1]);tags();setTimeout(()=>V&&tags(),2900)}
function botFx(x){x.t=Date.now();if('m' in x)S3.tell?.(x.f,x.m);else if('e' in x)S3.emote(x.f,EM[x.e][1]);else showThrow(x.k,x.f,x.to);if(mode=='host')room?.presence({bf:x}).catch(()=>{})}
S3.onHit=(k,i)=>{snd(k);if(V?.P[i]?.bot&&drv()&&R()<.45)setTimeout(()=>V&&G&&botFx({f:i,e:R()<.5?0:4}),500)};
S3.onTap=i=>{if(!armed)return false;target(i);return true};
S3.onCard=i=>{if(!up){raise(true);return}toggle(i)};S3.onMiss=()=>{if(up)raise(false)};S3.onSwipe=v=>raise(v);
function arm(k){armed=armed==k?'':k;for(const b of $('acts').querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',b.dataset.t==armed);tags()}
function target(i){if(!armed||!V)return;const f=vpIdx();if(armed.startsWith('sp:')){const k=armed.slice(3);if(target_(V,f,k,i)){const c=sel.length==1?sel[0]:undefined;arm(armed);send({k:'sp',s:k,t:i,c})}return}if(i==f||!V.P[i].alive||!V.P[f].alive||meIdx()<0&&mode!='hot'||Date.now()<coolT)return;coolT=Date.now()+1500;const k=armed;arm(k);showThrow(k,f,i);if(net2())room?.presence({thr:{k,to:i,t:Date.now()}}).catch(()=>{})}
let lk='';setInterval(()=>{if(!room||!net2()||!V)return;const o=S3.facing?.()||S3.look,l={y:+o.y.toFixed(2),p:+o.p.toFixed(2)},s=l.y+','+l.p;if(s!=lk){lk=s;room.presence({look:l}).catch(()=>{})}},220);

/* ---------- keys: hands and moves travel encrypted, so other players cannot read or fake them ---------- */
const sub=globalThis.crypto?.subtle,b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),un64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),EC={name:'ECDH',namedCurve:'P-256'},shared=new Map();let mine=null,myKey=null;
const keys=(async()=>{if(!sub)return;try{let j=ls.get('ec'),k;if(j)k={priv:await sub.importKey('jwk',j.d,EC,false,['deriveKey']),pub:j.p};else{const g=await sub.generateKey(EC,true,['deriveKey']);k={priv:g.privateKey,pub:b64(await sub.exportKey('raw',g.publicKey))};ls.set('ec',{d:await sub.exportKey('jwk',g.privateKey),p:k.pub})}mine=k.priv;myKey=k.pub}catch{}})();
const keyFor=k=>{if(!mine||typeof k!='string'||k.length>120)return Promise.resolve(null);if(!shared.has(k))shared.set(k,(async()=>{try{return await sub.deriveKey({name:'ECDH',public:await sub.importKey('raw',un64(k),EC,false,[])},mine,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}catch{return null}})());return shared.get(k)};
const seal=async(k,o,tag)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=await sub.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(tag)},k,new TextEncoder().encode(JSON.stringify(o)));return b64(iv)+'.'+b64(c)};
const unseal=async(k,t,tag)=>{const[a,b]=String(t).split('.');return JSON.parse(new TextDecoder().decode(await sub.decrypt({name:'AES-GCM',iv:un64(a),additionalData:new TextEncoder().encode(tag)},k,un64(b))))};
async function publish(){const g=G,v=G.v,s=pub(),K=G.K||{};s.P=await Promise.all(s.P.map(async(p,i)=>{const{hand,s:sp,k:kp,...q}=p;q.c=hand.length;q.sc=sp.length;if(!p.bot&&p.id!=pid&&p.alive){const k=K[p.id]&&await keyFor(K[p.id]),o={h:hand,s:sp,k:kp};if(k)q.h=await seal(k,o,`h${g.g}:${v}:${i}`);else q.o=o}return q}));if(room&&G===g&&G.v===v)room.presence({st:s}).catch(()=>{})}
const HR=/^[AKQ7J]{0,7}$/;
async function unpack(s,hk){const P=await Promise.all(s.P.map(async(p,i)=>{const{c,h,o,sc,...q}=p,own=t=>{if(!t||!HR.test(t.h))return;q.hand=t.h;if(Array.isArray(t.s))q.s=t.s.filter(x=>x in SP).slice(0,3);if(t.k&&HR.test(t.k.h)&&seat(t.k.t))q.k={n:t.k.n|0,t:t.k.t,h:t.k.h}};q.hand='?'.repeat(c);q.s=[];q.k=null;q.sc=sc|0;if(p.id===pid){if(h){try{own(await unseal(await keyFor(hk),h,`h${s.g}:${s.v}:${i}`))}catch{}}else own(o)}return q}));return{...s,P}}

/* ---------- online ---------- */
const say=t=>{for(const m of document.querySelectorAll('.msg'))m.textContent=t};
const lim=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(r,ms,null))]);
async function connect(c,host,old){const my=++run;window.KB_HOST=host;say(T('find'));let lobby=null;try{lobby=await lim(window.claude?.use?.('room')??null,12000)}catch{}
 if(my!=run)return;if(!lobby){say(T('noOn'));return}
 let r;try{r=await lobby.join('bar-'+c)}catch{say(T('noJoin'));return}
 if(my!=run){r.leave();return}
 room=r;code=c;mode=host?'host':'join';lost=false;say('');seen={};ems={};G=null;V=null;
 const dead=()=>{lost=true;if(room==r)net(T('cut'))};
 offs=[r.onPeers(onPeers,dead)];
 await lim(keys,3000);if(my!=run||room!=r)return;hostKey=null;got='';
 r.presence({pid,name:myName(),ch,host:host?1:null,k:myKey,mc:micS,o:host?{m:opt.m,pl:opt.pl}:null}).catch(()=>{});voiceRoom(r);
 if(host&&old){G=old;room3(G.pl).then(()=>{if(my==run&&G===old)commit()})}else{ls.set('seat',{mode,code,at:Date.now()});lobbyView()}}
const net=t=>{$('lmsg').textContent=t;if(!$('game').hidden)$('info').textContent=t};
const isNew=(p,k)=>{const e=p.presence[k];if(!e||typeof e!='object')return null;const id=p.peer+k,o=seen[id];if(e.t===o)return null;seen[id]=e.t;return o!==undefined||Date.now()-p.updatedAt<2000?e:null};
function onPeers(x){
 for(const k in nextAt)if(!x.peers.some(p=>p.peer==k))delete nextAt[k];
 if(mode=='join'){const h=x.peers.filter(p=>p.presence.host===1).sort((a,b)=>b.updatedAt-a.updatedAt)[0];
  if(h&&h.presence.st&&good(h.presence.st)){const s=h.presence.st;hostKey=h.presence.k;const id=s.g+':'+s.v;if(id!=got){got=id;unpack(s,hostKey).then(n=>{if(got!=id||mode!='join')return;room3(n.pl);V=n;sel=[];draw()}).catch(()=>{got=''})}else if(gone&&V){gone=false;info()}}
  else if(h&&V){V=null;got='';lobbyView()}else if(V&&!h){gone=true;net(T('waitD'))}}
 const heads={};
 for(const p of x.peers){if(p.sameTab)continue;const q=p.presence;if(q.pid===pid&&p.isMe&&mode=='join'&&!V){pid=R().toString(36).slice(2,10);room.presence({pid})}
  if(!V)continue;const i=V.P.findIndex(a=>a.id===q.pid);
  if(i>=0&&q.look&&isFinite(q.look.y)&&isFinite(q.look.p))heads[i]={y:+q.look.y,p:+q.look.p};
  const vc=isNew(p,'vc');if(vc)hear(p.peer,vc);
  const e=isNew(p,'em');if(e&&i>=0)showEm(i,e.i|0);const t=isNew(p,'thr');if(t&&i>=0)showThrow(t.k,i,t.to|0);
  if(q.host===1){const b=isNew(p,'bf');if(b){if(typeof b.m=='string')S3.tell?.(b.f|0,b.m);else if('e' in b){if(EM[b.e|0])S3.emote(b.f|0,EM[b.e|0][1])}else showThrow(b.k,b.f|0,b.to|0)}}
  const a=q.act;if(mode=='host'&&G&&a&&a.g===G.g&&a.v===G.v){const id=q.pid,j=G.P.findIndex(z=>z.id===id),key=G.K?.[id];if(j<0||G.P[j].bot)continue;if(!key||!mine){const w=G.ph;if(a.a&&act(G,j,a.a))commit(a.a.k=='sp'&&w=='reveal')}else if(a.e&&seen[p.peer+'a']!==a.e){seen[p.peer+'a']=a.e;const g=G,v=G.v;keyFor(key).then(k=>unseal(k,a.e,`a${g.g}:${v}:${id}`)).then(m=>{const w=G?.ph;if(G===g&&G.v===v&&act(G,j,m))commit(m.k=='sp'&&w=='reveal')}).catch(()=>{})}}}
 S3.heads=heads;if(!V)lobbyView()}
let shotAt=0,gone=false,up=false,open=false,hostKey=null,got='';
const seat=n=>Number.isInteger(n)&&n>=0&&n<4;
const good=s=>s.ver===3&&[0,1,2].includes(s.m)&&PLACES.includes(s.pl)&&(!s.ev||s.ev in EV)&&(!s.fx||s.fx.k in SP&&seat(s.fx.p)&&(s.fx.t==null||seat(s.fx.t)))&&Array.isArray(s.P)&&s.P.length==4&&s.P.every(p=>p&&Number.isInteger(p.c)&&p.c>=0&&p.c<8&&Number.isInteger(p.ch)&&p.ch>=0&&p.ch<14&&Number.isInteger(p.n)&&Number.isInteger(p.x))&&'AKQ7'.includes(s.rank)&&seat(s.turn)&&Number.isInteger(s.pile)&&s.pile<=28&&(!s.last||seat(s.last.p)&&'AKQ7'.includes(s.last.r)&&s.last.n>0&&s.last.n<4)&&(!s.rev||Array.isArray(s.rev.cards)&&'AKQ7'.includes(s.rev.r)&&s.rev.cards.length<4&&s.rev.cards.every(c=>c in K)&&['loser','p','by','sh'].every(k=>seat(s.rev[k])))&&(s.ph!='over'||seat(s.win))&&(s.ph!='shot'||s.shot&&seat(s.shot.p)&&Number.isInteger(s.shot.was));
const guests=()=>{const u=new Map();for(const p of room?.peers()??[])if(typeof p.presence.pid=='string'&&p.presence.pid!=pid&&p.presence.name)u.set(p.presence.pid,{id:p.presence.pid,name:String(p.presence.name).slice(0,12),ch:fitC(p.presence.ch),key:typeof p.presence.k=='string'?p.presence.k:undefined});return[...u.values()]};
let lk2='';
function lobbyView(){show('lobby');const on=mode!='hot';if(!on)$('lopt').hidden=false;$('lobOn').style.display=on?'contents':'none';$('hotN').hidden=on;$('go').hidden=mode=='join';$('share').hidden=!window.SITE||!on;optL();if(!on)return;
 $('lcode').textContent=code;const g=guests(),all=[{name:myName(),ch},...g].slice(0,4),k=JSON.stringify(all);
 if(k!=lk2||!$('lwho').firstChild){lk2=k;$('lwho').innerHTML=[0,1,2,3].map(i=>all[i]?`<div class="who"><img src="${photo(all[i].ch)}" alt=""><span>${nmS(all[i].name)}</span></div>`:`<div class="who"><i aria-hidden="true">?</i><span>${T('wait')}</span></div>`).join('')}
 const h=room?.peers().find(p=>p.presence.host===1),q=h?.presence.o;if(mode=='join'){const o=q&&PLACES.includes(q.pl)&&[0,1,2].includes(q.m)?q:null;$('lopt').hidden=!o;if(o){const k=JSON.stringify(o);if($('lopt').dataset.k!=k){$('lopt').dataset.k=k;$('lopt').innerHTML=pics(o,false,true)}room3(o.pl)}}else $('lopt').hidden=false;
 if(!lost)$('lmsg').textContent=mode=='host'?(`${g.length+1}/4`):h?T('waitD'):T('badCode')}

/* ---------- table talk: 11 kHz ADPCM in small packets through the room ---------- */
// spk: who is talking right now, by player id. Everyone tells the room whether his microphone is open (1) or muted (2)
let mic=null,micS=0,voiceT=0,viaP=false,vn=0,offT=0;const spk={},heard=(id,ms=650)=>{if(id)spk[id]=Date.now()+ms};
const micOf=id=>{if(!net2())return'';const s=id==pid?micS:room?.peers().find(p=>p.presence.pid===id)?.presence.mc;return s===1?`<i class="mk">${IC.mic}</i>`:s===2?`<i class="mk off">${IC.micoff}</i>`:''};
let mcs='';setInterval(()=>{if(!V||$('game').hidden)return;const n=Date.now();[...$('tags').children].forEach((el,i)=>el.classList.toggle('sp',spk[V.P[i]?.id]>n));$('mic').classList.toggle('sp',!!mic&&!mic.muted&&spk[pid]>n);const k=net2()?V.P.map(p=>micOf(p.id).length).join():'';if(k!=mcs){mcs=k;tags()}},140);
let toT=0;const toast=(t,ms=6000)=>{const o=$('toast');o.textContent=t;o.hidden=false;clearTimeout(toT);toT=setTimeout(()=>o.hidden=true,ms)};
const micSay=v=>{micS=v;if(net2())room?.presence({mc:v}).catch(()=>{});micL()};
const VR=11025,IDX=[-1,-1,-1,-1,2,4,6,8],STEP=Array.from({length:89},(_,i)=>Math.floor(7*1.1**i+.5));
const pack=(f,s)=>{const o=new Uint8Array(f.length>>1);let{p,i}=s;for(let n=0;n<o.length*2;n++){const x=Math.max(-32768,Math.min(32767,f[n]*32767|0));let d=x-p,c=0,t=STEP[i],q=t>>3;if(d<0){c=8;d=-d}if(d>=t){c|=4;d-=t;q+=t}if(d>=t>>1){c|=2;d-=t>>1;q+=t>>1}if(d>=t>>2){c|=1;q+=t>>2}p=Math.max(-32768,Math.min(32767,c&8?p-q:p+q));i=Math.max(0,Math.min(88,i+IDX[c&7]));o[n>>1]|=n&1?c<<4:c}s.p=p;s.i=i;return o};
const unpackV=(b,p,i)=>{const o=new Float32Array(b.length*2);for(let n=0;n<o.length;n++){const c=n&1?b[n>>1]>>4:b[n>>1]&15,t=STEP[i];let q=t>>3;if(c&4)q+=t;if(c&2)q+=t>>1;if(c&1)q+=t>>2;p=Math.max(-32768,Math.min(32767,c&8?p-q:p+q));i=Math.max(0,Math.min(88,i+IDX[c&7]));o[n]=p/32768}return o};
window.__voice={pack,unpackV};
const nextAt={};
function hear(peer,m){heard(room?.peers().find(p=>p.peer==peer)?.presence.pid);if(mute||!ac||!m||typeof m.d!='string'||m.d.length>3600||!Number.isInteger(m.p)||!Number.isInteger(m.i)||m.i<0||m.i>88)return;try{const f=unpackV(un64(m.d),Math.max(-32768,Math.min(32767,m.p)),m.i),b=ac.createBuffer(1,f.length,VR),s=ac.createBufferSource(),g=ac.createGain();b.copyToChannel(f,0);s.buffer=b;g.gain.value=1.3;s.connect(g);g.connect(out.m);const at=Math.max(ac.currentTime+.09,Math.min(nextAt[peer]||0,ac.currentTime+1.2));s.start(at);nextAt[peer]=at+b.duration;voiceT=Date.now()+1200;mixBed();setTimeout(mixBed,1400);
 const id=room?.peers().find(p=>p.peer==peer)?.presence.pid,j=V?V.P.findIndex(p=>p.id===id):-1;if(j>=0)for(let k=0;k<5;k++){const n=f.length/5|0;let e=0;for(let x=k*n;x<(k+1)*n;x++)e+=f[x]*f[x];setTimeout(()=>S3.talk?.(j,Math.min(1.1,Math.sqrt(e/n)*7)),(at-ac.currentTime)*1000+k*n/VR*1000)}}catch{}}
function voiceRoom(r){viaP=false;try{offs.push(r.on('vc',m=>{if(!m.sameTab)hear(m.peer,m.data)}))}catch{}}
function say2(m){if(!room)return;if(viaP){room.presence({vc:{...m,t:Date.now()+'.'+vn++}}).catch(()=>{});return}room.emit('vc',m).catch(e=>{if(e?.code=='not_permitted'){viaP=true;say2(m)}})}
async function micOn(){let s;ls.set('micTry',Date.now());try{s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){const n=e?.name;toast(n=='NotFoundError'?T('noMic'):n=='NotReadableError'?T('busyMic'):T('denyMic'),8000);return}
 ls.set('micTry',0);if(!net2()||!room||mic){s.getTracks().forEach(t=>t.stop());return}s.getAudioTracks()[0].onended=()=>{if(mic?.s==s){micOff();toast(T('cutMic'))}};
 wake();const src=ac.createMediaStreamSource(s),pr=ac.createScriptProcessor(2048,1,1),z=ac.createGain(),q={p:0,i:0},step=ac.sampleRate/VR;z.gain.value=0;let a=[],at=0,hang=0;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4600;
 pr.onaudioprocess=e=>{if(!mic||mic.muted){a=[];at=0;return}const x=e.inputBuffer.getChannelData(0);let v=0;for(let i=0;i<x.length;i+=4)v+=x[i]*x[i];const l=Math.sqrt(v/(x.length/4));if(l>.012)hang=Date.now()+450;const out=n=>{const c=a.splice(0,n),h={p:q.p|0,i:q.i};say2({...h,d:b64(pack(c,q))})};if(Date.now()>hang){if(a.length>300)out(a.length&~1);a=[];at=0;return}heard(pid,350);const me=meIdx();if(me>=0)S3.talk?.(me,Math.min(1.1,l*8));for(;at<x.length;at+=step)a.push(x[at|0]);at-=x.length;while(a.length>=3600)out(3600)};
 src.connect(lp);lp.connect(pr);pr.connect(z);z.connect(ac.destination);mic={s,muted:false,off(){pr.onaudioprocess=null;src.disconnect();pr.disconnect();s.getTracks().forEach(t=>t.stop())}};micSay(1)}
function micOff(v=2){clearTimeout(offT);mic?.off();mic=null;micSay(v)}
// muting is instant; half a minute later the microphone itself is given back
function micMute(m){if(!mic)return;mic.muted=m;for(const t of mic.s.getAudioTracks())t.enabled=!m;clearTimeout(offT);if(m)offT=setTimeout(()=>micOff(),30000);micSay(m?2:1)}
const micL=()=>{const on=!!mic&&!mic.muted;$('mic').innerHTML=IC[on?'mic':'micoff'];$('mic').setAttribute('aria-pressed',on);$('mic').setAttribute('aria-label',on?T('micOff'):T('micOn'))};

/* ---------- interface ---------- */
function show(id){const g=id=='game';if($(id).hidden||g&&pgF){if(id!='home'&&pgF)page('')}for(const x of['home','lobby','game'])$(x).hidden=x!=id;window.menuOn=!g;if(g)window.loadShow?.()}
// attempts left. The result stays hidden while the trigger is still being pulled
const held=i=>V.ph=='shot'&&V.shot.p==i&&Date.now()-shotAt<600,left=i=>held(i)?V.shot.was:TRIES-V.P[i].n,cnt=i=>`${left(i)}/${TRIES}`;
const bul=p=>p.x>1&&p.alive?`<i class="bl">${'•'.repeat(p.x)}</i>`:'';
const claim=(n,r)=>`${n} ${K[r]}`;
const pips=p=>`<span class="pips" role="img" aria-label="${W.pulls(p.n)}">${[0,1,2,3,4,5].map(i=>`<i class="${i<p.n?'f':''}"></i>`).join('')}</span>`;
function info(){$('info').textContent=net2()?code:''}
function tags(){if(!V)return;const S=V,vp=vpIdx(),cur=S.ph=='play'?S.turn:S.rev?.loser;
 $('tags').innerHTML=S.P.map((p,i)=>{const e=ems[i],b=e&&e.u>Date.now()?e.t:S.ph=='play'&&S.last?.p==i?`<i class="mc">${SY[S.last.r]}</i>`.repeat(S.last.n):'';const aim=armed&&i!=vp&&p.alive&&(!armed.startsWith('sp:')||target_(S,vp,armed.slice(3),i));return `<button class="tag ${i==cur?'on':''} ${p.alive||held(i)?'':'out'} ${spk[p.id]>Date.now()?'sp':''} ${aim?'aim':''}" data-p="${i}" ${aim?'':'tabindex="-1"'}>${b?`<span class="say" ${e&&e.u>Date.now()?'':`aria-label="${claim(S.last.n,S.last.r)}"`}>${e&&e.u>Date.now()?esc(b):b}</span>`:''}<b>${micOf(p.id)}${p.g?`<i class="mk gd">${IC.shield}</i>`:''}${esc(p.name)}</b><span class="cnt ${left(i)<3?'low':''}" aria-label="${W.left(left(i),p.x)}">${cnt(i)}${bul(p)}</span></button>`}).join('');const me=S.P[vp];$('cnt').innerHTML=(me.g?`<i class="mk gd">${IC.shield}</i>`:'')+cnt(vp)+bul(me);$('cnt').className='cnt'+(left(vp)<3?' low':'');$('cnt').hidden=!me.alive&&!held(vp);place()}
function place(){const W=innerWidth,H=$('cv').clientHeight,vp=vpIdx();[...$('tags').children].forEach((el,i)=>{const p=S3.tag(i);if(!S3.ok){const k=(i-vp+4)%4;el.style.cssText=k?`left:${[0,18,50,82][k]}%;top:${k==2?14:34}%;transform:translateX(-50%)`:'display:none';return}
 const off=!p||p.x<20||p.x>W-20||p.y>H-20;
 // someone outside my view who matters right now (their claim, their turn, a shout) is pinned to the side they sit on
 if(off&&i!=vp&&p!==undefined&&V.P[i].alive&&S3.side&&(el.querySelector('.say')||el.classList.contains('on')||el.classList.contains('sp')||el.classList.contains('aim'))){const w=el.querySelector('.say')?66:54,x=S3.side(i)<0?w:W-w;el.style.visibility='';el.style.transform=`translate(${x}px,${(H*.36).toFixed(1)}px) translate(-50%,-100%)`;return}
 if(off||!p.shown){el.style.visibility='hidden';return}el.style.visibility='';const w=el.querySelector('.say')?92:50,x=Math.max(w,Math.min(W-w,p.x)),w0=0,y=Math.max(H<540?w>50?100:58:104,Math.min(H-20,p.y));el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`})}
S3.onFrame=()=>{if(V&&!$('game').hidden)place()};
function draw(){for(const p of V.P)if(p.bot)p.name=bots[p.ch]||p.name;show('game');$('game').classList.toggle('tense',V.ph=='shoot'||V.ph=='shot');info();const S=V,m=meIdx(),hot=mode=='hot',vp=vpIdx(),cur=S.ph=='play'?S.turn:S.rev?.loser,key=S.g+':'+S.v,fresh=key!=lastV,r=S.rev,L=S.last;
 S3.set({key,ph:S.ph,vp,me:true,turn:S.turn,acc:r?.p,by:r?.by,lie:r?.lie,deal:S.g+':'+S.rd,loser:r?.loser,sh:r?.sh,win:S.win,n:r?S.P[r.loser].n:0,bang:S.shot?.bang,saved:S.shot?.saved,ev:S.ev,duel:r?[S.g,S.rd,r.by,r.p].join():'',cards:r?.cards,marks:r?.cards.map(c=>ok(c,r.r)),pile:S.pile,from:L?.p,P:S.P.map(p=>({ch:p.ch,alive:p.alive,n:p.hand.length}))});
 tags();$('want').innerHTML=`<span class="card" aria-label="${T('want')} ${K[S.rank]}">${cface(S.rank)}</span>`;$('want').hidden=S.ph!='play';
 const p=S.P[vp],mine=S.ph=='play'&&m>=0&&S.turn==m&&p.alive,lock=hot&&mine&&humans()>1&&unlocked!=m,see=m>=0&&!lock&&(!hot||mine||humans()==1),f=!!L&&S.P.filter(has).length==1;

 $('mrow').textContent=mine?T('yours'):S.ph=='play'?S.P[S.turn].name:'';
 if(fresh&&S.ph=='play'){const t=mine&&!lock;if(t!=wasMine||!t)up=t;wasMine=t}
 cur3=()=>S3.hand({cards:S.ph=='play'&&p.alive?p.hand:'',see,sel,up,show:!lock&&p.alive&&p.hand.length>0,ch:p.ch});cur3();
 $('go2').hidden=!mine||lock;$('look').hidden=S.ph!='play'||!p.alive||lock;$('look').innerHTML=IC[up?'eye':'fan'];$('look').setAttribute('aria-label',up?T('seeT'):T('seeC'));$('acts').hidden=S.ph!='play'||!p.alive;if(!net2()||!navigator.mediaDevices?.getUserMedia)$('mic').hidden=true;
 $('hand').innerHTML=[...p.hand].map((c,i)=>see?`<button class="card" data-i="${i}" aria-pressed="${sel.includes(i)}" ${mine&&!f?'':'tabindex="-1"'}>${cface(c)}</button>`:`<span class="card">${cback}</span>`).join('');
 btns(mine&&!lock,f);sps(lock);
 if(fresh){const first=!lastV,w=lastPh;lastPh=S.ph;if(armed.startsWith('sp:')&&!(mine&&usable(S,vp,armed.slice(3))))arm(armed);$('spd').hidden=true;news(S,first,lock);lastV=key;clock();
  if(!S3.ok&&S.ph=='play'&&L)snd('place');if(!S3.ok&&S.ph=='reveal')snd('call');mixBed();if(S.ph=='shoot'&&w!='shoot')snd('slide');if(S.ph=='shot'){const b=S.shot.bang||S.shot.saved,c=S.P[S.shot.p].ch;snd('cock');shotAt=Date.now();setTimeout(()=>{if(lastV!=key)return;snd(b?'bang':'click');tags()},620);if(S.shot.saved)setTimeout(()=>lastV==key&&snd('bottle'),660);if(S.shot.bang)setTimeout(()=>lastV==key&&snd('ow',c==5?1.4:.95),850)}if(S.ph=='over')setTimeout(()=>snd('win'),500);if(S.ph!='play'&&armed)arm(armed);sheet(S,m,lock)}
 else if(lock)sheet(S,m,lock)}
let cur3=()=>{},wasMine=null,lastPh='',fxN=0,pkN=0,evN='',fxT=0,pkT=0,evT=0;
/* ---------- special cards: mine sit beside the wanted card; everything a card does is shown to the whole table ---------- */
const GD='#b98a35',SA={eye:['#0d544b',c=>`<path d="M18 66q32-34 64 0-32 34-64 0z" fill="${c}"/><circle cx="50" cy="66" r="14" fill="#f6ead2"/><circle cx="50" cy="66" r="8.5" fill="${GD}"/><circle cx="50" cy="66" r="4" fill="#1a1012"/><path d="M50 36v-9M31 41l-5-8M69 41l5-8" stroke="${GD}" stroke-width="3" stroke-linecap="round"/>`],
shield:['#22406e',c=>`<path d="M50 32l27 9v24q0 24-27 36-27-12-27-36V41z" fill="${c}"/><path d="M50 40l19 6.5V65q0 17-19 26z" fill="${GD}"/><path d="M50 40l-19 6.5V65q0 17 19 26z" fill="none" stroke="${GD}" stroke-width="1.6"/>`],
mirror:['#4e1f66',c=>`<ellipse cx="50" cy="57" rx="22" ry="27" fill="${GD}"/><ellipse cx="50" cy="57" rx="17" ry="22" fill="${c}"/><path d="M40 62l14-20M46 70l16-23" stroke="#f6ead2" stroke-width="3" stroke-linecap="round"/><path d="M46 83h8v20a4 4 0 0 1-8 0z" fill="${GD}"/>`],
swap:['#b3261c',c=>`<rect x="26" y="38" width="27" height="38" rx="3" fill="${c}" transform="rotate(-10 39 57)"/><rect x="47" y="56" width="27" height="38" rx="3" fill="${GD}" transform="rotate(10 60 75)"/><path d="M62 38q14 2 14 15M71 49l5 6 5-6M38 98q-14-2-14-15M29 87l-5-6-5 6" stroke="#1a1012" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`],
thief:['#1a1012',c=>`<path d="M20 58q30-16 60 0 2 20-14 22-10 0-16-9-6 9-16 9-16-2-14-22z" fill="${c}"/><ellipse cx="36" cy="65" rx="8" ry="5.5" fill="#f6ead2"/><ellipse cx="64" cy="65" rx="8" ry="5.5" fill="#f6ead2"/><circle cx="38" cy="65" r="2.8" fill="${c}"/><circle cx="66" cy="65" r="2.8" fill="${c}"/><path d="M36 92q14 9 28 0" stroke="${GD}" stroke-width="3" fill="none" stroke-linecap="round"/>`],
skip:['#7c1622',c=>`<path d="M24 44l24 22-24 22zM50 44l24 22-24 22z" fill="${c}"/><rect x="75" y="44" width="6" height="44" rx="2" fill="${GD}"/>`],
spin:['#5c4a1c',c=>`<circle cx="50" cy="66" r="29" fill="${c}"/><circle cx="50" cy="66" r="4" fill="#f6ead2"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${50+17*Math.sin(i*Math.PI/3)}" cy="${66-17*Math.cos(i*Math.PI/3)}" r="6.5" fill="${i?'#f6ead2':GD}"/>`).join('')}`],
bullet:['#7c1622',c=>`<path d="M41 54q0-20 9-26 9 6 9 26z" fill="${c}"/><rect x="41" y="55" width="18" height="36" fill="${GD}"/><rect x="38.5" y="91" width="23" height="6" rx="1.5" fill="${GD}"/><path d="M76 46v18M67 55h18" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`]};
const sface=k=>{const[c,f]=SA[k];return`<svg viewBox="0 0 100 140" aria-hidden="true"><path d="M0 0h100v140H0z" fill="#f6ead2"/><rect x="6" y="6" width="88" height="128" rx="4" fill="none" stroke="${c}" stroke-width="2"/><rect x="9" y="9" width="82" height="122" rx="2.5" fill="none" stroke="${GD}" stroke-width=".8"/>${f(c)}</svg>`};
function sps(lock){const S=V,i=spIdx(),o=$('sps'),p=S.P[i];if(i<0||lock||S.ph=='over'||S.ph=='shot'||!p.s.length){o.innerHTML='';return}const hit=caught(S,i);o.innerHTML=p.s.map((k,x)=>`<button class="card ${usable(S,i,k)?hit?'can hot':'can':''}" data-s="${k}" aria-label="${SP[k].n}: ${SP[k].d}">${sface(k)}</button>`).join('')}
// tap a card: what it does, and a button to use it. While caught there is no time for reading, so one tap uses it
$('sps').onclick=e=>{const k=e.target.closest('[data-s]')?.dataset.s,i=spIdx();if(!k||i<0)return;if(armed)arm(armed);const can=usable(V,i,k);if(can&&caught(V,i))return send({k:'sp',s:k});$('spd').innerHTML=`<span class="card">${sface(k)}</span><b class="big">${SP[k].n}</b><p>${SP[k].d}</p><div class="rowb">${can?`<button data-u="${k}">${T('use')}</button>`:''}<button class="alt" data-u="">${T('back')}</button></div>`;$('spd').hidden=false};
$('spd').onclick=e=>{const b=e.target.closest('[data-u]');if(!b&&e.target!=$('spd'))return;const k=b?.dataset.u;$('spd').hidden=true;if(!k||!usable(V,spIdx(),k))return;if(!SP[k].aim)return send({k:'sp',s:k});if(up)raise(false);arm('sp:'+k);toast(T('pick'),3500)};
const FS={eye:'flip',shield:'place',mirror:'flip',swap:'flip',thief:'slide',skip:'slide',spin:'spin',bullet:'cock'};
function news(S,first,lock){const nm=i=>esc(S.P[i].name),f=S.fx;
 if(f&&f.n!=fxN){fxN=f.n;if(!first){const o=$('fx');o.innerHTML=`<span class="card">${sface(f.k)}</span><b>${nm(f.p)}${f.t!=null?` <i>${W.arrow}</i> ${nm(f.t)}`:''}</b><em>${SP[f.k].n}</em>`;o.hidden=false;o.style.animation='none';o.offsetWidth;o.style.animation='';clearTimeout(fxT);fxT=setTimeout(()=>o.hidden=true,1900);snd('flip');setTimeout(()=>snd(FS[f.k]),260);S3.special?.(f.k,f.p,f.t);if(f.k=='swap'){$('want').classList.remove('turn');$('want').offsetWidth;$('want').classList.add('turn')}}}
 if(!f)fxN=0;const i=spIdx(),k=i>=0&&!lock?S.P[i].k:null;if(k&&k.n!=pkN){pkN=k.n;const o=$('peek');o.innerHTML=`<b>${nm(k.t)}</b><div>${[...k.h].map(c=>`<span class="card">${cface(c)}</span>`).join('')}</div><i class="run"></i>`;o.hidden=false;clearTimeout(pkT);pkT=setTimeout(()=>{o.hidden=true;o.innerHTML=''},4300)}else if(!k){$('peek').hidden=true;$('peek').innerHTML=''}
 $('evb').hidden=!S.ev||S.ph=='over';$('evb').textContent=S.ev?EV[S.ev]:'';const d=S.g+':'+S.rd;if(S.ev&&evN!=d&&!lock&&S.ph=='play'){evN=d;const o=$('evt');o.textContent=EV[S.ev];o.hidden=false;clearTimeout(evT);evT=setTimeout(()=>o.hidden=true,2300);snd('call')}}
/* ---------- place and mode ---------- */
const PN={},SN={},MD=['','',''],MS=['','',''];
const room3=pl=>S3.place?S3.place(pl):Promise.resolve();
// photos of what is chosen; a tap opens the page for it
// an Arabic name between Latin words is set a little larger, or it is hard to read
const nmS=n=>/[\u0600-\u06FF]/.test(n)&&W.dir=='ltr'?`<em class="arn" style="font-style:normal">${esc(n)}</em>`:esc(n);
const photo=i=>`pl/c${i}.webp`,JOB={},MI=[()=>cface('A'),()=>sface('thief'),()=>cface('J')],MZ=['12 16 76 108','12 46 76 58','14 14 72 92'];
const pics=(q,me,off)=>{const d=off?' disabled':'';return`<button class="pap pic" data-pg="pl"${d}><i class="pin"></i><i class="im" style="background-image:url(pl/${q.pl}.webp)"></i><b>${SN[q.pl]}</b><span>${T('place')}</span></button><button class="pap pic" data-pg="m"${d}><i class="pin"></i><i class="im">${MI[q.m]().replace(/viewBox="[^"]*"/,`viewBox="${MZ[q.m]}"`)}</i><b>${MS[q.m]}</b><span>${T('mode')}</span></button>`+(me?`<button class="pap pic" data-pg="me"><i class="pin"></i><i class="im old" style="background-image:url(${photo(ch)});background-position:50% 22%"></i><b>${nmS($('name').value.trim()||T('noname'))}</b><span>${T('who')}</span></button>`:'')};
function optL(){$('opt').innerHTML=pics(opt,true);if(mode!='join')$('lopt').innerHTML=pics(opt,false)}
// pages lie over the home screen or the lobby; closing one leaves whatever was under it
let pgT=0,pgF=null;const PG=['on','pl','m','me'];
function page(p){clearTimeout(pgT);for(const k of PG)$('pg'+k).hidden=k!=p;if(!p){optL();const f=pgF&&document.querySelector(`#${$('home').hidden?'lobby':'home'} [data-pg="${pgF}"]`);pgF=null;f?.focus({preventScroll:true});return}
 pgF=p;$('pg'+p).scrollTop=0;if(p=='pl')$('pkp').innerHTML=PLACES.map(k=>`<button class="shot" data-pl="${k}" aria-pressed="${k==opt.pl}"><i class="pin"></i><img src="pl/${k}.webp" alt="">${PN[k]}${k==opt.pl?`<b class="stamp">${T('here')}</b>`:''}</button>`).join('');
 if(p=='m')$('pkm').innerHTML=MODES.map((t,i)=>`<button class="pap sheet" data-m="${i}" aria-pressed="${i==opt.m}"><i class="pin"></i><b>${t}</b><span>${MD[i]}</span><i class="card">${MI[i]()}</i>${i==opt.m?`<b class="stamp">${T('chosen')}</b>`:''}</button>`).join('');
 if(p=='me')cast()}
// choosing puts the stamp down, then the page closes by itself
function chose(b,t){for(const x of b.parentNode.children){x.setAttribute('aria-pressed',x==b);x.querySelector('.stamp')?.remove()}b.insertAdjacentHTML('beforeend',`<b class="stamp hit">${t}</b>`);snd('place');ls.set('opt',opt);if(mode=='host')room?.presence({o:{...opt}}).catch(()=>{});clearTimeout(pgT);pgT=setTimeout(()=>{page('');room3(opt.pl)},620)}
$('pkp').onclick=e=>{const b=e.target.closest('[data-pl]');if(b){opt.pl=b.dataset.pl;chose(b,T('here'))}};
$('pkm').onclick=e=>{const b=e.target.closest('[data-m]');if(b){opt.m=+b.dataset.m;chose(b,T('chosen'))}};
$('opt').onclick=$('lopt').onclick=e=>{const b=e.target.closest('[data-pg]');if(b&&!b.disabled)page(b.dataset.pg)};
for(const b of document.querySelectorAll('[data-back]'))b.onclick=()=>{say('');page('')};
addEventListener('keydown',e=>{if(e.key=='Escape'&&pgF)page('')});
// on the website the host sends a link; it leads straight to his table. Somebody without a name fills in the poster first
let inv='';const link=()=>location.origin+location.pathname+'?t='+code;
$('share').onclick=async()=>{const u=link();try{if(navigator.share){await navigator.share({title:W.title,text:T('come'),url:u});return}}catch(e){if(e?.name=='AbortError')return}try{await navigator.clipboard.writeText(u);$('share').textContent=T('copied');setTimeout(()=>$('share').textContent=T('share'),1800)}catch{prompt(T('share'),u)}};
$('meok').onclick=()=>{const c=inv;inv='';$('meok').parentNode.hidden=true;$('pgme').classList.remove('inv');page('');if(c){page('on');connect(c,false)}};
function invited(){const c=new URLSearchParams(location.search).get('t');if(!window.SITE||!/^\d{4}$/.test(c||''))return;history.replaceState(null,'',location.pathname);$('code').value=c;const s=ls.get('seat');if(s?.mode=='host'&&s.code==c&&!$('res').hidden)return;if($('name').value.trim()){page('on');connect(c,false)}else{inv=c;page('me');$('meok').parentNode.hidden=false;$('pgme').classList.add('inv')}}
$('on').onclick=()=>{say('');page('on')};$('how').onclick=()=>$('rules').showModal();
function raise(v){up=v;$('look').innerHTML=IC[up?'eye':'fan'];cur3()}
function toggle(i){if(!V||V.ph!='play'||V.turn!=meIdx()||(V.last&&V.P.filter(has).length==1))return;if(sel.includes(i))sel=sel.filter(x=>x!=i);else if(sel.length<3)sel.push(i);
 for(const x of $('hand').children)x.setAttribute('aria-pressed',sel.includes(+x.dataset.i));cur3();btns(true,false)}
function btns(on,f){$('play').dataset.f=f?1:'';$('play').disabled=!on||f||sel.length<least(V,V.P[vpIdx()]);$('call').disabled=!on||!V.last;$('play').hidden=f||!sel.length;$('call').hidden=!V.last}
function sheet(S,m,lock){const o=$('ov');o.className='';o.hidden=false;const N=i=>esc(S.P[i].name),r=S.rev;
 if(lock){o.className='full';o.innerHTML=`<div class="port">${port(S.P[m].ch)}</div><div class="big">${N(m)}</div><button class="rnd" data-a="open" aria-label="${T('openC')}">${IC.fan}</button>`;return}
 const ring=q=>`<span class="ring" role="img" aria-label="${W.pulls(q.n)}">${[0,1,2,3,4,5].map(i=>`<i class="${i<q.n?'f':''}" style="--a:${i*60}deg"></i>`).join('')}</span>`;
 if(S.ph=='reveal'){o.innerHTML=`<span class="sr" role="status">${N(r.p)}: ${r.cards.map(c=>K[c]).join(W.sep)}. ${r.lie?T('lie'):T('honest')}</span>`;return}
 if(S.ph=='shoot'){const q=S.P[r.loser];const me2=S.P.findIndex(p=>p.id==pid);o.innerHTML=r.sh==m?`<span class="trig">${ring(q)}<button class="rnd late" data-a="fire" aria-label="${T('fire')}" disabled>${IC.fire}</button></span>`:r.loser==me2&&mode!='hot'?`<span class="trig">${ring(q)}<button class="rnd alt" data-a="no" aria-label="${T('no')}">${IC.no}</button></span>`:'';const b=o.querySelector('.late');if(b)setTimeout(()=>{b.disabled=false},q.n&&!S.m?2300:3400);return}
 if(S.ph=='shot'){const b=S.shot.bang;o.className=b||S.shot.saved?'bang':'';o.innerHTML=`<span class="sr" role="status">${N(S.shot.p)} ${b?T('out'):T('safe')}</span>`;return}
 if(S.ph=='over'){o.innerHTML=`<div class="big">${N(S.win)}</div><span class="sr">${T('won')}</span><div class="rowb">${mode=='join'?'':`<button class="rnd" data-a="again" aria-label="${T('again')}">${IC.again}</button>`}<button class="rnd alt" data-a="quit" aria-label="${T('quit')}">${IC.back}</button></div>`;return}
 o.hidden=true}

/* ---------- language ---------- */
function setLang(l,keep){if(!window.I18N[l])return;window.LNG=l;W=window.I18N[l];if(keep)ls.set('lang',l);const h=document.documentElement;h.lang=l;h.dir=W.dir;document.title=W.title;
 for(const[a,b]of[[K,W.K],[CH,W.CH],[bots,W.bots],[MODES,W.MODES],[MS,W.MS],[MD,W.MD],[PN,W.PN],[SN,W.SN],[JOB,W.JOB],[EV,W.EV],[TH,W.TH]])Object.assign(a,b);
 for(const k in SP)[SP[k].n,SP[k].d]=W.SP[k];EM.forEach((e,i)=>e[0]=W.EM[i]);
 for(const e of document.querySelectorAll('[data-i]'))e.textContent=W[e.dataset.i];for(const e of document.querySelectorAll('[data-ia]'))e.setAttribute('aria-label',W[e.dataset.ia]);for(const e of document.querySelectorAll('[data-ip]'))e.placeholder=W[e.dataset.ip];
 $('rl').innerHTML=W.R.map(x=>`<li>${x}</li>`).join('');$('rs').innerHTML=SK.map(k=>`<li><b>${SP[k].n}</b>: ${SP[k].d}.</li>`).join('')+`<li>${W.RS}</li>`;
 $('langs').innerHTML=Object.keys(window.I18N).map(k=>`<button data-l="${k}" lang="${k}" aria-pressed="${k==l}" aria-label="${window.I18N[k].name}">${window.I18N[k].short}</button>`).join('');lk2='';S3.sign?.(W.title)}
$('langs').onclick=e=>{const l=e.target.closest('[data-l]')?.dataset.l;if(!l||l==window.LNG)return;setLang(l,true);say('');acts();camL();micL();cast();optL();snd('flip');$('langs').querySelector(`[data-l="${l}"]`).focus({preventScroll:true})};
/* ---------- controls ---------- */
const myName=()=>$('name').value.trim().slice(0,12)||T('player');
const cast=()=>{$('cast').innerHTML=ORD.map(i=>`<button data-c="${i}" aria-pressed="${i==ch}" aria-label="${CH[i]}"><img src="${photo(i)}" alt=""></button>`).join('');$('ph').src=photo(ch);$('job').textContent=JOB[ch]};
$('cast').onclick=e=>{const b=e.target.closest('[data-c]');if(b){ch=+b.dataset.c;ls.set('ch',ch);snd('flip');for(const x of $('cast').children)x.setAttribute('aria-pressed',+x.dataset.c==ch);$('ph').src=photo(ch);$('job').textContent=JOB[ch]}};
$('name').value=ls.get('name')||'';$('name').oninput=()=>ls.set('name',$('name').value);
function home(){run++;fxN=pkN=0;evN=lastPh='';$('spd').hidden=$('peek').hidden=$('fx').hidden=$('evt').hidden=$('evb').hidden=true;$('sps').innerHTML='';offs.forEach(f=>f());offs=[];room?.leave?.().catch(()=>{});room=null;G=V=null;mode='';sel=[];lastV='';ems={};if(armed)arm(armed);S3.heads={};camL();S3.idle?.();optL();if(mic)micOff(0);micS=0;$('toast').hidden=true;for(const k in spk)delete spk[k];for(const k in nextAt)delete nextAt[k];$('mic').hidden=false;mixBed();$('ov').hidden=true;show('home');
 const s=ls.get('seat');$('res').hidden=!(s&&Date.now()-s.at<108e5&&(s.mode=='join'||s.G&&s.G.ver==3&&s.G.ph!='over'))}
$('solo').onclick=()=>{run++;mode='solo';begin(fill([{id:pid,name:myName(),ch}]))};
$('hot').onclick=()=>{run++;mode='hot';$('h0').value=myName();lobbyView()};
$('mk').onclick=()=>connect(String(1000+ri(9000)),true);
$('jn').onclick=()=>{const c=$('code').value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'');c.length==4?connect(c,false):say(T('four'))};
$('res').onclick=()=>{const s=ls.get('seat');if(!s)return;if(s.G){opt.m=s.G.m;opt.pl=s.G.pl}if(s.mode=='host')connect(s.code,true,s.G);else if(s.mode=='join')connect(s.code,false);else{const my=++run;mode=s.mode;room3(opt.pl).then(()=>{if(my!=run)return;G=s.G;unlocked=-1;commit()})}};
$('go').onclick=()=>{if(mode=='hot'){const n=[0,1,2,3].map(i=>$('h'+i).value.trim()).filter(Boolean);begin(fill((n.length?n:[T('player')]).map((x,i)=>({id:'h'+i,name:x,ch:ORD[(ORD.indexOf(ch)+i)%5]}))))}else begin(fill([{id:pid,name:myName(),ch},...guests().slice(0,3)]))};
$('back').onclick=$('quit').onclick=home;
$('hand').onclick=e=>{const b=e.target.closest('[data-i]');if(b)toggle(+b.dataset.i)};
$('look').onclick=()=>raise(!up);$('menu').innerHTML=IC.menu;$('menu').onclick=()=>$('bar').classList.toggle('open');
$('play').onclick=()=>send({k:'play',c:[...sel]});$('call').onclick=()=>send({k:'call'});
$('tags').onclick=e=>{const b=e.target.closest('[data-p]');if(b)target(+b.dataset.p)};
$('ov').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a=='open'){unlocked=meIdx();$('ov').hidden=true;draw()}if(a=='fire'){e.target.disabled=true;send({k:'fire'})}if(a=='no'&&Date.now()>coolT){coolT=Date.now()+1700;showEm(vpIdx(),5);if(net2())room?.presence({em:{i:5,t:Date.now()}}).catch(()=>{})}if(a=='quit')home();
 if(a=='again'){if(mode=='host'){G=V=null;$('ov').hidden=true;S3.idle?.();room.presence({st:null}).catch(()=>{});lobbyView()}else begin(G.P.map(({id,name,ch,bot})=>({id,name,ch,bot})))}};
const acts=()=>{$('acts').innerHTML=`<button data-o aria-label="${T('throwS')}" aria-expanded="${open}">${IC[open?'back':'shoe']}</button>`+(!open?'':(row?EM.slice(0,5).map((t,i)=>`<button data-e="${i}" class="w">${t[0]}</button>`).join(''):Object.entries(TH).map(([k,t])=>`<button data-t="${k}" aria-label="${T('throwX')} ${t}" aria-pressed="${armed==k}">${IC[k]}</button>`).join(''))+`<button data-r aria-label="${row?T('throwM'):T('talk')}">${IC[row?'shoe':'chat']}</button>`)};
$('acts').onclick=e=>{const b=e.target.closest('button');if(!b||!V)return;if('o' in b.dataset){open=!open;row=0;if(armed)arm(armed);acts();return}if('r' in b.dataset){row^=1;if(armed)arm(armed);acts();return}if(b.dataset.t){arm(b.dataset.t);return}
 const i=+b.dataset.e,f=vpIdx();if(meIdx()<0&&mode!='hot'||Date.now()<coolT)return;coolT=Date.now()+900;showEm(f,i);if(net2())room?.presence({em:{i,t:Date.now()}}).catch(()=>{})};
const sl=()=>{$('snd').innerHTML=IC[mute?'off':'on'];$('snd').setAttribute('aria-pressed',!mute)},camL=()=>{const o=S3.view?.()||0;$('cam').innerHTML=IC[['eye','film','cam'][o]];$('cam').setAttribute('aria-label',T('cam')[o])},musL=()=>{for(const b of[$('mus'),$('mus2')]){b.innerHTML=IC[quiet?'nonote':'note'];b.setAttribute('aria-pressed',!quiet)}};
$('snd').onclick=()=>{mute=!mute;ls.set('mute',mute);sl();mixBed()};$('mus').onclick=$('mus2').onclick=()=>{quiet=!quiet;ls.set('quiet',quiet);if(!quiet&&mute){mute=false;ls.set('mute',false);sl()}musL();music();mixBed()};$('mic').onclick=()=>mic?micMute(!mic.muted):micOn();$('cam').onclick=()=>{S3.view?.((S3.view()+1)%3);ls.set('view2',S3.view());camL()};$('rul').onclick=()=>$('rules').showModal();$('rc').onclick=()=>$('rules').close();
if(!S3.ok)document.body.classList.add('nogl');
if(ls.get('view2')!=null)S3.view?.(ls.get('view2')==2?0:ls.get('view2'));setLang(window.LNG);acts();sl();musL();micL();cast();home();invited();
// allowing the microphone reloads the page: go straight back to the same table
{const t=ls.get('micTry'),s=ls.get('seat');ls.set('micTry',0);if(t&&Date.now()-t<30000&&s&&(s.mode=='host'||s.mode=='join')&&Date.now()-s.at<108e5){$('res').click();toast(T('backMic'))}}
}
