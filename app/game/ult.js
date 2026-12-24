// One ultimate per class, on G. It fills with the harm he does: one and a half health bars. Guard and deflect do not stop it. Leave the ring, get behind a wall, or (Earthbreaker) jump the wave.
import{rnd}from'./rng.js';import{add,pic,tex,up,finish,area,spot,flatAim,mv,cast,to,room,ctx,decal,orbit}from'./magic.js';import{W,move,floorAt,ray,R}from'./world.js';
const hy=Math.hypot,during=(f,m)=>f.st==='atk'&&f.mv===m;
const fx=(...a)=>ctx().fx(...a),snd=(...a)=>ctx().snd(...a),shake=(...a)=>ctx().shake(...a);
const RED={cls:'jugg'};
export const REACH={phantom:620,jugg:900,arcanist:480};
/* a ring on the floor: this far, and no further */
function ring(f,x,y,z,r,n){add({by:f,k:'ultring',go(q){if(q.t>n||f.st==='ko'){finish(q);return}if(q.t%4===1)for(let i=0;i<9;i++){const a=i/9*6.2832+q.t*.03,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;fx('glintR',X,floorAt(X,Z,y+60)+22,Z,f,[0,1,0],1.1)}}})}
const call=(f,r,n)=>{const X=ctx();snd('super',f);snd('charge',f);shake(9,f);fx('ring',f.x,f.y+90,f.z,f,[0,1,0],2.4);fx('starR',f.x,f.y+110,f.z,f,[0,1,0],2);if(r)ring(f,f.x,f.y,f.z,r,n)};
const hit=(f,e,h,d)=>{const l=hy(e.x-f.x,e.z-f.z)||1;return ctx().hurt(f,e,{hs:40,kb:[0,0],stop:6,ult:1,...h},d||[(e.x-f.x)/l,(e.z-f.z)/l],[e.x,e.y+80,e.z],1)};
const seen=(f,e)=>{const a=[f.x,f.y+92,f.z],v=[e.x-a[0],e.y+80-a[1],e.z-a[2]],l=hy(...v)||1;return l<130||!ray({x:a[0],y:a[1],z:a[2]},{x:v[0]/l,y:v[1]/l,z:v[2]/l},l-20,b=>b.soft||b.prop)};

/* Phantom: gone, through everyone in the ring again and again, back where he stood. Then all the cuts open at once */
function nightfall(f){const X=ctx(),m=f.mv,T=X.foes(f).filter(e=>!X.invul(e)&&hy(e.x-f.x,e.z-f.z)<REACH.phantom&&Math.abs(e.y-f.y)<330&&seen(f,e)),o=[f.x,f.y,f.z],n=T.length?Math.max(7,T.length*3):6,P=5;
 for(const e of T)hit(f,e,{dmg:12,hs:n*P+30,stop:3,keep:1});snd('dash',f);
 add({by:f,k:'night',go(q){const t=q.t;if(!during(f,m)){finish(q);return}const L=T.filter(e=>e.st==='hit');for(const e of L){e.vx=e.vz=0;e.vy=Math.max(0,e.vy);e.stun=Math.max(e.stun,24)}
  const i=(t-1)/P;if(i<n&&i===(i|0)){const e=L.length?L[i%L.length]:null,a=i*2.45+.6,r=e?100:120+rnd()*300,c=e||{x:o[0]+Math.cos(a*1.7)*r*.7,y:o[1],z:o[2]+Math.sin(a*1.7)*r*.7},x=c.x+Math.cos(a)*(e?r:0),z=c.z+Math.sin(a)*(e?r:0);if(room(x,c.y,z)){X.ghost(f);f.x=x;f.y=c.y;f.z=z;f.px=[x,c.y,z,f.yaw]}const l=hy(c.x-f.x,c.z-f.z)||1,d=e?[(c.x-f.x)/l,(c.z-f.z)/l]:[Math.sin(a),Math.cos(a)];f.h=d;f.yaw=Math.atan2(d[0],d[1]);X.ghost(f);
    fx(i%2?'slash2':'slash',c.x,c.y+85,c.z,f,[d[0],i%3-1,d[1]],3,i*50);fx('speed',c.x,c.y+80,c.z,f,[d[0],0,d[1]],2.2);snd('slash',f);if(e){snd('hit',e);if(e.i===0||f.human)shake(5,e)}}
  if(t>=n*P+7){finish(q);if(room(...o)){X.ghost(f);[f.x,f.y,f.z]=o;f.px=[...o,f.yaw]}f.vx=f.vy=f.vz=0;const once=new Set(X.foes(f));area(f,o[0],o[1],o[2],300,{dmg:1},{once,wall:220});for(const e of L.length?L:[]){const l=hy(e.x-f.x,e.z-f.z)||1,d=[(e.x-f.x)/l,(e.z-f.z)/l];f.yaw=Math.atan2(d[0],d[1]);hit(f,e,{dmg:335,kb:[17,-14],hs:44,kd:1,stop:12},d);area(f,e.x,e.y,e.z,120,{dmg:1},{once,wall:160});for(const r of[-50,10,70])fx('slashV',e.x,e.y+80,e.z,f,[d[0],.2,d[1]],2.8,r);fx('star',e.x,e.y+85,e.z,f,[0,1,0],2.4)}fx('ring',o[0],o[1]+80,o[2],f,[0,1,0],3);snd('shatter',f);snd('heavy',f);shake(20,L[0]||f);f.t=Math.max(f.t,72)}}})}

/* Juggernaut: up, down on the spot he points at, and the street goes up in a wave round him */
function breaker(f){const X=ctx(),m=f.mv,p=spot(f,560,160),x0=f.x,z0=f.z,y0=f.y,N=24;let l=hy(p.x-x0,p.z-z0)||1;const keep=p.o?Math.max(0,l-70)/l:1,dx=(p.x-x0)*keep,dz=(p.z-z0)*keep;f.yaw=Math.atan2(p.x-x0,p.z-z0);snd('dash',f);fx('dust',f.x,f.y+5,f.z,f,[0,1,0],1.8);
 add({by:f,k:'leap',go(q){if(!during(f,m)){finish(q);return}const k=q.t/N,want=y0+Math.sin(Math.min(1,k)*Math.PI)*330;f.vx=f.vz=f.vy=0;move(f,dx/N,q.t<N?want-f.y:-60,dz/N,{fly:1});if(q.t%3===0)X.ghost(f);if(q.t<N&&q.t<200||f.y>floorAt(f.x,f.z,f.y+20)+6&&q.t<N+40)return;finish(q);f.ulL=1;wave(f)}})}
function wave(f){const X=ctx(),x=f.x,z=f.z,y=floorAt(x,z,f.y+30),once=new Set,S=[],NP=16;area(f,x,y,z,250,{dmg:350,kb:[15,-20],hs:44,kd:1,stop:12,ult:1},{once,wall:760,up:260,floor:0});fx('ground',x,y+5,z,f,[0,1,0],3.4);fx('ring',x,y+9,z,f,[0,1,0],4);fx('star',x,y+70,z,f,[0,1,0],2.8);snd('heavy',f);snd('shatter',f);snd('ko',f);shake(30,f);
 const q=add({by:f,k:'wave',go(q){const r=230+q.t*23,k=Math.min(1,(REACH.jugg-r)/160);if(r>REACH.jugg){finish(q);return}for(const e of X.foes(f)){const d=hy(e.x-x,e.z-z);if(once.has(e)||X.invul(e)||Math.abs(d-r)>48)continue;const g=floorAt(e.x,e.z,e.y+30);if(e.y>g+48||Math.abs(g-y)>140)continue;once.add(e);hit(f,e,{dmg:240,kb:[9,-20],kd:1,hs:42,stop:9},[(e.x-x)/(d||1),(e.z-z)/(d||1)])}
  q.S.forEach((s,i)=>{const a=i/NP*6.2832+.2,X1=x+Math.cos(a)*r,Z1=z+Math.sin(a)*r;s.visible=Math.abs(X1)<W.X&&Math.abs(Z1)<W.Z;tex(s,q.t%4<2?'a_spk2':'a_spk3');up(s,X1,floorAt(X1,Z1,y+40),Z1,190,Math.max(.1,k),i%2?1:-1)});if(q.t%4===0){for(let i=0;i<5;i++){const a=rnd()*6.28;fx('dust',x+Math.cos(a)*r,y+8,z+Math.sin(a)*r,f,[0,1,0],1.5)}area(f,x,y,z,r,{dmg:1},{once:new Set(X.foes(f)),wall:26});shake(10,{x:x,y,z})}}});for(let i=0;i<NP;i++)pic(q,'a_spk1')}

/* Arcanist: the sky over the place he points at comes down in pieces, then the whole star. The ring follows his aim slowly */
function starfall(f){const X=ctx(),p=spot(f,1300,200),Rr=REACH.arcanist;let x=p.x,z=p.z,y=p.y;snd('super',f);const top=(x,z,y)=>{const u=ray({x,y:y+60,z},{x:0,y:1,z:0},760,b=>b.soft||b.prop);return u?u.t+50:760};
 const drop=(x,z,big)=>{const y1=floorAt(x,z,y+60),H=top(x,z,y1),N=big?20:13,q=add({by:f,k:'star',go(q){const k=q.t/N;if(k<1){X.drawFlat(s,x,y1+30+H*(1-k),z,big?330:105,q.t*.2);if(q.t%3===0)fx('speed',x,y1+60+H*(1-k),z,f,[0,-1,0],big?2.6:1.1);return}finish(q);
   if(big){area(f,x,y1,z,Rr,{dmg:235,kb:[13,-19],hs:44,kd:1,stop:12,ult:1},{wall:420,up:320});fx('ground',x,y1+5,z,f,[0,1,0],3.6);fx('ring',x,y1+9,z,f,[0,1,0],5.4);fx('star',x,y1+80,z,f,[0,1,0],3.4);snd('ko',{x,z});snd('shatter',{x,z});snd('heavy',{x,z});shake(28,{x,z})}
   else{area(f,x,y1,z,125,{dmg:50,kb:[2,-5],hs:34,stop:4,ult:1},{wall:120,up:200});fx('ground',x,y1+4,z,f,[0,1,0],1.2);fx('star',x,y1+40,z,f,[0,1,0],1.3);snd('heavy',{x,z});shake(6,{x,z})}}}),s=pic(q,big?'a_orb':'a_core')};
 add({by:f,k:'starfall',go(q){const t=q.t;if(f.st==='ko'||t>112){finish(q);return}const a=spot(f,1300,120),l=hy(a.x-x,a.z-z)||1,k=Math.min(4.5,l);x+=(a.x-x)/l*k;z+=(a.z-z)/l*k;if(l<200)y=a.y;
  if(t%5===1)for(let i=0;i<9;i++){const g=i/9*6.2832+t*.02,X1=x+Math.cos(g)*Rr,Z1=z+Math.sin(g)*Rr;fx('glintR',X1,floorAt(X1,Z1,y+60)+22,Z1,f,[0,1,0],1.1)}for(const e of X.foes(f))if(hy(e.x-x,e.z-z)<Rr&&Math.abs(e.y-y)<200)e.slow=X.G.t+4;
  if(t>=20&&t<=90&&t%6===2){const E=X.foes(f).filter(e=>hy(e.x-x,e.z-z)<Rr&&Math.abs(e.y-y)<260),e=t%12===2&&E[rnd()*E.length|0],g=rnd()*6.28,r=Math.sqrt(rnd())*Rr*.9;drop(e?e.x+e.vx*8:x+Math.cos(g)*r,e?e.z+e.vz*8:z+Math.sin(g)*r)}if(t===92)drop(x,z,1)}})}

const M={cd:0,stay:1,inv:[0,99]};
export const ULT={
 phantom:mv('Nightfall','c_two',[22,50,12],{...M,cast:[[1,f=>call(f,REACH.phantom,20)],[22,nightfall],[72,()=>{}]]}),
 jugg:mv('Earthbreaker','c_slam',[34,14,20],{...M,cast:[[1,f=>call(f)],[12,breaker],[48,()=>{}]]}),
 arcanist:mv('Starfall','c_up',[20,26,14],{...M,cast:[[1,f=>call(f)],[18,starfall],[46,()=>{}]]})};
