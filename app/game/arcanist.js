// The Arcanist's own body: the shared bones inside his model, his cloth on bones of its own, coloured from his picture (tools/make-arcanist-skin.py).
import*as T from'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';import{makeFit}from'./jugg.js';
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const S=.948,FY=.951;
/* joints read off his front and side views, model units, left side (x+). skirt_b and skirt_f carry the cloth behind him and the panel in front */
const J={pelvis:[0,.17],spine_01:[0,.25],spine_02:[0,.33],spine_03:[0,.43],neck_01:[0,.62],Head:[0,.7],clavicle_l:[.03,.57],upperarm_l:[.2,.55],lowerarm_l:[.41,.535],hand_l:[.655,.53],thigh_l:[.12,.1],calf_l:[.19,-.4],foot_l:[.225,-.77],ball_l:[.23,-.9],skirt_b:[0,.13],skirt_f:[0,.13]};
const Z={pelvis:.18,spine_01:.18,spine_02:.18,spine_03:.17,neck_01:.13,Head:.12,thigh_l:.18,calf_l:.15,foot_l:.09,ball_l:.25,skirt_b:.04,skirt_f:.31};
const C={k:0x2a2438,v:0x4a1f6e,p:0x7434bc,s:0x6b5568,t:0xb2948a};
let G,INFO,TEX;export const fit=makeFit({J,S,FY,cut:[.37,.4,-.15,.11]},()=>({G,INFO,TEX}));
export const BONES=['skirt_b','skirt_f'];
export async function loadArcanist(){const[m,tex]=await Promise.all([new GLTFLoader().loadAsync('packs/arcanist/body.glb'),new T.TextureLoader().loadAsync('designs/arcanist_skin.png')]);let g;m.scene.traverse(o=>{if(o.isMesh)g=o.geometry});g.computeVertexNormals();
 const P=g.attributes.position,N=P.count,I=g.index.array,nz=g.attributes.normal;
 const deg=new Uint32Array(N+1);for(let i=0;i<I.length;i++)deg[I[i]+1]+=2;for(let i=0;i<N;i++)deg[i+1]+=deg[i];const adj=new Uint32Array(deg[N]),at=deg.slice();for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const v=I[i+k];adj[at[v]++]=I[i+(k+1)%3];adj[at[v]++]=I[i+(k+2)%3]}
 for(const n of['upperarm_l','lowerarm_l','hand_l']){let lo=9,hi=-9;const[x,y]=J[n];for(let i=0;i<N;i++)if(Math.hypot(P.getX(i)-x,P.getY(i)-y)<.03){const z=P.getZ(i);if(z<lo)lo=z;if(z>hi)hi=z}Z[n]=(lo+hi)/2}Z.clavicle_l=Z.upperarm_l;INFO={Z};
 const B=[],bi=n=>{let i=B.indexOf(n);if(i<0)i=B.push(n)-1;return i},NB=24,tag=new Uint8Array(N);let W=new Float32Array(N*NB); // tag 1 cloth, 2 leg
 for(let i=0;i<N;i++){const x0=P.getX(i),y=P.getY(i),z=P.getZ(i),x=Math.abs(x0),s=x0>=0?'_l':'_r',add=(n,w)=>{if(w>0)W[i*NB+bi(n)]+=w};
  if(y>.7&&x<.17){add('Head',1);continue}
  if(x<.17&&y>.6){const h=ss(.62,.7,y);add('spine_03',.8*(1-h));add('neck_01',.2+.8*h);continue}
  if(y>.2){const arm=ss(.15,.22,x)*ss(.43,.5,y),pad=ss(.6,.64,y)*ss(.46,.4,x)*ss(.13,.17,x),dr=x>.18&&y<.5&&x0>0&&y>.3?.3*ss(.18,.26,x):0,a1=ss(.38,.44,x),a2=ss(.64,.675,x),aw=Math.max(arm*(1-pad),dr);
   if(aw){add('upperarm'+s,aw*(1-a1));add('lowerarm'+s,aw*a1*(1-a2));add('hand'+s,aw*a2)}if(pad){add('upperarm'+s,pad*.5);add('clavicle'+s,pad*.5)}
   const t=1-aw-pad;if(t>0){const u1=ss(.21,.28,y),u2=ss(.29,.35,y),u3=ss(.36,.43,y);add('pelvis',t*(1-u1));add('spine_01',t*u1*(1-u2));add('spine_02',t*u2*(1-u3));add('spine_03',t*u3)}continue}
  /* below the belt: legs inside, cloth around them */
  const ax=y>-.4?mix(.14,.19,ss(.1,-.4,y)):mix(.19,.225,ss(-.4,-.77,y)),az=y>-.3?.19:mix(.19,.1,ss(-.3,-.58,y)),r=Math.hypot(x-ax,z-az),d=ss(.18,-.12,y);
  if(x<.085&&z>.27&&y>-.4){tag[i]=1;add('pelvis',1-d);add('skirt_f',d);continue}
  if(y>-.76&&r>(y>-.5?.155:.115)&&!(y<-.6&&z>az)){tag[i]=1;const b=ss(.24,.02,z),t=(1-b)*.42*ss(.02,.12,x);add('skirt_b',d*b);add('thigh'+s,d*t);add('pelvis',1-d*b-d*t);continue}
  tag[i]=2;const k=ss(-.33,-.46,y),a=ss(-.71,-.79,y);let th=ss(.16,-.02,y)*ss(.01,.07,x);if(y<-.15)th=1;add('pelvis',1-th);add('thigh'+s,th*(1-k));add('calf'+s,th*k*(1-a));add('foot'+s,th*k*a)}
 for(let it=0;it<6;it++){const O=new Float32Array(W.length);for(let i=0;i<N;i++){const a=deg[i],b=deg[i+1],q=.6/(b-a||1);for(let c=0;c<B.length;c++){let v=0;for(let e=a;e<b;e++)v+=W[adj[e]*NB+c];O[i*NB+c]=W[i*NB+c]*.4+v*q}}W=O}
 const si=new Uint16Array(N*4),sw=new Float32Array(N*4);for(let i=0;i<N;i++){const o=[];for(let c=0;c<B.length;c++)if(W[i*NB+c]>.004)o.push([W[i*NB+c],c]);o.sort((a,b)=>b[0]-a[0]);o.length=Math.min(4,o.length);const t=o.reduce((a,b)=>a+b[0],0);o.forEach((q,k)=>{si[i*4+k]=q[1];sw[i*4+k]=q[0]/t})}
 TEX=tex;TEX.colorSpace=T.SRGBColorSpace;TEX.magFilter=TEX.minFilter=T.NearestFilter;TEX.generateMipmaps=false;
 /* what the front and the back picture can see; the rest gets a plain colour */
 const R=240,F=new Float32Array(R*R).fill(-9),K=new Float32Array(R*R).fill(9),ci=(x,y)=>Math.round((y+1)*R/2)*R+Math.round((x+1)*R/2);for(let i=0;i<N;i++){const c=ci(P.getX(i),P.getY(i)),z=P.getZ(i);if(z>F[c])F[c]=z;if(z<K[c])K[c]=z}
 g.computeBoundingBox();const bb=g.boundingBox,[x0,x1,y0,y1]=PIC,uv=new Float32Array(N*2),ov=new Float32Array(N),col=new Float32Array(N*3),cc=new T.Color();
 for(let i=0;i<N;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),n=nz.getZ(i),back=n<-.05,c=ci(x,y),seen=back?z<K[c]+.05:z>F[c]-.05,sd=Math.abs(nz.getX(i))>.75;
  uv[i*2]=(x0+(x-bb.min.x)/(bb.max.x-bb.min.x)*(x1-x0)+(back?1254:0))/2508;uv[i*2+1]=1-(y0+(bb.max.y-y)/(bb.max.y-bb.min.y)*(y1-y0))/1254;let o='';
  if(!seen||sd&&y<.6&&Math.abs(x)<.4){if(y>.72)o=x<-.17?'s':'p';else if(y>.24)o=Math.abs(x)>.18?'':'k';else if(tag[i]===1)o=x<-.24?'t':'v';else if(tag[i]===2)o='k'}
  if(o)ov[i]=1;col.set(cc.setHex(C[o||'k']).toArray(),i*3)}
 const g2=g.clone();g2.translate(0,FY,0).scale(S,S,S);g2.setAttribute('color',new T.BufferAttribute(col,3));g2.setAttribute('uv',new T.BufferAttribute(uv,2));g2.setAttribute('ovr',new T.BufferAttribute(ov,1));g2.setAttribute('skinIndex',new T.BufferAttribute(si,4));g2.setAttribute('skinWeight',new T.BufferAttribute(sw,4));G=g2;INFO.B=B}
const PIC=[27,1222,39,1210];
/* his cloth: it hangs down whatever his hips do, trails when he moves, and makes room for his legs */
export class Cloth{constructor(f){this.f=f;const L=n=>f.sc.getWorldQuaternion(new T.Quaternion()).invert().multiply(f.b[n].getWorldQuaternion(new T.Quaternion()));this.p0=L('pelvis');this.k0=L('skirt_b');this.f0=L('skirt_f');this.a=[0,0]}
 step(dt,wind,snap){const f=this.f,b=f.b,q=new T.Quaternion();f.sc.getWorldQuaternion(q).invert();const PI=q.multiply(b.pelvis.getWorldQuaternion(new T.Quaternion())).multiply(this.p0.clone().invert()).invert(),at=n=>f.sc.worldToLocal(b[n].getWorldPosition(new T.Vector3())),ang=v=>{v.applyQuaternion(PI);return v.y>.1*Math.abs(v.z)?(v.z>0?1.5:-1.5):Math.atan2(v.z,-v.y)};
  const hang=Math.max(-.8,Math.min(.8,ang(new T.Vector3(0,-1,0))));let bk=hang*.75-wind*.3,fr=hang*.6;for(const s of f.ol?['r']:['l','r']){const h=at('thigh_'+s),t=ang(at('calf_'+s).sub(h)),e=ang(at('foot_'+s).sub(h));bk=Math.min(bk,t+.3,e*.8+.32);fr=Math.max(fr,t*.95-.02)}
  bk=Math.max(-1.05,Math.min(.3,bk));fr=Math.max(-.12,Math.min(1.35,fr));const k=snap?1:1-Math.exp(-dt*22);this.a[0]+=(bk-this.a[0])*k;this.a[1]+=(fr-this.a[1])*k;
  const pi=this.p0.clone().invert(),X=new T.Vector3(1,0,0);b.skirt_b.quaternion.copy(pi).multiply(q.setFromAxisAngle(X,-this.a[0])).multiply(this.k0);b.skirt_f.quaternion.copy(pi).multiply(q.setFromAxisAngle(X,-this.a[1])).multiply(this.f0);b.pelvis.updateMatrixWorld(true)}}
