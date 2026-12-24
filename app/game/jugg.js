// Juggernaut's own body: fits the shared skeleton inside his model, ties every point to its bones, colours it from his picture.
import * as T from 'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const S=1.12,FY=.8055;                       // model size -> game metres, feet on the ground
/* joints read off his front view, model units, left side (x+). z comes from the body itself */
const J={pelvis:[0,.09],spine_01:[0,.17],spine_02:[0,.27],spine_03:[0,.37],neck_01:[0,.54],Head:[0,.6],clavicle_l:[.03,.5],upperarm_l:[.255,.505],lowerarm_l:[.525,.475],hand_l:[.765,.47],thigh_l:[.165,.06],calf_l:[.205,-.33],foot_l:[.22,-.69],ball_l:[.22,-.78]};
const AIM={upperarm_l:'lowerarm_l',lowerarm_l:'hand_l',thigh_l:'calf_l',calf_l:'foot_l'};
export const PAL={k:0x2f2b35,g:0xd9a04a,r:0xa3262c,b:0xece0cc,n:0x6b4030};
let G,INFO,TEX;
export async function loadJugg(){const[m,im]=await Promise.all([new GLTFLoader().loadAsync('packs/jugg/body.glb'),new T.ImageLoader().loadAsync('designs/jugg_nocape.png')]);let g;m.scene.traverse(o=>{if(o.isMesh)g=o.geometry});g.computeVertexNormals();G=g;
 const P=g.attributes.position,N=P.count,I=g.index.array;
 /* neighbours */const deg=new Uint32Array(N+1);for(let i=0;i<I.length;i++)deg[I[i]+1]+=2;for(let i=0;i<N;i++)deg[i+1]+=deg[i];const adj=new Uint32Array(deg[N]),at=deg.slice();for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const v=I[i+k];adj[at[v]++]=I[i+(k+1)%3];adj[at[v]++]=I[i+(k+2)%3]}
 /* z of each joint = middle of the body there */const Z={};for(const n in J){let lo=9,hi=-9;const[x,y]=J[n];for(let i=0;i<N;i++)if(Math.hypot(P.getX(i)-x,P.getY(i)-y)<.03){const z=P.getZ(i);if(z<lo)lo=z;if(z>hi)hi=z}Z[n]=(lo+hi)/2}
 const by=Z.spine_02;for(const n of['pelvis','spine_01','spine_02','spine_03'])Z[n]=by;Z.clavicle_l=Z.upperarm_l+.05;Z.ball_l=Z.foot_l+.13;Z.calf_l=Z.thigh_l*.5+Z.calf_l*.5;
 INFO={Z,lo:g.boundingBox};
 /* front depth map */const C=260,D=new Float32Array(C*C).fill(-9),ci=(x,y)=>Math.round((y+1)*C/2)*C+Math.round((x+1)*C/2);for(let i=0;i<N;i++){const c=ci(P.getX(i),P.getY(i));D[c]=Math.max(D[c],P.getZ(i))}
 const nz=g.attributes.normal;
 /* weights */const B=[],bi=n=>{let i=B.indexOf(n);if(i<0)i=B.push(n)-1;return i};const NB=32;let W=new Float32Array(N*NB);const tag=new Uint8Array(N); // tag 1 head 2 scarf 3 tabard
 for(let i=0;i<N;i++){const x0=P.getX(i),y=P.getY(i),z=P.getZ(i),x=Math.abs(x0),s=x0>=0?'_l':'_r',add=(n,w)=>{if(w>0)W[i*NB+bi(n)]+=w};
  if(y>.1){const arm=ss(.21,.3,x)*ss(.3,.38,y);
   if(y>.52&&Math.hypot(x0,z-Z.Head)<.1&&!(y<.58&&z>Z.Head+.085)){tag[i]=1;add('Head',1);continue}
   if(x<.17&&y>.42){tag[i]=2;add('spine_03',.8);add('neck_01',.2);continue}
   const ay=.505-(x-.255)*.13,pad=ss(.1,.13,Math.hypot(y-ay,z-Z.upperarm_l))*ss(.52,.46,x)*ss(.15,.18,x)*ss(.4,.46,y);
   const a1=ss(.485,.565,x),a2=ss(.745,.785,x),f1=ss(.835,.86,x),f2=ss(.885,.9,x),th=y<.437&&x>.79?1:0,aw=arm*(1-pad);
   if(aw){add('upperarm'+s,aw*(1-a1));add('lowerarm'+s,aw*a1*(1-a2));const h=aw*a2;if(th)add('thumb_02'+s,h);else{add('hand'+s,h*(1-f1));add('middle_01'+s,h*f1*(1-f2));add('middle_02'+s,h*f1*f2)}}
   if(pad){add('upperarm'+s,pad*.45);add('clavicle'+s,pad*.55)}
   const t=1-aw-pad;if(t>0){const u1=ss(.13,.21,y),u2=ss(.21,.3,y),u3=ss(.29,.38,y);add('pelvis',t*(1-u1));add('spine_01',t*u1*(1-u2));add('spine_02',t*u2*(1-u3));add('spine_03',t*u3)}
  }else{if(x<.075&&z>Z.pelvis+.1&&y>-.45){tag[i]=3;add('pelvis',1);continue}
   const mid=ss(.015,.09,x),k=ss(-.27,-.37,y),a=ss(-.65,-.72,y),top=ss(.09,-.08,y),r=Math.hypot(x-.18,z-Z.thigh_l),plate=ss(.1,.14,r)*ss(-.3,-.22,y);let th=top*mid*(1-.45*plate);if(y<-.3)th=1;add('pelvis',1-th);add('thigh'+s,th*(1-k));add('calf'+s,th*k*(1-a));add('foot'+s,th*k*a)}}
 for(let it=0;it<7;it++){const O=new Float32Array(W.length);for(let i=0;i<N;i++){const a=deg[i],b=deg[i+1],q=.6/(b-a);for(let c=0;c<B.length;c++){let v=0;for(let e=a;e<b;e++)v+=W[adj[e]*NB+c];O[i*NB+c]=W[i*NB+c]*.4+v*q}}W=O}
 const si=new Uint16Array(N*4),sw=new Float32Array(N*4);for(let i=0;i<N;i++){const o=[];for(let c=0;c<B.length;c++)if(W[i*NB+c]>.004)o.push([W[i*NB+c],c]);o.sort((a,b)=>b[0]-a[0]);o.length=Math.min(4,o.length);const t=o.reduce((a,b)=>a+b[0],0);o.forEach((q,k)=>{si[i*4+k]=q[1];sw[i*4+k]=q[0]/t})}
 /* colours */const w=im.width,h=im.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0);const A=cx.getImageData(0,0,w,h).data;
 const lab=(q)=>{const r=A[q],g=A[q+1],b=A[q+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;if(A[q+3]<99||(mx-mn<14&&mx>170))return 0;if(mx>150&&sat<.35)return 98;if(sat>.45&&mx>72){const hue=(g-b)/(mx-mn);if(r===mx&&hue<.22)return 114;if(mx>135)return 103;return hue>.28?110:114}return 107};
 let x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(lab((y*w+x)*4)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 g.computeBoundingBox();const bb=g.boundingBox,px=x=>x0+(x-bb.min.x)/(bb.max.x-bb.min.x)*(x1-x0),py=y=>y0+(bb.max.y-y)/(bb.max.y-bb.min.y)*(y1-y0);INFO.pic=[x0,x1,y0,y1];
 /* his picture in clean flat colours: outlines and specks voted away, one lighter tone kept, colours spread past his edge */
 let M=new Uint8Array(w*h);for(let i=0;i<M.length;i++)M[i]=lab(i*4);const KS=[107,103,114,98,110];for(let it=0;it<2;it++){const O=M.slice();for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){const i=y*w+x;if(!M[i])continue;const c={};for(let v=-3;v<=3;v+=1)for(let u=-3;u<=3;u+=1){const q=M[i+v*w+u];if(q)c[q]=(c[q]||0)+(q===107?.85:1)}let bst=0;for(const k of KS)if((c[k]||0)>bst){bst=c[k];O[i]=k}}M=O}
 const sum={},num={};for(let i=0;i<M.length;i++)if(M[i]){sum[M[i]]=(sum[M[i]]||0)+A[i*4]+A[i*4+1]+A[i*4+2];num[M[i]]=(num[M[i]]||0)+1}
 const Li=new Uint8Array(M.length);for(let i=0;i<M.length;i++){const k=M[i];if(k){const r=(A[i*4]+A[i*4+1]+A[i*4+2])/(sum[k]/num[k]);Li[i]=r>1.22?2:r<.72&&k!==107?0:1}}
 let fr=[];for(let i=0;i<M.length;i++)if(M[i])fr.push(i);for(let it=0;it<40;it++){const nx=[];for(const i of fr)for(const d of[1,-1,w,-w]){const j=i+d;if(j>=0&&j<M.length&&!M[j]){M[j]=M[i];Li[j]=1;nx.push(j)}}fr=nx}
 const id=cx.createImageData(w,h);for(let i=0;i<M.length;i++){const k=PAL[String.fromCharCode(M[i]||107)],m=[.74,1,1.24][Li[i]];id.data[i*4]=Math.min(255,(k>>16)*m);id.data[i*4+1]=Math.min(255,(k>>8&255)*m);id.data[i*4+2]=Math.min(255,(k&255)*m);id.data[i*4+3]=255}cx.putImageData(id,0,0);
 TEX=new T.CanvasTexture(cv);TEX.colorSpace=T.SRGBColorSpace;TEX.magFilter=T.NearestFilter;INFO.cv=cv;
 const uv=new Float32Array(N*2),ov=new Float32Array(N),col=new Float32Array(N*3),cc=new T.Color();for(let i=0;i<N;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),X=px(x),Y=py(y);uv[i*2]=X/w;uv[i*2+1]=1-Y/h;const front=nz.getZ(i)>.0&&z>D[ci(x,y)]-.06,t=tag[i],l=M[Math.min(h-1,Math.round(Y))*w+Math.min(w-1,Math.round(X))];let o='';if(t===1&&(nz.getZ(i)<.08||Math.abs(x)>.07)&&l===98)o='k';else 
  if(t===3){if(nz.getZ(i)<-.2)o='r'}else if(!front){if(t===1)o='k';else if(t===2)o=y>.47?'r':'k';else if(Math.abs(x)<.19&&y>.13)o='k';else if(y<.1&&y>-.5&&(Math.abs(x)<.1||l===114))o='k'}
  else if(t===2&&z<Z.Head+.05)o='r';
  if(o){ov[i]=1}col.set(cc.setHex(PAL[o||'k']).toArray(),i*3)}
 const g2=g.clone();g2.translate(0,FY,0).scale(S,S,S);g2.setAttribute('color',new T.BufferAttribute(col,3));g2.setAttribute('uv',new T.BufferAttribute(uv,2));g2.setAttribute('ovr',new T.BufferAttribute(ov,1));g2.setAttribute('skinIndex',new T.BufferAttribute(si,4));g2.setAttribute('skinWeight',new T.BufferAttribute(sw,4));G=g2;INFO.B=B}
/* the same fitting for every class: joints J, size S, feet FY, and what its loader made */
export const fit=makeFit({J,S,FY,cut:[.45,.33,-.2,.13]},()=>({G,INFO,TEX}));
export function makeFit({J,S,FY,cut},get){let CL;const clips=(C,k)=>CL||(CL=Object.fromEntries(Object.entries(C).map(([n,c])=>{const d=c.clone();d.tracks=d.tracks.filter(t=>/quaternion$|^(root|pelvis)\.position$/.test(t.name));for(const t of d.tracks)if(t.name==='pelvis.position')t.values=t.values.map(v=>v*k);return[n,d]})));
/* root: a fresh copy of the shared skeleton in its rest pose */
return function(root,b,C,mat){const{G,INFO,TEX}=get();root.updateMatrixWorld(true);const drop=[];root.traverse(o=>{if(o.isSkinnedMesh)drop.push(o)});for(const o of drop)o.removeFromParent();
 const P0={},Q0={},V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),tgt={};for(const n in b){P0[n]=b[n].getWorldPosition(V());Q0[n]=b[n].getWorldQuaternion(Q())}
 for(const n in J){const z=INFO.Z[n],[x,y]=J[n];tgt[n]=V().set(x*S,(y+FY)*S,z*S);if(n.endsWith('_l'))tgt[n.slice(0,-1)+'r']=V().set(-x*S,(y+FY)*S,z*S)}
 const D={},one=V().set(1,1,1),hip=tgt.pelvis.y/P0.pelvis.y;
 const go=(o,pd)=>{if(o.isBone){const n=o.name,pr=o.parent;let d=pd;const l=n.slice(-2),a=AIM[n.replace(/_r$/,'_l')];if(a&&tgt[n]){const c=a.slice(0,-2)+l;d=Q().setFromUnitVectors(P0[c].clone().sub(P0[n]).normalize(),tgt[c].clone().sub(tgt[n]).normalize())}else if(/^(foot|clavicle)/.test(n))d=Q();
   const w=tgt[n]||(n==='root'?P0[n]:P0[n].clone().sub(P0[pr.name]).multiplyScalar(.9).applyQuaternion(pd).add(pr.getWorldPosition(V())));const q=d.clone().multiply(Q0[n]);
   new T.Matrix4().copy(pr.matrixWorld).invert().multiply(new T.Matrix4().compose(w,q,b[n].getWorldScale(V()))).decompose(o.position,o.quaternion,V());o.updateMatrixWorld(true);for(const c of o.children)go(c,d)}else for(const c of o.children)go(c,pd)};go(root,Q());
 /* both arms and the left leg can come off (rig.js cut). cutv: how far past each cut a point is; below 0 it stays. Inside he is red */const thr=cut[0]*S,cy=(cut[2]+FY)*S,U={uCut:{value:new T.Vector3()},uSolo:{value:0}};
 if(!G.getAttribute('cutv')){const P=G.attributes.position,a=new Float32Array(P.count*3),I=G.attributes.skinIndex,K=G.attributes.skinWeight,Lg=INFO.B.map(n=>/^(thigh|calf|foot|ball)_l$/.test(n));for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=.012*Math.sin(y*90)*Math.cos(z*70),up=y>(cut[1]+FY)*S;a[i*3]=x>0&&up?x+r-thr:-9;a[i*3+1]=x<0&&up?-x+r-thr:-9;
   let w=0;for(let k=0;k<4;k++)if(Lg[I.array[i*4+k]])w+=K.array[i*4+k];a[i*3+2]=w>.5?cy-y+.012*Math.sin(x*90)*Math.cos(z*70):-9}G.setAttribute('cutv',new T.BufferAttribute(a,3))}
 mat.map=TEX;mat.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader='attribute float ovr;attribute vec3 cutv;varying float vO;varying vec3 vC;\n'+q.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvO=ovr;vC=cutv;');q.fragmentShader='varying float vO;varying vec3 vC;uniform vec3 uCut;uniform int uSolo;\nbool inner(float v){return v>-2.&&(!gl_FrontFacing&&abs(v)<.3||abs(v)<.06);}\n'+q.fragmentShader.replace('#include <color_fragment>','if(uSolo>0){if((uSolo==1?vC.x:uSolo==2?vC.y:vC.z)<0.)discard;}else if(uCut.x>.5&&vC.x>0.||uCut.y>.5&&vC.y>0.||uCut.z>.5&&vC.z>0.)discard;if(vO>.5)diffuseColor.rgb=vColor.rgb;if((uCut.x>.5||uSolo==1)&&inner(vC.x)||(uCut.y>.5||uSolo==2)&&inner(vC.y)||(uCut.z>.5||uSolo==3)&&inner(vC.z))diffuseColor.rgb=vec3(.62,.012,.03);')};const m=new T.SkinnedMesh(G,mat);m.frustumCulled=false;root.add(m);m.updateMatrixWorld(true);const L=INFO.B.map(n=>b[n]);m.bind(new T.Skeleton(L),m.matrixWorld);return{mesh:m,clips:clips(C,hip),INFO,U,thr,armX:J.upperarm_l[0]*S,legAt:[(J.calf_l[0]-J.thigh_l[0])*(J.thigh_l[1]-cut[2])/(J.thigh_l[1]-J.calf_l[1])*S,(cut[2]-J.thigh_l[1])*S,cut[3]],legZ:(INFO.Z.calf_l-INFO.Z.thigh_l)*S*.5}}}
