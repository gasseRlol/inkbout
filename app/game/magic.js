// Magic and everything that comes out of the ground: spells, thrown energy, the skills of the new weapons, and the one power left in a cut-off limb.
import{rnd}from'./rng.js';import{strip,spring,kicky}from'./cutsets.js';import*as T from'three';import*as WD from'./world.js';import{W,FH,move,floorAt,ray,hurtBox,breakBox,nearBoxes,addBox,delBox,R,TALL,TX as WX}from'./world.js';
let X;export const bind=c=>{X=c};export const LIVE=[];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hy=Math.hypot,PUR={cls:'phantom'};
export const add=q=>{q.t=0;q.S=[];q.B=[];LIVE.push(q);return q};
export const pic=(q,n,k=1)=>{const s=X.sprite(own(q.by,n),k);s.keep=1;s.by=q.by;q.S.push(s);return s};
export const finish=q=>{q.dead=1;if(q.done)return;q.done=1;for(const s of q.S){s.visible=false;s.keep=0}for(const b of q.B)delBox(b);for(const m of q.M||[]){m.removeFromParent();m.geometry.dispose()}};
export const clear=()=>{LIVE.forEach(finish);LIVE.length=0};
export function tick(){for(const q of LIVE){q.t++;W.by=q.by;if(!q.dead)q.go(q)}for(let i=LIVE.length-1;i>=0;i--)if(LIVE[i].dead){finish(LIVE[i]);LIVE.splice(i,1)}}
/* a picture that stands on the ground and turns to the camera; k: how much of it is out */
export const up=(s,x,y,z,w,k=1,flip=1)=>{const u=s.material.uniforms,im=u.map.value.image,h=w*im.height/(im.width/u.uN.value)*Math.max(.02,k),c=X.V.cam.position;s.position.set(x,y+h/2-3,z);s.rotation.set(0,Math.atan2(c.x-x,c.z-z),0);s.scale.set(w*flip,h,1)};
export const tex=(s,n)=>{s.material.uniforms.map.value=X.TX[own(s.by,n)]};
/* everybody but the caster within r of a point */
export function area(by,x,y,z,r,h,o={}){let n=0;for(const f of X.foes(by)){if(o.once&&o.once.has(f)||X.invul(f))continue;const dx=f.x-x,dz=f.z-z,d=hy(dx,dz);if(d>r+R||f.y<y-(o.dn??70)||f.y>y+(o.up??170))continue;o.once&&o.once.add(f);const l=o.d||(d>4?[dx/d,dz/d]:[Math.sin(by.yaw),Math.cos(by.yaw)]);if(X.hurt(by,f,h,l,[f.x,f.y+75,f.z],1))n++}
 if(o.wall)for(const b of nearBoxes(x-r,x+r,z-r,z+r))if(!['edge','ground','magic'].includes(b.kind)&&!(b.kind==='floor'&&!o.floor)&&b.y1>y+12&&b.y0<y+(o.up??170)&&hy(clamp(x,b.x0,b.x1)-x,clamp(z,b.z0,b.z1)-z)<r){W.by=by;hurtBox(b,o.wall,[0,.3,0])}return n}
/* the spot on the ground he points at, bent to somebody who stands by it */
export function spot(f,max=900,bend=170){const c=X.chest(f),A=f.inp.aim,q=ray({x:c[0],y:c[1],z:c[2]},{x:A[0],y:A[1],z:A[2]},max,b=>b.soft||b.prop),t=q?Math.max(40,q.t-(q.n[0]==='y'?0:36)):max;let x=c[0]+A[0]*t,z=c[2]+A[2]*t,y=c[1]+A[1]*t,o=null,bd=bend;
 for(const e of X.foes(f)){const dx=e.x-c[0],dy=e.y+75-c[1],dz=e.z-c[2],k=clamp(dx*A[0]+dy*A[1]+dz*A[2],0,t+60),d=hy(dx-A[0]*k,dy-A[1]*k,dz-A[2]*k);if(d<bd){bd=d;o=e}}if(o){x=o.x+o.vx*8;z=o.z+o.vz*8;y=o.y}x=clamp(x,-W.X+60,W.X-60);z=clamp(z,-W.Z+60,W.Z-60);return{x,z,y:floorAt(x,z,y+40),o}}
export const flatAim=f=>{const A=f.inp.aim,l=hy(A[0],A[2])||1;return[A[0]/l,A[2]/l]};
/* a solid thing out of the ground, w wide */
export function solid(q,x,y,z,hw,hd,h,hp,t='icefl'){const b=addBox({x0:x-hw,x1:x+hw,z0:z-hd,z1:z+hd,y0:y,y1:y+h,kind:'magic',hp,tex:t,tuv:[0,0,.7,.7]});q.B.push(b);return b}
/* ---- the ground ---- */
const mats={};const gmat=n=>mats[n]||(mats[n]=new T.MeshLambertMaterial({map:WX[n],emissive:0xffffff,emissiveMap:WX[n],emissiveIntensity:n==='rock'?.25:.55,side:T.DoubleSide}));
/* everything a spell needs is on the graphics card before the first fight */
export function warm(){for(const n of['icefl','purpfl','rock']){const m=new T.Mesh(new T.BoxGeometry(4,4,4),gmat(n));m.position.set(0,-60,0);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;X.scene().add(m)}for(const k in X.TX)X.V.r.initTexture(X.TX[k])}
export function decal(q,n,x,y,z,r){const P=[0,0,0],U=[.5,.5],I=[],N=26,a=[];for(let i=0;i<N;i++)a.push(r*(.84+rnd()*.16));for(let i=0;i<N;i++){const g=i/N*6.2832;P.push(Math.cos(g)*a[i],0,Math.sin(g)*a[i]);U.push(Math.cos(g)*a[i]/230,Math.sin(g)*a[i]/230);I.push(0,1+(i+1)%N,1+i)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,gmat(n));m.position.set(x,y,z);m.receiveShadow=true;X.scene().add(m);(q.M||(q.M=[])).push(m);return m}
/* a warning on the ground, then stone: launches whoever stands there and stays as an obstacle */
export function spikes(f,x,y,z,o={}){const{wait=14,dmg=74,r=92,w=230,life=260,hp=90,stay=1,kb=[3,-21],set='spk',cut}=o,crystal=set==='pil';const q=add({by:f,k:'spikes',go(q){const t=q.t-wait;if(t<0){tex(s,crystal?'a_pil1':'a_spk1');up(s,x,y,z,w*.8,q.t/wait*(crystal?.3:1));if(q.t%5===1)X.fx('dust',x+(rnd()-.5)*r,y+6,z+(rnd()-.5)*r,f,[0,1,0],.7);return}
   if(t===0){if(dmg)area(f,x,y,z,r,{dmg,kb,hs:44,stop:7,cut},{wall:dmg*1.4,up:190});X.fx('ground',x,y+4,z,f,[0,1,0],1.5);X.snd('heavy',{x,z});X.shake(9,{x,z})}
   if(t===9&&stay){q.b=solid(q,x,y,z,w*.2,w*.2,w*.5,hp,crystal?'purpfl':'rock')}
   const left=life-t,k=t<5?(t+1)/5:left<12?left/12:1;tex(s,crystal?(w>150?'a_pil3':'a_pil2'):t<4?'a_spk2':'a_spk3');up(s,x,y,z,crystal?w*.55:w,k);if(q.b&&!q.b.on||left<=0||!stay&&t>26){if(q.b&&!q.b.on)X.snd('shatter',{x,z});finish(q)}}});const s=pic(q,'a_spk1');return q}
/* a line of stone that runs along the floor */
export function quake(f,d,n=8,o={}){const once=new Set;let x=f.x,z=f.z,y=f.y;add({by:f,k:'quake',go(q){if(q.t%3)return;const i=q.t/3;if(i>n){q.dead=1;return}const nx=x+d[0]*82,nz=z+d[1]*82,h=ray({x,y:y+50,z},{x:d[0],y:0,z:d[1]},82,b=>b.soft||b.kind==='magic');if(h&&h.b.hp>1e8){q.dead=1;return}if(h)hurtBox(h.b,170,[d[0],0,d[1]]);x=nx;z=nz;y=floorAt(x,z,y+STEP2);const m=spikes(f,x,y,z,{wait:1,dmg:0,r:1,w:150+i*7,stay:0,...o,});area(f,x,y,z,95,{dmg:o.hit||88,kb:[9,-17],hs:40,kd:1,stop:8,cut:o.cut},{once,wall:120,d})}})}
const STEP2=60;
/* a straight wall of ice across the way he looks, where he points. Too high to jump, too smooth to run up: go round it or break it. It hurts nobody */
export const ICE={n:9,gap:76,h:400,life:480,hp:260,cd:480};
export function frostWall(f){const{n:N,gap,h:H0,life,hp}=ICE,p=spot(f,900,170),d=flatAim(f);let D=(p.x-f.x)*d[0]+(p.z-f.z)*d[1];/* in front of whoever he points at, never on top of himself */if(p.o)D-=130;D=Math.max(150,D);const cx=f.x+d[0]*D,cz=f.z+d[1]*D,T=gap/2+5,A=Math.abs(d[1])*T+Math.abs(d[0])*24,B=Math.abs(d[0])*T+Math.abs(d[1])*24;
 for(let i=0;i<N;i++){const n=i%2?-(i+1)/2:i/2,x=cx-d[1]*n*gap,z=cz+d[0]*n*gap;if(Math.abs(x)>W.X-10||Math.abs(z)>W.Z-10)continue;
  const y=floorAt(x,z,p.y+70),c=ray({x,y:y+8,z},{x:0,y:1,z:0},H0+20,b=>b.soft||b.prop||b.kind==='magic'),H=c?Math.max(60,c.t+4):H0,wait=1+(i>>1);
  const q=add({by:f,k:'ice',go(q){const t=q.t-wait;if(t<0){s.visible=false;return}s.visible=true;if(t===0&&i%3===0){X.snd('shatter',{x,z});X.fx('smoke',x,y+20,z,PUR,[0,1,0],1.1)}
    if(t===4){/* nobody stands in the ice: everyone is put on the side he was on */for(const e of X.G.F){if(e.st==='ko'||e.y>y+H||e.y<y-60||Math.abs(e.x-x)>A+R||Math.abs(e.z-z)>B+R)continue;const l=(e.x-cx)*d[0]+(e.z-cz)*d[1],k=(l<0?-1:1)*(Math.max(A,B)+R+12)-l;move(e,d[0]*k,0,d[1]*k,{fly:1})}q.b=solid(q,x,y,z,A,B,H,hp)}
    const left=life-t,k=left<14?left/14:Math.min(1,.45+t/9);tex(s,t<3?'a_ice1':t<6?'a_ice2':'a_ice3');up(s,x,y,z,205,1,i%2?-1:1);const h=(H+14)*k;s.scale.y=h;s.position.y=y+h/2-4;/* ice between him and the camera does not hide him */const g=X.hero();if(g){const c=X.V.cam.position,vx=g.x-c.x,vz=g.z-c.z,L=hy(vx,vz)||1,k=((x-c.x)*vx+(z-c.z)*vz)/L,side=Math.abs((x-c.x)*vz-(z-c.z)*vx)/L;if(k<L-30&&side<230&&L<700)s.visible=false}if(q.b&&!q.b.on||left<=0){if(left>0){X.snd('shatter',{x,z});X.fx('smoke',x,y+90,z,PUR,[0,1,0],1.4)}finish(q)}}});const s=pic(q,'a_ice1')}X.shake(8,{x:cx,z:cz});return true}
/* pulls everybody in and holds them; vel: it travels */
export function well(f,x,y,z,o={}){const{r=330,life=170,end=62,vel,w=330}=o;let vx=vel?vel[0]:0,vz=vel?vel[1]:0;const q=add({by:f,k:'well',go(q){const t=q.t,k=Math.min(1,t/12,(life-t)/8+.1);if(vel){const h=ray({x,y:y+60,z},{x:vx/hy(vx,vz),y:0,z:vz/hy(vx,vz)},hy(vx,vz)+40,b=>b.soft||b.prop);if(!h){x+=vx;z+=vz}y=floorAt(x,z,y+60)}
   for(const e of X.foes(f)){const dx=x-e.x,dz=z-e.z,d=hy(dx,dz);if(d>r||Math.abs(e.y-y)>270||e.st==='ko'||X.invul(e))continue;const p=d>30?Math.min(1.9,.7+(r-d)/r*1.6):0;e.vx+=dx/(d||1)*p;e.vz+=dz/(d||1)*p;if(d<70){e.vx*=.7;e.vz*=.7}e.slow=X.G.t+4;if(e.y>y+20)e.vy-=.2;if(t%20===10&&e.st!=='parry')X.nick(f,e,7)}
   tex(s,t<9?'a_well1':'a_well2');up(s,x,y,z,w*k*(1+Math.sin(t*.5)*.03),1,t%10<5?1:-1);fl.position.set(x,y+4,z);fl.rotation.set(-Math.PI/2,0,-t*.13);fl.scale.set(r*1.25*k,r*1.25*k,1);if(t%16===1)X.snd('charge',{x,z});if(t%9===0)X.fx('smoke',x+(rnd()-.5)*r,y+15,z+(rnd()-.5)*r,PUR,[0,1,0],.6);
   if(t>=life){blast(f,x,y,z,r*.62,{dmg:end,kb:[12,-14],hs:36,kd:1,stop:8,cut:o.cut});finish(q)}}});const fl=pic(q,'a_swirl'),s=pic(q,'a_well1');return q}
export function blast(f,x,y,z,r,h,o={}){area(f,x,y,z,r,h,{wall:h.dmg*2.2,up:210,floor:o.floor,...o});X.fx('ground',x,y+4,z,f,[0,1,0],r/110);X.fx('ring',x,y+8,z,f,[0,1,0],r/75);X.fx('star',x,y+50,z,f,[0,1,0],r/130);X.snd('heavy',{x,z});X.snd('super',{x,z});X.shake(16,{x,z})}
/* four pillars of crystal: cover that lasts */
export function pillars(f){const p=spot(f,760),d=flatAim(f);[-1.5,-.5,.5,1.5].forEach((i,n)=>{const x=p.x-d[1]*i*120+d[0]*(n%2?46:0),z=p.z+d[0]*i*120+d[1]*(n%2?46:0);spikes(f,x,floorAt(x,z,p.y+60),z,{wait:8+n*3,dmg:52,r:78,w:n===1||n===2?260:205,life:620,hp:230,set:'pil',kb:[5,-17]})});return true}
/* the street itself: three steps come up, and whoever stands there goes up with them */
export function shift(f){const d=flatAim(f),once=new Set;[[170,80],[350,165],[530,255]].forEach(([l,H],n)=>{const x=f.x+d[0]*l,z=f.z+d[1]*l,y=floorAt(x,z,f.y+60),S=86;/* never up into a ceiling */const c=ray({x,y:y+8,z},{x:0,y:1,z:0},700,b=>b.soft||b.prop||b.kind==='magic');if(c)H=Math.min(H,c.t-TALL-12);if(H<40)return;const q=add({by:f,k:'shift',go(q){const t=q.t-n*5;if(t<1)return;if(t===1){area(f,x,y,z,95,{dmg:46,kb:[2,-19],hs:40,stop:6},{once});X.snd('heavy',{x,z});X.shake(10,{x,z});X.fx('ground',x,y+5,z,f,[0,1,0],1.6);q.b=solid(q,x,y,z,S,S,4,420,'rock');const g=new T.BoxGeometry(S*2,H,S*2);const m=new T.Mesh(g,[gmat('rock'),gmat('rock'),gmat('purpfl'),gmat('rock'),gmat('rock'),gmat('rock')]);m.castShadow=m.receiveShadow=true;X.scene().add(m);q.M=[m]}
   const left=600-t,k=left<20?Math.max(0,left/20):Math.min(1,t/13),e=1-(1-k)**2,h=Math.max(4,H*e),b=q.b,old=b.y1;b.y1=y+h;if(h>old-y)for(const o of X.G.F)if(o.x>b.x0-20&&o.x<b.x1+20&&o.z>b.z0-20&&o.z<b.z1+20&&o.y>=y-4&&o.y<b.y1){o.y=b.y1;if(o.vy<0)o.vy=0}q.M[0].position.set(x,y+h-H/2,z);if(!b.on||left<=0){if(!b.on)X.snd('shatter',{x,z});finish(q)}}})});return true}
/* the big one: a whole piece of the street freezes over */
export function freeze(f,o={}){const{r=640,life=540,dmg=66,n=7}=o,x=f.x,z=f.z,y=floorAt(x,z,f.y+30),q=add({by:f,k:'freeze',go(q){const t=q.t,k=Math.min(1,t/16,(life-t)/20);q.M[0].scale.set(k,1,k);if(t===8)area(f,x,y,z,r*.9,{dmg,kb:[5,-13],hs:44,stop:9},{});for(const e of X.foes(f))if(hy(e.x-x,e.z-z)<r*k&&e.y<y+40&&e.y>y-60){e.slow=X.G.t+3;e.ice=X.G.t+3}if(t%22===0){const a=rnd()*6.3,l=rnd()*r*.9;X.fx('glint',x+Math.cos(a)*l,y+20,z+Math.sin(a)*l,f,[0,1,0],.8)}if(t>=life)finish(q)}});decal(q,'icefl',x,y+12,z,r);
 for(let i=0;i<n;i++){const a=i/n*6.2832+rnd()*.5,l=r*(.5+rnd()*.35),px=x+Math.cos(a)*l,pz=z+Math.sin(a)*l,py=floorAt(px,pz,y+40),c=add({by:f,k:'ice',go(c){const t=c.t-10-i*2;if(t<0){s.visible=false;return}s.visible=true;if(t===4)c.b=solid(c,px,py,pz,46,40,130,110);const left=life-c.t;tex(s,t<3?'a_ice1':i%2?'a_ice2':'a_ice3');up(s,px,py,pz,170,Math.min(1,t/6+.3,left/14),i%2?1:-1);if(c.b&&!c.b.on||left<=0)finish(c)}}),s=pic(c,'a_ice1')}
 X.snd('super',f);X.snd('shatter',f);X.shake(20,f);return true}
/* ---- through the air ---- */
/* p: a_ picture, or fx: an effect strip; pierce: goes through people */
export function bolt(f,dir,o={}){const{sp=38,r=30,p='a_core',w=60,life=44,h={dmg:30,kb:[6,0],hs:24,stop:4},wall=60,pierce=0,g=0,end,spin=.2,home=0,strip,y0=0}=o,c=X.chest(f);let x=c[0]+dir[0]*46,y=c[1]+6+y0,z=c[2]+dir[2]*46,v=dir.map(a=>a*sp),by=f;const once=new Set;
 const q=add({by:f,k:'bolt',go(q){const L=hy(...v)||1,n=Math.ceil(L/22);if(home){let b=null,bd=700;for(const e of X.foes(by)){const d=hy(e.x-x,e.y+75-y,e.z-z);if(d<bd&&!X.invul(e)&&!once.has(e)){bd=d;b=e}}if(b){const u=[b.x-x,b.y+75-y,b.z-z],l=hy(...u)||1;v=v.map((a,i)=>a+(u[i]/l*L-a)*home)}}v[1]-=g;let stop=q.t>life;
  for(let i=0;i<n&&!stop;i++){x+=v[0]/n;y+=v[1]/n;z+=v[2]/n;for(const e of X.foes(by)){if(once.has(e)||X.invul(e)||hy(e.x-x,e.z-z)>r+R||y<e.y-r||y>e.y+147+r)continue;once.add(e);const guard=e.st==='parry'&&e.t<=e.pw,d=[v[0]/L,v[2]/L];X.hurt(by,e,h,d,[x,y,z],1);if(guard){by=q.by=e;v=X.softAim(e,1700).map(a=>a*L*1.15);once.clear();once.add(e);q.t=0;break}if(!pierce){stop=1;break}}
   if(y<floorAt(x,z,y+30,4)+4&&!pierce)stop=1;if(Math.abs(x)>W.X||Math.abs(z)>W.Z)stop=1;for(const b of nearBoxes(x-r*.5,x+r*.5,z-r*.5,z+r*.5)){if(b.soft||b.y1<y-r*.4||b.y0>y+r*.4||b===q.last||stop)continue;q.last=b;W.by=by;const k=hurtBox(b,wall,[v[0]/L,0,v[2]/L]);X.snd(k>1?'shatter':'block',{x,z});if(!(pierce&&k>1))stop=1}}
  if(strip)s.material.uniforms.uF.value=1+q.t%3;const cr=X.cr,cu=X.cu,a=Math.atan2(v[0]*cu.x+v[1]*cu.y+v[2]*cu.z,v[0]*cr.x+v[1]*cr.y+v[2]*cr.z);X.drawFlat(s,x,y,z,w,strip?a:p==='a_bolt'?a:q.t*spin);if(q.t%5===0&&!strip)X.fx('speed',x-v[0],y-v[1],z-v[2],by,[v[0]/L,v[1]/L,v[2]/L],w/90);
  if(stop){X.fx('star',x,y,z,by,[v[0]/L,0,v[2]/L],w/75);end&&end(by,x,y,z);finish(q)}}});const s=pic(q,p,strip?X.FX[p.slice(3)].n:1);return q}
export const turn=(d,a)=>[d[0]*Math.cos(a)+d[2]*Math.sin(a),d[1],d[2]*Math.cos(a)-d[0]*Math.sin(a)];
export const crescent=(f,d,o={})=>bolt(f,d,{sp:34,r:62,p:f.cls==='jugg'?'fx_slash':'fx_slashV',strip:1,w:230,life:32,pierce:1,wall:90,h:{dmg:58,kb:[11,-7],hs:32,stop:6,cut:'arm'},...o});
export function beam(f,d,o={}){const c=X.chest(f),q0=ray({x:c[0],y:c[1],z:c[2]},{x:d[0],y:d[1],z:d[2]},1500,b=>b.soft||b.prop),L=q0?q0.t:1500;if(q0&&q0.b.kind)hurtBox(q0.b,o.wall||160,[d[0],0,d[2]]);for(const e of X.foes(f)){if(X.invul(e))continue;const v=[e.x-c[0],e.y+75-c[1],e.z-c[2]],k=v[0]*d[0]+v[1]*d[1]+v[2]*d[2];if(k>0&&k<L+40&&hy(v[0]-d[0]*k,(v[1]-d[1]*k)*.6,v[2]-d[2]*k)<66)X.hurt(f,e,o.h||{dmg:90,kb:[15,-9],hs:36,kd:1,stop:8,cut:'arm'},[d[0],d[2]],[e.x,e.y+80,e.z],1)}
 const q=add({by:f,k:'beam',go(q){const k=1-q.t/15;if(k<=0){finish(q);return}const x=new T.Vector3(...d),m=s,a=new T.Vector3(c[0]+d[0]*40,c[1]+(o.dy||0),c[2]+d[2]*40),to=new T.Vector3().subVectors(X.V.cam.position,a).normalize(),y=new T.Vector3().crossVectors(to,x).normalize(),z=new T.Vector3().crossVectors(x,y);m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));m.position.copy(a).addScaledVector(x,L/2);m.scale.set(L,(o.w||74)*k*(q.t%2?1:.7),1)}});const s=pic(q,'a_beam');X.fx('star',c[0]+d[0]*L,c[1]+d[1]*L,c[2]+d[2]*L,f,[0,1,0],1.6);X.snd('super',f);X.shake(9,f)}
/* things that circle him; fire: they fly off one after another at what he aims at */
export function orbit(f,o={}){const{n=3,life=300,p='a_core',w=52,r=105,dmg=20,fire=0}=o,last=new Map;for(const q of LIVE)if(q.k==='orbit'&&q.by===f)q.dead=1;const q=add({by:f,k:'orbit',go(q){if(f.st==='ko'||q.t>life||!q.S.length){finish(q);return}const m=q.S.length;q.S.forEach((s,i)=>{const a=q.t*.14+i/m*6.2832,k=Math.min(1,q.t/10),x=f.x+Math.cos(a)*r*k,z=f.z+Math.sin(a)*r*k,y=f.y+88+Math.sin(q.t*.1+i*2)*16;X.drawFlat(s,x,y,z,w,p==='a_core'?0:-Math.PI/2+Math.sin(q.t*.2)*.2)});
   if(!fire&&q.t%3===0)for(const e of X.foes(f)){if(X.invul(e)||hy(e.x-f.x,e.z-f.z)>r+50||Math.abs(e.y-f.y)>120||q.t-(last.get(e)??-99)<30)continue;last.set(e,q.t);const d=hy(e.x-f.x,e.z-f.z)||1;X.hurt(f,e,{dmg,kb:[8,-3],hs:22,stop:3},[(e.x-f.x)/d,(e.z-f.z)/d],[e.x,e.y+80,e.z],1)}
   if(fire&&q.t>=fire&&(q.t-fire)%6===0){const s=q.S.pop();s.visible=false;s.keep=0;bolt(f,X.softAim(f,1700),{sp:56,p,w:w*1.1,r:36,life:34,home:.16,spin:.9,wall:60,h:{dmg:26,kb:[4,-2],hs:26,stop:3}});X.snd('slash',f)}}});for(let i=0;i<n;i++)pic(q,p);return true}
/* a crystal that goes off by itself */
export function mine(f,x,y,z,o={}){const q=add({by:f,k:'mine',go(q){up(s,x,y,z,70,Math.min(1,q.t/5));if(q.t>(o.wait||26)){blast(f,x,y,z,130,{dmg:o.dmg||46,kb:[7,-14],hs:34,kd:1,stop:6});finish(q)}}});const s=pic(q,'a_pil1')}
export const to=(f,x,y,z)=>{X.ghost(f);X.fx('smoke',f.x,f.y+60,f.z,f,[0,1,0],1.2);f.x=clamp(x,-W.X+40,W.X-40);f.z=clamp(z,-W.Z+40,W.Z-40);f.y=y;f.px=[f.x,f.y,f.z,f.yaw];X.fx('smoke',f.x,f.y+60,f.z,f,[0,1,0],1.2);X.ghost(f)};
/* where there is room for a body */
export const room=(x,y,z)=>!nearBoxes(x-R,x+R,z-R,z+R).some(b=>!b.soft&&b.y1>y+26&&b.y0<y+TALL);

/* ---- the moves ---- */
/* for the files in arc/ */export const ctx=()=>X,aimAt=(f,l=1700)=>X.softAim(f,l),ground=(f,x,z)=>floorAt(x,z,f.y+60);
export const mv=(n,an,[s,a,r],o)=>({n,an,s,a,r,cd:0,hits:[],...o}),cast=(t,fn)=>({cast:[[t,fn]]});
export const h=(t,box,dmg,kb,o)=>({t,d:3,box,dmg,hs:24,kb,kd:0,stop:5,...o});
/* comes down on the floor: fn there, and the move is over */
export const slam=(from,fn)=>({each:(f,t,m)=>{if(t>=from&&!f.boom&&f.vy<=0&&!X.air(f)){f.boom=1;fn(f,m);if(!f.again){f.t=Math.max(f.t,m.s+m.a);f.vx=f.vz=0}f.again=0}}});
export const shoot=(f,o)=>bolt(f,X.softAim(f,1700),o),core={p:'a_core'};
const orbL={
 L1:mv('Core Tap','c_shoot',[5,4,8],{aim:1,...cast(5,f=>shoot(f,{...core,sp:46,w:58,life:16,h:{dmg:25,kb:[5,0],hs:26,stop:4}}))}),
 L2:mv('Core Echo','c_two',[5,4,8],{aim:1,sign:6,...cast(5,f=>{const d=X.softAim(f,1700);for(const a of[-.07,.07])bolt(f,turn(d,a),{...core,sp:46,w:46,life:16,h:{dmg:14,kb:[4,0],hs:26,stop:3}})})}),
 L3:mv('Core Break','c_two',[7,5,13],{aim:1,sign:8,...cast(7,f=>shoot(f,{...core,sp:42,w:104,r:46,life:20,wall:130,h:{dmg:52,kb:[15,-10],hs:34,kd:1,stop:10,cut:'arm'}}))}),
 LA:mv('Core Lift','c_up',[5,6,12],cast(6,f=>{const p=spot(f,230);spikes(f,p.x,p.y,p.z,{wait:2,dmg:42,r:90,w:150,stay:0,kb:[2,-22],set:'pil'})}))};
/* the same bolts up, down and in the air: they go where he points */
const every=(K,D)=>({...K,U:{...K.L2,n:'High '+K.L2.n},D,A1:{...K.L1},A2:{...K.L2},AU:{...K.L2},AD:{...K.L3}});
const trip=mv('Ground Teeth','c_slam',[7,5,11],cast(7,f=>{const d=flatAim(f);spikes(f,f.x+d[0]*120,floorAt(f.x+d[0]*120,f.z+d[1]*120,f.y+50),f.z+d[1]*120,{wait:1,dmg:36,r:85,w:150,stay:0,kb:[4,-10],set:'pil',cut:'leg'})}));trip.sign=4;
Object.assign(orbL,every(orbL,trip));
const OWN={SE:mv('Frost Wall','c_two',[5,5,9],cast(5,frostWall))};
export const SKILL={
 4:{S1:mv('Core Shot','c_two',[10,5,15],{cd:220,sign:12,...cast(10,f=>shoot(f,{p:'a_orb',sp:30,w:140,r:62,life:52,pierce:1,wall:220,spin:.12,h:{dmg:96,kb:[15,-10],hs:36,kd:1,stop:9,cut:'arm'}}))}),S2:mv('Orbit','c_up',[8,5,10],{cd:480,...cast(8,f=>orbit(f,{n:3}))})},
 arc4:{S1:mv('Crystal Pillars','c_up',[10,5,14],{cd:380,...cast(10,pillars)}),S2:mv('Terrain Shift','c_slam',[9,5,14],{cd:460,...cast(9,shift)})},
 6:{S1:mv('Fault Line','c_slam',[13,6,18],{cd:240,sign:14,...cast(13,f=>quake(f,flatAim(f),10,{hit:98}))}),
  S2:mv('Meteor Fists','c_fall',[10,40,16],{cd:420,inv:[4,16],go:[[3,13,13,-25],[17,50,17,36]],...slam(18,f=>blast(f,f.x,f.y,f.z,290,{dmg:138,kb:[16,-18],hs:40,kd:1,stop:12,cut:'arm'},{floor:1}))})},
 7:{S1:mv('Storm Step','b_S1',[7,22,12],{cd:240,inv:[7,20],hits:[h(9,[-110,150,-10,150],24,[3,0],{hs:32,stop:3}),h(15,[-110,150,-10,150],24,[3,0],{hs:32,stop:3}),h(22,[-120,160,-10,160],62,[13,-11],{hs:34,kd:1,stop:9,cut:'leg'})],go:[[7,24,27,null]],fx:[[8,'spin',0,60,2.2,0],[14,'spin',0,60,2.2,0],[21,'slash',30,60,2.6,0]]}),
  S2:mv('Crescent Kick','b_U',[9,6,16],{cd:300,sign:8,...cast(10,f=>{const d=X.softAim(f,1700);crescent(f,d,{w:330,r:80,life:46,wall:150,h:{dmg:104,kb:[15,-10],hs:36,kd:1,stop:9,cut:'arm'}})})})},
 8:{S1:mv('Rocket Punch','b_rocket',[9,18,14],{cd:240,go:[[9,25,46,null]],hits:[h(10,[-20,150,0,140],40,[24,0],{hs:44,stop:3,d:15}),h(26,[-30,175,0,150],70,[26,-9],{hs:40,kd:1,stop:12})],fx:[[9,'speed',-40,60,2.4,0],[14,'speed',-40,60,2.4,0],[25,'star',70,60,1.9,0]]}),
  S2:mv('Crash Landing','c_fall',[7,46,16],{cd:420,inv:[6,30],cast:[[6,f=>{const p=spot(f,1000);f.leap=[p.x,p.y,p.z,36]}]],each:(f,t,m)=>{const L=f.leap;if(!L)return;if(L[3]>0){const n=L[3]--,k=1/n;f.vx=(L[0]-f.x)*k;f.vz=(L[2]-f.z)*k;f.vy=(L[1]-f.y)*k+n*.5*f.K.g;if(t%3===0)X.ghost(f)}else if(!X.air(f)||t>52){f.leap=null;f.vx=f.vz=0;blast(f,f.x,f.y,f.z,270,{dmg:128,kb:[15,-18],hs:40,kd:1,stop:12,cut:'leg'},{floor:1});f.t=Math.max(f.t,m.s+m.a)}}})},
 10:{S1:mv('Hurricane Heels','b_S1',[8,24,14],{cd:260,hits:[h(9,[-130,130,-10,150],22,[2,0],{hs:30,stop:2}),h(17,[-130,130,-10,150],22,[2,0],{hs:30,stop:2})],fx:[[8,'spin',0,60,2.4,0],[16,'spin',0,60,2.6,0]],cast:[[24,f=>{for(let i=0;i<6;i++)crescent(f,[Math.sin(f.yaw+i*1.0472),0,Math.cos(f.yaw+i*1.0472)],{w:180,life:16,h:{dmg:50,kb:[14,-10],hs:32,kd:1,stop:6}})}]]}),
  S2:mv('Sky Stomp','c_fall',[8,96,14],{cd:420,inv:[4,14],go:[[3,11,9,-24],[15,26,12,34]],...slam(16,(f,m)=>{f.hop=(f.hop||0)+1;blast(f,f.x,f.y,f.z,170+f.hop*45,{dmg:44+f.hop*18,kb:[f.hop>2?16:2,-21],hs:46,kd:f.hop>2?1:0,stop:7,cut:f.hop>2?'leg':undefined},{floor:f.hop>2});if(f.hop<3){const o=X.foes(f).filter(o=>!X.invul(o)).sort((a,b)=>hy(a.x-f.x,a.z-f.z)-hy(b.x-f.x,b.z-f.z))[0];f.again=1;f.boom=0;f.vy=25;f.y+=3;f.t=27;if(o&&hy(o.x-f.x,o.z-f.z)<420){f.vx=(o.x-f.x)/46;f.vz=(o.z-f.z)/46}}else f.hop=0})})},
 11:{S1:mv('Twin Beam','c_two',[13,8,16],{cd:280,sign:2,cast:[[13,f=>{const d=X.softAim(f,1700);beam(f,d)}]]}),S2:mv('Black Star','c_up',[11,5,15],{cd:460,...cast(11,f=>{const d=flatAim(f);well(f,f.x+d[0]*120,f.y,f.z+d[1]*120,{vel:[d[0]*8,d[1]*8],r:280,life:150,end:88,w:280})})})},
 12:{S1:mv('Sword Halo','c_up',[8,5,10],{cd:300,...cast(8,f=>orbit(f,{n:5,p:f.cls+'blade',w:96,r:92,fire:24,life:90}))}),
  S2:mv('Rift Slash','cut2',[10,5,16],{cd:300,stay:1,inv:[6,12],hits:[h(11,[-90,185,-10,160],112,[13,-11],{hs:36,kd:1,stop:12,cut:'arm'})],fx:[[10,'slash',50,62,2.7,-15],[10,'slash2',50,62,2.4,40]],cast:[[8,f=>{const p=spot(f,900),o=p.o;if(!o)return;const d=hy(o.x-f.x,o.z-f.z)||1,dx=(o.x-f.x)/d,dz=(o.z-f.z)/d;for(const s of[85,-85]){const x=o.x+dx*s,z=o.z+dz*s;if(room(x,o.y,z)){to(f,x,o.y,z);f.h=[-dx*Math.sign(s),-dz*Math.sign(s)];f.yaw=Math.atan2(f.h[0],f.h[1]);f.vx=f.vz=0;break}}}],[12,f=>spikes(f,f.x+f.h[0]*85,f.y,f.z+f.h[1]*85,{wait:1,dmg:0,r:1,w:190,set:'pil',stay:0})]]})},
 13:{S1:mv('Crystal Uppercut','b_U',[8,6,14],{cd:230,sign:4,...cast(9,f=>{const p=spot(f,330);spikes(f,p.x,p.y,p.z,{wait:3,dmg:96,r:115,w:290,set:'pil',kb:[2,-26],life:200,hp:120,cut:'leg'})})}),
  S2:mv('Implosion','c_two',[10,5,20],{cd:420,...cast(10,f=>{const p=spot(f,420);well(f,p.x,p.y,p.z,{r:360,life:54,end:122,cut:'arm'})})})},
 14:{S1:mv('Star Step','b_S1',[4,18,8],{cd:220,inv:[4,20],go:[[4,20,34,null]],cast:[5,10,15,20].map(t=>[t,f=>{mine(f,f.x,f.y,f.z,{wait:32-t});X.ghost(f)}])}),
  S2:mv('Starfall','c_fall',[12,40,16],{cd:420,inv:[8,30],cast:[[9,f=>{const p=spot(f,1100);let y=p.y+430;const q=ray({x:p.x,y:p.y+150,z:p.z},{x:0,y:1,z:0},300,b=>b.soft);if(q)y=p.y+150+Math.max(0,q.t-TALL-10);to(f,p.x,y,p.z);f.vx=f.vz=0}]],go:[[1,9,0,-3],[10,14,0,0],[15,52,0,38]],...slam(14,f=>{blast(f,f.x,f.y,f.z,240,{dmg:118,kb:[13,-17],hs:40,kd:1,stop:12,cut:'arm'},{floor:1});for(let i=0;i<5;i++){const a=i*1.2566,x=f.x+Math.cos(a)*190,z=f.z+Math.sin(a)*190;spikes(f,x,floorAt(x,z,f.y+60),z,{wait:4+i,dmg:30,r:60,w:150,set:'pil',stay:0})}})})}};
/* ---- a kit for every weapon of every class, out of the ones that are there ---- */
export const PARTS={3:[1,2],5:[1,1],6:[2,2],7:[1,9],8:[2,9],10:[9,9],11:[4,4],12:[1,4],13:[4,2],14:[4,9]},parts=w=>PARTS[w]||(w?[w]:[]);
export const fused=(a,b)=>{const k=[a,b].sort().join();for(const w in PARTS)if([...PARTS[w]].sort().join()===k)return+w;return 0};
/* w: whose stance and blows it borrows */
export const BASE={4:0,6:2,7:1,8:2,10:9,11:0,12:1,13:2,14:9};
const str=(K,k,far=1)=>{const O={};for(const s in K){const m=K[s];O[s]=s[0]==='S'?m:{...m,hits:m.hits.map(h=>({...h,dmg:Math.round(h.dmg*k),box:far===1?h.box:h.box.map((v,i)=>i===1?v*far:v)}))}}return O},b=m=>({...m,an:'b_'+m.an});
export function kits(K,cls,own,over){const B=K[9],G2=K[2],S=K[1],N={};
 N[4]={...K[0],...orbL,...SKILL[4]};N[11]={...N[4],...SKILL[11]};
 N[6]={...str(G2,1.25,1.2),...SKILL[6]};N[7]={...S,L3:b(B.L3),D:b(B.D),AD:b(B.AD),A2:b(B.A2),...SKILL[7]};N[8]={...G2,L3:b(B.L3),D:b(B.D),AD:b(B.AD),U:b(B.U),...SKILL[8]};
 N[10]={...str(B,1.25,1.15),...SKILL[10]};N[12]={...str(S,1.1,1.1),...SKILL[12]};N[13]={...str(G2,1.1),...SKILL[13]};N[14]={...str(B,1.1),L3:orbL.L3,...SKILL[14]};
 /* names of the pictures the boots kit uses */const an={b_S1:'b_'+B.S1.an,b_U:'b_'+B.U.an,b_rocket:'b_'+G2.L3.an,cut2:S.L2.an};for(const w of[7,8,10,12,13,14,4,6,11])for(const s in N[w]){const m=N[w][s];if(an[m.an])N[w][s]={...m,an:an[m.an]}}Object.assign(K,N);if(over)for(const w in over)for(const k in over[w])K[w]={...K[w],[k]:typeof over[w][k]==='function'?over[w][k](K[w][k]):over[w][k]};if(own)for(const w in K)K[w]={...(own[w]||K[w]),...OWN};return K}
/* pictures of the casts, on the shared bones */
const A=(u,l)=>[u,l],E=(t,o)=>['Spell_Simple_Enter',t,o],Q=(t,o)=>['Spell_Simple_Shoot',t,o],I=o=>['Idle_Loop',.2,o],C=o=>['Crouch_Idle_Loop',.1,o],J=['NinjaJump_Start',.5];
const two=(z,y)=>({arm:A([.35,y,z],[-.05,y+.1,1]),armr:A([-.35,y,z],[.05,y+.1,1])}),high=k=>({arm:A([.7,-.6+k*1.3,.3],[.25,-.2+k*1.2,.5]),armr:A([-.7,-.6+k*1.3,.3],[-.25,-.2+k*1.2,.5])}),down=k=>({armr:A([-.3,.9-k*1.7,.6],[0,1-k*2,.5]),arm:A([.6,-.4,-.3],[.3,-.6,.2])});
export const POSE={c_shoot:{f:[E(.02),E(.1),E(.2),Q(.05),Q(.12),Q(.2),Q(.3),Q(.4),E(.2),E(.06)],seg:[[1,3],[4,7],[8,10]]},
 c_shoot2:{f:[I({arm:A([.4,-.6,-.4],[.2,.1,.6])}),I({arm:A([.3,-.1,.6],[0,.1,1])}),I({arm:A([.2,.05,1],[0,.08,1]),y:-.35}),I({arm:A([.15,.08,1],[0,.05,1]),y:-.45}),I({arm:A([.2,0,1],[0,0,1]),y:-.3}),I({arm:A([.4,-.5,.5],[.1,.1,.8])})],seg:[[1,2],[3,4],[5,6]]},
 /* the scenes of the ultimates */
 u_fold:{f:[['Idle_FoldArms_Loop',.4,{}],['Idle_FoldArms_Loop',.4,{}]]},
 u_low:{f:[C({armr:[[-.5,-.8,.2],[.5,-.3,.8]],arm:[[.5,-.8,.2],[-.5,-.3,.8]]}),C({armr:[[-.6,-.7,.1],[.6,.1,.8]],arm:[[.6,-.7,.1],[-.6,.1,.8]]}),C({armr:[[-.5,-.4,.5],[.7,.4,.5]],arm:[[.5,-.4,.5],[-.7,.4,.5]]})]},
 u_wide:{f:[I({armr:[[-.6,-.6,.3],[-.4,.1,.9]],arm:[[.6,-.6,.3],[.4,.1,.9]]}),I({armr:[[-.9,-.1,.1],[-.8,.4,.3]],arm:[[.9,-.1,.1],[.8,.4,.3]]}),I({armr:[[-.9,.35,-.1],[-.75,.65,0]],arm:[[.9,.35,-.1],[.75,.65,0]]})]},
 u_fist:{f:[I({armr:[[-.4,-.8,.2],[-.2,.3,.9]],arm:[[.5,-.8,0],[-.1,-.3,.9]]}),I({armr:[[-.4,.4,.5],[-.1,.9,.3]],arm:[[.6,-.7,-.2],[.1,-.5,.7]]}),I({armr:[[-.22,.95,.1],[-.05,1,.02]],arm:[[.6,-.7,-.3],[.2,-.5,.7]]})]},
 u_hold:{f:[I({armr:[[-.35,-.6,.6],[.25,.15,.95]],arm:[[.35,-.6,.6],[-.25,.15,.95]]}),I({armr:[[-.35,-.6,.6],[.25,.15,.95]],arm:[[.35,-.6,.6],[-.25,.15,.95]]})]},
 u_cut:{f:[C({armr:[[-.9,.1,.3],[-.9,.1,.2]],arm:[[.4,-.4,-.7],[.3,-.3,-.8]]}),I({armr:[[.3,.1,.9],[.7,-.1,.7]],arm:[[.9,-.1,-.3],[.9,0,-.3]],l:['Sword_Idle',0]})]},
 u_sheath:{f:[C({armr:[[-.8,-.5,.2],[-.8,-.3,.4]],arm:[[.4,-.8,.3],[-.3,-.3,.9]]}),C({armr:[[.1,-.6,.7],[.8,-.3,.3]],arm:[[.4,-.8,.3],[-.3,-.3,.9]]})]},
 c_two:{f:[I(two(-.2,-.7)),I(two(.2,-.5)),I({...two(.7,-.2),l:['Sword_Idle',0]}),I({...two(1,.05),l:['Sword_Idle',0]}),I({...two(1,.1),l:['Sword_Idle',0]}),I({...two(1,.02),l:['Sword_Idle',0]}),I(two(.6,-.4)),I(two(.1,-.8))],seg:[[1,3],[4,6],[7,8]]},
 c_up:{f:[I(high(0)),I(high(.35)),I(high(.7)),I(high(1)),I(high(1.08)),I(high(1)),I(high(.6)),I(high(.15))],seg:[[1,3],[4,6],[7,8]]},
 c_slam:{f:[I(down(0)),I(down(.1)),I(down(.35)),C(down(.9)),C(down(1)),C(down(1)),C(down(.95)),I(down(.7))],seg:[[1,3],[4,6],[7,8]]},
 c_fall:{f:[C({}),['NinjaJump_Start',.2,{}],[...J,down(.05)],[...J,down(.15)],[...J,down(.6)],[...J,down(.9)],C(down(1)),C(down(1)),I(down(.7))],seg:[[1,2],[3,6],[7,9]]}};
/* the orb in his own colours */
export const own=(f,n)=>f&&n[0]==='a'&&n[1]==='_'&&X.TX[(f.cls==='jugg'?'a_j_':f.cls==='phantom'?'a_p_':'a_')+n.slice(2)]?(f.cls==='jugg'?'a_j_':f.cls==='phantom'?'a_p_':'a_')+n.slice(2):n;
/* the same pictures with limbs missing: on one leg he hops through the blow, with one arm the right one does it */
const lame=(SETS,P,ARC)=>{const bl=new Set,air=new Set(['c_fall']);for(const w in ARC)for(const s in ARC[w]){const n=ARC[w][s]&&ARC[w][s].an;if([1,3,7,12].includes(+w))bl.add(n);if(s[0]==='A')air.add(n)}for(const n in P)for(const[oa,ol]of[[1,0],[0,1],[1,1],[2,0]]){let S=strip('a_'+n,{w:bl.has(n)?1:0,...P[n]},oa,ol);if(ol&&!air.has(n))S=spring(S);SETS[`s0x${oa}${ol}_a_${n}`]=S}};
export function poses(SETS,own,ARC={}){for(const n in POSE)SETS['s0_a_'+n]={w:0,...POSE[n]};for(const n in own||{})SETS['s0_a_'+n]={w:0,...own[n]};lame(SETS,{...POSE,...own||{}},own?ARC:{});for(const w in BASE){const b=BASE[w],re=new RegExp('^s'+b+'(?=_|x)');for(const k of Object.keys(SETS))if(b&&re.test(k)){const n=k.replace(re,'s'+w);SETS[n]??=SETS[k]}}for(const k of Object.keys(SETS)){if(k.startsWith('s9_a_'))SETS['s0_a_b_'+k.slice(5)]=SETS[k];if(k.startsWith('s2_a_'))SETS['s0_a_b_'+k.slice(5)]??=SETS[k]}
 /* whatever still has no picture for one leg gets one; a kick that needed the lost leg becomes the hopping kick */
 for(const k of Object.keys(SETS)){const q=/^s(\d+)_a_(.+)$/.exec(k);if(!q||['9','10'].includes(q[1]))continue;for(const oa of[0,1]){const n=`s${q[1]}x${oa}1_a_${q[2]}`;if(SETS[n]||SETS[`s0x${oa}1_a_${q[2]}`])continue;const H=SETS[`s0x${oa}1_a_hop`];SETS[n]=kicky(SETS[k])&&H?H:spring(strip('a_'+q[2],SETS[k],oa,1))}}}

/* ---- what is left in a limb: once ---- */
export const POWER={jugg:{arm:['GIANT SLAM',f=>{const d=flatAim(f);quake(f,d,11,{hit:112,cut:'leg'})}],leg:['BIG STOMP',f=>blast(f,f.x,f.y,f.z,330,{dmg:92,kb:[9,-21],hs:42,kd:1,stop:10},{floor:1})]},
 phantom:{arm:['SHADOW CUTS',f=>{const d=X.softAim(f,1700);for(const a of[-.24,0,.24])crescent(f,turn(d,a),{life:40})}],leg:['FLASH STEP',f=>{const d=flatAim(f),x0=f.x,z0=f.z,q=ray({x:f.x,y:f.y+70,z:f.z},{x:d[0],y:0,z:d[1]},560,b=>b.soft||b.prop),l=q?Math.max(0,q.t-40):560;for(const e of X.foes(f)){const vx=e.x-x0,vz=e.z-z0,k=vx*d[0]+vz*d[1];if(k>-20&&k<l+70&&hy(vx-d[0]*k,vz-d[1]*k)<105&&Math.abs(e.y-f.y)<130&&!X.invul(e))X.hurt(f,e,{dmg:98,kb:[4,-16],hs:42,stop:9,cut:'arm'},d,[e.x,e.y+80,e.z],1)}to(f,x0+d[0]*l,f.y,z0+d[1]*l);f.safe=Math.max(f.safe,12);X.fx('slash',f.x,f.y+70,f.z,f,[d[0],0,d[1]],2.8)}]},
 arcanist:{arm:['EARTH SPIKES',f=>{const p=spot(f,900);for(const[a,b]of[[0,0],[120,40],[-120,40],[0,-130]])spikes(f,p.x+a,p.y,p.z+b,{wait:10,dmg:a||b?46:96,r:100,w:240,life:240})}],leg:['FROZEN GROUND',f=>freeze(f,{r:380,life:360,dmg:52,n:4})]}};
