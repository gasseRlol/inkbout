// The third map: a town inside a giant wall whose gate has been broken in. Timber houses with tiled roofs, a canal, a market square, a bell tower.
// Fixed numbers and its own small number row, so every computer builds the same town.
import*as T from'three';import{rnd}from'./rng.js';import*as WD from'./world.js';import{W,addProp,TX,floorAt,nearBoxes}from'./world.js';import{block,solid}from'./forest.js';
export const TILES=['roof','block','cobb','canal','water','planks'],PROPS=['cart','stall','well','tlamp','barrels','banner','hay','bread'],WIDE=360;
export const SPOTS=[[480,0,-40],[1750,0,60],[-1100,0,-1340],[950,0,1340],[2350,0,420],[-2500,0,60],[-1150,0,60],[1500,0,-1340]];
const E=3360,F=2360,TOP=2300,CX=-360,P2=Math.PI/2;let B;
const flat=(b,x0,x1,z0,z1,y,s)=>{const nx=Math.ceil((x1-x0)/700),nz=Math.ceil((z1-z0)/700);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=x0+(x1-x0)*i/nx,c=x0+(x1-x0)*(i+1)/nx,d=z0+(z1-z0)*j/nz,e=z0+(z1-z0)*(j+1)/nz;b.quad([a,y,e],[c,y,e],[c,y,d],[a,y,d],[0,1,0],[a/s,-e/s,c/s,-d/s])}};
/* stone that nobody breaks */
const stone=(x0,x1,y0,y1,z0,z1,t='canal',s=300,top=t,st=s)=>{solid(x0,x1,y0,y1,z0,z1,{kind:'ground'});block(x0,x1,y0,y1,z0,z1,B[t],B[top],s,st,{under:y0>0})};
const SETS=[[['table',.27,.3],['chair',.16,.32,P2],['chair',.39,.3,-P2],['shelf',.7,.05],['barrel',.92,.12],['bread',.62,.1]],[['bed',.18,.22],['wardrobe',.36,.05],['plant',.45,.55],['vase',.9,.2],['chair',.7,.22,P2]],[['shelf',.1,.05],['table',.3,.3],['chair',.3,.46,Math.PI],['barrel',.62,.1],['barrel',.7,.09],['crate',.88,.2],['vase',.45,.08]],[['bed',.82,.2],['wardrobe',.6,.06],['hay',.2,.5],['shelf',.16,.05],['barrel',.4,.08]]];
/* a hump over the canal, walked along x */
function bridge(z,w){const x0=CX-240,x1=CX+240,h=96,L=300,n=10;stone(x0,x1,52,h,z-w,z+w,'canal',300,'cobb');for(const s of[-1,1]){const a=s<0?x0-L:x1+L,b=s<0?x0:x1;for(let i=0;i<n;i++){const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n;block(Math.min(p,q),Math.max(p,q),0,h*(i+1)/n,z-w,z+w,B.canal,B.cobb,300)}W.ramps.push({x0:Math.min(a,b),x1:Math.max(a,b),z0:z-w,z1:z+w,y0:0,y1:h,a,b});stone(x0,x1,h,h+46,s<0?z-w:z+w-20,s<0?z-w+20:z+w,'block',240)}}
function tower(x,z){const r=170,y=1240;solid(x-r,x+r,0,y,z-r,z+r,{kind:'ground'});block(x-r,x+r,0,y,z-r,z+r,B.block,B.canal,330);stone(x-r-34,x+r+34,0,24,z-r-34,z+r+34);for(const h of[420,830])block(x-r-10,x+r+10,h,h+26,z-r-10,z+r+10,B.canal,B.canal,300,300,{under:1});
 stone(x-r-46,x+r+46,y,y+26,z-r-46,z+r+46);for(const a of[-1,1])for(const b of[-1,1])stone(x+a*150-26,x+a*150+26,y+26,y+330,z+b*150-26,z+b*150+26,'block',240);
 const t=y+330,R=r+60;stone(x-r-30,x+r+30,t,t+24,z-r-30,z+r+30);const A=[x,t+430,z],C=[[x-R,t+10,z+R],[x+R,t+10,z+R],[x+R,t+10,z-R],[x-R,t+10,z-R]],N=[[0,.45,.9],[.9,.45,0],[0,.45,-.9],[-.9,.45,0]];for(let i=0;i<4;i++){const j=B.roof.quad(C[i],C[(i+1)%4],A,A,N[i],[0,0,1.4,1.4]);const u=B.roof.U,k=(j[0]+2)*2;u[k]=u[k+2]=.7}
 /* the bell */const g=new T.LatheGeometry([[0,96],[26,94],[44,76],[52,40],[60,14],[78,0],[70,-2],[0,-2]].map(q=>new T.Vector2(...q)),12),m=new T.Mesh(g,new T.MeshLambertMaterial({color:0xd79a34,side:T.DoubleSide}));m.position.set(x,t-150,z);m.castShadow=true;WD.rootOf().add(m);block(x-5,x+5,t-60,t,z-5,z+5,B.planks);
 const q=B.planks;q.quad([x-55,24,z+r+2],[x+55,24,z+r+2],[x+55,210,z+r+2],[x-55,210,z+r+2],[0,0,1],[0,0,.4,.7])}
/* the wall: nobody gets over it. Its gate is a hole with torn edges */
function wall(){const b=B.block,s=760,G=430,t=(x0,x1,y0,y1,z0,z1)=>block(x0,x1,y0,y1,z0,z1,B.big,B.big,s,s,{under:1});
 for(const[x0,x1,z0,z1]of[[-E-140,-E+20,-F,F],[-E,E,-F-140,-F+20],[-E,E,F-20,F+140]]){solid(x0,x1,0,TOP+400,z0,z1,{kind:'edge'});t(x0,x1,0,TOP,z0,z1)}
 solid(E-20,E+140,0,TOP+400,-F,-G,{kind:'edge'});solid(E-20,E+140,0,TOP+400,G,F,{kind:'edge'});solid(E+60,E+140,0,TOP+400,-G,G,{kind:'edge'});t(E-20,E+140,0,TOP,-F,-G);t(E-20,E+140,0,TOP,G,F);t(E-20,E+140,1320,TOP,-G,G);
 for(const[y0,y1,z0,z1]of[[0,250,-G,-330],[250,520,-G,-370],[760,1010,-G,-350],[1010,1320,-G,-190],[0,170,310,G],[170,420,360,G],[640,900,380,G],[900,1130,290,G],[1130,1320,150,G],[1190,1320,-190,-60]])t(E-14,E+134,y0,y1,z0,z1);
 /* teeth along the top, a cornice under them */
 for(const e of[-1,1]){t(-E,E,TOP-90,TOP-40,e>0?F-50:-F+20,e>0?F-20:-F+50);for(let x=-E;x<E;x+=330)t(x,x+180,TOP,TOP+130,e>0?F-20:-F-60,e>0?F+60:-F+20);for(let z=-F;z<F;z+=330)t(e>0?E-20:-E-60,e>0?E+60:-E+20,TOP,TOP+130,z,z+180)}
 /* what fell out of it: heaps you can climb */
 for(const[x0,x1,h,z0,z1]of[[3120,3420,70,-400,-120],[3230,3420,150,-390,-210],[3180,3420,90,40,390],[3270,3420,190,170,380],[2990,3130,46,-330,-210],[3040,3190,60,230,350],[3300,3420,46,-120,40]])stone(x0,x1,0,h,z0,z1,'block',420);
 /* the land outside */B.dirt.quad([E-20,-1,900],[E+3400,-1,2600],[E+3400,-1,-2600],[E-20,-1,-900],[0,1,0],[0,0,9,9]);for(const[z0,z1]of[[-1500,-300],[330,1700]])block(E+1500,E+1700,-10,60+Math.abs(z0)/18,z0,z1,B.dirt,B.dirt,500)}
/* where a weapon or a card comes down */
export function spot(){if(rnd()<.4){const H=W.houses[rnd()*W.houses.length|0],p=H.at(.3+rnd()*.4,.35,rnd()*3|0);return[...p,true]}let x=0,z=0;for(let i=0;i<20;i++){x=(rnd()-.5)*6000;z=(rnd()<.6?(rnd()-.5)*620:(rnd()<.5?-1:1)*(1230+rnd()*230));if(!nearBoxes(x-45,x+45,z-45,z+45).some(b=>b.kind!=='edge'&&(b.kind!=='ground'||b.y1>30&&b.y1<4000))&&!W.ramps.some(q=>x>q.x0-45&&x<q.x1+45&&z>q.z0-45&&z<q.z1+45))break}return[x,floorAt(x,z,250),z,false]}
export function build(){B={};const lam=(t,o)=>new T.MeshLambertMaterial({map:TX[t],...o}),nb=m=>new WD.Batch(m);for(const k of'def')B['h'+k]=nb(lam('h'+k));for(const k of'abc')B['i'+k]=nb(lam('i'+k,{emissive:0xffffff,emissiveMap:TX['i'+k],emissiveIntensity:.35}));for(const k of['brick','wood','tar','carpet','plaster'])B[k]=nb(lam(k));for(const k of TILES)B[k]=nb(lam('t_'+k));B.big=nb(lam('t_block'));B.dirt=nb(lam('f_dirt'));B.grass=nb(lam('f_grass'));
 /* ground and canal */
 flat(B.cobb,-E,CX-200,-F,F,0,330);flat(B.cobb,CX+200,E,-F,F,0,330);flat(B.water,CX-200,CX+200,-F,F,1,420);for(const s of[-1,1])stone(s<0?CX-290:CX+200,s<0?CX-200:CX+290,0,24,-F+20,F-20);
 bridge(0,170);bridge(-1340,120);bridge(1340,120);wall();tower(2580,-860);
 /* houses: k, x, front, which way it looks, whose rooms */
 for(const[k,x,z,d,i]of[['d',-2950,-400,1,'a'],['e',-1980,-430,1,'b'],['f',60,-400,1,'c'],['d',1010,-440,1,'b'],['f',-2950,430,-1,'c'],['d',-1980,400,-1,'a'],['e',60,420,-1,'a'],['f',1010,400,-1,'b'],['e',-2500,-1520,1,'c'],['f',620,-1520,1,'a'],['d',-2150,1520,-1,'b'],['e',1150,1520,-1,'c']])WD.house(B,k,x,z,d,{in:i,roof:300+(x%3+3)%3*20,sets:SETS});
 for(const x of[-2900,-2050,-1080,-20,930,1880])for(const s of[-1,1])addProp('tlamp',x+(s>0?0:20),0,s*350);for(const[x,z]of[[-3000,-1250],[-1500,-1450],[200,-1440],[1900,-1250],[-2900,1250],[-1200,1440],[700,1250],[2100,1440],[2200,520],[3000,620],[2160,-420],[2980,-620]])addProp('tlamp',x,0,z);
 for(const s of[-1,1])for(const z of[-1900,-700,700,1900])addProp('tlamp',CX+s*245,24,z);
 /* the market and the yards */
 for(const[k,x,z,y,g]of[['well',2560,60],['stall',2150,-120,P2],['stall',2250,760],['stall',2640,790],['stall',3010,440,-P2],['stall',2950,-560,.1],['cart',2320,-480,.4],['cart',2840,-160,1.9],['bread',2420,720],['bread',2470,800,.4],['bread',2130,60,.2],['hay',3080,1000,.2],['hay',2100,1050],['barrels',2860,860],['barrels',2300,-800],['boulder',3060,-60],['boulder',2900,300],['rock',3000,-820,.4],['boulder',2760,-420],
  ['cart',-2450,-250,.1],['cart',-900,280,2.9],['cart',1500,-240,.2],['barrels',-1130,-330],['barrels',900,330],['hay',-2100,310],['hay',900,-330,.2],['crate',-1100,330,.2],['crate',-1190,340,0],['crate',1820,300,.3],['bench',-1600,-340],['bench',500,340,Math.PI],['stall',-2080,-300],['stall',1350,310,Math.PI],
  ['hay',-1100,-1700,.3],['hay',-1250,-1900],['hay',-1050,-2050,.6],['cart',-1400,-1650,1.2],['barrels',-2850,-1650],['barrels',-2720,-2050],['crate',-2850,-1850,.2],['well',-1250,-2150],['well',2100,-1750],['hay',1700,-1650,.2],['hay',1850,-1900,1],['cart',2500,-1500,.5],['barrels',2900,-1300],['stall',2800,-1900,.2],['crate',150,-1700,.4],['crate',250,-1780],['barrels',200,-2050],['boulder',3100,-1700],
  ['well',-1000,1750],['stall',-900,2100,Math.PI],['hay',-1150,2050,.3],['barrels',-2700,1650],['cart',-2700,2000,.7],['hay',-2900,1450,.2],['crate',-2450,2100],['hay',300,1700,.3],['cart',500,2000,2.4],['barrels',750,1650],['barrels',2150,1900],['cart',2400,1700,1.1],['hay',2700,1950],['well',2850,1450],['crate',2500,2150,.2],['crate',3050,2050,.5],['stall',600,2150,Math.PI]])addProp(k,x,0,z,y||0);
 for(const H of W.houses){addProp('barrel',H.X0+H.w+60,0,H.zf-H.dir*180);addProp('crate',H.X0-70,0,H.zf-H.dir*430,.3)}
 /* flags on the fronts, hung from the joint of two storeys */
 for(const H of W.houses)for(const u of H.id%2?[.5]:[.26,.74])addProp('banner',H.X0+H.w*u,WD.FH*2-(H.id%2)*WD.FH,H.zf+H.dir*8,H.dir>0?0:Math.PI);
 const flatB=['cobb','water','big','dirt','grass'];for(const k in B)if(B[k].P.length){const m=B[k].build(WD.rootOf());if(flatB.includes(k))m.castShadow=false}
 WD.ready4();for(const b of W.boxes)if(b.hp<1e8&&!b.prop)b.max??=b.hp}
