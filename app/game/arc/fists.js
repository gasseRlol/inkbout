// The Arcanist with gauntlets: Stone Fists (2), Rune Breaker (3, sword and gauntlet), Titan Fists (6), Golem Frame (8, gauntlets and boots). Stone is what he fights with.
import{rnd}from'../rng.js';import*as T from'three';import{mv,cast,h,add,pic,up,tex,finish,area,spot,flatAim,spikes,ground,ctx,solid}from'../magic.js';
import{TX,rubble,nearBoxes,hurtBox,floorAt,ray,delBox,move,R as BODY}from'../world.js';
const hy=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,TAN={cls:'jugg'};

/* ---- pieces of stone ---- */
/* loose stones that fly off, the same ones that fall out of a wall */
const chips=(x,y,z,d,r=12,pw=1)=>rubble({tex:'rock',tuv:[0,0,1,1],x0:x-r,x1:x+r,y0:y-r,y1:y+r,z0:z-r,z1:z+r},[d[0],0,d.at(-1)],pw);
/* a crag that jumps out of the ground and sinks again: only the picture, no noise */
const crag=(f,x,y,z,w,o={})=>{const{life=22,set='spk',flip=1,wait=0}=o,q=add({by:f,k:'crag',go(q){const t=q.t-wait;if(t<1){s.visible=false;return}s.visible=true;const l=life-t;tex(s,set==='pil'?(w>110?'a_pil3':'a_pil2'):t<3?'a_spk1':t<6?'a_spk2':'a_spk3');up(s,x,y,z,w,t<4?.4+t*.15:l<7?l/7:1,flip);if(l<=0)finish(q)}}),s=pic(q,'a_spk1');s.visible=false;return q};
/* the same, d in front of him; in the air only the loose stones */
const pop=(f,d,w,o={})=>{const s=o.side||0,x=f.x+f.h[0]*d+f.h[1]*s,z=f.z+f.h[1]*d-f.h[0]*s,y=ground(f,x,z);if(f.y>y+40)return chips(x,f.y+60,z,f.h);crag(f,x,y,z,w,o);ctx().fx('dust',x,y+12,z,TAN,[0,1,0],w/110)};
/* stones off the fist */
const off=(f,d,y=85)=>chips(f.x+f.h[0]*d,f.y+y,f.z+f.h[1]*d,f.h);
/* something beside a blow: at(tick, fn, tick, fn ...) */
const at=(...L)=>({tick:(p,o,t)=>{for(let i=0;i<L.length;i+=2)if(t===L[i])L[i+1](ctx().G.F[p.i])}});
let MAT;const mat=()=>MAT||(MAT=['rock','purpfl'].map((n,i)=>new T.MeshLambertMaterial({map:TX[n],emissive:0xffffff,emissiveMap:TX[n],emissiveIntensity:i?.55:.3,side:T.DoubleSide})));
const mesh=(q,g,m=mat()[0])=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;ctx().scene().add(o);(q.M||(q.M=[])).push(o);return o};
/* a lump of rock, r big */
const lump=(q,r,seed=1)=>{const g=new T.IcosahedronGeometry(r,1),P=g.attributes.position,U=g.attributes.uv,E=[[0,0],[.3,0],[.15,.8]];for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),n=Math.sin(Math.round(x/r*50)*12.9+Math.round(y/r*50)*78.2+Math.round(z/r*50)*37.7+seed)*43758.5,k=.78+.34*(n-Math.floor(n));P.setXYZ(i,x*k,y*k,z*k);const o=((i/3|0)*.37+seed*.21)%.7;U.setXY(i,o+E[i%3][0],.1+E[i%3][1])}g.computeVertexNormals();return mesh(q,g)};
const face=(f,d)=>{f.h=[d[0],d[1]];f.yaw=Math.atan2(d[0],d[1])},busy=(f,s)=>f.st==='atk'&&f.mv&&f.mv.slot===s;
const boom=(f,x,y,z,k=1)=>{const X=ctx();X.fx('ground',x,y+4,z,TAN,[0,1,0],1.5*k);X.fx('ring',x,y+8,z,f,[0,1,0],1.5*k);X.snd('heavy',{x,z});X.shake(12*k,{x,z})};

/* ---- 2, Stone Fists ---- */
const ROCK=new WeakMap;
/* he tears it out of the ground, carries it over his head and throws it at the spot he points at */
function tear(f){const X=ctx(),d=flatAim(f);face(f,d);const x0=f.x+d[0]*62,z0=f.z+d[1]*62,y0=ground(f,x0,z0),r=44;let x=x0,y=y0-r,z=z0,v=null;
 const burst=q=>{const g=floorAt(x,z,y+20);area(f,x,g,z,165,{dmg:100,kb:[12,-13],hs:36,kd:1,stop:10,cut:'arm'},{wall:210,up:200,floor:0});boom(f,x,g,z,1.15);X.snd('shatter',{x,z});chips(x,g+40,z,[0,0],34,1.5);chips(x,g+30,z,[0,0],30);for(const a of[0,2.1,4.2])crag(f,x+Math.cos(a)*62,g,z+Math.sin(a)*62,120,{life:20});finish(q)};
 const q=add({by:f,k:'boulder',go(q){m.rotation.x+=v?.2:.02;m.rotation.y+=.05;
  if(!v){if(!busy(f,'S1')){chips(x,y,z,[0,0],30);finish(q);return}const k=clamp(q.t/9,0,1),e=k*k*(3-2*k);x=x0+(f.x+f.h[0]*8-x0)*e;z=z0+(f.z+f.h[1]*8-z0)*e;y=y0-r+(f.y+212-y0+r)*e;m.position.set(x,y,z);return}
  v[1]-=.85;const n=Math.ceil(hy(...v)/18);for(let i=0;i<n;i++){x+=v[0]/n;y+=v[1]/n;z+=v[2]/n;if(X.foes(f).some(e=>!X.invul(e)&&hy(e.x-x,e.z-z)<r+BODY-6&&y>e.y-r&&y<e.y+140+r)||y<floorAt(x,z,y+10)+r*.5||nearBoxes(x-r*.6,x+r*.6,z-r*.6,z+r*.6).some(b=>!b.soft&&b.kind!=='floor'&&b.y1>y-r*.5&&b.y0<y+r*.5)||q.t>120){burst(q);return}}
  m.position.set(x,y,z);if(q.t%3===0)X.fx('smoke',x,y,z,TAN,[0,1,0],.6)}});const m=lump(q,r,rnd()*9);m.position.set(x,y,z);ROCK.set(f,{throw(){if(q.dead)return;const p=spot(f,950),D=hy(p.x-x,p.z-z),c=ray({x,y,z},{x:0,y:1,z:0},400,b=>b.soft||b.prop),top=c?c.t-r:400;let t=clamp(Math.round(D/27),11,36);const vy=t=>(p.y+30-y)/t+.85*(t+1)/2;while(t>8&&vy(t)>0&&vy(t)**2/1.7>top)t--;v=[(p.x-x)/t,vy(t),(p.z-z)/t];face(f,flatAim(f));X.snd('swish',f)}});crag(f,x0,y0,z0,130,{life:18});X.fx('ground',x0,y0+4,z0,TAN,[0,1,0],1.1);X.snd('heavy',f);chips(x0,y0+20,z0,[0,0],20)}
/* five crags round him close like fingers: they hold, then they crush */
function grasp(f){const X=ctx(),p=spot(f,760,190),{x,y,z}=p,GRAB=8,CRUSH=24;let held=[];face(f,flatAim(f));
 const q=add({by:f,k:'grasp',go(q){const t=q.t;if(t<=CRUSH&&!busy(f,'S2')){/* he was stopped: it falls apart */X.snd('shatter',{x,z});chips(x,y+50,z,[0,0],40);finish(q);return}
  if(t===GRAB){area(f,x,y,z,112,{dmg:20,kb:[0,0],hs:40,stop:5},{up:150});held=X.foes(f).filter(e=>e.st==='hit'&&hy(e.x-x,e.z-z)<150);boom(f,x,y,z,.8)}
  if(t>GRAB&&t<CRUSH)for(const e of held)if(e.st==='hit'){e.vx=(x-e.x)*.12;e.vz=(z-e.z)*.12;e.vy=Math.min(e.vy,0);e.slow=X.G.t+5}
  if(t===CRUSH){held=held.filter(e=>e.st==='hit'&&hy(e.x-x,e.z-z)<140);for(const e of held)X.hurt(f,e,{dmg:102,kb:[2,-17],hs:42,kd:1,stop:12,cut:'arm'},f.h,[e.x,e.y+80,e.z],1);boom(f,x,y,z,1.2);X.snd('shatter',{x,z});chips(x,y+70,z,[0,0],40,1.4);chips(x,y+40,z,[0,0],40);X.fx('star',x,y+75,z,f,[0,1,0],1.5)}
  if(t>CRUSH+12){finish(q);return}
  const k=clamp(t/GRAB,0,1),c=t<CRUSH-7?k*.45:t<CRUSH?.45+(t-CRUSH+7)/7*.55:1,r=112-72*c-(t>GRAB&&t<CRUSH&&t%4<2?3:0),fade=t>CRUSH?1-(t-CRUSH)/13:1;
  q.S.forEach((s,i)=>{const a=i/5*6.2832+.5,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,w=112+i%2*20,K=clamp(.2+k*.8,0,1)*fade,sx=Math.cos(a)*X.cr.x+Math.sin(a)*X.cr.z,g=sx*(.1+.62*c);tex(s,t<4?'a_spk1':t<7?'a_spk2':'a_spk3');up(s,px,y,pz,w,K,i%2?1:-1);const H=s.scale.y*=1.9;s.position.y+=H*.2368;s.rotateZ(g);s.position.x-=X.cr.x*Math.sin(g)*H/2;s.position.z-=X.cr.z*Math.sin(g)*H/2;s.position.y+=(Math.cos(g)-1)*H/2})}});
 for(let i=0;i<5;i++)pic(q,'a_spk1');X.snd('heavy',{x,z});for(let i=0;i<4;i++)X.fx('dust',x+Math.cos(i*1.57)*100,y+8,z+Math.sin(i*1.57)*100,TAN,[0,1,0],.9)}
const K2={
 L1:mv('Quarry Jab','fs_jab',[5,4,7],{aim:1,go:[[3,6,7,null]],hits:[h(6,[-10,100,20,100],28,[4,0],{hs:25,stop:4})],fx:[[6,'thrust',40,64,1.1,0]],...at(6,f=>off(f,85))}),
 L2:mv('Flint Cross','fs_cross',[5,4,7],{aim:1,go:[[3,6,8,null]],hits:[h(6,[-10,105,20,105],32,[5,0],{hs:26,stop:5})],fx:[[6,'thrust',45,64,1.35,0],[6,'star',95,64,.7,0]],...at(6,f=>pop(f,125,95))}),
 L3:mv('Landslide','fs_over',[7,5,12],{aim:1,go:[[4,8,9,null]],hits:[h(8,[-10,120,-5,125],58,[14,-8],{hs:34,kd:1,stop:10,cut:'arm'})],fx:[[7,'slash',45,66,1.7,10]],...at(8,f=>{pop(f,95,150);off(f,80,30);ctx().shake(6,f)},10,f=>pop(f,165,190,{flip:-1}))}),
 LA:mv('Upthrust','fs_upper',[5,5,12],{go:[[3,6,6,null]],hits:[h(6,[-15,95,10,160],42,[2,-21],{hs:38,stop:7})],fx:[[6,'rise',30,70,1.7,0]],...at(6,f=>pop(f,85,150))}),
 U:mv('Pebble Storm','fs_high',[5,5,10],{aim:1,hits:[h(6,[-20,85,45,205],40,[2,-18],{hs:36,stop:6})],fx:[[6,'rise',25,95,1.5,0]],...at(6,f=>off(f,40,165))}),
 D:mv('Ground Breaker','fs_low',[6,5,11],{hits:[h(7,[-10,125,-10,60],37,[4,-9],{hs:32,kd:1,stop:7,cut:'leg'})],fx:[[7,'ground',80,2,1.2,0]],...at(7,f=>{pop(f,75,110);pop(f,140,130,{wait:2,flip:-1})})}),
 S1:mv('Boulder','fs_boulder',[14,6,14],{cd:240,stay:1,cast:[[2,tear],[15,f=>ROCK.get(f)?.throw()]]}),
 S2:mv('Stone Grasp','fs_grasp',[10,10,16],{cd:420,stay:1,sign:8,...cast(11,grasp)})};

/* ---- 3, Rune Breaker ---- */
/* where the fist meets something: that is where the crystal sits */
function plant(f){const X=ctx(),d=f.h,c=ray({x:f.x,y:f.y+75,z:f.z},{x:d[0],y:0,z:d[1]},130,b=>b.soft||b.prop),e=X.foes(f).find(e=>{const k=(e.x-f.x)*d[0]+(e.z-f.z)*d[1];return k>0&&k<150&&Math.abs((e.x-f.x)*d[1]-(e.z-f.z)*d[0])<60&&Math.abs(e.y-f.y)<90}),l=c?Math.max(45,c.t-8):e?clamp(hy(e.x-f.x,e.z-f.z)-22,55,130):95,x=f.x+d[0]*l,z=f.z+d[1]*l,y=f.y+72;
 const q=add({by:f,k:'crystal',go(q){if(f.t>=19||!busy(f,'S1')){X.snd('shatter',{x,z});finish(q);return}X.drawFlat(s,x,y,z,50+Math.min(5,q.t)*17,Math.atan2(d[0]*X.cu.x+d[1]*X.cu.z,d[0]*X.cr.x+d[1]*X.cr.z))}}),s=pic(q,'a_beam');SHARD.set(f,{x,z,d:[...d]});X.fx('glint',x,y,z,f,[0,1,0],1.3);X.snd('shatter',{x,z})}
const SHARD=new WeakMap;
/* the cut sets it off: three rows of crystal, each wider and further, and splinters that fly ahead of them */
function shatter(f){const X=ctx(),c=SHARD.get(f);if(!c)return;SHARD.delete(f);const d=c.d,once=new Set;let y=f.y;X.fx('star',c.x,f.y+72,c.z,f,[d[0],0,d[1]],1.7);X.snd('super',f);X.shake(11,f);
 add({by:f,k:'cone',go(q){const i=(q.t-1)/3;if(i%1)return;if(i>2){finish(q);return}const l=25+i*105,x=c.x+d[0]*l,z=c.z+d[1]*l,w=ray({x:c.x-d[0]*20,y:f.y+72,z:c.z-d[1]*20},{x:d[0],y:0,z:d[1]},l+20,b=>b.soft||b.prop||b.kind==='magic');y=floorAt(x,z,y+60);area(f,x,y,z,78+i*30,{dmg:78,kb:[15,-10],hs:36,kd:1,stop:9,cut:'arm'},{once,d,wall:150,up:160});for(let n=0;n<=i+1;n++){const o=(n-(i+1)/2)*82,px=x-d[1]*o,pz=z+d[0]*o;crag(f,px,floorAt(px,pz,y+50),pz,100+i*18-Math.abs(o)*.2,{set:'pil',life:20})}if(w&&w.b.on)finish(q)}});
 for(let i=-2;i<=2;i++){const a=i*.24,u=[d[0]*Math.cos(a)+d[1]*Math.sin(a),d[1]*Math.cos(a)-d[0]*Math.sin(a)];let x=c.x,z=c.z,yy=f.y+70+Math.abs(i)*12;const v=ray({x,y:yy,z},{x:u[0],y:0,z:u[1]},340,b=>b.soft||b.prop),L=v?v.t:340;const q=add({by:f,k:'splinter',go(q){const l=q.t*30;if(l>L){X.fx('glint',x,yy,z,f,[0,1,0],.6);finish(q);return}x=c.x+u[0]*l;z=c.z+u[1]*l;X.drawFlat(s,x,yy,z,78,Math.atan2(u[0]*X.cu.x+u[1]*X.cu.z,u[0]*X.cr.x+u[1]*X.cr.z))}}),s=pic(q,'a_beam')}}
/* a low wall that he slams up and then punches forward in one piece */
const WALL=new WeakMap;
function raise(f){const X=ctx(),d=flatAim(f),A=270,H=128,D=48,u=[-d[1],d[0]];face(f,d);let x=f.x+d[0]*118,z=f.z+d[1]*118,y=floorAt(x,z,f.y+40),go=0,yy=y;const once=new Set;
 const foes=(h,o)=>{for(const e of X.foes(f)){const dx=e.x-x,dz=e.z-z;if(o.has(e)||X.invul(e)||Math.abs(dx*d[0]+dz*d[1])>D/2+BODY+16||Math.abs(dx*u[0]+dz*u[1])>A/2+BODY*.6||e.y>y+H||e.y<y-60)continue;o.add(e);const guard=e.st==='parry'&&e.t<=e.pw;X.hurt(f,e,h,d,[e.x-d[0]*20,e.y+70,e.z-d[1]*20],1);if(guard)return 1}};
 const crumble=q=>{X.snd('shatter',{x,z});for(const o of[-90,0,90])chips(x+u[0]*o,y+60,z+u[1]*o,go?d:[0,0],30,.8);finish(q)};
 const q=add({by:f,k:'rampart',go(q){const t=q.t;if(!go){if(t===1){foes({dmg:34,kb:[7,-5],hs:34,stop:4},new Set);boom(f,x,y,z,.7);for(const o of[-92,0,92])solid(q,x+u[0]*o,y,z+u[1]*o,Math.abs(d[1])*46+Math.abs(d[0])*22,Math.abs(d[0])*46+Math.abs(d[1])*22,H,150,'rock')}
   m.position.set(x,y+H/2-H*(1-clamp(t/5,.15,1)),z);if(t>75||q.B.some(b=>!b.on))crumble(q);return}
  for(let i=0;i<2;i++){x+=d[0]*14;z+=d[1]*14;if(foes({dmg:104,kb:[19,-8],hs:38,kd:1,stop:10,cut:'arm'},once)){crumble(q);return}/* it takes them along */for(const e of once){const k=(e.x-x)*d[0]+(e.z-z)*d[1];if(e.st==='hit'&&k<D/2+BODY&&k>-90&&e.y<y+H)move(e,d[0]*(D/2+BODY-k),0,d[1]*(D/2+BODY-k),{fly:1})}}
  y=floorAt(x,z,y+40);yy+=(y-yy)*.4;m.position.set(x,yy+H/2,z);let stop=t-go>24||Math.abs(x)>3260||Math.abs(z)>2260;for(const o of[-100,-34,34,100]){const px=x+u[0]*o,pz=z+u[1]*o;for(const b of nearBoxes(px-22,px+22,pz-22,pz+22))if(!b.soft&&b.kind!=='floor'&&b.y1>y+34&&b.y0<y+H){hurtBox(b,280,[d[0],0,d[1]]);/* street things go flying, a house wall is where it ends */if(b.on||!b.prop)stop=1}if((t+(o>0))%4===0)X.fx('dust',px-d[0]*30,y+12,pz-d[1]*30,TAN,[0,1,0],1)}if(stop)crumble(q)}}),[r,p]=mat(),m=mesh(q,new T.BoxGeometry(A,H,D),[r,r,p,r,r,r]);m.rotation.y=Math.atan2(d[0],d[1]);m.position.set(x,y-H,z);
 WALL.set(f,{push(){if(q.dead||go)return;go=q.t;q.B.forEach(delBox);q.B.length=0;face(f,d);X.fx('star',f.x+d[0]*90,f.y+75,f.z+d[1]*90,f,[d[0],0,d[1]],1.4);X.fx('speed',x,y+60,z,f,[d[0],0,d[1]],2);X.snd('heavy',f);X.shake(10,f)}})}
const K3={
 L1:mv('Rune Tap','fr_jab',[5,4,6],{aim:1,go:[[3,6,7,null]],hits:[h(6,[-10,100,20,100],30,[4,0],{hs:25,stop:4})],fx:[[6,'star',88,64,.8,0]],...at(6,f=>ctx().fx('glint',f.x+f.h[0]*95,f.y+80,f.z+f.h[1]*95,f,[0,1,0],.9))}),
 L2:mv('Rune Cut','fr_cut',[5,4,7],{aim:1,go:[[3,6,7,null]],hits:[h(6,[-20,135,15,110],33,[4,0],{hs:27,stop:5})],fx:[[6,'slash2',45,62,1.9,15]]}),
 L3:mv('Break Rune','fr_both',[6,9,12],{aim:1,go:[[3,7,8,null],[9,12,7,null]],hits:[h(7,[-10,105,15,110],18,[2,0],{hs:30,stop:3}),h(12,[-20,150,-5,130],48,[14,-8],{hs:35,kd:1,stop:10,cut:'arm'})],fx:[[7,'star',88,64,1,0],[12,'slash',55,62,2.3,-15]],...at(12,f=>pop(f,130,105,{set:'pil'}))}),
 LA:mv('Rune Riser','fr_rise',[5,5,12],{go:[[3,6,6,null]],hits:[h(6,[-20,125,5,175],46,[2,-21],{hs:38,stop:7})],fx:[[6,'rise',35,72,2.1,0]],...at(7,f=>pop(f,105,95,{set:'pil'}))}),
 U:mv('Skyward Edge','fr_high',[5,5,10],{aim:1,hits:[h(6,[-25,95,50,225],43,[2,-18],{hs:36,stop:6})],fx:[[6,'slash',10,125,1.9,80]]}),
 D:mv('Root Cut','fr_low',[6,5,11],{hits:[h(7,[-20,145,-10,50],39,[4,-9],{hs:32,kd:1,stop:7,cut:'leg'})],fx:[[7,'slash2',55,20,1.9,80]],...at(7,f=>pop(f,120,80,{set:'pil'}))}),
 S1:mv('Shatter Point','fr_point',[10,12,14],{cd:240,stay:1,go:[[8,11,10,null]],hits:[h(11,[-10,120,15,115],24,[0,0],{hs:36,stop:4,d:2})],fx:[[19,'slash',55,64,2.5,-12]],cast:[[2,f=>face(f,flatAim(f))],[11,plant],[19,shatter]]}),
 S2:mv('Rampart','fr_wall',[10,16,14],{cd:420,stay:1,sign:3,go:[[20,23,9,null]],fx:[],cast:[[11,raise],[22,f=>WALL.get(f)?.push()]]})};

/* ---- 6, Titan Fists ---- */
function clap(f){const X=ctx(),d=flatAim(f),once=new Set,y=f.y;face(f,d);area(f,f.x+d[0]*85,y,f.z+d[1]*85,92,{dmg:112,kb:[15,-12],hs:40,kd:1,stop:13,cut:'arm'},{once,d,wall:260,up:190});X.fx('star',f.x+d[0]*80,y+92,f.z+d[1]*80,f,[d[0],0,d[1]],2);X.snd('super',f);X.snd('heavy',f);X.shake(18,f);chips(f.x+d[0]*80,y+90,f.z+d[1]*80,d,14,1.4);
 add({by:f,k:'clap',go(q){const i=q.t;if(i>3){finish(q);return}const l=80+i*68,x=f.x+d[0]*l,z=f.z+d[1]*l,c=ray({x:f.x,y:y+80,z:f.z},{x:d[0],y:0,z:d[1]},l,b=>b.soft||b.prop);if(c&&c.b.on&&i>1){finish(q);return}for(const o of i>1?[-1,1]:[0]){const px=x-d[1]*o*62*(i-1),pz=z+d[0]*o*62*(i-1);area(f,px,y,pz,88,{dmg:64,kb:[17,-7],hs:34,kd:1,stop:7},{once,d,wall:110,up:170});X.fx('dust',px,floorAt(px,pz,y+50)+14,pz,TAN,[0,1,0],1.3)}X.fx('ring',x,y+92,z,f,[d[0],0,d[1]],.9+i*.55)}})}
function mountain(f){const X=ctx(),p=spot(f,900,170),{x,y,z}=p,c=ray({x,y:y+20,z},{x:0,y:1,z:0},400,b=>b.soft||b.prop),top=c?c.t+10:400,w=Math.min(450,top/.6),once=new Set;boom(f,f.x+f.h[0]*62,f.y,f.z+f.h[1]*62,.7);
 spikes(f,x,y,z,{wait:9,dmg:0,r:130,w,life:270,hp:180});add({by:f,k:'mount',go(q){const t=q.t;if(t===9){area(f,x,y,z,132,{dmg:126,kb:[4,-23],hs:44,kd:1,stop:12,cut:'leg'},{once,wall:220,up:230});X.shake(16,{x,z});X.snd('super',{x,z});chips(x,y+120,z,[0,0],50,1.4)}if(t>10&&t%2===0){const i=(t-12)/2;if(i>5){finish(q);return}const a=i*1.0472+.3,l=185+i%2*26,px=x+Math.cos(a)*l,pz=z+Math.sin(a)*l,py=floorAt(px,pz,y+50);area(f,px,py,pz,66,{dmg:46,kb:[7,-13],hs:34,kd:1,stop:6},{once,wall:60,up:120});crag(f,px,py,pz,150+i%2*36,{life:48,flip:i%2?1:-1});X.fx('dust',px,py+10,pz,TAN,[0,1,0],1.1)}}})}
const wave=(f,d,k)=>{const X=ctx(),x=f.x+f.h[0]*d,z=f.z+f.h[1]*d;X.fx('ring',x,ground(f,x,z)+8,z,f,[0,1,0],k)};
const K6={
 L1:mv('Pillar Drop','ft_drop',[6,4,7],{aim:1,go:[[3,7,8,null]],hits:[h(7,[-15,120,-5,120],33,[4,0],{hs:27,stop:6})],fx:[[6,'slash',45,62,1.9,0]],...at(7,f=>{wave(f,90,.9);ctx().shake(4,f)})}),
 L2:mv('Quake Swing','ft_swing',[6,4,8],{aim:1,go:[[3,7,8,null]],hits:[h(7,[-15,125,15,120],36,[5,0],{hs:28,stop:7})],fx:[[7,'kick',45,64,2.1,10],[7,'star',95,64,.9,0]],...at(7,f=>{off(f,95);ctx().shake(4,f)})}),
 L3:mv('Titan Slam','ft_slam',[8,5,13],{aim:1,go:[[4,9,9,null]],hits:[h(9,[-20,140,-15,130],68,[15,-10],{hs:36,kd:1,stop:13,cut:'arm'})],...at(9,f=>{boom(f,f.x+f.h[0]*95,ground(f,f.x+f.h[0]*95,f.z+f.h[1]*95),f.z+f.h[1]*95,1);pop(f,125,150,{side:70});pop(f,125,150,{side:-70,flip:-1})})}),
 LA:mv('Uproot','ft_root',[6,5,13],{go:[[3,7,7,null]],hits:[h(7,[-20,110,5,175],47,[2,-22],{hs:40,stop:8})],fx:[[7,'rise',35,72,2.2,0]],...at(7,f=>{pop(f,90,185);wave(f,90,1)})}),
 U:mv('Hold the Sky','ft_high',[6,5,11],{aim:1,hits:[h(7,[-35,85,50,230],45,[1,-19],{hs:38,stop:8})],...at(7,f=>{const X=ctx();X.fx('ring',f.x+f.h[0]*20,f.y+205,f.z+f.h[1]*20,f,[0,1,0],1.1);X.fx('star',f.x+f.h[0]*20,f.y+195,f.z+f.h[1]*20,f,[0,1,0],1)})}),
 D:mv('Ground Sweep','ft_low',[7,5,12],{hits:[h(8,[-20,145,-15,55],40,[5,-10],{hs:34,kd:1,stop:8,cut:'leg'})],fx:[[8,'kick',55,18,2,80]],...at(8,f=>{for(const s of[-62,0,62])pop(f,115,100,{side:s})})}),
 S1:mv('Titan Clap','ft_clap',[12,6,16],{cd:250,stay:1,sign:4,cast:[[2,f=>face(f,flatAim(f))],[13,clap]]}),
 S2:mv('Mountain Rise','ft_mount',[12,7,18],{cd:440,stay:1,sign:11,cast:[[2,f=>face(f,flatAim(f))],[13,mountain]]})};

/* ---- 8, Golem Frame ---- */
/* a slab of rock on his shoulder, as long as the charge lasts */
function plate(f){const X=ctx(),q=add({by:f,k:'plate',go(q){if(!busy(f,'S1')||f.t>35){chips(f.x+f.h[0]*50,f.y+85,f.z+f.h[1]*50,f.h,26,1.2);X.snd('shatter',f);finish(q);return}const k=Math.min(1,q.t/6),u=[f.h[1],-f.h[0]];q.M.forEach((m,i)=>{const[a,b,c]=[[48,0,92],[34,34,62],[36,-32,126]][i],l=a+(1-k)*50;m.position.set(f.x+f.h[0]*l+u[0]*b,f.y+c*k,f.z+f.h[1]*l+u[1]*b);m.rotation.y=f.yaw;m.scale.set(k*1.05,k*1.3,k*.6)})}});for(const[r,s]of[[33,1],[21,4],[19,7]])lump(q,r,s);X.fx('ground',f.x,f.y+4,f.z,TAN,[0,1,0],1.2);X.snd('charge',f)}
const charge=(f,t,m)=>{const X=ctx();if(t<=m.s){if(t===1||t===m.s)face(f,flatAim(f));return}if(t>m.s+m.a){f.boom=1;return}
 /* he steers it a little with his aim */const d=flatAim(f),a=Math.atan2(f.h[0],f.h[1]);let g=Math.atan2(d[0],d[1])-a;g=Math.atan2(Math.sin(g),Math.cos(g));const b=a+clamp(g,-.045,.045);face(f,[Math.sin(b),Math.cos(b)]);
 const x=f.x+f.h[0]*52,z=f.z+f.h[1]*52;for(const b of nearBoxes(x-38,x+38,z-38,z+38))if(!b.soft&&!['edge','ground','floor'].includes(b.kind)&&b.y1>f.y+26&&b.y0<f.y+135&&hurtBox(b,900,[f.h[0],0,f.h[1]])){X.snd('shatter',f);X.shake(9,f)}
 if(t%4===0){const s=t%8?34:-34;crag(f,f.x-f.h[0]*40+f.h[1]*s,ground(f,f.x,f.z),f.z-f.h[1]*40-f.h[0]*s,95,{life:16});X.fx('dust',f.x-f.h[0]*30,f.y+14,f.z-f.h[1]*30,TAN,[0,1,0],1.1);X.shake(4,f)}};
/* stones close round him; only his own burst throws them */
const SHELL=new WeakMap;
function shell(f){const X=ctx(),N=9;let v=null;const g0=ground(f,f.x,f.z),L=[];const q=add({by:f,k:'shell',go(q){const t=q.t;
  if(!v){if(!busy(f,'S2')){for(const m of q.M)chips(m.position.x,m.position.y,m.position.z,[0,0],8);finish(q);return}const k=clamp(t/11,0,1),e=k*k*(3-2*k);q.M.forEach((m,i)=>{const a=i/N*6.2832+t*.07*(1-k*.5),r=130-88*e,y=[38,84,128][i%3];m.position.set(f.x+Math.sin(a)*r,g0-30+(f.y+y-g0+30)*e,f.z+Math.cos(a)*r);m.rotation.set(t*.1*(1-e)+i,i*2,0)});return}
  let on=0;q.M.forEach((m,i)=>{const p=L[i];if(!p.on)return;const st=Math.min(1,p.l/2000+1);p.x+=p.d[0]*p.s;p.z+=p.d[1]*p.s;p.v-=.55;p.y+=p.v;p.l-=p.s;m.position.set(p.x,p.y,p.z);m.rotation.x+=.35*st;const fy=floorAt(p.x,p.z,p.y+20);let end=p.l<=0||p.y<fy+10;area(f,p.x,Math.max(fy,p.y-70),p.z,30,{dmg:66,kb:[13,-9],hs:34,kd:1,stop:6},{once:q.once,d:p.d,up:120});for(const b of nearBoxes(p.x-16,p.x+16,p.z-16,p.z+16))if(!b.soft&&b.kind!=='floor'&&b.y1>p.y-12&&b.y0<p.y+12){W_(f,b,p.d);end=1}if(end){p.on=0;m.visible=false;chips(p.x,p.y+6,p.z,p.d,10,.6);X.fx('dust',p.x,p.y+8,p.z,TAN,[0,1,0],.8)}else on=1});if(!on)finish(q)}});for(let i=0;i<N;i++)lump(q,i%3===1?32:27,i*3);X.snd('charge',f);X.fx('ground',f.x,f.y+4,f.z,TAN,[0,1,0],1.6);
 SHELL.set(f,{go(){if(q.dead||v)return;v=1;q.once=new Set;const A=flatAim(f);area(f,f.x,f.y,f.z,138,{dmg:126,kb:[15,-14],hs:38,kd:1,stop:12,cut:'arm'},{once:q.once,wall:180,up:180});boom(f,f.x,f.y,f.z,1.3);X.snd('super',f);
  /* the first one goes where he aims, and those on that side fly further */q.M.forEach((m,i)=>{const a=Math.atan2(A[0],A[1])+i/N*6.2832,d=[Math.sin(a),Math.cos(a)],k=Math.max(0,d[0]*A[0]+d[1]*A[1]);L[i]={on:1,x:f.x+d[0]*50,z:f.z+d[1]*50,y:f.y+85,d,v:3.2+k,s:21+k*9,l:330+k*230}})}})}
const W_=(f,b,d)=>hurtBox(b,120,[d[0],0,d[1]]);
const K8={
 L1:mv('Granite Knee','fg_knee',[4,4,7],{aim:1,go:[[2,5,9,null]],hits:[h(5,[-10,85,15,105],30,[4,0],{hs:25,stop:5})],fx:[[5,'star',70,58,.95,0]],...at(5,f=>off(f,65,75))}),
 L2:mv('Shoulder Check','fg_check',[6,4,8],{aim:1,go:[[3,8,12,null]],hits:[h(7,[-10,95,10,110],36,[5,0],{hs:28,stop:7})],fx:[[6,'speed',-30,62,1.7,0]],...at(7,f=>{const X=ctx();X.fx('dust',f.x-f.h[0]*30,f.y+14,f.z-f.h[1]*30,TAN,[0,1,0],1.2);X.shake(4,f)})}),
 L3:mv('Boulder Heel','fg_axe',[8,5,12],{aim:1,go:[[4,9,8,null]],hits:[h(9,[-15,125,-15,135],66,[13,-9],{hs:35,kd:1,stop:12,cut:'arm'})],fx:[[8,'kick',45,66,2,20]],...at(9,f=>{pop(f,85,160);wave(f,85,1);ctx().shake(8,f)},11,f=>{pop(f,150,120,{side:45});pop(f,150,120,{side:-45,flip:-1})})}),
 LA:mv('Cliff Climber','fg_fly',[5,6,12],{go:[[3,7,7,null]],hits:[h(6,[-15,90,10,170],46,[2,-21],{hs:38,stop:7})],fx:[[6,'rise',35,75,1.9,0]],...at(6,f=>pop(f,40,130))}),
 U:mv('Boulder Punt','fg_high',[5,5,11],{aim:1,hits:[h(6,[-20,95,45,215],43,[2,-18],{hs:36,stop:7})],fx:[[6,'kick',30,110,1.8,-55]],...at(6,f=>off(f,55,160))}),
 D:mv('Tremor Step','fg_low',[6,5,11],{hits:[h(7,[-70,115,-15,55],39,[4,-10],{hs:33,kd:1,stop:8,cut:'leg'})],...at(7,f=>{wave(f,45,1.4);pop(f,45,100);pop(f,105,120,{wait:2,flip:-1})})}),
 S1:mv('Golem Charge','fg_charge',[9,26,14],{cd:270,stay:1,inv:[8,35],go:[[10,35,24,null]],hits:[h(10,[-25,95,-5,150],102,[15,-13],{hs:38,kd:1,stop:6,cut:'arm',d:26})],cast:[[2,plate]],each:charge}),
 S2:mv('Rock Shell','fg_shell',[20,8,16],{cd:440,stay:1,inv:[4,22],sign:6,cast:[[2,shell],[21,f=>SHELL.get(f)?.go()]]})};

/* ---- in the air: the same blows with his legs drawn up, and a dive ---- */
/* down on the spot he points at; fn when he lands */
const dive=(n,an,dmg,r,fn,o={})=>mv(n,an,[7,40,13],{go:[[1,6,0,-3]],cast:[[7,f=>{const p=spot(f,520,150),D=hy(p.x-f.x,p.z-f.z)||1;f.dv=[(p.x-f.x)/D*Math.min(24,D/Math.max(4,(f.y-p.y)/30)),(p.z-f.z)/D*Math.min(24,D/Math.max(4,(f.y-p.y)/30))];if(D>40)face(f,[(p.x-f.x)/D,(p.z-f.z)/D])}]],each:(f,t,m)=>{if(f.boom||t<7)return;const X=ctx();if(t>8&&!X.air(f)){f.boom=1;f.vx=f.vz=0;area(f,f.x+f.h[0]*30,f.y,f.z+f.h[1]*30,r,{dmg,kb:[11,-12],hs:34,kd:1,stop:9,...o},{wall:dmg*2,up:170,floor:1});boom(f,f.x+f.h[0]*40,f.y,f.z+f.h[1]*40,r/130);fn(f);f.t=Math.max(f.t,m.s+m.a);return}f.vx=f.dv[0];f.vz=f.dv[1];f.vy=-30;if(t%3===0)X.ghost(f)}});
const air=(m,n)=>({...m,n,an:m.an+'_a',go:[]}),AN={2:['Falling Flint','Hanging Cross','High Pebbles'],3:['Rune Drop','Hanging Cut','High Edge'],6:['Sky Pillar','Sky Swing','Raise the Roof'],8:['Air Knee','Air Check','Air Punt']};
K2.AD=dive('Rockfall','fs_dive',52,125,f=>{pop(f,50,170);pop(f,-60,120)});K3.AD=dive('Rune Plunge','fr_dive',56,120,f=>{pop(f,75,130,{set:'pil'});pop(f,40,95,{set:'pil',side:70});pop(f,40,95,{set:'pil',side:-70})});
K6.AD=dive('Titanfall','ft_dive',62,165,f=>{for(const s of[-85,0,85])pop(f,s?60:110,170,{side:s})});K8.AD=dive('Golem Drop','fg_dive',58,145,f=>{pop(f,70,140);pop(f,-70,140,{flip:-1})},{cut:'leg'});
export const KIT={2:K2,3:K3,6:K6,8:K8};
for(const w in KIT){const K=KIT[w];K.A1=air(K.L1,AN[w][0]);K.A2=air(K.L2,AN[w][1]);K.AU=air(K.U,AN[w][2])}

/* ---- poses ---- */
/* angles in degrees seen from his side: 0 forward, 90 up, -90 down, 180 back. y turn (+ brings his right shoulder forward), p lean, R L arms and r l legs [upper, lower, side of upper, side of lower, (foot)], side: + is his left. s: where the sword points [side, up, forward]. Pictures between two poses are mixed from the numbers. */
const rd=Math.PI/180,dir=(a,x=0)=>[+x.toFixed(3),+Math.sin(a*rd).toFixed(3),+Math.cos(a*rd).toFixed(3)],foot=q=>q[4]??Math.max(-80,Math.min(-35,q[1]+62));
const G={b:['Sword_Idle',0],y:-.25,p:.05,dy:0,R:[-70,60,-.4,.25],L:[-42,58,.3,-.2],l:[-58,-102,.14,.12],r:[-118,-126,-.3,-.1],s:[-.35,.75,.55]};
const lerp=(a,b,k)=>a+(b-a)*k,mixq=(a,b,k)=>{const o={...b};for(const n of['y','p','dy'])o[n]=lerp(a[n],b[n],k);for(const n of['R','L','l','r','s'])o[n]=b[n].map((v,i)=>v==null||a[n][i]==null?v:lerp(a[n][i],v,k));return o};
const frame=q=>[...q.b,{y:+q.y.toFixed(3),p:+q.p.toFixed(3),...(q.up?{dy:q.dy}:{gr:q.dy}),armr:[dir(q.R[0],q.R[2]),dir(q.R[1],q.R[3])],arm:[dir(q.L[0],q.L[2]),dir(q.L[1],q.L[3])],legr:[dir(q.r[0],q.r[2]),dir(q.r[1],q.r[3]),dir(foot(q.r))],legl:[dir(q.l[0],q.l[2]),dir(q.l[1],q.l[3]),dir(foot(q.l))],sh:[q.s.map(v=>+v.toFixed(3))]}];
/* W wind-up, S strike, R back: [[changes, pictures], ...]. A picture half way to the blow is put in before the strike, so it is seen coming */
const seq=(W,S,R,o={})=>{let a={...G,...o};const f=[],run=(L,smear)=>{for(const[c,n]of L){const b={...a,...c};for(let i=1;i<=n;i++)f.push(frame(mixq(a,b,i/n)));a=b}if(smear)f.push(frame(mixq(a,{...a,...smear},.45)));return f.length};const w=run(W,S[0][0]),s=run(S),r=run(R);return{f,seg:[[1,w],[w+1,s],[s+1,r]]}};
const TUCK={l:[-15,-125,.15,.1],r:[-75,-150,-.2,-.1],up:1,dy:.1};
const LUNGE={l:[-30,-94,.14,.1],r:[-142,-150,-.28,-.05]},WIDE={l:[-38,-98,.35,.15],r:[-130,-112,-.45,-.15]},DEEP={l:[-10,-100,.3,.15],r:[-125,-172,-.35,-.05]},RL={r:[-30,-94,-.14,-.1],l:[-142,-150,.28,.05]},TALL={l:[-82,-94,.12,.1],r:[-100,-112,-.2,-.1]},BACK={y:-.15,p:.05,R:G.R,L:G.L,l:G.l,r:G.r,s:G.s};
/* the air has the same arms with other legs */
const both=(n,W,S,R,o)=>{const X=L=>L.map(([c,k])=>{const o={...c,...TUCK};/* a leg that strikes strikes in the air too */for(const n of['r','l'])if(c[n]?.length>4)o[n]=c[n];return[o,k]});P[n]=seq(W,S,R,o);P[n+'_a']=seq(X(W),X(S),X(R),{...o,...TUCK})},P={};
/* 2 */
both('fs_jab',[[{y:.35,p:0,L:[-125,55,.35,-.1],R:[-65,65,-.35,.3]},3]],[[{y:-.6,p:.14,L:[0,0,.02,-.06],R:[-75,70,-.4,.3],...LUNGE},1],[{y:-.7,L:[2,2,-.03,-.1]},2]],[[{y:-.4,L:[-40,45,.3,-.1]},2],[BACK,2]]);
both('fs_cross',[[{y:-.85,p:.02,R:[-150,30,-.4,.05],L:[-30,60,.3,-.2]},3]],[[{y:.75,p:.22,R:[2,0,.02,.08],L:[-75,70,.4,-.2],...LUNGE},1],[{y:.85,p:.26,R:[0,-2,.1,.14]},2]],[[{y:.3,p:.12,R:[-45,40,-.3,.2]},2],[BACK,2]]);
both('fs_over',[[{y:-.9,p:-.12,R:[150,105,-.45,-.2],L:[10,30,.35,.1],...TALL},4]],[[{y:.7,p:.42,R:[-12,-30,.0,.12],L:[-125,20,.5,.2],...DEEP},1],[{y:.95,p:.62,R:[-45,-62,.1,.2]},3]],[[{p:.55,y:.85},2],[{y:.2,p:.2,R:[-70,30,-.3,.2],L:[-50,50,.35,-.1],...LUNGE},2],[BACK,1]]);
both('fs_upper',[[{y:-.7,p:.4,R:[-125,-60,-.35,.1],L:[-30,55,.3,-.2],...DEEP},3]],[[{y:.6,p:-.02,R:[20,82,-.05,.05],L:[-85,50,.45,.1],...LUNGE},1],[{y:.9,p:-.16,R:[78,92,-.05,.05],...TALL},2]],[[{y:.5,p:-.05,R:[40,80,-.2,.1]},2],[BACK,2]]);
both('fs_high',[[{y:.6,p:.3,L:[-120,-50,.35,-.1],R:[-65,60,-.4,.2],...WIDE},3]],[[{y:-.6,p:-.15,L:[60,75,.08,0],R:[-80,50,-.45,0],...TALL},1],[{y:-.8,p:-.22,L:[78,86,.05,0]},2]],[[{y:-.4,L:[30,70,.3,0]},2],[BACK,2]]);
both('fs_low',[[{y:-.5,p:.1,R:[120,100,-.4,-.1],L:[-20,40,.4,0],...WIDE},4]],[[{y:.6,p:.75,R:[-55,-70,0,.1],L:[-140,-20,.6,.3],...DEEP},1],[{p:.82},2]],[[{p:.6},2],[BACK,3]]);
P.fs_dive=seq([[{y:-.6,p:-.1,R:[140,110,-.4,-.1],L:[10,20,.4,.1],...TUCK},4]],[[{y:.4,p:.55,R:[-35,-55,0,.05],L:[-160,170,.5,.3],r:[-140,-165,-.2,0]},2]],[[{y:.6,p:.75,R:[-55,-72,0,.1],up:0,dy:0,...DEEP},3],[BACK,2]]);
P.fs_boulder=seq([[{y:0,p:.85,R:[-40,-50,-.35,.15],L:[-40,-50,.35,-.15],...WIDE},3],[{p:.25,R:[20,45,-.4,.15],L:[20,45,.4,-.15]},2],[{p:-.22,R:[88,95,-.3,.12],L:[88,95,.3,-.12],...TALL},2]],[[{p:.3,R:[25,8,-.25,.08],L:[25,8,.25,-.08],...LUNGE},1],[{p:.5,R:[-20,-32,-.2,.05],L:[-20,-32,.2,-.05]},2]],[[{p:.45},2],[BACK,3]]);
P.fs_grasp=seq([[{y:0,p:.2,R:[-55,-30,-.5,0],L:[-55,-30,.5,0],...WIDE},3],[{p:.55,R:[-60,-78,-.4,.1],L:[-60,-78,.4,-.1],...DEEP},2]],[[{p:.1,R:[8,40,-.75,-.2],L:[8,40,.75,.2],...WIDE},1],[{R:[8,48,-.6,.1],L:[8,48,.6,-.1]},2]],[[{p:.18,R:[0,20,-.35,.5],L:[0,20,.35,-.5]},3],[{p:.1},1],[BACK,2]]);
/* 3: the sword in his right hand, the fist is his left */
both('fr_jab',[[{y:.5,p:0,L:[-135,45,.35,-.1],R:[-110,-60,-.55,-.4],s:[-.7,-.2,-.6]},3]],[[{y:-.7,p:.16,L:[0,0,0,-.08],...LUNGE},1],[{y:-.8,L:[0,2,-.05,-.12]},2]],[[{y:-.6,L:[-40,40,.3,-.1],R:[-120,-40,-.7,-.6],s:[-.9,.1,-.5]},3]]);
both('fr_cut',[[{y:-1,p:.05,R:[-170,-160,-.9,-.5],L:[-20,30,.3,.1],s:[-.9,.15,-.5]},3]],[[{y:.35,p:.18,R:[-8,0,-.35,.1],L:[-120,40,.5,.1],s:[-.35,.02,1],...RL},1],[{y:.8,R:[-5,5,.3,.9],s:[.9,.05,.6]},1],[{y:1,R:[-5,10,.6,1.2],s:[1,.12,-.2]},1]],[[{y:.6},2],[BACK,2]]);
both('fr_both',[[{y:.55,p:-.02,L:[-150,60,.5,-.05],R:[-100,-60,-.6,-.5],s:[-.6,-.3,-.7],...TALL},3]],[[{y:-.75,p:.2,L:[2,0,0,-.05],R:[-150,150,-.8,-.4],s:[-.6,.6,-.5],...LUNGE},1],[{y:-.78},1],[{y:-.5,p:.05,L:[-30,30,.4,.1],R:[110,95,-.6,-.2],s:[-.3,.95,-.2]},1],[{y:.7,p:.4,R:[-5,-20,-.05,.2],L:[-130,20,.6,.2],s:[.1,-.12,1],...RL},1],[{y:1,p:.5,R:[-40,-50,.25,.5],s:[.6,-.45,.6]},2]],[[{p:.42},2],[{y:.4,p:.2},2],[BACK,1]]);
both('fr_rise',[[{y:-.8,p:.35,R:[-130,-110,-.5,-.2],L:[-20,40,.3,0],s:[-.4,-.35,-.8],...DEEP},3]],[[{y:.3,p:.05,R:[5,30,-.25,0],L:[-110,30,.5,.1],s:[-.1,.55,.85],...LUNGE},1],[{y:.7,p:-.15,R:[80,95,-.2,0],s:[.1,1,-.15],...TALL},2]],[[{y:.5,R:[40,80,-.3,0]},2],[BACK,2]]);
both('fr_high',[[{y:-.7,p:.1,R:[-90,10,-.8,-.4],L:[0,40,.4,0],s:[-1,.1,.2],...WIDE},3]],[[{y:.1,p:-.15,R:[75,80,-.4,-.05],L:[-90,30,.5,.1],s:[-.25,1,.35],...TALL},1],[{y:.6,p:-.2,R:[85,100,.1,.5],s:[.9,.75,-.1]},2]],[[{y:.4,R:[30,60,-.2,.3],s:[.6,.7,.3]},2],[BACK,2]]);
both('fr_low',[[{y:-1,p:.3,R:[-150,-140,-.7,-.4],L:[-10,30,.4,0],s:[-.9,-.1,-.4],...DEEP},4]],[[{y:.3,p:.6,R:[-50,-35,-.3,.05],L:[-140,0,.6,.2],s:[-.3,-.12,1]},1],[{y:.85,R:[-45,-30,.4,.9],s:[1,-.1,.4]},2]],[[{y:.6,p:.4},2],[BACK,3]]);
P.fr_dive=seq([[{y:0,p:-.15,R:[110,100,-.25,.1],L:[105,100,.25,-.15],s:[0,.3,-1],...TUCK},4]],[[{y:.1,p:.35,R:[-20,-45,-.15,.1],L:[-15,-45,.2,-.15],s:[0,-1,.25]},2]],[[{p:.6,R:[-45,-65,-.15,.1],L:[-40,-65,.2,-.15],s:[0,-1,.12],up:0,dy:0,...DEEP},3],[BACK,2]]);
P.fr_point=seq([[{y:.65,p:-.05,L:[-160,40,.5,0],R:[-105,-60,-.6,-.4],s:[-.6,-.3,-.7],...TALL},4]],[[{y:-.75,p:.25,L:[0,0,0,-.06],...LUNGE},1],[{y:-.8},2],[{y:-.95,p:.1,L:[-25,10,.35,.1],R:[140,110,-.7,-.3],s:[-.45,.8,-.5]},3],[{y:.6,p:.35,R:[0,-12,-.1,.15],L:[-130,20,.6,.2],s:[.05,.05,1],...RL},1],[{y:1,p:.42,R:[-15,-20,.4,.8],s:[.95,-.1,.35]},2]],[[{p:.35},3],[{y:.4,p:.15},1],[BACK,2]]);
P.fr_wall=seq([[{y:.1,p:.65,L:[-60,-80,.3,0],R:[-110,-80,-.6,-.4],s:[-.8,-.1,-.5],...DEEP},4]],[[{y:-.1,p:-.1,L:[70,88,.2,0],...WIDE},2],[{y:.8,p:-.12,L:[-165,60,.5,-.05],R:[-100,-50,-.7,-.4],...TALL},4],[{y:-.8,p:.32,L:[0,0,0,-.05],...LUNGE},1],[{y:-.9,p:.36},2]],[[{p:.3},3],[{y:-.4,L:[-40,40,.3,-.1],p:.12},2],[BACK,1]]);
/* 6 */
both('ft_drop',[[{y:-.8,p:-.18,R:[125,85,-.5,0],L:[15,25,.4,.1],...TALL},4]],[[{y:.55,p:.4,R:[-5,-25,-.05,.1],L:[-110,20,.6,.3],...WIDE},1],[{y:.8,p:.55,R:[-50,-60,.05,.2]},2]],[[{p:.5},2],[{y:.7,p:.3,R:[-60,0,-.2,.2],L:[-130,-60,.7,.4]},2]]);
both('ft_swing',[[{y:.95,p:.12,L:[-175,-165,.9,.5],R:[-60,20,-.3,.2],...WIDE},4]],[[{y:-.55,p:.22,L:[0,4,.25,-.35],R:[-130,10,-.6,-.2],...LUNGE},1],[{y:-1.05,p:.2,L:[4,10,-.4,-1]},2]],[[{y:-.9},2],[{...BACK,y:-.4},2]]);
both('ft_slam',[[{y:0,p:-.3,R:[105,125,-.3,.12],L:[105,125,.3,-.12],...TALL},5]],[[{y:0,p:.5,R:[-10,-28,-.22,.08],L:[-10,-28,.22,-.08],...DEEP},1],[{p:.78,R:[-48,-62,-.22,.08],L:[-48,-62,.22,-.08]},3]],[[{p:.72},3],[{p:.3,...WIDE,R:[-60,10,-.4,.1],L:[-60,10,.4,-.1]},1],[BACK,1]]);
both('ft_root',[[{y:0,p:.7,R:[-70,-70,-.45,.1],L:[-70,-70,.45,-.1],...DEEP},4]],[[{p:.1,R:[10,50,-.3,.1],L:[10,50,.3,-.1],...WIDE},1],[{p:-.25,R:[75,95,-.35,.1],L:[75,95,.35,-.1],...TALL},2]],[[{p:-.12},2],[BACK,3]]);
both('ft_high',[[{y:0,p:.2,R:[-60,75,-.6,.1],L:[-60,75,.6,-.1],...DEEP},4]],[[{p:-.12,R:[82,88,-.25,.1],L:[82,88,.25,-.1],...TALL},1],[{p:-.16,R:[88,92,-.3,.1],L:[88,92,.3,-.1]},2]],[[{p:-.05},2],[BACK,3]]);
both('ft_low',[[{y:-1,p:.35,R:[-165,-160,-.9,-.5],L:[-30,20,.4,0],...DEEP},4]],[[{y:.35,p:.65,R:[-45,-38,-.4,.15],L:[-140,0,.7,.3]},1],[{y:1,R:[-42,-35,.4,1]},2]],[[{y:.8,p:.45},2],[BACK,3]]);
P.ft_dive=seq([[{y:0,p:-.25,R:[105,125,-.3,.12],L:[105,125,.3,-.12],...TUCK},4]],[[{p:.3,R:[60,60,-.25,.1],L:[60,60,.25,-.1]},2]],[[{p:.78,R:[-48,-62,-.22,.08],L:[-48,-62,.22,-.08],up:0,dy:0,...DEEP},3],[BACK,2]]);
P.ft_clap=seq([[{y:0,p:-.1,R:[-10,0,-1.2,-.6],L:[-10,0,1.2,.6],...WIDE},4],[{p:-.2,R:[-175,170,-2,-1.4],L:[-175,170,2,1.4]},3]],[[{p:.28,R:[0,4,-.28,.32],L:[0,4,.28,-.32],...LUNGE},1],[{p:.34},2]],[[{p:.28},2],[{p:.12,R:[-20,15,-.6,0],L:[-20,15,.6,0]},2],[BACK,2]]);
P.ft_mount=seq([[{y:-.6,p:-.3,R:[120,95,-.4,0],L:[20,40,.4,0],...TALL},5]],[[{y:.45,p:.85,R:[-62,-80,-.05,.05],L:[-150,-40,.6,.3],...DEEP},1],[{p:.92},3]],[[{p:.88},3],[{y:.1,p:.3,...WIDE,R:[-60,20,-.4,.1],L:[-60,30,.4,-.1]},2],[BACK,1]]);
/* 8 */
both('fg_knee',[[{y:-.5,p:.1,R:[-40,30,-.3,.1],L:[10,30,.25,0],r:[-140,-155,-.2,-.05],l:[-65,-98,.12,.1]},2]],[[{y:.45,p:-.1,r:[18,-95,-.05,0,-50],l:[-98,-106,.1,.05],R:[-125,-30,-.5,-.1],L:[-55,10,.4,0]},1],[{p:-.16,r:[28,-85,-.05,0,-45]},2]],[[{p:.05,r:[-25,-100,-.1,0]},2],[{...BACK,...RL,y:.2},2]]);
both('fg_check',[[{y:-.4,p:.2,R:[-60,70,-.3,.5],L:[-120,-20,.5,0],...DEEP},4]],[[{y:1.15,p:.42,R:[-55,60,.1,.9],L:[-150,-100,.6,.2],...RL},1],[{y:1.3,p:.5},2]],[[{p:.35,y:.9},2],[BACK,3]]);
both('fg_axe',[[{y:-.2,p:.05,r:[-10,-90,-.1,0,-20],l:[-95,-100,.1,.05],R:[-40,10,-.7,-.2],L:[-20,20,.6,.1]},2],[{y:.35,p:-.3,r:[72,78,-.08,0,140],l:[-96,-104,.1,.05],R:[-150,-120,-.7,-.3],L:[-10,10,.7,.2]},3]],[[{y:.3,p:.15,r:[5,-12,-.08,0,60],l:[-112,-124,.14,.05],R:[-60,0,-.7,-.2]},1],[{y:.4,p:.45,r:[-22,-88,-.12,-.05,-35],l:[-140,-152,.25,.05],R:[-130,-100,-.7,-.3],L:[-130,-100,.7,.3]},3]],[[{p:.4},2],[{p:.2,y:.2},2],[BACK,1]]);
both('fg_fly',[[{y:.3,p:.4,L:[-110,-60,.4,0],R:[-100,-40,-.4,0],...DEEP},3]],[[{y:-.4,p:-.08,l:[38,-88,.05,0,-50],r:[-94,-104,-.12,-.05],L:[60,85,.15,0],R:[-120,-60,-.5,-.1]},1],[{p:-.2,l:[50,-75,.05,0,-45],L:[80,90,.12,0]},2]],[[{p:0,l:[-10,-95,.1,.05],L:[30,70,.3,0]},2],[BACK,2]]);
both('fg_high',[[{y:-.3,p:.15,r:[-120,-150,-.2,-.05],l:[-70,-100,.12,.1],R:[-30,30,-.5,0],L:[-20,30,.5,0]},3]],[[{y:.4,p:-.45,r:[52,56,-.05,0,130],l:[-92,-98,.1,.05],R:[-130,-110,-.6,-.2],L:[-30,0,.7,.2]},1],[{p:-.52,r:[62,66,-.05,0,140]},2]],[[{p:-.2,r:[0,-80,-.1,0,-20]},2],[BACK,2]]);
both('fg_low',[[{y:0,p:-.05,l:[25,-75,.1,0,-20],r:[-94,-100,-.12,-.05],R:[0,60,-.8,-.1],L:[0,60,.8,.1]},4]],[[{y:-.2,p:.35,l:[-28,-92,.15,.1,-35],r:[-138,-140,-.35,-.05],R:[-60,-40,-.8,-.3],L:[-60,-40,.8,.3]},1],[{p:.45},2]],[[{p:.35},2],[BACK,3]]);
P.fg_dive=seq([[{y:0,p:.1,R:[20,60,-.7,0],L:[20,60,.7,0],l:[20,-100,.15,.05,-60],r:[15,-105,-.15,-.05,-60],up:1,dy:.25},4]],[[{p:-.05,l:[-65,-95,.12,.05,-30],r:[-65,-95,-.12,-.05,-30],R:[60,80,-.8,-.3],L:[60,80,.8,.3]},2]],[[{p:.55,up:0,dy:0,l:[-20,-115,.35,.1],r:[-20,-115,-.35,-.1],R:[-70,-60,-.6,0],L:[-70,-60,.6,0]},3],[BACK,2]]);
{/* the run: shoulder first, big steps, four pictures round and round */const A={y:.75,p:.5,R:[-50,65,.05,.8],L:[-140,-70,.5,.1]},s=[{...A,l:[-5,-85,.1,.05],r:[-135,-165,-.1,0]},{...A,p:.46,l:[-60,-120,.1,.05],r:[-90,-175,-.1,0]},{...A,r:[-5,-85,-.1,-.05],l:[-135,-165,.1,0]},{...A,p:.46,r:[-60,-120,-.1,-.05],l:[-90,-175,.1,0]}];
 P.fg_charge=seq([[{y:-.3,p:.55,R:[-70,20,-.5,.2],L:[-70,20,.5,-.1],...DEEP},3],[{...A,...DEEP},2]],[0,1,2,3,0,1,2,3].map(i=>[s[i],1]),[[{y:.5,p:.1,...RL,R:[-60,40,-.4,.3],L:[-90,10,.6,.1]},3],[BACK,2]])}
P.fg_shell=seq([[{y:0,p:.3,R:[-20,20,-1,-.4],L:[-20,20,1,.4],...WIDE},3],[{p:.75,R:[-35,75,-.2,.7],L:[-35,75,.2,-.7],l:[-5,-115,.3,.1],r:[-15,-125,-.3,-.1]},4]],[[{p:-.15,R:[10,15,-1.6,-1.8],L:[10,15,1.6,1.8],...WIDE},1],[{p:-.2,R:[20,28,-1.6,-1.8],L:[20,28,1.6,1.8]},2]],[[{p:-.05,R:[-10,0,-1.2,-1],L:[-10,0,1.2,1]},2],[BACK,3]]);
export const POSE=P;
