/* Chess rules + computer player. Squares are 0x88 indexes inside, names like "e4" outside.
   Used by the page directly (Chess()) and as a Web Worker for thinking. */
function Chess(){
const KN=[-33,-31,-18,-14,14,18,31,33],BD=[-17,-15,15,17],RD=[-16,-1,1,16],KD=[...BD,...RD],DIR=[0,0,KN,BD,RD,KD,KD];
const L=' PNBRQK',b=new Int8Array(128);
let stm=1,cas=0,ep=-1,half=0,full=1,h1=0,h2=0,ks=[-1,-1],st=[];
let seed=20270101;const rnd=()=>{seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0;let t=seed;t=Math.imul(t^t>>>13,3266489917);return t^t>>>16};
const Z1=new Int32Array(13*128).map(rnd),Z2=new Int32Array(13*128).map(rnd),C1=new Int32Array(16).map(rnd),C2=new Int32Array(16).map(rnd),E1=new Int32Array(128).map(rnd),E2=new Int32Array(128).map(rnd),S1=rnd(),S2=rnd();
const CM=new Int8Array(128).fill(15);CM[0]=13;CM[7]=14;CM[4]=12;CM[112]=7;CM[119]=11;CM[116]=3;
const nm=s=>'abcdefgh'[s&7]+((s>>4)+1),sq=n=>n.charCodeAt(0)-97+(n.charCodeAt(1)-49)*16;
const put=(s,p)=>{b[s]=p;const i=(p+6)*128+s;h1^=Z1[i];h2^=Z2[i];if(p===6)ks[0]=s;else if(p===-6)ks[1]=s};
const rem=s=>{const i=(b[s]+6)*128+s;h1^=Z1[i];h2^=Z2[i];b[s]=0};
function load(fen){const f=fen.split(' ');b.fill(0);h1=h2=0;ks=[-1,-1];st=[];let r=7,c=0;
 for(const x of f[0]){if(x==='/'){r--;c=0}else if(x>'0'&&x<'9')c+=+x;else{const k=L.indexOf(x.toUpperCase());put(r*16+c,x<'a'?k:-k);c++}}
 stm=f[1]==='b'?-1:1;cas=0;for(const x of f[2]||'-')cas|={K:1,Q:2,k:4,q:8}[x]||0;ep=f[3]&&f[3]!=='-'?sq(f[3]):-1;half=+f[4]||0;full=+f[5]||1;
 h1^=C1[cas];h2^=C2[cas];if(ep>=0){h1^=E1[ep];h2^=E2[ep]}if(stm<0){h1^=S1;h2^=S2}}
function fen(){let o='';for(let r=7;r>=0;r--){let e=0;for(let c=0;c<8;c++){const p=b[r*16+c];if(!p)e++;else{if(e)o+=e;e=0;o+=p>0?L[p]:L[-p].toLowerCase()}}if(e)o+=e;if(r)o+='/'}
 return o+(stm>0?' w ':' b ')+((cas&1?'K':'')+(cas&2?'Q':'')+(cas&4?'k':'')+(cas&8?'q':'')||'-')+' '+(ep<0?'-':nm(ep))+' '+half+' '+full}
function att(s,by){if(s<0)return false;let t;
 t=s-15*by;if(!(t&136)&&b[t]===by)return true;t=s-17*by;if(!(t&136)&&b[t]===by)return true;
 for(const d of KN){t=s+d;if(!(t&136)&&b[t]===2*by)return true}
 for(const d of KD){t=s+d;if(!(t&136)&&b[t]===6*by)return true}
 for(const d of BD){t=s+d;while(!(t&136)){const p=b[t]*by;if(p){if(p===3||p===5)return true;break}if(b[t])break;t+=d}}
 for(const d of RD){t=s+d;while(!(t&136)){const p=b[t]*by;if(p){if(p===4||p===5)return true;break}if(b[t])break;t+=d}}
 return false}
const inCheck=()=>att(ks[stm>0?0:1],-stm);
/* move int: from | to<<7 | promo<<14 | flag<<17  (1 double push, 2 en passant, 3 castle) */
function gen(caps){const o=[];for(let s=0;s<120;s++){if(s&8){s+=7;continue}const p=b[s]*stm;if(p<=0)continue;
 if(p===1){const f=16*stm,t=s+f,last=(t>>4)===(stm>0?7:0);
  if(!(t&136)&&!b[t]){if(last)for(const q of caps?[5]:[5,2,4,3])o.push(s|t<<7|q<<14);else if(!caps){o.push(s|t<<7);if((s>>4)===(stm>0?1:6)&&!b[t+f])o.push(s|(t+f)<<7|1<<17)}}
  for(const d of [f-1,f+1]){const u=s+d;if(u&136)continue;if(b[u]*stm<0){if(last)for(const q of caps?[5]:[5,2,4,3])o.push(s|u<<7|q<<14);else o.push(s|u<<7)}else if(u===ep)o.push(s|u<<7|2<<17)}
 }else{const sl=p>2&&p<6;for(const d of DIR[p]){let t=s+d;while(!(t&136)){const q=b[t]*stm;if(q>0)break;if(q<0||!caps)o.push(s|t<<7);if(q||!sl)break;t+=d}}
  if(p===6&&!caps){const k=stm>0?1:4,h=stm>0?4:116;if(s===h){
   if(cas&k&&b[h+3]===4*stm&&!b[h+1]&&!b[h+2]&&!att(h,-stm)&&!att(h+1,-stm))o.push(h|(h+2)<<7|3<<17);
   if(cas&k*2&&b[h-4]===4*stm&&!b[h-1]&&!b[h-2]&&!b[h-3]&&!att(h,-stm)&&!att(h-1,-stm))o.push(h|(h-2)<<7|3<<17)}}}}
 return o}
function make(m){const f=m&127,t=m>>7&127,q=m>>14&7,g=m>>17,p=b[f],c=b[t];st.push([m,c,cas,ep,half,h1,h2]);
 if(c)rem(t);rem(f);put(t,q?q*stm:p);if(g===2)rem(t-16*stm);if(g===3){const r=t>f?t+1:t-2,z=t>f?t-1:t+1;rem(r);put(z,4*stm)}
 h1^=C1[cas];h2^=C2[cas];cas&=CM[f]&CM[t];h1^=C1[cas];h2^=C2[cas];if(ep>=0){h1^=E1[ep];h2^=E2[ep]}ep=g===1?f+16*stm:-1;if(ep>=0){h1^=E1[ep];h2^=E2[ep]}
 half=c||p===stm?0:half+1;if(stm<0)full++;stm=-stm;h1^=S1;h2^=S2;
 if(att(ks[stm>0?1:0],stm)){unmake();return false}return true}
function unmake(){const [m,c,cs,e,hf,a,z]=st.pop(),f=m&127,t=m>>7&127,q=m>>14&7,g=m>>17;stm=-stm;if(stm<0)full--;
 const p=q?stm:b[t];b[t]=c;b[f]=p;if(p===6)ks[0]=f;else if(p===-6)ks[1]=f;if(g===2)b[t-16*stm]=-stm;if(g===3){const r=t>f?t+1:t-2,y=t>f?t-1:t+1;b[y]=0;b[r]=4*stm}
 cas=cs;ep=e;half=hf;h1=a;h2=z}
function legal(){return gen().filter(m=>make(m)&&(unmake(),true))}
const uci=m=>nm(m&127)+nm(m>>7&127)+(m>>14&7?L[m>>14&7].toLowerCase():'');
const find=u=>legal().find(m=>uci(m)===u);
function san(m){const f=m&127,t=m>>7&127,p=Math.abs(b[f]),c=b[t]||m>>17===2;let s;
 if(m>>17===3)s=t>f?'O-O':'O-O-O';else if(p===1)s=(c?nm(f)[0]+'x':'')+nm(t)+(m>>14&7?'='+L[m>>14&7]:'');
 else{const o=legal().filter(x=>x!==m&&(x>>7&127)===t&&b[x&127]===b[f]);let d='';if(o.length)d=!o.some(x=>(x&7)===(f&7))?nm(f)[0]:!o.some(x=>(x>>4&7)===f>>4)?nm(f)[1]:nm(f);s=L[p]+d+(c?'x':'')+nm(t)}
 make(m);if(inCheck())s+=legal().length?'+':'#';unmake();return s}
function reps(){let n=1;for(let i=st.length-2;i>=0&&i>=st.length-half;i-=2)if(st[i][5]===h1&&st[i][6]===h2)n++;return n}
function poor(){let n=0,bs=[];for(let s=0;s<120;s++){if(s&136)continue;const p=Math.abs(b[s]);if(!p||p===6)continue;if(p===1||p>3)return false;n++;if(p===3)bs.push((s>>4)+s&1)}return n<2||bs.length===n&&bs.every(x=>x===bs[0])}
function status(){const chk=inCheck();if(!legal().length)return chk?{over:1,r:-stm,why:'mate',chk}:{over:1,r:0,why:'stale',chk};
 if(poor())return{over:1,r:0,why:'poor',chk};if(half>=100)return{over:1,r:0,why:'fifty',chk};if(reps()>=3)return{over:1,r:0,why:'three',chk};return{over:0,chk}}
/* ---- evaluation ---- */
const V=[0,100,320,330,500,900,0],T=[0,
[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]];
function evalu(){let v=0,ph=0,w=0;const bp=[0,0],pw=[],wf=new Uint8Array(10),bf=new Uint8Array(10);
 for(let s=0;s<120;s++){if(s&8){s+=7;continue}const p=b[s];if(!p)continue;const a=p>0?p:-p,f=s&7,r=s>>4;if(a===6)continue;
  if(a>1)ph+=a<4?1:a===4?2:4;if(a===1){pw.push(s);(p>0?wf:bf)[f+1]++}if(a===3)bp[p>0?0:1]++;
  const x=V[a]+T[a][(p>0?7-r:r)*8+f];v+=p>0?x:-x}
 const eg=ph<9;for(const s of pw){const p=b[s],f=(s&7)+1,r=p>0?s>>4:7-(s>>4),me=p>0?wf:bf,ot=p>0?bf:wf;let x=0;if(me[f]>1)x-=10;if(!me[f-1]&&!me[f+1])x-=12;if(!ot[f]&&!ot[f-1]&&!ot[f+1])x+=(eg?12:5)*r;v+=p*x}
 if(bp[0]>1)v+=30;if(bp[1]>1)v-=30;
 if(ks[0]>=0&&ks[1]>=0){const K=T[eg?7:6];v+=K[(7-(ks[0]>>4))*8+(ks[0]&7)]-K[(ks[1]>>4)*8+(ks[1]&7)];
  if(eg&&Math.abs(v)>300){const l=v>0?ks[1]:ks[0],d=Math.max(Math.abs((ks[0]>>4)-(ks[1]>>4)),Math.abs((ks[0]&7)-(ks[1]&7))),e=Math.abs((l>>4)-3.5)+Math.abs((l&7)-3.5);v+=(v>0?1:-1)*(e*12+(8-d)*9)}}
 return v*stm}
/* ---- search ---- */
const TN=1<<18,tk=new Int32Array(TN),tk2=new Int32Array(TN),tm=new Int32Array(TN),ts=new Int16Array(TN),td=new Int8Array(TN),tf=new Int8Array(TN);
let end=0,nodes=0,stop=false,kil=[],his=new Int32Array(13*128);
const sortM=(ms,h,p)=>{const k=ms.map(m=>{if(m===h)return 1e9;const c=b[m>>7&127];if(c)return 1e7+Math.abs(c)*100-Math.abs(b[m&127]);if(m>>14&7)return 9e6;const z=kil[p];if(z&&(z[0]===m||z[1]===m))return 8e6;return his[(b[m&127]+6)*128+(m>>7&127)]});return ms.map((m,i)=>[k[i],m]).sort((a,c)=>c[0]-a[0]).map(x=>x[1])};
function qs(a,z,ply){nodes++;const chk=ply<40&&inCheck();let v=-30000+ply;if(!chk){v=evalu();if(v>=z||ply>60)return v;if(v>a)a=v}
 let n=0;for(const m of sortM(gen(!chk),0,99)){if(!chk&&!(m>>14&7)&&v+V[Math.abs(b[m>>7&127])||1]+200<a)continue;if(!make(m))continue;n++;const s=-qs(-z,-a,ply+1);unmake();if(s>v)v=s;if(s>a)a=s;if(a>=z)break}
 return v}
function ab(d,a,z,ply,nul){if((++nodes&1023)===0&&Date.now()>end)stop=true;if(stop)return 0;
 if(ply&&(half>=100||reps()>1||poor()))return 0;const chk=inCheck();if(chk)d++;if(d<=0)return qs(a,z,ply);
 const i=h1&TN-1;let hm=0;if(tk[i]===h1&&tk2[i]===h2){hm=tm[i];if(ply&&td[i]>=d){let s=ts[i];if(s>29000)s-=ply;if(s<-29000)s+=ply;if(tf[i]===0||tf[i]===1&&s>=z||tf[i]===2&&s<=a)return s}}
 if(nul&&!chk&&d>2&&ply&&evalu()>=z){let big=false;for(let s=0;s<120;s++)if(!(s&136)&&b[s]*stm>1&&b[s]*stm<6){big=true;break}
  if(big){st.push([0,0,cas,ep,half,h1,h2]);if(ep>=0){h1^=E1[ep];h2^=E2[ep]}ep=-1;half=0;stm=-stm;h1^=S1;h2^=S2;const s=-ab(d-3,-z,-z+1,ply+1,false);const o=st.pop();stm=-stm;ep=o[3];half=o[4];h1=o[5];h2=o[6];if(stop)return 0;if(s>=z)return z}}
 const a0=a;let best=-31000,bm=0,n=0;
 for(const m of sortM(gen(),hm,ply)){const q=!b[m>>7&127]&&!(m>>14&7);if(!make(m))continue;n++;let s;
  if(n===1)s=-ab(d-1,-z,-a,ply+1,true);else{const r=q&&!chk&&d>2&&n>4?1:0;s=-ab(d-1-r,-a-1,-a,ply+1,true);if(s>a&&(r||s<z))s=-ab(d-1,-z,-a,ply+1,true)}
  unmake();if(stop)return 0;if(s>best){best=s;bm=m}if(s>a)a=s;if(a>=z){if(q){const k=kil[ply]||(kil[ply]=[0,0]);if(k[0]!==m){k[1]=k[0];k[0]=m}his[(b[m&127]+6)*128+(m>>7&127)]+=d*d}break}}
 if(!n)return chk?-30000+ply:0;
 let s=best;if(s>29000)s+=ply;if(s<-29000)s-=ply;tk[i]=h1;tk2[i]=h2;tm[i]=bm;ts[i]=s;td[i]=d;tf[i]=best>=z?1:best<=a0?2:0;return best}
function best({ms=1000,depth=30,noise=0,slip=0}={}){end=Date.now()+ms;stop=false;nodes=0;kil=[];his.fill(0);const ms0=legal();if(!ms0.length)return null;
 if(noise||slip){if(Math.random()<slip)return{mv:uci(ms0[Math.random()*ms0.length|0]),score:0,depth:0};
  let t=null;for(const m of ms0){make(m);let s=-ab(depth-1,-31000,31000,1,true);if(status().r===0)s=0;unmake();if(stop)break;s+=(Math.random()-.5)*2*noise;if(!t||s>t.score)t={mv:uci(m),score:s,depth}}return t||{mv:uci(ms0[0]),score:0,depth:0}}
 let r={mv:uci(ms0[0]),score:0,depth:0};for(let d=1;d<=depth;d++){const s=ab(d,-31000,31000,0,false);if(stop)break;const i=h1&TN-1;if(tk[i]===h1&&tk2[i]===h2&&tm[i])r={mv:uci(tm[i]),score:s,depth:d,nodes};if(Math.abs(s)>29000||ms0.length===1&&d>3)break}return r}
load('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
return{load,fen,status,best,
 turn:()=>stm,at:n=>b[sq(n)],
 pieces(){const o={};for(let s=0;s<120;s++)if(!(s&136)&&b[s])o[nm(s)]=b[s];return o},
 moves:()=>legal().map(uci),
 play(u){const m=find(u);if(m===undefined)return null;const o={uci:u,cap:b[m>>7&127]||(m>>17===2?-stm:0),castle:m>>17===3,san:san(m)};make(m);return o},
 undo(){if(st.length)unmake()},
 king:()=>{const s=ks[stm>0?0:1];return s<0?null:nm(s)},
 setTurn(t){if(stm!==t){stm=t;h1^=S1;h2^=S2}},
 perft(d){if(!d)return 1;let n=0;for(const m of gen())if(make(m)){n+=this.perft(d-1);unmake()}return n}}
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){const C=Chess();onmessage=e=>{const{id,fen,mv,opt}=e.data;C.load(fen);for(const u of mv||[])C.play(u);postMessage({id,r:C.best(opt)})}}
if(typeof module!=='undefined')module.exports=Chess;
