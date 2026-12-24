// The second map: a jungle at dusk. Giant trees with walkways between them, a ruined temple, a stream. Same boxes and rules as the street (world.js).
// The layout is fixed numbers and its own small number row (R), so every computer builds the same forest.
import*as T from'three';import{rnd}from'./rng.js';import*as WD from'./world.js';import{W,addBox,delBox,addProp,TX,floorAt,breakBox,hurtBox,nearBoxes}from'./world.js';
export const WIDE=2050,TILES=['grass','dirt','bark','carved','stone','leaves','water','ring'],PICS=['bush','fern','fern2','tuft','shroom','oak','pine','vine','oak_1','oak_4'],PROPS=['pot','idol','brazier','boulder','column','jcrate','rock','stump'];
const G0=22,UP=620,TF=74,E=3360,F=2360,hy=Math.hypot,P2=Math.PI/2;
export const SPOTS=[[-520,0,60],[620,0,40],[0,0,-640],[-160,0,1250],[-2350,0,150],[2450,0,150],[-1350,0,-1150],[1050,0,1500]];
/* a lying trunk to pick up: bark round it, rings at both ends */
export function logGeo(w,h){const n=8,r=h/2,P=[],N=[],U=[],I=[],I2=[],c=i=>[Math.cos(i/n*6.2832+.39)*r,r*.92+Math.sin(i/n*6.2832+.39)*r*.92];const v=(p,m,u)=>{P.push(...p);N.push(...m);U.push(...u);return P.length/3-1};
 for(let i=0;i<n;i++){const[a,b]=c(i),[d,e]=c(i+1),m=[0,(b+e)/2/r-.92,(a+d)/2/r],q=[v([-w/2,b,a],m,[i/4,0]),v([-w/2,e,d],m,[(i+1)/4,0]),v([w/2,e,d],m,[(i+1)/4,.9]),v([w/2,b,a],m,[i/4,.9])];I.push(q[0],q[1],q[2],q[0],q[2],q[3]);for(const s of[-1,1]){const k=[v([s*w/2,r*.92,0],[s,0,0],[.5,.5]),v([s*w/2,b,a],[s,0,0],[.5+a/r*.5,.5+(b/r-.92)*.5]),v([s*w/2,e,d],[s,0,0],[.5+d/r*.5,.5+(e/r-.92)*.5])];s>0?I2.push(k[0],k[2],k[1]):I2.push(k[0],k[1],k[2])}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex([...I,...I2]);g.addGroup(0,I.length,0);g.addGroup(I.length,I2.length,1);return g}

let B,TREES=[],LOGS=[],LYING=[],RUIN=[],HIGH=[],sd=1;const R=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
/* the stream and the pond, the paths: how far a point is from their middle line, over their width */
const line=(L,x,z)=>{let b=1e9;for(let i=1;i<L.length;i++){const[a,c,w]=L[i-1],[d,e,v]=L[i],k=Math.max(0,Math.min(1,((x-a)*(d-a)+(z-c)*(e-c))/((d-a)**2+(e-c)**2)));b=Math.min(b,hy(x-a-(d-a)*k,z-c-(e-c)*k)/(w+(v-w)*k))}return b};
const STREAM=[[-1900,-2400,120],[-1800,-1500,130],[-2000,-700,120],[-1780,100,130],[-1820,700,150],[-1700,1300,330],[-1560,1750,240],[-1500,2400,120]],ROAD=[[-3400,60,150],[-2300,190,170],[-1300,40,170],[0,120,380],[1100,60,190],[2200,200,170],[3400,40,150]],SIDE=[[0,-1050,230],[0,100,230],[-160,1100,150],[420,2400,130]];
const wet=(x,z)=>line(STREAM,x,z)<1,way=(x,z)=>Math.min(line(ROAD,x,z),line(SIDE,x,z));

const uvw=(w,h,s)=>[0,0,w/s,h/s];
/* a box with the same picture on every side, another on top; gives back its pieces */
export const block=(x0,x1,y0,y1,z0,z1,side,top=side,s=300,st=s,o={})=>{const r=[],q=(b,...a)=>r.push([b,b.quad(...a)]),v=y0/s,h=(y1-y0)/s,x=(x1-x0)/s,z=(z1-z0)/s,a=o.u||0;q(side,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],[a,v,a+x,v+h]);q(side,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],[a,v,a+x,v+h]);q(side,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],[a,v,a+z,v+h]);q(side,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],[a,v,a+z,v+h]);q(top,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[x0/st,-z1/st,x1/st,-z0/st]);if(o.under)q(side,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],[0,0,x,z]);return r};
export const solid=(x0,x1,y0,y1,z0,z1,o)=>addBox({x0,x1,y0,y1,z0,z1,...o});
/* upright pictures standing crosswise; for leaves the light comes from above on every side */
const cross=(b,x,y,z,w,h,a,n=2,t=[0,0,1,1])=>{const r=[];for(let i=0;i<n;i++){const c=Math.cos(a+i*Math.PI/n)*w/2,s=Math.sin(a+i*Math.PI/n)*w/2;r.push([b,b.quad([x-c,y,z-s],[x+c,y,z+s],[x+c,y+h,z+s],[x-c,y+h,z-s],[.25,.94,.25],t)])}return r};
/* eight-sided trunk piece */
const drum=(x,z,y0,y1,r0,r1,o=0)=>{const n=8,r=[],C=(i,q)=>{const a=(i+.5)/n*6.2832;return[x+Math.cos(a)*q/.924,z+Math.sin(a)*q/.924]};for(let i=0;i<n;i++){const[a,b]=C(i+1,r0),[c,d]=C(i,r0),[e,f]=C(i,r1),[g,h]=C(i+1,r1),m=(i+1)/n*6.2832;r.push([B.bark,B.bark.quad([a,y0,b],[c,y0,d],[e,y1,f],[g,y1,h],[Math.cos(m),.1,Math.sin(m)],[i/4,y0/340+o,(i+1)/4,y1/340+o])])}
 for(let i=0;i<n;i+=2){const p=k=>C(i+k,r1),[a,b]=p(0),[c,d]=p(1),[e,f]=p(2),u=(X,Z)=>[.5+(X-x)/r1*.46,.5+(Z-z)/r1*.46],Q=B.ring,j=Q.P.length/3;for(const[X,Z]of[[x,z],[a,b],[c,d],[e,f]]){Q.P.push(X,y1,Z);Q.N.push(0,1,0);Q.U.push(...u(X,Z))}Q.I.push(j,j+2,j+1,j,j+3,j+2);r.push([Q,[j,4]])}return r};
/* a crown: lumps of leaves with leaf pictures round their edge */
const lump=(x,y,z,rx,ry)=>{const Q=B.leaves,j=Q.P.length/3,nu=10,nv=6;for(let v=0;v<=nv;v++)for(let u=0;u<=nu;u++){const a=u/nu*6.2832,b=(v/nv-.5)*Math.PI,k=.86+((u%nu*7+v*5)%5)*.07,c=Math.cos(b);Q.P.push(x+Math.cos(a)*c*rx*k,y+Math.sin(b)*ry*k,z+Math.sin(a)*c*rx*k);Q.N.push(Math.cos(a)*c*.7,Math.sin(b)*.7+.35,Math.sin(a)*c*.7);Q.U.push(u/nu*Math.round(rx/70),v/nv*Math.round(ry/60))}for(let v=0;v<nv;v++)for(let u=0;u<nu;u++){const a=j+v*(nu+1)+u,b=a+nu+1;Q.I.push(a,b,a+1,a+1,b,b+1)}const r=[[Q,[j,(nu+1)*(nv+1)]]];
 for(let i=0;i<7;i++){const a=i/7*6.2832+x,c=Math.cos(a),s=Math.sin(a),w=rx*.62,X=x+c*rx*.86,Z=z+s*rx*.86,Y=y-ry*.3+(i%3)*ry*.28;r.push([B.oak_1,B.oak_1.quad([X-s*w,Y-w*.4,Z+c*w],[X+s*w,Y-w*.4,Z-c*w],[X+s*w+c*20,Y+w*.75,Z-c*w+s*20],[X-s*w+c*20,Y+w*.75,Z+c*w+s*20],[c*.4,.9,s*.4],i%2?[0,0,1,1]:[1,0,0,1])])}return r};

/* ---- the giants ---- */
const SEG=310;
function giant(x,z,o={}){const g=o.g??G0,n=o.n||4,r=o.r||104,t={x,z,g,r,segs:[],top:[],wood:[],giant:1,id:TREES.length,H:{X0:x-r,w:r*2,zf:z+r,dir:1,D:r*2,by:null}};TREES.push(t);
 for(let i=0;i<n;i++){const a=r*(1-i*.07),b=r*(1-(i+1)*.07),y0=g+i*SEG,y1=y0+SEG;let d=drum(x,z,y0,y1,a,b,t.id*.37);if(i===0)for(let k=0;k<6;k++){/* roots */const q=k/6*6.2832+t.id,c=Math.cos(q),s=Math.sin(q),l=r*1.75,w=26,V=(f,e,h)=>[x+c*f-s*e,g+h,z+s*f+c*e];d.push([B.bark,B.bark.quad(V(r*.7,-w,170),V(l,0,-2),V(l,0,-2),V(r*.7,w,170),[c*.4,.9,s*.4],[0,0,.3,.5])],[B.bark,B.bark.quad(V(r*.7,-w,-4),V(l,0,-4),V(l,0,-2),V(r*.7,-w,170),[s,.3,-c],[0,0,.6,.5])],[B.bark,B.bark.quad(V(l,0,-4),V(r*.7,w,-4),V(r*.7,w,170),V(l,0,-2),[-s,.3,c],[0,0,.6,.5])])}
  const h=a*.9;t.segs.push(solid(x-h,x+h,y0,y1,z-h,z+h,{draw:d,tex:'f_bark',tuv:[0,0,.6,.6],kind:'wall',hp:230,wood:t,seg:i}))}
 const Y=g+n*SEG,k=o.k||1;t.top.push(...lump(x,Y+70*k,z,250*k,170*k));/* crowns cut from the oak picture, layered */for(const[a,b,c,w,h,q]of[[0,-150,0,1080,760,.3],[300,-190,120,640,450,1.1],[-290,-170,170,680,480,2],[90,-210,-310,660,470,.7],[-190,-120,-240,600,430,1.6]])t.top.push(...cross(B.oak,x+a*k,Y+b*k,z+c*k,w*k,h*k,q+t.id,3,[0,.4,1,1]));
 /* vines on the trunk and out of the crown */
 for(let i=0;i<4;i++){const a=i*P2+t.id,c=Math.cos(a),s=Math.sin(a),q=r*1.12,w=105,X=x+c*q,Z=z+s*q,y=g+SEG*(1.5+(i%2)*1.1);const m=[B.vine,B.vine.quad([X+s*w,y,Z-c*w],[X-s*w,y,Z+c*w],[X-s*w,y+190,Z+c*w],[X+s*w,y+190,Z-c*w],[c*.3,.9,s*.3],[0,0,1,1])];t.segs[Math.min(n-1,Math.floor((y-g)/SEG))].draw.push(m)}
 if(o.deck!==0)deck(t,o.deck||UP);return t}
/* boards round a trunk, held by it */
function deck(t,Y){const{x,z,r}=t,a=r+6,b=r+128;for(const[x0,x1,z0,z1]of[[x-b,x+b,z+a,z+b],[x-b,x+b,z-b,z-a],[x+a,x+b,z-a,z+a],[x-b,x-a,z-a,z+a]]){t.wood.push(plank(x0,x1,Y-14,Y,z0,z1,t))}for(const[c,s]of[[1,1],[1,-1],[-1,1],[-1,-1]])t.wood.at(-1).draw.push(...block(x+c*b*.8-9,x+c*b*.8+9,Y-120,Y-14,z+s*b*.8-9,z+s*b*.8+9,B.bark));HIGH.push([x+b-55,Y,z+b-55,()=>t.wood[0].on])}
const plank=(x0,x1,y0,y1,z0,z1,t)=>solid(x0,x1,y0,y1,z0,z1,{draw:block(x0,x1,y0,y1,z0,z1,B.wood,B.wood,290,290,{under:1}),tex:'wood',tuv:[0,0,.6,.6],kind:'floor',hp:80,holds:t});
/* a rope bridge along x or z: boards that sag a little, two ropes with vines */
const SPAN=[];
function bridge(A,C,a,b,at,ax,Y=UP){const L=Math.abs(b-a),n=Math.round(L/84),s={A,C,L:[]};SPAN.push(s);const lo=Math.min(a,b),y=k=>Y-Math.sin(k*Math.PI)*Math.min(70,L*.06),w=62;for(let i=0;i<n;i++){const p=lo+L*i/n,q=lo+L*(i+1)/n-7,t=y((i+.5)/n),bx=ax==='x'?[p,q,t-10,t,at-w,at+w]:[at-w,at+w,t-10,t,p,q],b=plank(...bx,null);b.span=s;s.L.push(b);
  for(const e of[-1,1]){const V=(u,h)=>ax==='x'?[u,h,at+e*w]:[at+e*w,h,u],r0=y(i/n)+78,r1=y((i+1)/n)+78,N=[0,1,0];b.draw.push([B.bark,B.bark.quad(V(p,r0-5),V(q+7,r1-5),V(q+7,r1+5),V(p,r0+5),N,[0,0,.4,.05])]);if(i%2===0)b.draw.push([B.bark,B.bark.quad(V(p,t-6),V(p+7,t-6),V(p+7,r0),V(p,r0),N,[0,0,.05,.4])]);if(i%4===1)b.draw.push([B.vine,B.vine.quad(V(p-70,t-140),V(p+150,t-140),V(p+150,t+12),V(p-70,t+12),N,[0,0,1,1])])}}}
/* a tree of the common kind: one trunk to cut, its picture falls over whole */
function tree(k,x,z,h,g=G0){const im=k==='pine'?[192,300]:[213,250],w=h*im[0]/im[1],r=k==='pine'?30:36,t={x,z,g,r,h,segs:[],top:[],wood:[],id:TREES.length,H:{X0:x-r,w:r*2,zf:z+r,dir:1,D:r*2,by:null}};TREES.push(t);t.pic=cross(B[k],x,g-4,z,w,h,R()*3,3);t.segs.push(solid(x-r,x+r,g,g+h*(k==='pine'?.62:.55),z-r,z+r,{draw:[],tex:'f_bark',tuv:[0,0,.5,.5],kind:'wall',hp:90,wood:t,seg:0}))}

/* ---- walls of stone ---- */
/* one upright piece, its support is the piece in the same place below it */
const wall=(x0,x1,y0,y1,z0,z1,t,o={})=>{const b=solid(x0,x1,y0,y1,z0,z1,{draw:block(x0,x1,y0,y1,z0,z1,B[t],B.stone,300,300,{under:1,u:o.u}),tex:'f_'+t,tuv:[0,0,.7,.7],kind:o.kind||'wall',hp:o.hp||150,wood:RUIN,under:o.under||null,roof:o.roof});RUIN.L.push(b);return b};
const stairs=(x0,x1,z0,z1,g,h,ax,d,t='stone')=>{/* steps low enough to walk up; ax: the way they climb */const n=Math.ceil(h/24);for(let i=0;i<n;i++){const k=(i+1)/n,y=g+h*k,a=ax==='x'?[d>0?x0+(x1-x0)*i/n:x0,d>0?x1:x1-(x1-x0)*i/n,z0,z1]:[x0,x1,d>0?z0+(z1-z0)*i/n:z0,d>0?z1:z1-(z1-z0)*i/n];const b=solid(a[0],a[1],0,y,a[2],a[3],{kind:'ground'});block(b.x0,b.x1,y-h/n-2,y,b.z0,b.z1,B[t],B[t],300)}};
const hill=(x0,x1,z0,z1,y,t='stone',top='grass')=>{solid(x0,x1,0,y,z0,z1,{kind:'ground'});block(x0,x1,0,y,z0,z1,B[t],B[top],300,top==='grass'?460:300)};
function temple(){const X=750,z0=-2050,z1=-1090,D=(z1-z0)/4,Hh=267,y1=TF+Hh,y2=UP-12,w=26;hill(-X-90,X+90,z0-60,z1+130,TF,'stone','stone');stairs(-330,330,z1+130,z1+250,G0,TF-G0,'z',-1);stairs(X+90,X+200,-1700,-1420,G0,TF-G0,'x',-1);stairs(-X-200,-X-90,-1700,-1420,G0,TF-G0,'x',1);
 const S={};const put=(k,a)=>{S[k]=a};
 for(let c=0;c<6;c++){const a=-X+c*250,b=a+250;for(const[n,z]of[['f',z1-w],['b',z0]]){let lo=null;if(!(n==='f'&&(c===2||c===3))&&!(n==='b'&&c===4))lo=wall(a,b,TF,y1,z,z+w,'carved',{u:c*.8});if(!(n==='b'&&c===4)&&!(n==='f'&&c===5))put(n+c,wall(a,b,y1,y2,z,z+w,n==='f'?'carved':'stone',{u:c*.8,under:lo,...(lo?{}:{hold:1})}));else put(n+c,lo)}}
 for(let c=0;c<4;c++){const a=z0+c*D+(c===0?w:0),b=z0+(c+1)*D-(c===3?w:0);for(const[n,x]of[['l',-X],['r',X-w]]){const lo=c===2?null:wall(x,x+w,TF,y1,a,b,'carved',{u:c*.8});put(n+c,wall(x,x+w,y1,y2,a,b,'stone',{under:lo}))}}
 /* pillars */
 for(const x of[-375,375])for(const z of[z1-D*1.02,z0+D*1.35]){const lo=wall(x-38,x+38,TF,y1,z-38,z+38,'carved',{hp:170}),hi=wall(x-38,x+38,y1,y2,z-38,z+38,'carved',{hp:170,under:lo});put('p'+Math.sign(x)+(z>-1500?1:0),hi)}
 /* the roof: a hole in the middle and one over the stairs */
 for(let c=0;c<6;c++)for(let r=0;r<4;r++){if(r===1&&c===2||r===2&&c===3||r===0&&c===3||r===3&&c===5)continue;const a=-X+c*250,z=z0+r*D;wall(a,a+250,y2,UP,z,z+D,'stone',{kind:'floor',hp:140,roof:[c,r]})}
 RUIN.S=S;
 /* the stairs inside, along the back wall */
 {const a=-560,b=240,za=z0+w,zb=za+150,n=23;for(let i=0;i<n;i++){const u0=a+(b-a)*i/n,u1=a+(b-a)*(i+1)/n,h=TF+(UP-TF)*(i+1)/n;block(u0,u1+1,h-(UP-TF)/n-26,h,za,zb,B.stone,B.stone,300,300,{under:1})}W.ramps.push({x0:a,x1:b,z0:za,z1:zb,y0:TF,y1:UP,a,b})}
 addProp('idol',-520,TF,z1+70,0);addProp('idol',520,TF,z1+70,0);addProp('idol',0,TF,z0+330,0);for(const x of[-300,300])addProp('brazier',x,TF,z1+85);for(const x of[-150,150])addProp('brazier',x,TF,z0+330);
 for(const[k,x,z,y]of[['pot',-650,-1200],['pot',-590,-1260],['pot',640,-1210],['jcrate',620,-1900,.2],['jcrate',560,-1800,-.3],['pot',-660,-1950],['boulder',420,-1560],['column',-640,-1550]])addProp(k,x,TF,z,y);
 for(const[x,z]of[[-690,-1130],[690,-2000],[-690,-1990]])addProp('column',x,UP,z);addProp('brazier',-300,UP,-1150);addProp('jcrate',420,UP,-1300,.3);addProp('pot',-120,UP,-1180);HIGH.push([-350,TF,-1500,()=>1,1],[200,TF,-1300,()=>1,1],[-400,UP,-1300,()=>RUIN.L.some(b=>b.on&&b.roof&&b.roof[0]===1&&b.roof[1]===3)],[600,UP,-1500,()=>RUIN.L.some(b=>b.on&&b.roof&&b.roof[0]===5&&b.roof[1]===2)]);
 for(let c=0;c<6;c++)if(c!==2){const a=-X+c*250;(S['f'+c]||RUIN.L[0]).draw.push([B.vine,B.vine.quad([a+10,y2-170,z1+4],[a+240,y2-170,z1+4],[a+240,y2+16,z1+4],[a+10,y2+16,z1+4],[0,.9,.4],[0,0,1,1])])}}
/* walls that stand alone */
function ruins(){const row=(x,z,ax,L,g=G0)=>L.forEach((h,i)=>{let lo=null;for(let k=0;k<h;k++){const a=(ax==='x'?x:z)+i*210,y=g+k*190,c=ax==='x'?[a,a+210,y,y+190,z,z+34]:[x,x+34,y,y+190,a,a+210];lo=wall(...c,(i+k)%3?'stone':'carved',{hp:130,under:lo,u:i*.7})}});
 row(820,1880,'x',[1,2,2,0,2,1]);row(820,1460,'z',[1,2]);row(2046,1500,'z',[2,1]);row(-2900,-330,'x',[2,3,1]);row(-2934,-540,'z',[1]);row(-820,1650,'x',[1,2,1]);row(2500,560,'x',[2,1])}

/* something let go: a trunk goes over from where it was cut */
export function cut(b,dir){if(b.wood===RUIN){RUIN.dirty=1;return}const t=b.wood,s=b.seg,up=t.segs.filter(q=>q.on&&q.seg>s);t.H.by=W.by;const small=!t.giant;if(!small&&!up.length&&t.down)return;
 const g=t.g,y=b.y0,L=(small?t.h:t.g+t.segs.length*SEG-y)+(small?0:60);let d;const v=dir&&hy(dir[0],dir[2])>.05?[dir[0],dir[2]]:[Math.cos(t.id*2.4),Math.sin(t.id*2.4)],l=hy(...v);v[0]/=l;v[1]/=l;
 if(small)d=v;else{const C=[[1,0],[-1,0],[0,1],[0,-1]].map(c=>{const ex=t.x+c[0]*(L-260),ez=t.z+c[1]*(L-260);let k=c[0]*v[0]+c[1]*v[1];if(Math.abs(ex)>W.X-40||Math.abs(ez)>W.Z-40)k-=5;for(const q of TREES)if(q!==t&&q.giant&&!q.down&&Math.abs((q.x-t.x)*c[1]+(q.z-t.z)*c[0])<220&&(q.x-t.x)*c[0]+(q.z-t.z)*c[1]>0&&(q.x-t.x)*c[0]+(q.z-t.z)*c[1]<L)k-=.8;return[k,c]}).sort((a,b)=>b[0]-a[0]);d=C[0][1]}
 const crown=!t.down;t.down=1;for(const q of up)q.on=0;LOGS.push({t,up,small,d,y,s,ang:.02,w:0,n:0,hw:t.r*.9,crown,pic:small?t.pic:[...up.flatMap(q=>q.draw),...(crown?t.top:[])]});
 /* the boards it carried */
 const loose=t.wood.filter(q=>q.on&&q.y1>y);for(const sp of SPAN)if((sp.A===t||sp.C===t)&&y<UP)loose.push(...sp.L.filter(q=>q.on));if(loose.length)WD.drop(t.H,loose,null);W.ev.push({t:'fall',H:t.H})}
const swing=(o,v)=>{const{t,d,y,ang,hw}=o,k=ang/P2,g=t.g,u=(v.x-t.x)*d[0]+(v.z-t.z)*d[1],h=v.y-y,s=Math.sin(ang),c=Math.cos(ang),U=u*c+h*s+k*(o.small?0:hw+24),Y=y+h*c-u*s-k*(y-(g+(o.small?14:hw)));v.x+=d[0]*(U-u);v.z+=d[1]*(U-u);v.y=Math.max(Y,g+1)};
function land(o){const{t,d,up,hw,small,y}=o,g=t.g,len=small?t.h*.8:t.g+t.segs.length*SEG-y+(o.crown?150:0),a=small?20:hw+24,at=u=>[t.x+d[0]*u,t.z+d[1]*u],F={t:0,hit:new Set()},st=small?70:150,wd=small?60:hw+30,done=new Set();
 for(let u=a;u<a+len;u+=st){const[x,z]=at(u+st/2),q={x0:x-Math.max(wd,Math.abs(d[0])*st/2),x1:x+Math.max(wd,Math.abs(d[0])*st/2),z0:z-Math.max(wd,Math.abs(d[1])*st/2),z1:z+Math.max(wd,Math.abs(d[1])*st/2)};W.ev.push({t:'crush',F,...q,y:g,dmg:small?70:190,H:t.H});for(const b of nearBoxes(q.x0,q.x1,q.z0,q.z1)){if(done.has(b)||(done.add(b),0)||b.kind==='edge'||b.kind==='ground'||b.kind==='magic'||b.wood===t||b.lying||b.y0>g+200)continue;if(b.prop){if(!b.prop.held)breakBox(b,[d[0],0,d[1]])}else if(b.hp<1e8)hurtBox(b,small?45:120,[d[0],0,d[1]])}}
 /* the crown bursts */
 const gone=small?o.pic:o.crown?t.top:[];for(const[Q,r]of gone)Q.show([r],false);if(gone.length)for(let i=0;i<(small?2:4);i++){const[x,z]=at(a+len*(small?.75:.8+i*.07)),w=small?70:190;WD.rubble({x0:x-w,x1:x+w,z0:z-w,z1:z+w,y0:g+20,y1:g+(small?90:210),tex:'f_leaves',tuv:[0,0,.8,.8]},[d[0],0,d[1]],.5)}
 /* what is left of the trunk lies there: something to hide behind, climb on, and break */
 if(!small)for(const q of up){const m=a+q.y0-y,[x0,z0]=at(m),[x1,z1]=at(m+SEG),h=hw*.9;LYING.push(addBox({x0:Math.min(x0,x1)-(d[0]?0:h),x1:Math.max(x0,x1)+(d[0]?0:h),z0:Math.min(z0,z1)-(d[1]?0:h),z1:Math.max(z0,z1)+(d[1]?0:h),y0:g,y1:g+hw*1.82,kind:'wall',lying:1,hp:150,draw:q.draw,tex:'f_bark',tuv:[0,0,.6,.6]}))}}
export function tick(){for(let i=LOGS.length-1;i>=0;i--){const o=LOGS[i];o.n++;o.w+=(o.small?.0021:.00105)*Math.sin(Math.min(P2,o.ang+.12));o.ang=Math.min(P2,o.ang+o.w);const v=q=>swing(o,q);for(const[Q,r]of o.pic)Q.lift(r,v);if(o.ang>=P2){LOGS.splice(i,1);land(o)}}
 if(RUIN.dirty){RUIN.dirty=0;const L=RUIN.L,out=new Set(),ok=b=>b&&b.on&&!out.has(b);let go=1;while(go){go=0;for(const b of L)if(ok(b)&&b.under&&!ok(b.under)){out.add(b);go=1}}
  /* a roof slab rests on the wall or the pillar under it, or between two that hold */
  const S=RUIN.S,hold={},roof=L.filter(b=>b.on&&b.roof);const base=([c,r])=>ok(S['b'+c])&&r===0||ok(S['f'+c])&&r===3||ok(S['l'+r])&&c===0||ok(S['r'+r])&&c===5||(c===1&&ok(S['p-1'+(r>1?1:0)])||c===4&&ok(S['p1'+(r>1?1:0)]));for(const b of roof)if(base(b.roof))hold[b.roof]=1;for(let n=0;n<4;n++)for(const b of roof)if(!hold[b.roof]){const[c,r]=b.roof;if((hold[[c-1,r]]||0)+(hold[[c+1,r]]||0)+(hold[[c,r-1]]||0)+(hold[[c,r+1]]||0)>1)hold[b.roof]=1}
  for(const b of roof)if(!hold[b.roof])out.add(b);if(out.size){RUIN.H.by=W.by;WD.drop(RUIN.H,[...out],null);if(out.size>3)W.ev.push({t:'fall',H:RUIN.H})}}
 /* a bridge with an end gone falls: the roof it was tied to */
 for(const s of SPAN)if(s.C==='roof'&&!s.cut&&!RUIN.L.some(b=>b.on&&b.roof&&b.roof[0]===5&&b.roof[1]===2)){s.cut=1;const L=s.L.filter(b=>b.on);if(L.length)WD.drop(RUIN.H,L,null)}}
export function mend(){for(const o of LOGS)for(const[Q,r]of o.pic)Q.show([r],true);LOGS=[];for(const b of LYING)delBox(b);LYING=[];RUIN.dirty=0;RUIN.H.by=null;for(const s of SPAN)s.cut=0;for(const t of TREES){t.down=0;t.H.by=null;for(const[Q,r]of t.giant?t.top:t.pic)Q.show([r],true)}}
/* where a weapon or a card comes down */
export function spot(){if(rnd()<.35){const L=HIGH.filter(h=>h[3]()),h=L[rnd()*L.length|0];return[h[0],h[1],h[2],true]}let x=0,z=0;for(let i=0;i<16;i++){x=(rnd()-.5)*5800;z=(rnd()-.5)*3900;if(!nearBoxes(x-45,x+45,z-45,z+45).some(b=>b.kind!=='ground'&&b.kind!=='edge'||b.kind==='ground'&&b.y1>30&&b.y1<4000&&(b.x0>x-45||b.x1<x+45||b.z0>z-45||b.z1<z+45))&&!W.ramps.some(q=>x>q.x0-45&&x<q.x1+45&&z>q.z0-45&&z<q.z1+45))break}return[x,floorAt(x,z,250),z,false]}

export function build(){sd=77;TREES=[];LOGS=[];LYING=[];HIGH=[];SPAN.length=0;RUIN={L:[],S:{},dirty:0,H:{X0:-750,w:1500,zf:-1090,dir:1,D:960,by:null}};B={};
 const lam=(t,o)=>new T.MeshLambertMaterial({map:TX[t],...o});for(const k of TILES)B[k]=new WD.Batch(lam('f_'+k));B.wood=new WD.Batch(lam('wood'));
 /* leaf pictures: lit from above whichever side you see, and thinned out right in front of the camera */
 for(const k of PICS){const m=lam('f_'+k,{alphaTest:.5,side:T.DoubleSide,...(k==='shroom'?{emissive:0xffffff,emissiveMap:TX.f_shroom,emissiveIntensity:.55}:{})});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('void main() {','void main() {float nz=1./gl_FragCoord.w;if(nz<150.||nz<330.&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)>.5)discard;')};m.customProgramCacheKey=()=>'leafy';B[k]=new WD.Batch(m)}
 B.leaves.mat.side=T.DoubleSide;
 /* the ground: high enough over the stream that you wade in it */
 const C=60,nx=Math.ceil(E*2/C),nz=Math.ceil(F*2/C),X=i=>Math.min(E,-E+i*C),Z=j=>Math.min(F,-F+j*C);for(let j=0;j<nz;j++){let a=0;for(let i=0;i<=nx;i++){const w=i<nx&&wet((X(i)+X(i+1))/2,(Z(j)+Z(j+1))/2);if(i===nx||w){if(i>a){solid(X(a),X(i),-20,G0,Z(j),Z(j+1),{kind:'ground'});const v=B.dirt,x0=X(a),x1=X(i),z0=Z(j),z1=Z(j+1);if(a>0)v.quad([x0,-2,z0],[x0,-2,z1],[x0,G0,z1],[x0,G0,z0],[-1,0,0],[0,0,.2,.08]);if(i<nx)v.quad([x1,-2,z1],[x1,-2,z0],[x1,G0,z0],[x1,G0,z1],[1,0,0],[0,0,.2,.08]);for(let k=a;k<i;k++)for(const s of[-1,1]){const zz=s>0?z1:z0;if(wet((X(k)+X(k+1))/2,zz+s*C/2)){const p=X(k),q=X(k+1);s>0?v.quad([p,-2,zz],[q,-2,zz],[q,G0,zz],[p,G0,zz],[0,0,1],[0,0,.2,.08]):v.quad([q,-2,zz],[p,-2,zz],[p,G0,zz],[q,G0,zz],[0,0,-1],[0,0,.2,.08])}}}a=i+1}}}
 /* what it looks like: smaller squares, so the edge of the path is ragged */
 const c=20,mx=Math.ceil(E*2/c),mz=Math.ceil(F*2/c),kind=(i,j)=>{const x=-E+(i+.5)*c,z=-F+(j+.5)*c;if(wet(-E+(Math.floor((x+E)/C)+.5)*C,-F+(Math.floor((z+F)/C)+.5)*C))return 0;const n=Math.sin(x*.021+z*.013)*.09+Math.sin(x*.057-z*.071)*.07+(((i*73856093)^(j*19349663))>>>0)%97/97*.12;return way(x,z)+n<1?2:1};
 for(let j=0;j<mz;j++){let a=0,k=kind(0,j);for(let i=1;i<=mx;i++){const q=i<mx?kind(i,j):-1;if(q===k)continue;if(k){const x0=-E+a*c,x1=Math.min(E,-E+i*c),z0=-F+j*c,z1=Math.min(F,z0+c),s=k===2?380:460;B[k===2?'dirt':'grass'].quad([x0,G0,z1],[x1,G0,z1],[x1,G0,z0],[x0,G0,z0],[0,1,0],[x0/s,-z1/s,x1/s,-z0/s])}a=i;k=q}}
 B.water.quad([-2300,G0-8,F],[-1100,G0-8,F],[-1100,G0-8,-F],[-2300,G0-8,-F],[0,1,0],[0,0,3,F*2/400]);
 /* all round: a rock wall with the jungle hanging over it, and trees behind */
 for(const[x0,x1,z0,z1]of[[-E-60,-E+20,-F,F],[E-20,E+60,-F,F],[-E,E,-F-60,-F+20],[-E,E,F-20,F+60]]){solid(x0,x1,0,520,z0,z1,{kind:'edge'});block(x0,x1,0,300,z0,z1,B.stone);const o=14;block(x0-o,x1+o,230,520,z0-o,z1+o,B.leaves,B.leaves,330)}
 for(let i=0;i<116;i++){const s=i%4,u=(Math.floor(i/4)+R()*.8)/29*2-1,d=110+R()*620,x=s<2?(s?1:-1)*(E+d):u*(E+300),z=s<2?u*(F+300):(s===2?1:-1)*(F+d),k=R()<.55?'pine':'oak',h=900+R()*650;cross(B[k],x,-20,z,h*(k==='pine'?.64:.852),h,R()*3)}
 /* high ground: north-east and south-west */
 hill(2120,E,-F,-960,196);stairs(2460,2800,-960,-700,G0,174,'z',-1);{const a=1720,b=2121,n=15;for(let i=0;i<n;i++)block(a+(b-a)*i/n,a+(b-a)*(i+1)/n+1,0,G0+174*(i+1)/n,-1330,-1090,B.stone,B.grass,300,460);W.ramps.push({x0:a,x1:b,z0:-1330,z1:-1090,y0:G0,y1:196,a,b})}
 hill(-E,-2440,1240,F,148);stairs(-2441,-2240,1480,1800,G0,126,'x',-1);stairs(-3000,-2700,1040,1240,G0,126,'z',1);
 temple();ruins();
 /* giants and the walkways between them */
 const g1=giant(-1150,800),g2=giant(150,800),g3=giant(1500,800),g4=giant(1500,-500),g5=giant(-1150,-500),g11=giant(1500,-1600);giant(-2760,-1250,{r:120,deck:0});giant(-2820,1760,{g:148,deck:0,n:3});giant(2780,-1660,{g:196,deck:0,n:4});giant(2760,1560,{r:122,deck:0});giant(-620,2020,{deck:0,r:92,n:4});
 const q=232;bridge(g1,g2,-1150+q,150-q,800,'x');bridge(g2,g3,150+q,1500-q,800,'x');bridge(g4,g3,-500+q,800-q,1500,'z');bridge(g5,g1,-500+q,800-q,-1150,'z');bridge(g11,g4,-1600+q,-500-q,1500,'z');bridge(g11,'roof',750,1500-q,-1600,'x');
 /* two great trunks that lean on the walkways: the way up */
 const lean=(x0,x1,z)=>{const n=8,r=74,L=hy(x1-x0,UP-G0),ux=(x1-x0)/L,uy=(UP-G0)/L,c=i=>{const a=(i+.5)/n*6.2832;return[Math.sin(a)*r,Math.cos(a)*r]},V=(l,e,h)=>[x0+ux*l-uy*h*Math.sign(ux),G0+uy*l+Math.abs(ux)*h,z+e],top=c(0)[1];for(let i=0;i<n;i++){const[a,b]=c(i),[d,e]=c(i+1),m=(i+1)/n*6.2832,k=(n)%n,P=[V(-70,a,b-top),V(-70,d,e-top),V(L+30,d,e-top),V(L+30,a,b-top)];if(ux<0)P.reverse();B.bark.quad(P[0],P[1],P[2],P[3],[-uy*Math.sign(ux)*Math.cos(m),Math.cos(m),Math.sin(m)],ux<0?[0,0,.25,L/340]:[0,0,.25,L/340])}for(const l of[-70,L+30]){for(let i=0;i<n;i+=2){const p=k=>{const[a,b]=c(i+k);return V(l,a,b-top)},j=B.ring.P.length/3;for(const[k,v]of[[null,V(l,0,-top)],[0,p(0)],[1,p(1)],[2,p(2)]]){B.ring.P.push(...v);B.ring.N.push((l>0?1:-1)*Math.sign(ux),.3,0);const a=k==null?null:(i+k+.5)/n*6.2832;B.ring.U.push(a==null?.5:.5+Math.sin(a)*.46,a==null?.5:.5+Math.cos(a)*.46)}B.ring.I.push(j,j+1,j+2,j,j+2,j+3,j,j+2,j+1,j,j+3,j+2)}}
  W.ramps.push({x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:z-54,z1:z+54,y0:G0,y1:UP,a:x0,b:x1})};lean(-2420,-1150-q,800);lean(2790,1500+q,800);
 /* smaller trees */
 for(const[k,x,z,h,g]of[['oak',-700,-560,640],['pine',-2400,-620,760],['oak',-2500,560,680],['pine',760,1200,700],['oak',2150,1050,640],['oak',850,-820,620],['pine',2300,-420,780],['oak',2950,-300,700],['pine',-1500,-1650,760],['oak',-1250,-1950,660],['pine',-2300,-1800,820],['oak',-3000,-1900,700],['oak',-2950,820,640],['pine',-2200,2050,740],['pine',1300,-2050,760],['oak',1850,2050,680],['pine',3000,950,760],['pine',2300,-1950,720,196],['oak',3050,-1150,640,196],['oak',-3080,1420,600,148],['oak',300,2080,640],['pine',-1080,1750,720],['oak',420,-640,600],['pine',2250,1980,780],['pine',-3050,-700,760],['oak',-1450,-1000,600]])tree(k,x,z,h,g);
 /* things */
 for(const[k,x,z,y,g]of[['rock',-900,280,.4],['rock',980,-280,-.3],['rock',2050,520,.2],['rock',-2150,-260,1.2],['rock',-2080,1020,.7],['rock',-1260,1500,-.5],['rock',1900,-820,.9],['rock',520,1560,.1],['rock',-600,1240,-.2],['rock',2900,-1250,.3,196],['rock',-2650,2060,.5,148],['rock',-1650,-900,1.4],['rock',-2100,-1350,.2],['boulder',-420,420],['boulder',480,360],['boulder',1250,300],['boulder',-1500,250],['boulder',2300,-120],['boulder',-2650,-60],['boulder',-300,-900],['boulder',760,-520],['boulder',2560,-1300,0,196],['boulder',-2650,1500,0,148],['boulder',1100,1720],
  ['tlog',-250,560,.3],['tlog',820,560,-.4],['tlog',-820,-120,1.3],['tlog',1850,-60,.2],['tlog',-2480,330,.9],['tlog',250,-460,-.2],['tlog',-500,1500,.6],['tlog',2650,330,1.1],['stump',-560,-300],['stump',1200,560],['stump',-2550,900],['stump',2050,1500],['stump',560,1880],['stump',-1900,-1900],['stump',2850,-560],
  ['jcrate',1010,1610,.2],['jcrate',1120,1580,-.1],['jcrate',1640,1780,.4],['jcrate',-2750,-450,.1],['jcrate',-2640,-470,.5],['jcrate',2650,470,.2],['jcrate',-700,1580,.1],['jcrate',2900,-2000,.3,196],['pot',1500,1800],['pot',1420,1760],['pot',-2500,-420],['pot',-640,1580],['pot',2780,460],['pot',-2980,2000,0,148],['pot',2400,-2050,0,196],['column',-330,-560],['column',330,-560],['column',-330,-230],['column',330,-230],['column',1750,1560],['column',-2200,-480],['column',2350,-1050,0,196],['column',2920,-1050,0,196],
  ['brazier',-560,-760],['brazier',560,-760],['brazier',-1000,-110],['brazier',1080,280],['brazier',-2300,-60],['brazier',2350,330],['brazier',-330,1050],['brazier',1240,1640],['brazier',2620,-1080,0,196],['brazier',-2560,1420,0,148],['brazier',-2760,-240]])addProp(k,x,g||G0,z,y||0);
 for(const[t,o]of[[g1,1],[g2,-1],[g3,1],[g4,-1],[g5,1]]){addProp(t.id%2?'jcrate':'pot',t.x+o*180,UP,t.z-180,.2)}
 /* green, thick where nobody fights and in a few hiding places */
 const HIDE=[[-600,640,230],[760,-420,200],[-2650,520,260],[1950,-300,220],[2380,1250,280],[-450,-900,170],[1150,1250,230],[-2300,-1450,280],[-1500,2050,190],[900,2100,200],[2500,-1850,230],[-2850,2050,220]];
 const free=(x,z,r)=>{if(Math.abs(x)>W.X||Math.abs(z)>W.Z||wet(x,z))return null;const y=floorAt(x,z,205,2);if(y<G0||nearBoxes(x-r,x+r,z-r,z+r).some(b=>b.y1>y+4&&b.y0<y+60)||y===TF||y!==G0&&y!==196&&y!==148||W.ramps.some(q=>x>q.x0-r&&x<q.x1+r&&z>q.z0-r&&z<q.z1+r))return null;return y},grow=(k,x,z,h,a,r=20)=>{const y=free(x,z,r);if(y==null)return;const im=TX['f_'+k].image;cross(B[k],x,y-3,z,h*im.width/im.height,h,a)};
 for(const[x,z,r]of HIDE)for(let i=0;i<13;i++){const a=R()*6.28,q=Math.sqrt(R())*r;grow(R()<.7?'bush':'fern2',x+Math.cos(a)*q,z+Math.sin(a)*q,150+R()*60,R()*3,10)}
 for(let i=0;i<1150;i++){const x=(R()-.5)*W.X*2,z=(R()-.5)*W.Z*2,u=R(),s=R(),a=R()*3,p=way(x,z);if(p<1.02&&u>.06)continue;const e=Math.abs(x)>2900||Math.abs(z)>1950?1.5:1;if(u<.56)grow('tuft',x,z,42+s*34,a);else if(u<.76)grow('fern',x,z,(62+s*46)*e,a);else if(u<.85)grow('fern2',x,z,(74+s*60)*e,a);else if(u<.93)grow('shroom',x,z,34+s*34,a);else if(p>1.25)grow('bush',x,z,(86+s*60)*e,a)}
 /* reeds along the water */
 for(let i=0;i<260;i++){const x=-2350+R()*1300,z=(R()-.5)*W.Z*2,l=line(STREAM,x,z),s=R(),a=R()*3;if(l>1.05&&l<1.6)grow('tuft',x,z,60+s*50,a)}
 for(const k in B)if(B[k].P.length){const m=B[k].build(ROOTOF());if(k==='water'){m.castShadow=false}if(k==='grass'||k==='dirt')m.castShadow=false}
 for(const b of W.boxes)if(b.hp<1e8&&!b.prop)b.max=b.hp}
const ROOTOF=()=>WD.rootOf();
export const _={get T(){return TREES},get R(){return RUIN},get L(){return LYING},get G(){return LOGS},get S(){return SPAN}};
