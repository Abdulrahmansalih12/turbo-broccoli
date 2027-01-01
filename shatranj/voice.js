/* Voice between the phones at one table: direct WebRTC audio, set up through the encrypted table channel.
   Everybody hears everybody; a microphone is only captured while its owner has it switched on. */
const CAN_VOICE=typeof RTCPeerConnection!=='undefined'&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
function Voice({id,send,changed,failed,blocked}){
 const boot=Math.random().toString(36).slice(2,9),ICE={iceServers:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}]},P=new Map();
 let mic=null,dead=false,deaf=false,asking=false;
 const track=()=>mic?mic.getAudioTracks()[0]:null;
 const drop=p=>{if(p.pc){p.pc.onconnectionstatechange=p.pc.ontrack=null;p.pc.close()}p.pc=p.sdp=p.tx=null;p.sid='';if(p.au){p.au.srcObject=null;p.au.remove();p.au=null}};
 const play=p=>{if(p.au){p.au.muted=deaf;p.au.play().catch(e=>{if(e&&e.name==='NotAllowedError'&&!dead&&!deaf)blocked()})}};
 /* phones may refuse sound until the next touch */
 const poke=()=>{for(const p of P.values())if(p.au&&p.au.paused)play(p)},TOUCH=['click','pointerup','touchend','keydown'];for(const t of TOUCH)addEventListener(t,poke);
 const gathered=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
 function make(p){const pc=new RTCPeerConnection(ICE);p.pc=pc;p.at=Date.now();
  pc.ontrack=e=>{if(p.pc!==pc)return;if(!p.au){p.au=document.createElement('audio');p.au.autoplay=true;p.au.setAttribute('playsinline','');document.body.append(p.au)}p.au.srcObject=new MediaStream([e.track]);play(p)};
  pc.onconnectionstatechange=()=>{if(p.pc!==pc)return;if(pc.connectionState==='connected'){p.tries=0;p.bad=0;p.told=false}if(pc.connectionState==='disconnected')p.bad=p.bad||Date.now();changed()};return pc}
 async function offer(k,p){drop(p);p.tries=(p.tries||0)+1;p.sid=Math.random().toString(36).slice(2,10);const s=p.sid,pc=make(p);
  try{p.tx=pc.addTransceiver('audio',{direction:'sendrecv'});if(track())await p.tx.sender.replaceTrack(track());await pc.setLocalDescription(await pc.createOffer());await gathered(pc);if(p.sid!==s||dead)return;p.sdp={k:'o',sid:s,sdp:pc.localDescription.sdp};send(k,p.sdp)}catch(e){}}
 async function signal(k,v){if(dead||!v||typeof v.sid!=='string'||typeof v.sdp!=='string')return;let p=P.get(k);if(!p)return;
  if(v.k==='o'&&k<id){if(p.sid===v.sid){if(p.sdp)send(k,p.sdp);return}drop(p);p.sid=v.sid;const s=v.sid,pc=make(p);
   try{await pc.setRemoteDescription({type:'offer',sdp:v.sdp});p.tx=pc.getTransceivers()[0];p.tx.direction='sendrecv';if(track())await p.tx.sender.replaceTrack(track());await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);if(p.sid!==s||dead)return;p.sdp={k:'a',sid:s,sdp:pc.localDescription.sdp};send(k,p.sdp)}catch(e){if(p.sid===s)drop(p)}}
  if(v.k==='a'&&id<k&&p.sid===v.sid&&p.pc&&p.pc.signalingState==='have-local-offer'&&!p.ans){p.ans=true;try{await p.pc.setRemoteDescription({type:'answer',sdp:v.sdp})}catch(e){}p.ans=false}}
 /* the phone with the smaller id calls; it calls again when nothing came of it */
 function tend(){if(dead)return;const T=Date.now();for(const [k,p] of P){if(T-p.seen>40e3){drop(p);P.delete(k);changed();continue}
   const need=!!mic||p.mic,st=p.pc&&p.pc.connectionState;if(!need||st==='connected')continue;
   const lost=st==='failed'||p.bad&&st==='disconnected'&&T-p.bad>6e3;
   if(id<k){if(!p.pc||lost||T-p.at>14e3)offer(k,p);else if(p.sdp&&p.pc.signalingState==='have-local-offer')send(k,p.sdp)}
   if(!p.need)p.need=T;if(!p.told&&T-Math.max(p.need,p.bad||0)>32e3){p.told=true;failed(k)}}}
 const iv=setInterval(tend,3000);
 const setTrack=()=>Promise.all([...P.values()].map(p=>p.tx?p.tx.sender.replaceTrack(track()).catch(()=>{}):0));
 const close=()=>{if(mic)mic.getTracks().forEach(t=>{t.onended=null;t.stop()});mic=null};
 return{get on(){return !!mic},get deaf(){return deaf},get asking(){return asking},
 flag:()=>({b:boot,m:mic?1:0}),signal,
 seen(k,v){if(dead||!v||typeof v.b!=='string')return;let p=P.get(k);if(!p){if(P.size>=7)return;p={boot:v.b,mic:false,sid:'',tries:0};P.set(k,p)}p.seen=Date.now();if(p.boot!==v.b){p.boot=v.b;p.tries=0;drop(p)}
  const m=v.m===1;if(m!==p.mic){p.mic=m;if(m)p.need=0;changed();tend()}},
 state(k){const p=P.get(k);if(!p)return{mic:false,link:false,loud:false};let l=0;try{const r=p.tx&&p.tx.receiver.getSynchronizationSources()[0];if(r&&Date.now()-r.timestamp<400||r&&r.timestamp<1e12)l=r.audioLevel||0}catch(e){}return{mic:p.mic,link:!!p.pc&&p.pc.connectionState==='connected',loud:p.mic&&l>.02}},
 async toggle(){if(asking)return;if(mic){close();await setTrack();changed();return}
  asking=true;try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(dead){s.getTracks().forEach(t=>t.stop());return}mic=s;track().onended=()=>{close();setTrack();changed()};for(const p of P.values())p.need=0;await setTrack();tend()}finally{asking=false;if(!dead)changed()}},
 hush(v){deaf=v;for(const p of P.values())play(p);changed()},
 stop(){dead=true;clearInterval(iv);for(const t of TOUCH)removeEventListener(t,poke);close();for(const p of P.values())drop(p);P.clear()},peers:P}}
