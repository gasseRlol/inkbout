// Online: up to four people in one room, joined by a code. Every game runs the whole fight itself; only what people press travels, straight from game to game.
// The code finds the other game through two free public WebTorrent matchmakers, made for introducing two computers. They pass on one question and one answer, locked with the room code, and nothing after that.
import*as GM from'./game.js';
const{G,cam}=GM;export const VER='3d-6';
const HUBS=['wss://tracker.openwebtorrent.com','wss://tracker.webtorrent.dev'],AB='ACDEFGHJKLMNPQRTUVWXY34679',CLS=['phantom','jugg','arcanist'],MAX=4,W=9;
export const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
export const N={on:0,run:0,host:0,code:'',me:0,players:[],opts:{n:0,lv:'normal',style:'fast',map:'street'},msg:'',ping:0,wait:0,D:3,gid:0,ui:()=>{},begin:()=>{},gone:()=>{}};
const clean=s=>String(s??'').toUpperCase().replace(/[^A-Z0-9 _-]/g,'').trim().slice(0,10),okC=c=>CLS.includes(c)?c:'phantom',rs=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>AB[v%AB.length]).join('');
const okO=o=>({n:Math.max(0,Math.min(3,o?.n|0)),lv:['easy','normal','hard'].includes(o?.lv)?o.lv:'normal',style:o?.style==='parry'?'parry':'fast',map:['forest','town'].includes(o?.map)?o.map:'street'});
let post=null,L=[],who={name:'',cls:'phantom'},timer=0; // L: the open lines, one to every guest for the host, one to the host for a guest
const say=m=>{N.msg=m;N.ui()};

/* ---- finding each other ---- */
const te=new TextEncoder,td=new TextDecoder,b64=a=>{let s='';for(const v of new Uint8Array(a))s+=String.fromCharCode(v);return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* the code makes the key and the name of the letter box; the code itself is never sent */
async function lock(code){const k=await crypto.subtle.importKey('raw',te.encode(code),'PBKDF2',false,['deriveBits','deriveKey']),p=salt=>({name:'PBKDF2',salt:te.encode('inkbout3d '+salt),iterations:120000,hash:'SHA-256'});
 const key=await crypto.subtle.deriveKey(p('key'),k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),box=[...new Uint8Array(await crypto.subtle.deriveBits(p('box'),k,80))].map(v=>v.toString(16).padStart(2,'0')).join('');
 return{box,seal:async m=>{const iv=crypto.getRandomValues(new Uint8Array(12));return b64(iv)+'.'+b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify(m))))},open:async s=>{try{const[a,b]=s.split('.');return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(a)},key,un(b))))}catch{return null}}}}
/* one matchmaker. The host waits under the room's name; a guest leaves offers there and gets the answer */
function maker(url,box,heard,state){let s=null,dead=0,up=0,beat=0;const my='-IB0001-'+rs(12),say=o=>{if(s?.readyState===1)s.send(JSON.stringify({action:'announce',info_hash:box,peer_id:my,...o}))},hello=()=>say({numwant:0,uploaded:0,downloaded:0,left:1,event:'started',offers:[]});
 const open=()=>{if(dead)return;try{s=new WebSocket(url)}catch{return}const slow=setTimeout(()=>{if(!up)s.close()},6000);s.onopen=()=>{clearTimeout(slow);up=1;hello();clearInterval(beat);beat=setInterval(hello,50000);state()};
  s.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>40000)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m?.info_hash!==box)return;if(typeof m.offer?.sdp==='string')heard(m.offer.sdp,t=>say({to_peer_id:m.peer_id,offer_id:m.offer_id,answer:{type:'answer',sdp:t}}));else if(typeof m.answer?.sdp==='string')heard(m.answer.sdp,null)};
  s.onclose=()=>{clearTimeout(slow);clearInterval(beat);up=0;if(!dead)setTimeout(open,2000)}};open();
 return{ask:t=>say({numwant:4,uploaded:0,downloaded:0,left:1,offers:[0,1,2,3].map(()=>({offer_id:rs(20),offer:{type:'offer',sdp:t}}))}),stop(){dead=1;clearInterval(beat);try{s?.close()}catch{}}}}
/* both matchmakers at once: whichever is up will do */
async function mail(code,heard){const K=await lock(code);let ok,no;const up=new Promise((a,b)=>{ok=a;no=b}),B=HUBS.map(u=>maker(u,K.box,async(t,back)=>{const m=await K.open(t);if(m&&typeof m==='object')heard(m,back?async a=>back(await K.seal(a)):null)},()=>ok())),t=setTimeout(()=>no(Error('net')),14000);
 const M={async ask(m){const s=await K.seal(m);for(const b of B)b.ask(s)},stop(){clearTimeout(t);for(const b of B)b.stop()}};try{await up;clearTimeout(t);return M}catch(e){M.stop();throw e}}
/* all the ways to reach this computer, or what was found soon after the first way through the router */
const ways=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();const t=setTimeout(ok,3000);pc.addEventListener('icecandidate',e=>{if(e.candidate?.type==='srflx')setTimeout(ok,350)});pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok()}})});
async function asked(m,back){if(!N.host||!back||typeof m.from!=='string'||!/^g[A-Z0-9]{12}$/.test(m.from)||typeof m.sdp!=='string')return;const old=L.find(l=>l.id===m.from);if(old){(old.back||=[]).push(back);if(old.ans)back({to:m.from,sdp:old.ans});return}if(L.length>=MAX-1||N.run){back({to:m.from,no:N.run?'THAT FIGHT HAS ALREADY STARTED':'THAT ROOM IS FULL'});return}
 const l=line(m.from);l.back=[back];try{await l.pc.setRemoteDescription({type:'offer',sdp:m.sdp});await l.pc.setLocalDescription(await l.pc.createAnswer());await ways(l.pc);l.ans=l.pc.localDescription.sdp;for(const b of l.back)b({to:m.from,sdp:l.ans});setTimeout(()=>{if(!l.ok)cut(l)},25000)}catch{cut(l)}}
const clean2=s=>String(s).replace(/[^A-Za-z ]/g,'').slice(0,60);
function line(to){const pc=new RTCPeerConnection({iceServers:ICE}),l={id:to,pc,ok:0,p:-1,rtt:80,ack:[],tick:0,seen:performance.now()};L.push(l);
 l.ctl=pc.createDataChannel('ctl',{negotiated:true,id:0});l.dat=pc.createDataChannel('dat',{negotiated:true,id:1,ordered:false,maxRetransmits:0});l.dat.binaryType='arraybuffer';
 l.ctl.onopen=()=>{l.ok=1;l.seen=performance.now();if(!N.host){post?.stop();post=null;tell(l,{t:'hi',v:VER,name:who.name,cls:who.cls})}};l.ctl.onmessage=e=>{l.seen=performance.now();if(typeof e.data!=='string'||e.data.length>4000)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m&&typeof m==='object')order(l,m)};
 l.dat.onmessage=e=>{l.seen=performance.now();if(e.data instanceof ArrayBuffer&&e.data.byteLength%4===0&&e.data.byteLength<32000)take(l,new Int32Array(e.data));N.pump?.()};l.ctl.onclose=()=>cut(l);pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')cut(l)};return l}
const tell=(l,m)=>{if(l.ctl.readyState==='open')l.ctl.send(JSON.stringify(m))},all=m=>{for(const l of L)if(l.p>=0)tell(l,m)};
function cut(l){if(!L.includes(l))return;L.splice(L.indexOf(l),1);try{l.pc.close()}catch{}if(!N.on)return;
 if(!N.host){fail(N.run||l.ok?'THE HOST LEFT':l.got?'FOUND THE ROOM BUT COULD NOT CONNECT. IF ONE OF YOU USES A VPN, TURN IT OFF AND TRY AGAIN':'NO ROOM WITH THAT CODE');return}
 if(l.p<0)return;if(N.run){const at=N.hi[l.p]+1;N.out[l.p]=at;all({t:'out',p:l.p,at,g:N.gid})}else{N.players=N.players.filter((q,i)=>i!==l.p);for(const k of L)if(k.p>l.p)k.p--;lobby()}N.ui()}
function fail(m){const run=N.run;leave();N.msg=m;N.gone(m,run)}

/* ---- the room ---- */
const NONET='NO CONNECTION TO THE MATCHMAKING SERVERS. CHECK YOUR INTERNET';
export async function host(name,cls,opts){leave();who={name:clean(name)||'HOST',cls:okC(cls)};Object.assign(N,{on:1,host:1,me:0,opts:okO(opts),players:[{...who}],msg:'OPENING A ROOM...'});N.ui();const mark=N.tok={};N.code=rs(6);
 try{const p=await mail(N.code,asked);if(N.tok!==mark){p.stop();return}post=p;say('');tend()}catch{if(N.tok===mark)fail(NONET)}}
export async function join(code,name,cls){leave();code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6){N.msg='THE CODE HAS 6 LETTERS AND NUMBERS';N.ui();return}who={name:clean(name)||'GUEST',cls:okC(cls)};Object.assign(N,{on:1,host:0,code,players:[],msg:'CONNECTING...'});N.ui();const mark=N.tok={},my='g'+rs(12);let l=null;
 try{const p=await mail(code,m=>{if(N.tok!==mark||!l||l.got||m.to!==my)return;if(m.no){fail(clean2(m.no));return}if(typeof m.sdp==='string'){l.got=1;l.pc.setRemoteDescription({type:'answer',sdp:m.sdp}).catch(()=>cut(l));setTimeout(()=>{if(N.tok===mark&&!l.ok&&L.includes(l))cut(l)},14000)}});if(N.tok!==mark){p.stop();return}post=p;l=line('h');await l.pc.setLocalDescription(await l.pc.createOffer());await ways(l.pc);tend();
  /* a letter can get lost: ask again until there is an answer */for(let i=0;i<5&&N.tok===mark&&!l.got&&!l.ok;i++){post?.ask({from:my,sdp:l.pc.localDescription.sdp});await new Promise(r=>setTimeout(r,2500))}if(N.tok===mark&&!l.got&&!l.ok)cut(l)}catch{if(N.tok===mark)fail(NONET)}}
export function leave(){N.tok=null;N.on=N.run=0;N.players=[];N.code='';N.msg='';N.ping=0;G.net=0;clearInterval(timer);post?.stop();post=null;for(const l of L.splice(0))try{l.ctl.onclose=null;l.pc.close()}catch{}}
export function set(o){if(!N.host)return;N.opts=okO({...N.opts,...o});lobby()}
export function pickCls(c){who.cls=okC(c);if(N.host){N.players[0].cls=who.cls;lobby()}else if(L[0])tell(L[0],{t:'cls',cls:who.cls})}
const lobby=()=>{for(const l of L)if(l.p>=0)tell(l,{t:'lobby',players:N.players,you:l.p,opts:N.opts});N.ui()};
function tend(){clearInterval(timer);timer=setInterval(()=>{const now=performance.now();for(const l of[...L])if(l.ok){tell(l,{t:'ping',s:now});if(now-l.seen>8000)cut(l)}},700)}
function order(l,m){
 if(m.t==='ping')tell(l,{t:'pong',s:+m.s||0});else if(m.t==='pong'){const r=performance.now()-m.s;if(r>=0&&r<9000){l.rtt+=(r-l.rtt)*.25;N.ping=Math.round(Math.max(...L.map(q=>q.rtt)))}}
 else if(N.host){if(m.t==='hi'&&l.p<0){if(m.v!==VER){tell(l,{t:'no',m:'YOU HAVE DIFFERENT VERSIONS OF THE GAME'});return}if(N.run||N.players.length>=MAX){tell(l,{t:'no',m:'THAT ROOM IS FULL OR FIGHTING'});return}let n=clean(m.name)||'GUEST';while(N.players.some(p=>p.name===n))n=n.slice(0,8)+' '+(N.players.length+1);l.p=N.players.length;N.players.push({name:n,cls:okC(m.cls)});lobby()}
  else if(m.t==='cls'&&l.p>0){N.players[l.p].cls=okC(m.cls);lobby()}else if(m.t==='sum'&&N.run&&m.g===N.gid&&l.p>=0)compare(m.k|0,m.h|0);else if(m.t==='late'&&l.p>=0&&m.g===N.gid)late(m.p|0)}
 else{if(m.t==='no')fail(clean2(m.m));else if(m.t==='lobby'){N.players=(Array.isArray(m.players)?m.players:[]).slice(0,MAX).map(p=>({name:clean(p?.name)||'?',cls:okC(p?.cls)}));N.me=Math.max(0,Math.min(MAX-1,m.you|0));N.opts=okO(m.opts);l.p=0;N.msg='';if(!N.run||N.ended)N.ui()}
  else if(m.t==='start'&&l.p===0)go(m);else if(m.t==='out'&&m.g===N.gid&&N.out)N.out[m.p|0]=m.at|0;else if(m.t==='late'&&m.g===N.gid)late(m.p|0)}}

/* ---- the fight ---- */
/* one tick of one person: walk x z, aim x y z, held keys, pressed keys, whom he is locked on, how fast the mouse moves */
export const KEY=['J','S','R','S1','S2','H','V','G','U','Q','C','F','E','L'];
export function start(keep){if(!N.host||!N.on)return;const far=L.filter(l=>l.p>=0).map(l=>l.rtt/2).sort((a,b)=>b-a),ms=(far[0]||0)+(far[1]||0),D=Math.max(2,Math.min(14,Math.ceil((ms+10)/16.7)+1));const m={t:'start',g:N.gid+1,seed:crypto.getRandomValues(new Int32Array(1))[0],D,players:N.players,opts:N.opts,keep:keep||null};all(m);go(m)}
function go(m){const P=(Array.isArray(m.players)?m.players:[]).slice(0,MAX).map(p=>({name:clean(p?.name)||'?',cls:okC(p?.cls)}));if(P.length<1||N.me>=P.length)return;N.gid=m.g|0;N.D=Math.max(2,Math.min(16,m.D|0));N.players=P;N.opts=okO(m.opts);const n=P.length;Object.assign(N,{run:1,ended:0,I:P.map(()=>new Map),hi:P.map(()=>0),out:P.map(()=>0),sums:new Map,theirs:new Map,wait:0,press:0,next:1,stall:0,lateT:0,bad:0});
 for(const l of L){l.ack=P.map(()=>0);l.tick=0}const o=new Int32Array(W);o[2]=o[3]=0;o[4]=32767;o[7]=-1;for(let p=0;p<n;p++)for(let k=1;k<=N.D;k++)put(p,k,o);
 GM.start({mode:'match',players:P,me:N.me,n:Math.min(N.opts.n,MAX-n),lv:N.opts.lv,style:N.opts.style,map:N.opts.map,seed:m.seed|0,keep:Array.isArray(m.keep)?m.keep.map(q=>[Math.max(0,Math.min(4,q?.[0]|0)),Math.max(0,Math.min(1,+q?.[1]||0))]):null});N.sim=GM.hero().inp;GM.hero().inp={mx:0,mz:0,aim:[0,0,1],hold:0,jump:0};N.begin()}
const put=(p,k,a)=>{const I=N.I[p];if(k<=N.hi[p]||I.has(k))return;I.set(k,a);while(I.has(N.hi[p]+1))N.hi[p]++};
export const press=k=>{const i=KEY.indexOf(k);if(i>=0)N.press|=1<<i};
/* the next tick can run once everybody's keys for it are here */
export const ready=()=>N.run&&N.players.every((q,p)=>N.hi[p]>=N.next||N.out[p]&&N.next>=N.out[p]);
function grab(){const m=GM.hero(),I=m.inp,a=new Int32Array(W),A=I.aim;a[0]=Math.round((I.mx||0)*1000);a[1]=Math.round((I.mz||0)*1000);for(let i=0;i<3;i++)a[2+i]=Math.round((A[i]||0)*32767);a[5]=(I.hold?1:0)|(I.jump?2:0)|(I.e?4:0)|(I.h?8:0)|(I.r?16:0);a[6]=N.press;N.press=0;a[7]=m.lock?m.lock.i:-1;a[8]=Math.min(4000,Math.round((m.swing||0)*8));return a}
function apply(f,a){const I=f.inp,c=(v,m)=>Math.max(-m,Math.min(m,v));I.mx=c(a[0],1000)/1000;I.mz=c(a[1],1000)/1000;const x=a[2]/32767,y=a[3]/32767,z=a[4]/32767,l=Math.sqrt(x*x+y*y+z*z);I.aim=l>.01&&l<99?[x/l,y/l,z/l]:[0,0,1];const b=a[5];I.hold=b&1?I.hold+1:0;I.jump=b&2?1:0;I.e=b&4?1:0;I.h=b&8?1:0;I.r=b&16?1:0;for(let i=0;i<KEY.length;i++)if(a[6]&1<<i)f.buf[KEY[i]]=12;f.lock=G.F[a[7]]&&a[7]!==f.i?G.F[a[7]]:null;f.swing=c(a[8],4000)/8}
export function step(){const k=N.next++,me=GM.hero(),mine=grab(),loc=me.inp,lk=me.lock,sw=me.swing;for(let i=N.hi[N.me]+1;i<=k+N.D;i++){put(N.me,i,mine);if(i<k+N.D){mine[6]=0}}me.inp=N.sim;
 N.players.forEach((q,p)=>{const f=G.F[p];if(N.out[p]&&k>=N.out[p]){if(f.human){f.human=0;f.inp={mx:0,mz:0,aim:[0,0,1],hold:0,jump:0};f.bot={lv:N.opts.lv,t:0,go:0,s:1};f.lock=null;GM.say(f.name+' LEFT. A COMPUTER TAKES OVER','mv')}return}apply(f,N.I[p].get(k))});const was=me.lock;
 GM.step();N.sim=me.inp;me.inp=loc;me.lock=was&&!me.lock&&lk===was?null:lk;me.swing=sw;N.stall=0;
 if(k%60===0){const h=GM.sum();N.sums.set(k,h);if(!N.host&&L[0])tell(L[0],{t:'sum',k,h,g:N.gid});else if(N.host&&N.theirs.has(k)){const q=N.theirs.get(k);N.theirs.delete(k);for(const v of q)compare(k,v)}N.sums.delete(k-1200)}
 const low=Math.min(k,...L.filter(l=>l.p>=0).map(l=>Math.min(...l.ack)))-5;for(const I of N.I)for(const t of I.keys()){if(t>=low)break;I.delete(t)}send()}
function compare(k,h){if(!N.sums.has(k)){if(k>N.next-1&&k<N.next+600){const q=N.theirs.get(k)||[];q.push(h);N.theirs.set(k,q)}return}if(N.sums.get(k)===h){N.agreed=(N.agreed|0)+1;return}if(N.ended)return;/* the two fights are no longer the same one: start the round again, keeping the score */N.slips=(N.slips||0)+1;console.warn('out of step at',k);start(N.players.map((q,p)=>[G.F[p].kos,G.F[p].ult]))}
/* everything the other side has not said it has */
export function send(){for(const l of L){if(l.p<0||l.dat.readyState!=='open'||l.dat.bufferedAmount>60000)continue;const n=N.players.length,out=[N.gid,N.next,n,...N.hi];for(let p=0;p<n;p++){if(N.host?p===l.p:p!==N.me)continue;const a=l.ack[p]+1,b=Math.min(N.hi[p],a+39);if(b<a)continue;const q=[];let c=0;for(let k=a;k<=b;k++){const v=N.I[p].get(k);if(!v)break;q.push(...v);c++}if(c)out.push(p,a,c,...q)}l.dat.send(new Int32Array(out))}}
function take(l,a){if(!N.run||l.p<0||a[0]!==N.gid||a[2]!==N.players.length)return;const n=a[2];if(a[1]>=l.tick){l.tick=a[1];l.at=performance.now()}for(let p=0;p<n;p++)l.ack[p]=Math.max(l.ack[p],Math.min(N.hi[p],a[3+p]));let i=3+n;while(i+3<=a.length){const p=a[i],k=a[i+1],c=a[i+2];i+=3;if(p<0||p>=n||c<1||c>60||i+c*W>a.length)return;if(N.host?p!==l.p:p===N.me)return;for(let j=0;j<c;j++,i+=W)if(k+j<N.next+400)put(p,k+j,a.slice(i,i+W))}}
/* someone's keys come too late again and again: he sends them a little further ahead */
function late(p){if(p===N.me){if(N.D<16)N.D++}else if(N.host){const l=L.find(l=>l.p===p);if(l)tell(l,{t:'late',p,g:N.gid})}}
export function stalled(){const now=performance.now();if(!N.stall){N.stall=now;N.wait++}if(now-(N.sentT||0)>25){N.sentT=now;send()}if(N.wait>5&&now-N.lateT>1200){N.lateT=now;N.wait=0;const p=N.players.findIndex((q,p)=>N.hi[p]<N.next);if(p>=0&&p!==N.me){if(N.host)late(p);else if(L[0])tell(L[0],{t:'late',p,g:N.gid})}}return now-N.stall}
/* the one who is ahead runs a little slower, so nobody always waits */
export const rate=()=>{let d=0;for(const l of L)if(l.p>=0&&l.at)d=Math.max(d,N.next-(l.tick+(performance.now()-l.at+l.rtt/2)*.06));return d>1.5?Math.max(.9,1-d*.015):1};
