/* Two phones, one table. Every message is the sender's whole view of the game, encrypted with a key made
   from the table code and relayed by public MQTT brokers; lost messages heal with the next one. */
const BROKERS=window.SH_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const CAN_LINK=!/claude/.test(location.hostname)&&!!(window.crypto&&crypto.subtle);
async function NetOpen(code,onMsg,onState){
 const enc=new TextEncoder(),dig=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)));
 if(!window.mqtt)await new Promise((ok,no)=>{const t=document.createElement('script');t.src='mqtt.min.js';t.onload=ok;t.onerror=()=>no(new Error('mqtt'));document.head.append(t)});
 const key=await crypto.subtle.importKey('raw',await dig('shatranj-key|'+code),'AES-GCM',false,['encrypt','decrypt']),topic='shatranj/v1/'+[...(await dig('shatranj-topic|'+code)).slice(0,12)].map(x=>x.toString(16).padStart(2,'0')).join('');
 let dead=false;const cs=BROKERS.map(u=>{const c=mqtt.connect(u,{clientId:'sh'+Math.random().toString(36).slice(2,12),reconnectPeriod:3000,connectTimeout:8000,keepalive:25,clean:true});
  c.on('connect',()=>{c.subscribe(topic,()=>!dead&&onState())});c.on('close',()=>!dead&&onState());c.on('error',()=>{});
  c.on('message',async(_,buf)=>{let m;try{buf=new Uint8Array(buf);if(buf.length>20000)return;m=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12))))}catch(e){return}if(!dead&&m&&typeof m==='object')onMsg(m)});return c});
 return{code,online:()=>cs.some(c=>c.connected),close(){dead=true;cs.forEach(c=>c.end(true))},
 async send(m){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(m)))),o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);if(!dead)cs.forEach(c=>c.connected&&c.publish(topic,o))}}}
