/* The website's own table connection. It offers the same small interface as the room inside Claude, so the game does not know the difference.
   The host's phone is the hub: every friend has one link to it.
   Way 1: a direct link between the browsers (WebRTC through PeerJS; its free server only introduces the two).
   Way 2: where a network blocks that, the same messages go through a public MQTT relay, encrypted with a key only the two ends have. */
(()=>{
window.SITE=true;
for(const[l,a,b]of[['ar','ما كدرنا نتصل. شوف الإنترنت وجرّب مرة ثانية.','المايك ما مسموح. اسمح بيه من إعدادات المتصفح لهذا الموقع.'],['de','Keine Verbindung. Prüfe dein Internet und versuch es noch einmal.','Das Mikrofon ist nicht erlaubt. Erlaube es in den Browser-Einstellungen für diese Seite.'],['en','Couldn’t connect. Check your internet and try again.','The microphone isn’t allowed. Allow it for this site in your browser settings.']])Object.assign(window.I18N[l],{noOn:a,noJoin:a,denyMic:b});
const NET=window.KB_NET||{peer:{},mq:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],late:4500},NS='tisch-der-luegner/2/';
const rnd=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('');
let me;try{me=sessionStorage.getItem('kb_peer')}catch{}if(!me){me=rnd();try{sessionStorage.setItem('kb_peer',me)}catch{}}
const enc=new TextEncoder(),dec=new TextDecoder(),b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),un64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));

/* ---- the smallest MQTT 3.1.1 client that does the job: connect, subscribe, publish, ping ---- */
function mqtt(url,topic,onmsg,onup){let ws,dead=false,up=false,buf=new Uint8Array(0),ping,wait=800;
 const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]},pkt=(h,body)=>{let n=body.length;const l=[];do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);const o=new Uint8Array(1+l.length+body.length);o[0]=h;o.set(l,1);o.set(body,1+l.length);return o};
 const open=()=>{if(dead)return;try{ws=new WebSocket(url,'mqtt')}catch{return}ws.binaryType='arraybuffer';buf=new Uint8Array(0);
  ws.onopen=()=>ws.send(pkt(0x10,[...str('MQTT'),4,2,0,50,...str('tl'+rnd())]));
  ws.onmessage=e=>{const x=new Uint8Array(e.data),j=new Uint8Array(buf.length+x.length);j.set(buf);j.set(x,buf.length);buf=j;for(;;){if(buf.length<2)return;let n=0,k=1,m=1;for(;;){if(k>=buf.length)return;const d=buf[k++];n+=(d&127)*m;m*=128;if(!(d&128))break;if(k>5)return ws.close()}if(buf.length<k+n)return;const h=buf[0]>>4,b=buf.slice(k,k+n);buf=buf.slice(k+n);
   if(h==2){if(b[1])return ws.close();ws.send(pkt(0x82,[0,1,...str(topic),0]))}else if(h==9){up=true;wait=800;onup?.()}else if(h==3){const t=b[0]<<8|b[1];try{onmsg(JSON.parse(dec.decode(b.slice(2+t))))}catch{}}}};
  ws.onclose=()=>{up=false;if(!dead)setTimeout(open,wait=Math.min(wait*2,15000))};ws.onerror=()=>{}};
 open();ping=setInterval(()=>{if(up&&ws.readyState==1)ws.send(new Uint8Array([0xc0,0]))},25000);
 return{get up(){return up&&ws.readyState==1},pub(t,o){if(!up||ws.readyState!=1)return;const p=enc.encode(JSON.stringify(o)),h=str(t),b=new Uint8Array(h.length+p.length);b.set(h);b.set(p,h.length);ws.send(pkt(0x30,b))},close(){dead=true;clearInterval(ping);try{ws.close()}catch{}}}}
/* a sealed line over the relay. Encrypting takes a moment, so both directions keep their order in a queue */
const EC={name:'ECDH',namedCurve:'P-256'},S=crypto.subtle,pair=()=>S.generateKey(EC,false,['deriveKey']),pubOf=async k=>b64(await S.exportKey('raw',k.publicKey)),joint=async(k,p)=>S.deriveKey({name:'ECDH',public:await S.importKey('raw',un64(p),EC,false,[])},k.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
function sealed(key,post){let out=Promise.resolve(),inn=Promise.resolve();const L={kind:'relay',last:Date.now(),send(o){out=out.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12));post(b64(iv)+'.'+b64(await S.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(o)))))}).catch(()=>{})},take(t){inn=inn.then(async()=>{const[a,b]=String(t).split('.');const m=JSON.parse(dec.decode(await S.decrypt({name:'AES-GCM',iv:un64(a)},key,un64(b))));L.last=Date.now();L.onmsg?.(m)}).catch(()=>{})},close(){}};return L}
const direct=(dc,done)=>{const L={kind:'direct',last:Date.now(),send(o){if(dc.open)try{dc.send(o)}catch{}},close(){try{dc.close()}catch{}}};dc.on('data',m=>{L.last=Date.now();if(m&&typeof m=='object')L.onmsg?.(m)});const end=()=>{L.onclose?.();L.onclose=null};dc.on('close',end);dc.on('error',end);if(dc.open)done(L);else dc.on('open',()=>done(L));return L};

async function join(name){const code=String(name).replace(/\D/g,'').slice(0,6),host=!!window.KB_HOST,topic=NS+code;let gone=false,mineP={},hs=[],dead=[];const others=new Map(),evs={},links=new Map(),bag=[];
 const list=()=>[{peer:me,sameTab:true,isMe:true,presence:mineP,updatedAt:Date.now()},...others.values()];let fq=0;const fire=()=>{if(!fq)fq=setTimeout(()=>{fq=0;if(!gone)for(const h of hs)h({peers:list()})},4)};
 const merge=(o,d)=>{const n={...o,...d};for(const k in n)if(n[k]===null)delete n[k];return n},put=(id,d,full)=>{const o=others.get(id);others.set(id,{peer:id,sameTab:false,isMe:false,presence:merge(full?{}:o?.presence||{},d),updatedAt:Date.now()});fire()};
 const tell=(o,not)=>{for(const[id,L]of links)if(id!=not)L.send(o)},hear=(id,n,d)=>{for(const f of evs[n]||[])f({peer:id,sameTab:false,data:d})};
 // what only the host may say is never taken from a guest
 const clean=d=>{if(!d||typeof d!='object'||Array.isArray(d))return{};const{host:_,st:_2,bf:_3,o:_4,...r}=d;return r};
 let first,opened=new Promise(r=>first=r),peer=null;
 /* ---- the host: takes links, keeps everyone's state, passes it on ---- */
 function take(L){let id=null;L.onmsg=m=>{if(m.t=='j'&&typeof m.id=='string'&&/^[0-9a-f]{16}$/.test(m.id)&&m.id!=me){if(!links.has(m.id)&&links.size>=7)return L.close();const old=links.get(m.id);id=m.id;links.set(id,L);if(old&&old!=L){old.onclose=null;old.close()}put(id,clean(m.p),true);L.send({t:'s',a:list().map(p=>[p.peer,p.presence])});tell({t:'p',i:id,d:others.get(id).presence,f:1},id)}
   else if(!id||links.get(id)!=L)return;else if(m.t=='p'){const d=clean(m.d);put(id,d);tell({t:'p',i:id,d},id)}else if(m.t=='e'){hear(id,m.n,m.d);tell({t:'e',i:id,n:m.n,d:m.d},id)}else if(m.t=='b')drop(id,L)};L.onclose=()=>id&&drop(id,L)}
 const drop=(id,L)=>{if(links.get(id)!=L)return;links.delete(id);others.delete(id);L.onclose=null;L.close();tell({t:'x',i:id});fire()};
 function hostPeer(){if(gone||!window.Peer)return;peer=new Peer('tdl2-'+code,{debug:0,...NET.peer});peer.on('open',()=>first(true));peer.on('connection',dc=>direct(dc,take));peer.on('disconnected',()=>setTimeout(()=>{if(!gone&&peer&&!peer.destroyed&&peer.disconnected)try{peer.reconnect()}catch{}},1200));
  // after a reload the server may still hold our own old name for a while
  peer.on('error',e=>{if(gone)return;if(['unavailable-id','network','server-error','socket-error','socket-closed'].includes(e.type)){const p=peer;peer=null;try{p.destroy()}catch{}setTimeout(hostPeer,2500)}})}
 async function hostRelay(){const k=await pair(),pub=await pubOf(k),un=new Map();for(const u of NET.mq){const q=mqtt(u,topic+'/h',async m=>{if(typeof m.f!='string'||!/^[0-9a-f]{16}$/.test(m.f))return;const key=u+m.f;if(typeof m.k=='string'){let L=un.get(key);if(!L||L.k!=m.k){if(un.size>40)return;const post=e=>q.pub(topic+'/'+m.f,{e});L=sealed(await joint(k,m.k),post);L.k=m.k;un.set(key,L);const c=L.close;L.close=()=>{if(un.get(key)==L)un.delete(key);c()};take(L)}q.pub(topic+'/'+m.f,{k:pub})}else if(typeof m.e=='string'){const L=un.get(key);if(L)L.take(m.e);else q.pub(topic+'/'+m.f,{r:1})}},()=>first(true));bag.push(q)}}
 /* ---- a guest: one link to the host, looked for again whenever it breaks ---- */
 let up=null,since=0,tries=[];
 function guestUse(L){if(gone||up)return L.close();up=L;for(const f of tries)if(f.L!=L)f.stop();tries=tries.filter(f=>f.L==L);L.onclose=lost;first(true);window.KB_LINK=L.kind}
 function guestTry(L,ready){L.onmsg=m=>{if(m.t=='s'){if(!up)guestUse(L);if(up!=L)return;others.clear();for(const[i,p]of m.a||[])if(i!=me)put(i,p,true);fire()}else if(up!=L)return;else if(m.t=='p'&&m.i!=me)put(m.i,m.d,m.f);else if(m.t=='x'){others.delete(m.i);fire()}else if(m.t=='e')hear(m.i,m.n,m.d);else if(m.t=='b'){others.clear();fire()}};if(ready)L.send({t:'j',id:me,p:mineP})}
 function viaPeer(){if(!window.Peer)return;let p,dc,t,end=false;const f={L:null,stop(){end=true;clearTimeout(t);try{p?.destroy()}catch{}}};tries.push(f);const go=()=>{if(end||gone)return;try{p?.destroy()}catch{}p=new Peer({debug:0,...NET.peer});const again=()=>{if(!end&&!up){clearTimeout(t);t=setTimeout(go,2500)}};p.on('open',()=>{dc=p.connect('tdl2-'+code,{reliable:true,serialization:'json'});if(!dc)return again();f.L=direct(dc,L=>guestTry(L,true));clearTimeout(t);t=setTimeout(()=>{if(up!=f.L)go()},9000)});p.on('error',again)};go()}
 async function viaRelay(){const k=await pair(),pub=await pubOf(k);if(gone||up)return;for(const u of NET.mq){let L=null,t;const f={get L(){return L},stop(){clearInterval(t);q.close()}},q=mqtt(u,topic+'/'+me,async m=>{if(typeof m.k=='string'&&!L){L={};const key=await joint(k,m.k);L=sealed(key,e=>q.pub(topic+'/h',{f:me,e}));clearInterval(t);const c=L.close;L.close=()=>{f.stop();c()};guestTry(L,true)}else if(typeof m.e=='string')L?.take?.(m.e);else if(m.r&&L&&up==L&&Date.now()-L.last>3500)lost()},()=>{if(!L)q.pub(topic+'/h',{f:me,k:pub})});t=setInterval(()=>{if(!L)q.pub(topic+'/h',{f:me,k:pub})},1500);tries.push(f)}}
 function look(){if(gone)return;viaPeer();setTimeout(()=>{if(!up&&!gone)viaRelay()},NET.late)}
 function lost(){if(gone)return;const L=up;up=null;if(L){L.onclose=null;L.close()}for(const f of tries)f.stop();tries=[];others.clear();fire();since=Date.now();look()}
 /* ---- signs of life, both ways. A phone that slept for a while must not count that as silence of the others ---- */
 let tick=Date.now();const beat=setInterval(()=>{const n=Date.now();if(n-tick>6000){for(const L of links.values())L.last=n;if(up)up.last=n}tick=n;if(host){for(const[id,L]of[...links]){if(n-L.last>9000)drop(id,L);else L.send({t:'.'})}}else if(up){if(n-up.last>9000)lost();else up.send({t:'.'})}else if(since&&n-since>120000){since=0;for(const f of dead)f()}},2000);bag.push({close:()=>clearInterval(beat)});
 const wake=()=>{if(document.hidden||gone)return;if(host&&peer&&!peer.destroyed&&peer.disconnected)try{peer.reconnect()}catch{}try{navigator.wakeLock?.request('screen').then(l=>{lock=l;if(gone)l.release()},()=>{})}catch{}};let lock=null;document.addEventListener('visibilitychange',wake);wake();
 const bye=()=>{if(host)tell({t:'b'});else up?.send({t:'b'})};addEventListener('pagehide',bye);
 const R={presence:async p=>{mineP=merge(mineP,p);if(host)tell({t:'p',i:me,d:p});else up?.send({t:'p',d:p});fire()},peers:list,onPeers(h,d){hs.push(h);if(d)dead.push(d);fire();return()=>{hs=hs.filter(x=>x!=h);dead=dead.filter(x=>x!=d)}},on(n,f){(evs[n]??=[]).push(f);return()=>{evs[n]=evs[n].filter(x=>x!=f)}},
  emit:async(n,d)=>{if(host)tell({t:'e',i:me,n,d});else up?.send({t:'e',n,d})},
  async leave(){if(gone)return;bye();gone=true;removeEventListener('pagehide',bye);document.removeEventListener('visibilitychange',wake);try{lock?.release()}catch{}setTimeout(()=>{for(const L of links.values())L.close();for(const f of tries)f.stop();up?.close();try{peer?.destroy()}catch{}for(const b of bag)b.close()},250)}};
 if(host){hostPeer();hostRelay().catch(()=>{})}else look();
 // the host needs one open way; a guest goes on looking in the background, the lobby shows that nobody was found yet
 const ok=await Promise.race([opened,new Promise(r=>setTimeout(r,host?11000:10000,false))]);if(host&&!ok){await R.leave();throw Error('offline')}window.__room=R;return R}
window.claude={use:async n=>n=='room'?{join}:null};
})();
