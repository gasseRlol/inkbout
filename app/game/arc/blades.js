// The Arcanist with blades. 1 Rune Blade: a duelist whose cuts shed crystal. 5 Twin Runes: scissors and spins. 7 Rune March: a cut, a kick, and ice under his boots.
import{rnd}from'../rng.js';import{mv,h,cast,spikes,quake,spot,flatAim,aimAt,turn,room,add,pic,up,tex,finish,ctx}from'../magic.js';
import{ray,floorAt,hurtBox}from'../world.js';
const hy=Math.hypot,raw=p=>ctx().G.F[p.i],thin=b=>b.soft||b.prop||b.kind==='magic';
/* nothing in the way between two points */
const free=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hy(...d);return l<2||!ray({x:a[0],y:a[1],z:a[2]},{x:d[0]/l,y:d[1]/l,z:d[2]/l},l,thin)};
/* ---- small spells of the strings ---- */
/* a splinter off the tip of the blade. Whoever the blade itself met is not hit again; o.r0: how far out it starts */
function chip(f,d,o={}){const X=ctx(),{sp=44,life=7,w=46,dmg=14,r=24,r0=112,p='a_bolt',kb=[4,0],hs=26,kd=0,cut,dy=0,met=1}=o,c=X.chest(f),a=[c[0]+d[0]*46,c[1],c[2]+d[2]*46];let x=c[0]+d[0]*r0,y=c[1]+dy+d[1]*r0,z=c[2]+d[2]*r0,v=d.map(k=>k*sp),by=f;if(!free(a,[x,y,z]))return;
 const once=new Set(met?Object.keys(f.vh).map(k=>X.G.F[+k.split(':')[1]]):[]),q=add({by:f,k:'chip',go(q){let end=q.t>life;for(let i=0;i<2&&!end;i++){const l=sp/2,b=ray({x,y,z},{x:v[0]/sp,y:v[1]/sp,z:v[2]/sp},l+r*.4,b=>b.soft);if(b){hurtBox(b.b,dmg*2,[v[0]/sp,0,v[2]/sp]);X.snd('block',{x,z});end=1;break}x+=v[0]/2;y+=v[1]/2;z+=v[2]/2;
   for(const e of X.foes(by)){if(once.has(e)||X.invul(e)||hy(e.x-x,e.z-z)>r+26||y<e.y-r||y>e.y+147+r)continue;const guard=e.st==='parry'&&e.t<=e.pw;once.add(e);X.hurt(by,e,{dmg,kb,hs,kd,stop:4,cut},[v[0]/sp,v[2]/sp],[x,y,z],1);if(guard){by=q.by=e;v=X.softAim(e,1700).map(k=>k*sp);once.clear();once.add(e);q.t=0}else end=1;break}if(y<floorAt(x,z,y+30)+4)end=1}
  const cr=X.cr,cu=X.cu;X.drawFlat(s,x,y,z,w*(1+(q.t%2)*.15),Math.atan2(v[0]*cu.x+v[1]*cu.y+v[2]*cu.z,v[0]*cr.x+v[1]*cr.y+v[2]*cr.z));if(q.t%3===1)X.fx('glint',x-v[0],y-v[1],z-v[2],f,[0,1,0],w/110);if(end){X.fx('star',x,y,z,f,[v[0]/sp,0,v[2]/sp],w/85);finish(q)}}});const s=pic(q,p);return q}
/* runs with the blow, not as magic: he keeps his lunge. L: [[tick, fn(fighter)], ...] */
const with_=(...L)=>({tick:(p,o,t)=>{for(const[t0,fn]of L)if(t===t0)fn(raw(p))}});
/* a dive: on the floor it is over, and he keeps his lunge */
const dive=fn=>({tick:(p,o,t,m)=>{const f=raw(p);if(t>m.s&&t<m.s+m.a&&!ctx().air(f)){f.t=m.s+m.a;f.vx*=.3;f.vz*=.3;fn(f)}}});
/* a cluster of ice out of the floor; h: whom it hurts. solid is never set: ice pictures only */
function ice(f,x,y,z,o={}){const X=ctx(),{wait=0,life=26,w=120,hit,once,r=60,d,n=3}=o,fl=rnd()<.5?-1:1,q=add({by:f,k:'ice',go(q){const t=q.t-1-wait;if(t<0){s.visible=false;return}s.visible=true;if(t===0){X.fx('dust',x,y+6,z,f,[0,1,0],.5);if(hit)for(const e of X.foes(f)){if(once&&once.has(e)||X.invul(e)||hy(e.x-x,e.z-z)>r+26||e.y>y+110||e.y<y-60)continue;once&&once.add(e);X.hurt(f,e,hit,d||[0,1],[e.x,e.y+40,e.z],1)}}
  tex(s,t<2?'a_ice1':t<4||n<3?'a_ice2':'a_ice3');up(s,x,y,z,w,Math.min(1,.35+t*.22,(life-t)/9),fl);if(t%30===15)X.fx('glint',x,y+w*.4,z,f,[0,1,0],.5);if(t>=life)finish(q)}});const s=pic(q,'a_ice1');s.visible=false;return q}
/* a few of them running ahead over the floor, stopped by walls */
function frost(f,n,hit,o={}){const{from=125,gap=72,w=110}=o,X=ctx(),d=[f.h[0],f.h[1]],once=new Set(Object.keys(f.vh).map(k=>X.G.F[+k.split(':')[1]]));let p=[f.x,f.y+50,f.z],y=f.y;for(let i=0;i<n;i++){const l=from+i*gap,x=f.x+d[0]*l,z=f.z+d[1]*l;if(!free(p,[x,y+50,z]))return;y=floorAt(x,z,y+50);p=[x,y+50,z];ice(f,x,y,z,{wait:i*2,w:w+i*14,hit,once,d,r:52})}if(n>2)X.snd('shatter',f)}
/* ---- 1: Blade Rain ---- */
/* one copy of his sword from above, or from just under the ceiling if there is one */
function fall(f,x,z,y0,wait,o){const X=ctx(),{w,r,hit}=o,y=floorAt(x,z,y0+60),c=ray({x,y:y+20,z},{x:0,y:1,z:0},640,b=>b.soft||b.prop),len=w*.5,top=c?Math.max(y+len,y+20+c.t-len-10):y+620,rest=y+len*.78;let sy=top,land=0;
 const q=add({by:f,k:'rain',go(q){const t=q.t-wait;if(t<0){s.visible=false;return}s.visible=true;if(t===0)X.fx('glint',x,Math.min(top,y+430),z,f,[0,1,0],1.1);if(!land){if(t>2)sy-=74;if(sy<=rest){sy=rest;land=q.t;X.G.F.includes(f)&&hitAt()}else if(t%3===0&&t>2)X.fx('speed',x,sy+len,z,f,[0,-1,0],w/150)}
  const k=land?q.t-land:0;X.drawFlat(s,x,sy+(k?Math.sin(k*1.6)*5/k:0),z,w,Math.PI/2+(k?Math.sin(k*1.9)*.12/k:0));if(k>34)s.visible=k%4<2;if(k>46){X.fx('glint',x,y+40,z,f,[0,1,0],.7);finish(q)}}});
 const hitAt=()=>{for(const e of X.foes(f)){if(X.invul(e)||hy(e.x-x,e.z-z)>r+26||e.y<y-60||e.y>y+190)continue;const dx=e.x-x,dz=e.z-z,l=hy(dx,dz);X.hurt(f,e,hit,l>4?[dx/l,dz/l]:[f.h[0],f.h[1]],[e.x,e.y+90,e.z],1)}X.fx('ground',x,y+4,z,f,[0,1,0],w/170);X.snd(w>200?'heavy':'slash',{x,z});X.shake(w>200?12:4,{x,z})};const s=pic(q,'arcanistblade');s.visible=false}
function rain(f){const X=ctx(),p=spot(f,900),a0=rnd()*6.28;X.fx('ring',p.x,p.y+8,p.z,f,[0,1,0],2);X.fx('dust',p.x,p.y+6,p.z,f,[0,1,0],.8);const small={w:150,r:78,hit:{dmg:24,kb:[1,0],hs:34,stop:3}};fall(f,p.x,p.z,p.y,5,small);
 for(let i=0;i<5;i++){const a=a0+i*2.513;let l=88;while(l>10&&!free([p.x,p.y+70,p.z],[p.x+Math.cos(a)*(l+30),p.y+70,p.z+Math.sin(a)*(l+30)]))l-=26;l=Math.max(0,l);fall(f,p.x+Math.cos(a)*l,p.z+Math.sin(a)*l,p.y,9+i*3,small)}
 fall(f,p.x,p.z,p.y,28,{w:250,r:125,hit:{dmg:54,kb:[11,-15],hs:38,kd:1,stop:10,cut:'arm'}});X.snd('charge',f)}
/* the plate of stone at the spot, then two more that shut it in from the sides */
function earth(f){const p=spot(f,900),d=flatAim(f),X=ctx();let{x,z}=p;const l=hy(x-f.x,z-f.z);if(l<130&&free(X.chest(f),[f.x+d[0]*170,f.y+92,f.z+d[1]*170])){x=f.x+d[0]*130;z=f.z+d[1]*130}const y=floorAt(x,z,p.y+50);X.fx('ground',f.x+f.h[0]*55,f.y+4,f.z+f.h[1]*55,f,[0,1,0],1.1);X.snd('heavy',f);X.shake(6,f);
 spikes(f,x,y,z,{wait:12,dmg:92,r:104,w:290,life:230,hp:130,kb:[3,-23],cut:'leg'});for(const s of[-1,1]){const a=x-d[1]*s*135,b=z+d[0]*s*135;if(free([x,y+60,z],[a,y+60,b]))spikes(f,a,floorAt(a,b,y+50),b,{wait:16,dmg:46,r:70,w:190,life:200})}}
/* ---- 5: Rune Cross ---- */
function cross(f){const X=ctx(),d=aimAt(f),c=X.chest(f),V=50,W0=150;let x=c[0]+d[0]*50,y=c[1]+d[1]*50,z=c[2]+d[2]*50,back=0;const seen=[new Set,new Set];X.snd('slash',f);X.fx('star',x,y,z,f,d,.9);
 const q=add({by:f,k:'cross',go(q){const g=X.chest(f);if(f.st==='ko'||q.t>70){finish(q);return}for(let i=0;i<2;i++){let v=d;if(back){const u=[g[0]-x,g[1]-y,g[2]-z],l=hy(...u)||1;if(l<48){X.fx('glint',g[0],g[1],g[2],f,[0,1,0],1.3);X.snd('click',f);finish(q);return}v=u.map(k=>k/l)}else{const b=ray({x,y,z},{x:d[0],y:d[1],z:d[2]},V/2+30,b=>b.soft);if(b){hurtBox(b.b,120,[d[0],0,d[2]]);if(b.b.on!==0&&b.b.on!==false){X.fx('star',x,y,z,f,d,1);X.snd('block',{x,z});back=1;continue}X.snd('shatter',{x,z})}}
   x+=v[0]*V/2;y+=v[1]*V/2;z+=v[2]*V/2;const L=hy(v[0],v[2])||1;for(const e of X.foes(f)){if(seen[back].has(e)||X.invul(e)||hy(e.x-x,e.z-z)>94||y<e.y-60||y>e.y+205)continue;seen[back].add(e);const guard=e.st==='parry'&&e.t<=e.pw;X.hurt(f,e,back?{dmg:62,kb:[9,-12],hs:36,kd:1,stop:8,cut:'arm'}:{dmg:46,kb:[2,-5],hs:44,stop:6},[v[0]/L,v[2]/L],[x,y,z],1);if(guard){seen[1].add(e);back=1;break}}}
  if(!back&&q.t>=11)back=1;S.forEach((s,i)=>X.drawFlat(s,x,y,z,W0,q.t*.62+(i?.785:-.785)));if(q.t%4===1)X.fx('slash2',x,y,z,f,[d[0]*(back?-1:1),0,d[2]*(back?-1:1)],1.15,q.t*40)}});const S=[pic(q,'arcanistblade'),pic(q,'arcanistblade')]}
/* ---- 5: Mirror Dance ---- */
/* tick, side he comes from (radians round them), lean of the cut */
const DANCE=[[9,2.5,-20],[15,-2.1,25],[21,1.2,-35],[27,-.9,30],[34,Math.PI,75]];
const dance=(f,t)=>{const X=ctx();if(t===1)f.md=null;if(t===8){const p=spot(f,560),d=flatAim(f);let o=p.o;if(o&&!free(X.chest(f),[o.x,o.y+80,o.z]))o=null;f.md={o,x:p.x,y:p.y,z:p.z,d}}const M=f.md;if(!M||t<8)return;f.vx=f.vz=0;f.vy=0;const o=M.o;if(o&&o.st!=='ko'&&hy(o.x-M.x,o.z-M.z)<300){M.x=o.x;M.y=o.y;M.z=o.z}
 const i=DANCE.findIndex(q=>q[0]===t);if(i<0)return;const[,a,rot]=DANCE[i],last=i===4;let ok=0;for(const e of[0,.7,-.7,1.4,-1.4]){const u=turn([M.d[0],0,M.d[1]],a+e),x=M.x-u[0]*-88,z=M.z-u[2]*-88,y=o&&o.y>floorAt(M.x,M.z,o.y+20)+40?o.y:floorAt(x,z,M.y+40);if(Math.abs(y-M.y)>60||!room(x,y,z)||!free([M.x,M.y+80,M.z],[x,y+80,z]))continue;X.ghost(f);X.fx('speed',f.x,f.y+80,f.z,f,[x-f.x,0,z-f.z].map(v=>v/(hy(x-f.x,z-f.z)||1)),1.6);f.x=x;f.y=y;f.z=z;f.px=[x,y,z,f.yaw];ok=1;break}
 let hx=M.x-f.x,hz=M.z-f.z;const l=hy(hx,hz);if(l>1){hx/=l;hz/=l}else[hx,hz]=M.d;f.h=[hx,hz];f.yaw=Math.atan2(hx,hz);f.px[3]=f.yaw;X.fx('glint',f.x,f.y+120,f.z,f,[0,1,0],.9);X.fx(last?'rise':i%2?'slash2':'slash',f.x+hx*62,f.y+(last?110:88),f.z+hz*62,f,[hx,0,hz],last?2.7:2.1,last?0:rot);X.snd('slash',f);
 for(const e of X.foes(f)){if(f.st!=='atk')return;const dx=e.x-f.x,dz=e.z-f.z,D=hy(dx,dz);if(D>172||D>30&&(dx*hx+dz*hz)/D<.2||Math.abs(e.y-f.y)>120||X.invul(e))continue;if(X.hurt(f,e,last?{dmg:74,kb:[4,-22],hs:44,kd:1,stop:11,cut:'arm',sk:1}:{dmg:22,kb:[0,0],hs:34,stop:3,sk:1},[hx,hz],[(f.x+e.x)/2,e.y+88,(f.z+e.z)/2]))f.landed=f.t}if(last)f.boom=1};
/* ---- 7 ---- */
const slide={tick:(p,o,t)=>{const f=raw(p),X=ctx();if(t===1){const d=flatAim(f);f.h=d;f.va=0;f.yaw=Math.atan2(d[0],d[1])}if(t<8||t>25)return;if(t%3===2&&!X.air(f)){const s=t%2?1:-1,x=f.x-f.h[0]*70-f.h[1]*s*20,z=f.z-f.h[1]*70+f.h[0]*s*20;ice(f,x,floorAt(x,z,f.y+30),z,{w:104+(t%4)*18,life:80})}if(t%8===0)X.fx('slash2',f.x+f.h[0]*30-f.h[1]*-30,f.y+70,f.z+f.h[1]*30-f.h[0]*30,f,[f.h[0],0,f.h[1]],1.9,8);if(t===9||t===17)X.snd('slash',f)}};
/* up, a breath, then in a straight line down to the spot he pointed at */
const edge=(f,t,m)=>{const X=ctx();if(t===1)f.eg=null;if(t<8||f.boom)return;if(t===8){const p=spot(f,820);f.eg=[p.x,p.y,p.z];const dx=p.x-f.x,dz=p.z-f.z,l=hy(dx,dz);if(l>20){f.h=[dx/l,dz/l];f.yaw=Math.atan2(dx,dz)}f.eq=[dx*.35/12,dz*.35/12];X.fx('ground',f.x,f.y+4,f.z,f,[0,1,0],1);X.snd('dash',f)}const E=f.eg;if(!E)return;
 if(t<=20){f.vx=f.eq[0];f.vz=f.eq[1];f.vy=34-(t-8)*2.3;return}if(t<=25){f.vx*=.6;f.vz*=.6;f.vy=0;if(t===23)X.fx('glint',f.x+f.h[0]*30,f.y+130,f.z+f.h[1]*30,f,[0,1,0],1.6);return}
 if(X.air(f)&&t<m.s+m.a){const dx=E[0]-f.x,dy=E[1]-f.y,dz=E[2]-f.z,l=hy(dx,dy,dz)||1,v=Math.min(50,l);f.vx=dx/l*v;f.vz=dz/l*v;f.vy=Math.min(-16,dy/l*v);if(t%3===0){X.ghost(f);X.fx('speed',f.x,f.y+90,f.z,f,[f.vx/50,f.vy/50,f.vz/50],1.7)}return}
 f.boom=1;f.vx=f.vz=0;f.t=Math.max(f.t,m.s+m.a);if(X.air(f))return;const x=f.x+f.h[0]*45,z=f.z+f.h[1]*45,hit=new Set;for(const e of X.foes(f)){if(X.invul(e)||hy(e.x-x,e.z-z)>125||Math.abs(e.y-f.y)>130)continue;hit.add(e);const dx=e.x-f.x,dz=e.z-f.z,l=hy(dx,dz)||1;X.hurt(f,e,{dmg:92,kb:[5,-17],hs:42,stop:11,kd:1,cut:'leg',sk:1},[dx/l,dz/l],[e.x,e.y+80,e.z]);if(f.st!=='atk')return}
 X.fx('ground',x,f.y+4,z,f,[0,1,0],1.8);X.fx('slash',x,f.y+75,z,f,[f.h[0],0,f.h[1]],2.7,-60);X.snd('heavy',f);X.snd('shatter',f);X.shake(14,f);quake(f,[f.h[0],f.h[1]],6,{hit:46,set:'pil',cut:'leg'})};

const K1={
 L1:mv('Splinter Cut','rb_cut',[5,4,7],{aim:1,go:[[2,6,14,null]],hits:[h(6,[-10,135,5,115],27,[4,0],{hs:26})],fx:[[5,'slash',48,64,2,-14]],...with_([7,f=>chip(f,aimAt(f))])}),
 L2:mv('Returning Edge','rb_back',[5,4,7],{aim:1,go:[[2,6,14,null]],hits:[h(6,[-10,140,0,130],30,[4,0],{hs:26})],fx:[[5,'slash2',48,70,1.9,32]],...with_([7,f=>chip(f,aimAt(f),{dy:14})])}),
 L3:mv('Long Cleave','rb_cleave',[6,5,12],{aim:1,sign:4,go:[[3,7,17,null]],hits:[h(7,[-10,155,-10,160],58,[13,-9],{hs:34,kd:1,stop:10,cut:'arm'})],fx:[[6,'slash',50,78,2.7,-24],[8,'ground',95,0,1,0]],...with_([8,f=>{const d=aimAt(f);for(const a of[-.16,0,.16])chip(f,turn(d,a),{w:a?46:74,life:a?6:9,dmg:a?14:26,kb:[8,-4],r0:128})}])}),
 LA:mv('Upward Rune','rb_rise',[5,6,11],{go:[[2,6,14,null]],hits:[h(6,[-25,130,0,190],42,[2,-21],{hs:44,stop:7})],fx:[[5,'rise',30,95,2.3,0],[5,'dust',30,0,.9,0]],...with_([7,f=>chip(f,[f.h[0]*.35,.94,f.h[1]*.35],{r0:80,dy:40})])}),
 U:mv('Pointing at Stars','rb_star',[5,4,10],{aim:1,sign:3,go:[[2,6,8,null]],hits:[h(6,[-30,125,40,225],38,[2,-14],{hs:32})],fx:[[5,'thrust',20,95,1.5,28]],...with_([7,f=>chip(f,aimAt(f),{life:11,w:56})])}),
 D:mv('Low Verse','rb_low',[6,4,10],{sign:3,go:[[3,7,12,null]],hits:[h(7,[-20,145,-10,45],36,[3,-10],{hs:30,stop:7,cut:'leg'})],fx:[[6,'slash2',50,16,2,4]],...with_([8,f=>chip(f,[f.h[0],0,f.h[1]],{dy:-70})])}),
 A1:mv('Hanging Cut','rb_a1',[4,4,7],{aim:1,go:[[2,6,13,-4]],hits:[h(5,[-20,145,-15,125],30,[4,-7],{hs:30})],fx:[[4,'slash',46,64,2.1,-20]],...with_([6,f=>chip(f,aimAt(f))])}),
 A2:mv('Hanging Reply','rb_a2',[4,4,7],{aim:1,go:[[2,6,13,-5]],hits:[h(5,[-20,145,-15,135],34,[6,-7],{hs:30})],fx:[[4,'slash2',46,70,2,30]],...with_([6,f=>chip(f,aimAt(f))])}),
 AU:mv('Star Reach','rb_a3',[4,5,8],{go:[[2,8,3,-13]],hits:[h(5,[-45,120,30,220],38,[2,-15],{hs:32})],fx:[[4,'rise',20,115,2.2,0]],...with_([6,f=>chip(f,[f.h[0]*.35,.94,f.h[1]*.35],{r0:80,dy:40})])}),
 AD:mv('Full Stop','rb_ad',[5,20,10],{go:[[1,5,0,-5],[6,25,13,30]],hits:[h(6,[-30,90,-40,95],46,[6,12],{d:18,kd:1,stop:9})],fx:[[5,'speed',10,75,1.9,-62]],...dive(f=>{const X=ctx();X.fx('ground',f.x,f.y+4,f.z,f,[0,1,0],1.4);X.snd('heavy',f)})}),
 S1:mv('Earth Spikes','rb_plant',[11,5,15],{cd:240,...cast(12,earth)}),
 S2:mv('Blade Rain','rb_rain',[11,6,16],{cd:420,...cast(12,rain)})};
const K5={
 L1:mv('Snip','tr_snip',[4,7,6],{aim:1,go:[[2,8,13,null]],hits:[h(5,[-10,130,5,115],15,[2,0],{hs:26,stop:3}),h(8,[-10,135,5,115],18,[4,0],{hs:26,stop:4})],fx:[[4,'slash2',48,72,1.6,-28],[7,'slash2',50,60,1.7,28]]}),
 L2:mv('Whirl','tr_whirl',[4,6,7],{aim:1,go:[[2,8,14,null]],hits:[h(6,[-110,135,5,120],34,[4,0],{hs:27,stop:5})],fx:[[4,'spin',0,66,2,0],[7,'slash',30,62,1.8,0]],...with_([7,f=>{const a=Math.atan2(f.h[0],f.h[1]);for(let i=0;i<5;i++){const b=a+i*1.2566;chip(f,[Math.sin(b),0,Math.cos(b)],{life:4,w:34,dmg:9,r0:120})}}])}),
 L3:mv('Shears','tr_shears',[6,8,12],{sign:3,go:[[3,6,12,null],[8,12,20,null]],hits:[h(7,[-110,125,0,130],18,[1,0],{hs:30,stop:3}),h(12,[-20,155,-10,150],48,[14,-9],{hs:34,kd:1,stop:10,cut:'arm'})],fx:[[6,'spin',0,70,1.9,0],[11,'slash',34,84,2.1,-38],[11,'slash',34,48,2.1,38],[12,'star',92,64,1,0]],...with_([13,f=>{const d=aimAt(f);for(const a of[-.1,.1])chip(f,turn(d,a),{w:58,life:8,dmg:20,kb:[8,-3]})}])}),
 LA:mv('Two Moons Up','tr_up',[5,7,11],{go:[[2,6,14,null],[7,12,2,-13]],hits:[h(6,[-40,125,0,170],18,[2,-15],{hs:32,stop:3}),h(9,[-50,120,20,230],28,[2,-20],{hs:44,stop:6})],fx:[[5,'rise',30,85,2,0],[8,'rise',12,125,2.2,0]]}),
 U:mv('Open Sky','tr_sky',[5,5,9],{sign:2,go:[[2,5,10,null]],hits:[h(6,[-80,110,45,225],40,[2,-15],{hs:32})],fx:[[5,'slash2',26,130,1.8,60],[5,'slash2',-6,130,1.8,112]]}),
 D:mv('Reaping Ring','tr_reap',[6,6,10],{go:[[3,9,12,null]],hits:[h(7,[-125,140,-10,45],38,[4,-10],{hs:30,stop:7,cut:'leg'})],fx:[[6,'spin',0,20,2.2,0],[7,'dust',0,0,1.1,0]]}),
 A1:mv('Sky Snip','tr_a1',[4,6,6],{aim:1,go:[[2,8,13,-5]],hits:[h(5,[-20,135,-15,125],15,[2,-5],{hs:28,stop:2}),h(8,[-20,140,-15,125],20,[4,-7],{hs:30})],fx:[[4,'slash2',46,72,1.7,-28],[7,'slash2',48,58,1.8,28]]}),
 A2:mv('Sky Whirl','tr_a2',[4,5,7],{aim:1,go:[[2,8,14,-5]],hits:[h(5,[-115,135,-15,130],36,[6,-7],{hs:30})],fx:[[4,'spin',0,64,2.2,0]]}),
 AU:mv('Corkscrew','tr_a3',[4,7,8],{go:[[2,10,3,-14]],hits:[h(5,[-80,110,10,170],16,[2,-12],{hs:26,stop:2}),h(9,[-80,110,40,225],26,[2,-15],{hs:32})],fx:[[4,'spin',0,85,1.9,0],[8,'spin',0,125,1.8,0]]}),
 AD:mv('Hail Mark','tr_ad',[5,6,12],{go:[[4,9,-5,-9]],...cast(6,f=>{const X=ctx(),d=aimAt(f);X.fx('slash2',f.x+d[0]*60,f.y+80+d[1]*60,f.z+d[2]*60,f,d,1.8,-40);for(const a of[-.13,0,.13])chip(f,turn(d,a),{met:0,r0:60,life:12,sp:50,w:a?50:70,r:32,dmg:a?18:30,kb:[5,8],kd:1})})}),
 S1:mv('Rune Cross','tr_cross',[9,24,10],{cd:260,sign:1,aim:1,/* walking must not end it before the swords are back */cast:[[10,cross],[30,()=>{}]]}),
 S2:mv('Mirror Dance','tr_dance',[8,30,14],{cd:420,inv:[8,30],go:[[8,38,0,0]],each:dance})};
const K7={
 L1:mv('Quick March','rm_cut',[4,4,7],{aim:1,go:[[2,5,16,null]],hits:[h(5,[-10,135,5,115],30,[4,0],{hs:27})],fx:[[4,'slash',46,68,1.9,18]]}),
 L2:mv('Frost Boot','rm_kick',[6,4,8],{aim:1,go:[[2,7,16,null]],hits:[h(7,[-10,130,10,120],36,[5,0],{hs:28,stop:6})],fx:[[6,'kick',50,66,1.8,4]],...with_([8,f=>frost(f,2,{dmg:12,kb:[4,0],hs:24,stop:3})])}),
 L3:mv('Heel and Headsman','rm_heel',[5,11,13],{sign:3,go:[[2,5,14,null],[8,13,18,null]],hits:[h(6,[-10,125,20,130],20,[1,0],{hs:34,stop:4}),h(13,[-15,155,-10,160],52,[13,-9],{hs:34,kd:1,stop:11,cut:'arm'})],fx:[[5,'kick',46,90,1.7,-18],[12,'slash',50,78,2.6,-24],[13,'ground',85,0,1,0]],...with_([14,f=>frost(f,4,{dmg:18,kb:[9,-6],hs:28,kd:1,stop:4},{from:140})])}),
 LA:mv('Up the Stair','rm_up',[5,8,10],{go:[[2,6,14,null],[8,14,2,-15]],hits:[h(6,[-20,115,5,140],18,[2,-15],{hs:32,stop:3}),h(10,[-35,125,20,230],30,[2,-20],{hs:44,stop:7})],fx:[[5,'kick',35,62,1.5,40],[9,'rise',25,115,2.3,0]]}),
 U:mv('High Step','rm_high',[5,4,10],{sign:2,go:[[2,6,10,null]],hits:[h(6,[-30,115,40,215],42,[2,-15],{hs:32})],fx:[[5,'kick',35,125,1.9,55]]}),
 D:mv('Black Ice','rm_low',[6,5,10],{sign:3,go:[[3,8,14,null]],hits:[h(7,[-40,140,-10,42],38,[4,-9],{hs:30,stop:7,cut:'leg'})],fx:[[6,'kick',50,18,1.9,0],[6,'dust',20,0,1,0]],...with_([8,f=>frost(f,2,{dmg:12,kb:[2,-8],hs:26,stop:3},{w:90})])}),
 A1:mv('Mid-Step Cut','rm_a1',[4,4,7],{aim:1,go:[[2,6,15,-4]],hits:[h(5,[-20,140,-15,125],32,[4,-7],{hs:30})],fx:[[4,'slash',46,66,2.1,18]]}),
 A2:mv('Mid-Step Boot','rm_a2',[4,5,7],{aim:1,go:[[2,8,17,-4]],hits:[h(5,[-15,130,-5,115],36,[7,-6],{hs:30})],fx:[[4,'kick',52,60,1.9,0]]}),
 AU:mv('Over the Moon','rm_a3',[4,6,8],{go:[[2,9,3,-14]],hits:[h(5,[-50,110,30,220],40,[2,-15],{hs:32})],fx:[[4,'kick',25,115,2,65]]}),
 AD:mv('Avalanche Heel','rm_ad',[5,20,11],{go:[[1,5,0,-6],[6,25,16,28]],hits:[h(6,[-25,90,-40,90],48,[7,12],{d:18,kd:1,stop:9})],fx:[[5,'speed',10,60,1.9,-55]],...dive(f=>{const X=ctx();X.fx('ground',f.x,f.y+4,f.z,f,[0,1,0],1.3);X.snd('heavy',f);for(let i=0;i<5;i++){const a=i*1.2566+.3,x=f.x+Math.cos(a)*95,z=f.z+Math.sin(a)*95;ice(f,x,floorAt(x,z,f.y+30),z,{w:90,life:24})}})}),
 S1:mv('Glacier Slide','rm_slide',[8,18,14],{cd:250,stay:1,inv:[9,16],go:[[8,25,33,null]],hits:[h(9,[-70,95,-10,120],100,[8,-13],{d:17,hs:36,kd:1,stop:6,cut:'leg'})],fx:[[8,'speed',-40,40,2.2,0],[8,'dust',0,0,1.2,0],[16,'speed',-40,40,2.2,0]],/* walking must not end it half-way */cast:[[25,()=>{}]],...slide}),
 S2:mv('Falling Edge','rm_edge',[8,52,16],{cd:430,inv:[8,24],go:[[8,60,0,0]],each:edge})};
export const KIT={1:K1,5:K5,7:K7};

/* ==== the poses ====
   Angles in the side picture (0 forwards, 90 up, 180 behind, -90 down) or directions [to his left, up, forwards].
   q(clip, turn, tilt, right arm, left arm, legs, blades, more). A number in a list = a picture that far from one pose to the next */
const D=Math.PI/180,v=(a,x)=>Array.isArray(a)?a:[x,Math.sin(a*D),Math.cos(a*D)];
const LEG={st:[[-62,-98],[-114,-126]],lu:[[-30,-97],[-122,-150]],dp:[[-14,-99],[-128,-158]],co:[[-38,-122],[-72,-152]],tall:[[-80,-94],[-98,-106]],back:[[-74,-92],[-128,-136]],low:[[-8,-106],[-86,-168]],tuck:[[-8,-118],[-30,-148]],fly:[[-38,-132],[-128,-172]],dive:[[-70,-110],[-104,-150]]};
const q=(c,y,p,R,L,leg,s,o={})=>{const g=Array.isArray(leg)?leg:LEG[leg],air=/tuck|fly|dive/.test(leg)||o.air;return{c,y,p,R:R.map(a=>v(a,-.14)),L:L.map(a=>v(a,.14)),l:g[0].map(a=>v(a,.1)),r:g[1].map(a=>v(a,-.1)),s:s.map(a=>v(a,0)),air,ns:o.ns,w:o.w??.5}};
const T={i:['Idle_Loop',.2],j:['Jump_Loop',.4],s:['Sword_Idle',0]},lerp=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),mixL=(a,b,k)=>a.map((x,i)=>lerp(x,b[i]||x,k));
const blend=(a,b,k)=>({...(k<.5?a:b),y:a.y+(b.y-a.y)*k,p:a.p+(b.p-a.p)*k,R:mixL(a.R,b.R,k),L:mixL(a.L,b.L,k),l:mixL(a.l,b.l,k),r:mixL(a.r,b.r,k),s:mixL(a.s,b.s,k)});
const out=a=>[...T[a.c],{y:a.y,p:a.p,armr:a.R,arm:a.L,legl:[...a.l,[.1,-.68,.73]],legr:[...a.r,[-.1,-.68,.73]],sh:a.s,wind:a.w,...(a.air?{}:{gr:0}),...(a.ns?{ns:1}:{})}];
const run=L=>L.map((a,i)=>typeof a==='number'?out(blend(L.slice(0,i).findLast(b=>typeof b!=='number'),L.slice(i).find(b=>typeof b!=='number'),a)):out(a));
const act=(W,S,R)=>({f:run([...W,...S,...R]),seg:[[1,W.length],[W.length+1,W.length+S.length],[W.length+S.length+1,W.length+S.length+R.length]]});
/* [poses, first tick, last tick] */
const timed=(...L)=>{const f=run(L.flatMap(a=>a[0]));let n=0;return{f,parts:L.map(([a,b,c])=>[n+1,n+=a.length,b,c])}};
/* the whole body seen from above turned by a: arms, blades and legs with it */
const rot=(a,k)=>{const c=Math.cos(k),s=Math.sin(k),t=u=>[u[0]*c+u[2]*s,u[1],u[2]*c-u[0]*s];return{...a,y:a.y+k,R:a.R.map(t),L:a.L.map(t),l:a.l.map(t),r:a.r.map(t),s:a.s.map(t)}};
const R1=q('i',-.15,.06,[[-.5,-.8,.1],[-.2,-.1,.9]],[[.5,-.75,.1],[.3,.1,.8]],'st',[[-.1,.55,.8]]),R2={...R1,L:[[.5,-.8,.1],[.2,-.1,.9]],s:[[-.25,.5,.8],[.25,.35,.85]]};
const GUARD=[[.45,-.55,.5],[-.1,.35,.85]],BACKL=[[.6,-.4,-.6],[.7,-.3,-.2]],TWO=(R,L,...x)=>[R,L,...x];
/* both hands on one grip */
const up2=[[[-.45,.8,.05],[.45,.85,-.35]],[[.45,.8,.05],[-.45,.85,-.35]]],fw2=[[[-.3,-.12,.95],[.32,-.2,.9]],[[.3,-.12,.95],[-.32,-.2,.9]]],dn2=[[[-.35,-.72,.6],[.3,-.6,.75]],[[.35,-.72,.6],[-.3,-.6,.75]]];
const spinY=(a,L)=>L.map(k=>rot(a,k)),air=a=>({...a,c:'j',air:1,l:LEG.fly[0].map(x=>v(x,.1)),r:LEG.fly[1].map(x=>v(x,-.1))});
/* one sword */
const cut0=q('i',-.55,0,[[-.85,.15,-.5],[-.7,.5,-.3]],GUARD,'st',[[-.75,.45,-.5]]),cut1=q('i',.05,.14,[[-.35,.02,.95],[.1,0,1]],[[.6,-.4,-.1],[.6,.05,.3]],'lu',[[.12,.02,1]]),cut2=q('i',.6,.12,[[.45,-.1,.85],[.85,-.12,.4]],BACKL,'dp',[[.95,-.12,-.1]]);
const bk0=q('i',.6,.12,[[.35,-.45,.75],[.75,-.4,.1]],[[.5,-.6,-.4],[.5,-.2,.5]],'co',[[.7,-.65,-.35]]),bk1=q('i',0,.08,[[-.25,-.05,.95],[-.15,.12,1]],[[.55,-.5,-.4],[.6,.1,.2]],'lu',[[-.05,.2,1]]),bk2=q('i',-.6,-.04,[[-.8,.6,.3],[-.6,.9,.05]],[[.5,-.4,.6],[.2,.1,.9]],'lu',[[-.55,.85,-.3]]);
const cl0=q('i',-.1,-.1,...up2,'st',[[0,.5,-.9]]),cl1=q('i',0,.26,...fw2,'dp',[[0,.02,1]]),cl2=q('i',0,.46,...dn2,'dp',[[0,-.45,.9]]);
const ri0=q('i',-.4,.34,[[-.55,-.8,-.2],[-.3,-.9,.1]],[[.5,-.5,.5],[.1,-.1,.9]],'co',[[-.2,-.5,-.85]]),ri1=q('i',.05,-.02,[[-.2,.25,.95],[-.05,.75,.7]],[[.55,-.6,-.4],[.6,-.2,.2]],'lu',[[0,.65,.8]]),ri2=q('i',.35,-.2,[[-.1,.95,.3],[.05,1,0]],[[.6,-.6,-.4],[.6,-.4,.1]],'tall',[[.05,.95,-.35]]);
const sk0=q('i',-.4,.1,[[-.7,-.5,-.5],[-.4,-.1,.8]],[[.4,.2,.8],[.1,.6,.7]],'co',[[-.1,.55,.8]]),sk1=q('i',.1,-.16,[[-.2,.65,.75],[-.05,.72,.7]],[[.65,-.4,-.5],[.6,-.3,-.3]],'lu',[[0,.72,.7]]);
const lo0=q('i',-.6,.3,[[-.9,-.1,-.3],[-.8,.1,-.4]],GUARD,'co',[[-.8,.2,-.6]]),lo1=q('i',0,.62,[[-.35,-.6,.75],[0,-.5,.85]],[[.7,.1,-.5],[.7,.3,-.2]],'low',[[.05,-.12,1]]),lo2=q('i',.5,.58,[[.35,-.6,.75],[.8,-.35,.4]],[[.7,.15,-.5],[.7,.3,-.2]],'low',[[.98,-.05,.1]]);
const plUp=q('i',0,-.1,...up2,'st',[[0,-.98,.2]]),pl=(k)=>q('i',0,.3+k,[[-.35,-.45,.85],[.3,-.75,.6]],[[.35,-.45,.85],[-.3,-.75,.6]],k?'low':'co',[[0,-1,.05]]);
const rn0=q('i',-.3,.05,[[-.5,-.7,.4],[-.1,-.1,1]],[[.5,-.7,.2],[.2,0,.9]],'co',[[0,.7,.7]]),rn1=q('i',0,-.16,[[-.3,.9,.2],[-.1,1,0]],[[.75,.1,.3],[.7,.6,.3]],'tall',[[0,1,.05]]),rn2=q('i',.1,.2,[[-.3,.1,.95],[-.05,-.15,1]],[[.75,-.1,-.4],[.7,.2,-.2]],'lu',[[0,-.25,1]]);
/* two swords */
const op=q('i',0,.06,[[-.85,.05,.3],[-.6,.2,.6]],[[.85,.05,.3],[.6,.2,.6]],'st',[[-.75,.4,.5],[.75,.4,.5]]),sn1=q('i',.25,.16,[[-.2,.05,.95],[.35,.05,.9]],[[.7,.1,.4],[.6,.3,.6]],'lu',[[.45,-.12,.9],[.6,.6,.4]]),sn2=q('i',-.3,.18,[[-.15,-.2,.95],[.4,-.35,.8]],[[.2,.1,.95],[-.35,.02,.9]],'dp',[[.75,-.4,.5],[-.45,-.1,.9]]),sn3=q('i',0,.12,[[-.6,-.3,.7],[-.85,-.1,.5]],[[.6,-.3,.7],[.85,-.1,.5]],'dp',[[-.95,-.05,.3],[.95,-.05,.3]]);
const wh=q('i',0,.08,[[-.95,.05,.25],[-1,.05,.1]],[[.95,.05,-.25],[1,.05,-.1]],'st',[[-1,.02,.1],[1,.02,-.1]]),whl={...wh,p:.05,r:[-85,-105].map(a=>v(a,-.1)),l:[-70,-110].map(a=>v(a,.1))};
const sh0=q('i',0,-.08,[[-.8,.6,-.2],[-.4,.9,-.3]],[[.8,.6,-.2],[.4,.9,-.3]],'tall',[[-.5,.7,-.6],[.5,.7,-.6]]),sh1=q('i',0,.32,[[-.1,-.05,.95],[.4,-.12,.9]],[[.1,.1,.95],[-.4,.1,.9]],'dp',[[.42,-.2,.9],[-.42,.2,.9]]),sh2=q('i',0,.4,[[.1,-.35,.9],[.7,-.4,.6]],[[-.1,-.2,.95],[-.7,-.25,.6]],'dp',[[.9,-.4,.25],[-.9,-.3,.25]]);
const tu0=q('i',0,.35,[[-.55,-.8,-.3],[-.4,-.9,0]],[[.55,-.8,-.3],[.4,-.9,0]],'co',[[-.3,-.6,-.8],[.3,-.6,-.8]]),tu1=q('i',0,0,[[-.35,.2,.9],[-.15,.7,.75]],[[.35,.2,.9],[.15,.7,.75]],'lu',[[-.05,.65,.8],[.05,.65,.8]]),tu2=q('j',0,-.18,[[-.4,.95,.2],[-.15,1,0]],[[.4,.95,.2],[.15,1,0]],'dive',[[-.1,1,-.2],[.1,1,-.2]]);
const os1=q('i',0,-.16,[[-.5,.75,.5],[.35,.9,.3]],[[.5,.75,.5],[-.35,.9,.3]],'lu',[[.55,.85,.15],[-.55,.85,.15]]),os2=q('i',0,-.12,[[-.8,.65,.1],[-.85,.6,.1]],[[.8,.65,.1],[.85,.6,.1]],'tall',[[-.85,.55,.1],[.85,.55,.1]]);
const re={...wh,p:.3,l:LEG.low[0].map(a=>v(a,.1)),r:LEG.low[1].map(a=>v(a,-.1)),R:[[-.9,-.5,.2],[-1,-.45,.1]],L:[[.9,-.5,-.2],[1,-.45,-.1]],s:[[-1,-.2,.1],[1,-.2,-.1]]};
const th0=q('i',0,-.1,[[-.45,.7,-.4],[.4,.85,-.5]],[[.45,.7,-.4],[-.4,.85,-.5]],'st',[[.5,.6,-.6],[-.5,.6,-.6]]),th1=q('i',0,.24,[[-.45,.05,.95],[-.35,.05,1]],[[.45,.05,.95],[.35,.05,1]],'dp',[[0,0,1],[0,0,1]],{ns:1}),th2=q('i',0,.02,[[-.55,-.3,.75],[-.5,.45,.75]],[[.55,-.3,.75],[.5,.45,.75]],'lu',[[0,0,1],[0,0,1]],{ns:1}),th3=q('i',0,-.12,[[-.7,-.2,.3],[-.6,.5,.4]],[[.7,-.2,.3],[.6,.5,.4]],'back',[[-.4,.8,.3],[.4,.8,.3]]);
/* sword and boots */
const mc0=q('i',.55,.08,[[.4,.1,.8],[.75,.45,.2]],[[.55,-.6,-.3],[.4,0,.6]],'co',[[.7,.65,-.4]]),mc1=q('i',0,.14,[[-.3,.05,.95],[-.25,-.05,1]],[[.6,-.5,-.4],[.6,0,.1]],'lu',[[-.15,-.1,1]]),mc2=q('i',-.55,.1,[[-.85,-.1,.4],[-.95,-.2,.1]],[[.5,-.4,.5],[.2,.1,.9]],'dp',[[-.95,-.25,-.2]]);
const SB=[[-.7,-.4,-.5],[-.8,-.2,-.4]];
const kk0=q('i',.3,-.05,SB,[[.4,-.2,.8],[.1,.5,.7]],[[-88,-98],[-30,-130]],[[-.7,.2,-.7]]),kk1=q('i',.4,-.3,SB,[[.6,-.3,-.4],[.5,.1,.3]],[[-86,-94],[-2,4]],[[-.75,.35,-.6]]),kk2=q('i',.7,-.26,SB,[[.6,-.3,-.4],[.5,.1,.3]],[[-88,-94],[[.35,.05,.9],[.55,-.05,.8]]],[[-.75,.35,-.6]]),kk3=q('i',.2,.1,SB,[[.4,-.4,.6],[.1,.2,.9]],[[-100,-112],[-48,-96]],[[-.6,.4,-.6]]);
const hl1=q('i',.3,-.38,SB,[[.6,-.2,-.4],[.5,.2,.3]],[[-84,-92],[24,30]],[[-.7,.4,-.6]]),hs0=q('i',.1,-.08,...up2,'tall',[[0,.55,-.85]]);
const hk0=q('i',.2,-.1,SB,[[.4,-.2,.7],[.1,.4,.8]],[[-90,-98],[10,-90]],[[-.7,.1,-.7]]),hk1=q('i',.3,-.55,SB,[[.7,-.2,-.4],[.6,0,.1]],[[-84,-90],[56,62]],[[-.8,.1,-.6]]),hk2=q('i',.2,-.3,SB,[[.6,-.3,-.2],[.4,.1,.5]],[[-88,-94],[30,-30]],[[-.8,.2,-.6]]);
const sw0=q('i',-.4,.25,[[-.8,.2,-.4],[-.6,.6,-.3]],GUARD,'co',[[-.5,.8,-.4]]),sw1=q('i',.3,-.12,[[-.85,.3,-.3],[-.8,.5,-.2]],[[.6,-.6,-.4],[.4,-.9,0]],[[-52,-150],[-14,-10]],[[-.7,.7,-.3]]),sw2=q('i',.8,-.05,[[-.85,.3,-.3],[-.8,.5,-.2]],[[.6,-.6,-.4],[.4,-.9,0]],[[-52,-150],[[.55,-.25,.75],[.75,-.2,.55]]],[[-.7,.7,-.3]]);
const sl0=q('i',-.4,.3,[[-.85,-.3,-.4],[-.8,-.2,-.5]],GUARD,'co',[[-.7,-.1,-.7]]),sl1=q('i',-.25,-.12,[[-.95,-.15,.2],[-1,-.12,.1]],[[.6,-.2,-.6],[.6,.4,-.4]],[[-4,-20],[-60,-168]],[[-.95,.02,.35]],{w:2.2}),sl2=q('i',-.05,-.02,[[-.9,-.1,.45],[-.85,-.1,.5]],[[.6,0,-.6],[.6,.5,-.4]],[[-2,-16],[-56,-168]],[[-.75,.05,.7]],{w:2.2});
const fe0=q('i',0,.4,[[-.5,-.8,-.3],[-.3,-.7,-.4]],[[.5,-.8,-.3],[.3,-.7,-.4]],'co',[[0,-.2,-1]]),fe1=q('j',0,-.05,[[-.4,.8,.3],[.2,.95,0]],[[.4,.8,.3],[-.2,.95,0]],'fly',[[0,.95,-.3]],{w:-1}),fe2=q('j',0,-.22,...up2,'tuck',[[0,.35,-.95]]),fe3=q('j',0,.62,[[-.3,-.4,.85],[.25,-.7,.65]],[[.3,-.4,.85],[-.25,-.7,.65]],[[-110,-150],[-150,-178]],[[0,-.72,.7]],{air:1,w:-1.6});
const ad0=q('j',0,-.1,...up2,'tuck',[[0,-.9,.4]]),ad1=q('j',0,.4,[[-.3,-.5,.8],[.25,-.8,.5]],[[.3,-.5,.8],[-.25,-.8,.5]],'dive',[[0,-.95,.35]],{w:-1.4});
const dk0=q('j',.2,-.1,SB,[[.5,.1,.5],[.2,.7,.4]],'tuck',[[-.7,.4,-.6]]),dk1=q('j',.25,-.3,[[-.8,.2,-.5],[-.8,.4,-.4]],[[.8,.1,-.4],[.7,.5,-.2]],[[-20,-135],[-46,-48]],[[-.7,.6,-.5]],{air:1,w:-1.4});
const AIR=o=>({...o,c:'j',air:1}),flyK=(a,l)=>({...a,c:'j',air:1,l:l.map(k=>v(k,.1))});
export const POSE={
 rb_cut:act([R1,cut0],[cut1,.55,cut2],[cut2,.5,R1]),
 rb_back:act([cut2,bk0],[bk1,.55,bk2],[bk2,.5,R1]),
 rb_cleave:act([bk2,cl0,cl0],[cl1,.6,cl2],[cl2,cl2,.5,R1]),
 rb_rise:act([R1,ri0],[ri1,.5,ri2],[ri2,.5,R1]),
 rb_star:act([R1,sk0],[sk1,sk1,.3],[.6,R1]),
 rb_low:act([R1,lo0],[lo1,.5,lo2],[lo2,.5,R1]),
 rb_a1:act([air(cut0)],[air(cut1),.5,air(cut2)],[.5,air(R1)]),
 rb_a2:act([air(bk0)],[air(bk1),.5,air(bk2)],[.5,air(R1)]),
 rb_a3:act([air(ri0)],[air(ri1),.5,air(ri2)],[.5,air(R1)]),
 rb_ad:act([ad0],[ad1,ad1],[pl(.25),.5,R1]),
 rb_plant:act([R1,.6,plUp,plUp],[pl(.12),pl(.25)],[pl(.25),pl(.25),.5,R1]),
 rb_rain:act([rn0,.5,rn1,rn1],[rn2,rn2],[rn2,.5,R1]),
 tr_snip:act([op],[sn1,.6,sn2,.5,sn3],[.5,R2]),
 tr_whirl:act([sn3,rot(wh,.4)],spinY(whl,[1.6,2.9,4.2,5.5]),[rot(wh,6.28),.5,rot(R2,6.283)]),
 tr_shears:timed([[sn3,rot(wh,.5)],0,6],[[...spinY(whl,[1.6,3.4,5.2]),rot(sh0,6.283)],6,11],[[rot(sh1,6.283),rot(sh2,6.283)],11,15],[[rot(sh2,6.283),.5,rot(R2,6.283)],15,26]),
 tr_up:act([R2,tu0],[tu1,.6,tu2,tu2],[tu2,.6,AIR(R2)]),
 tr_sky:act([R2,tu0],[os1,.5,os2],[os2,.5,R2]),
 tr_reap:act([R2,rot(re,-.6)],spinY(re,[1.2,2.8,4.4,6]),[rot(re,6.283),.5,rot(R2,6.283)]),
 tr_a1:act([air(op)],[air(sn1),.6,air(sn2),.5,air(sn3)],[.5,air(R2)]),
 tr_a2:act([air(wh)],spinY(air(wh),[1.6,3.1,4.6]),[rot(air(wh),6.283),rot(air(R2),6.283)]),
 tr_a3:act([air(tu0)],spinY(AIR({...os2,l:tu2.l,r:tu2.r}),[1.2,2.8,4.4,6]),[rot(air(R2),6.283)]),
 tr_ad:act([air(sh0)],[air(sh1),air(sh2)],[air(sh2),.6,air(R2)]),
 tr_cross:timed([[R2,.6,th0,th0],0,9],[[th1,.5,th2],9,17],[[th2,th2],17,32],[[th3,th3,.5,R2],32,43]),
 tr_dance:timed([[R2,rot(wh,-.5)],0,8],[[sn1,sn2],8,14],[[sn3,rot(whl,6.283)],14,20],[[sn2,sn3],20,26],[[sh1,tu0],26,33],[[tu1,.6,{...tu2,c:'i',air:0,l:os2.l,r:os2.r}],33,38],[[os2,.5,R2],38,52]),
 rm_cut:act([mc0],[mc1,.5,mc2],[mc2,.5,R1]),
 rm_kick:act([mc2,kk0],[kk1,.5,kk2],[kk2,kk3,R1]),
 rm_heel:timed([[kk3,hk0],0,5],[[hl1,hl1],5,8],[[hs0,hs0],8,12],[[cl1,.6,cl2],12,16],[[cl2,cl2,.5,R1],16,29]),
 rm_up:timed([[R1,hk0],0,5],[[hk2,ri0],5,9],[[AIR({...ri1,l:tu2.l,r:tu2.r}),.5,AIR({...ri2,l:tu2.l,r:tu2.r})],9,13],[[AIR(ri2),.5,air(R1)],13,23]),
 rm_high:act([R1,hk0],[hk1,hk1],[hk2,.6,R1]),
 rm_low:act([R1,sw0],[sw1,.5,sw2],[sw2,.5,R1]),
 rm_a1:act([air(mc0)],[air(mc1),.5,air(mc2)],[.5,air(R1)]),
 rm_a2:act([AIR(kk0)],[flyK(kk1,[-30,-140]),flyK(kk1,[-30,-140]),flyK(kk2,[-30,-140])],[.5,air(R1)]),
 rm_a3:act([AIR(hk0)],[flyK(hk1,[-60,-120]),.5,flyK(hk2,[-60,-120])],[.5,air(R1)]),
 rm_ad:act([dk0],[dk1,dk1],[pl(.12),.5,R1]),
 rm_slide:timed([[R1,sl0,sl0],0,8],[[sl1,.5,sl2,.5,sl1],8,26],[[lo2,cut2,.5,R1],26,40]),
 rm_edge:timed([[R1,fe0],0,8],[[fe1,.5,fe2],8,21],[[fe2],21,25],[[fe3],25,60],[[cl2,cl2,cl2,.5,R1],60,76])};
