// Phantom's own body: the shared bones inside his model, coloured from his front and back pictures.
import*as T from'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';import{makeFit}from'./jugg.js';
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const S=.948,FY=.951;                        // as tall as Juggernaut
/* joints read off his front view, model units, left side (x+) */
const J={pelvis:[0,.2],spine_01:[0,.28],spine_02:[0,.355],spine_03:[0,.45],neck_01:[0,.63],Head:[0,.69],clavicle_l:[.03,.58],upperarm_l:[.2,.545],lowerarm_l:[.415,.53],hand_l:[.675,.525],thigh_l:[.105,.18],calf_l:[.18,-.21],foot_l:[.245,-.76],ball_l:[.27,-.9]};
/* k black, p purple, s grey plate, v scarf, l light */
export const PAL={k:0x2a2630,p:0x7d38c6,s:0x7d7686,v:0x5a1870,l:0xe452ff};
let G,INFO,TEX;export const fit=makeFit({J,S,FY,cut:[.335,.4,-.06,.095]},()=>({G,INFO,TEX}));
export async function loadPhantom(){const[m,im]=await Promise.all([new GLTFLoader().loadAsync('packs/phantom/body.glb'),new T.ImageLoader().loadAsync('designs/phantom_skin.png')]);let g;m.scene.traverse(o=>{if(o.isMesh)g=o.geometry});
 const P=g.attributes.position,N=P.count,I=g.index.array;
 /* the model's helmet runs far out behind him; his picture does not */
 for(let i=0;i<N;i++){const h=ss(.655,.7,P.getY(i));if(h){const z=P.getZ(i),d=z-.12;P.setZ(i,z+h*((d<0?.12-.2*Math.tanh(-d/.2):.12+d*.62)-z))}}
 g.computeVertexNormals();const nz=g.attributes.normal;
 const deg=new Uint32Array(N+1);for(let i=0;i<I.length;i++)deg[I[i]+1]+=2;for(let i=0;i<N;i++)deg[i+1]+=deg[i];const adj=new Uint32Array(deg[N]),at=deg.slice();for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const v=I[i+k];adj[at[v]++]=I[i+(k+1)%3];adj[at[v]++]=I[i+(k+2)%3]}
 const Z={};for(const n in J){let lo=9,hi=-9;const[x,y]=J[n];for(let i=0;i<N;i++)if(Math.hypot(P.getX(i)-x,P.getY(i)-y)<.035){const z=P.getZ(i);if(z<lo)lo=z;if(z>hi)hi=z}Z[n]=(lo+hi)/2}
 const by=Z.spine_02;for(const n of['pelvis','spine_01','spine_02'])Z[n]=by;Z.spine_03=by*.6+Z.neck_01*.4;Z.clavicle_l=Z.upperarm_l+.04;Z.foot_l=.07;Z.ball_l=.2;Z.Head=Z.neck_01;INFO={Z};
 const B=[],bi=n=>{let i=B.indexOf(n);if(i<0)i=B.push(n)-1;return i},NB=24;let W=new Float32Array(N*NB);
 for(let i=0;i<N;i++){const x0=P.getX(i),y=P.getY(i),z=P.getZ(i),x=Math.abs(x0),s=x0>=0?'_l':'_r',add=(n,w)=>{if(w>0)W[i*NB+bi(n)]+=w};
  if(y>.668&&x<.22){add('Head',1);continue}
  if(x<.15&&y>.585){add('spine_03',.75);add('neck_01',.25);continue}
  if(y>.24){const arm=ss(.15,.215,x)*ss(.4,.45,y),pad=ss(.565,.6,y)*ss(.36,.33,x)*ss(.13,.16,x),a1=ss(.385,.445,x),a2=ss(.665,.695,x),aw=arm*(1-pad);
   if(aw){add('upperarm'+s,aw*(1-a1));add('lowerarm'+s,aw*a1*(1-a2));add('hand'+s,aw*a2)}if(pad){add('upperarm'+s,pad*.5);add('clavicle'+s,pad*.5)}
   const t=1-aw-pad;if(t>0){const u1=ss(.24,.31,y),u2=ss(.31,.375,y),u3=ss(.38,.45,y);add('pelvis',t*(1-u1));add('spine_01',t*u1*(1-u2));add('spine_02',t*u2*(1-u3));add('spine_03',t*u3)}}
  else{const k=ss(-.14,-.27,y),a=ss(-.69,-.78,y);let th=ss(.24,.1,y)*ss(.015,.07,x);if(y<0)th=1;add('pelvis',1-th);add('thigh'+s,th*(1-k));add('calf'+s,th*k*(1-a));add('foot'+s,th*k*a)}}
 for(let it=0;it<5;it++){const O=new Float32Array(W.length);for(let i=0;i<N;i++){const a=deg[i],b=deg[i+1],q=.6/(b-a||1);for(let c=0;c<B.length;c++){let v=0;for(let e=a;e<b;e++)v+=W[adj[e]*NB+c];O[i*NB+c]=W[i*NB+c]*.4+v*q}}W=O}
 const si=new Uint16Array(N*4),sw=new Float32Array(N*4);for(let i=0;i<N;i++){const o=[];for(let c=0;c<B.length;c++)if(W[i*NB+c]>.004)o.push([W[i*NB+c],c]);o.sort((a,b)=>b[0]-a[0]);o.length=Math.min(4,o.length);const t=o.reduce((a,b)=>a+b[0],0);o.forEach((q,k)=>{si[i*4+k]=q[1];sw[i*4+k]=q[0]/t})}
 /* his picture in flat colours: outlines voted away, colours spread past his edge */
 const w=im.width,h=im.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0);const A=cx.getImageData(0,0,w,h).data,KS=[1,2,3,5],HX=[0,PAL.k,PAL.p,PAL.s,PAL.v,PAL.l];
 let M=new Uint8Array(w*h);for(let i=0;i<M.length;i++){const q=i*4,r=A[q],e=A[q+1],b=A[q+2];if(A[q+3]<99)continue;const mx=Math.max(r,e,b),mn=Math.min(r,e,b),sat=(mx-mn)/(mx||1);M[i]=mx>205&&sat>.35&&r>175?5:sat>.42&&mx>78?2:mx>98?3:1}
 for(let it=0;it<2;it++){const O=M.slice();for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){const i=y*w+x;if(!M[i])continue;const c=[0,0,0,0,0,0];for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)c[M[i+v*w+u]]++;c[1]*=.72;c[5]*=.95;let b=0;for(const k of KS)if(c[k]>b){b=c[k];O[i]=k}}M=O}
 let fr=[];for(let i=0;i<M.length;i++)if(M[i])fr.push(i);for(let it=0;it<25;it++){const nx=[];for(const i of fr)for(const d of[1,-1,w,-w]){const j=i+d;if(j>=0&&j<M.length&&!M[j]){M[j]=M[i];nx.push(j)}}fr=nx}
 const id=cx.createImageData(w,h);for(let i=0;i<M.length;i++){const k=HX[M[i]||1];id.data.set([k>>16,k>>8&255,k&255,255],i*4)}cx.putImageData(id,0,0);
 TEX=new T.CanvasTexture(cv);TEX.colorSpace=T.SRGBColorSpace;TEX.magFilter=TEX.minFilter=T.NearestFilter;TEX.generateMipmaps=false;
 g.computeBoundingBox();const bb=g.boundingBox,uv=new Float32Array(N*2),ov=new Float32Array(N),col=new Float32Array(N*3),cc=new T.Color();
 for(let i=0;i<N;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ax=Math.abs(x),n=nz.getZ(i),q=(x-bb.min.x)/(bb.max.x-bb.min.x);const back=n<-.12;
  uv[i*2]=(back?670+(1-q)*610:20+q*610)/w;uv[i*2+1]=1-(20+(bb.max.y-y)/(bb.max.y-bb.min.y)*664)/h;let o='';
  /* the sides, which no picture shows */const sd=Math.abs(nz.getX(i))>.6;
  if(y>.67){const f=n>.35;if(ax>.115&&y>.73&&y<.92)o=ax>.165&&sd&&Math.hypot(y-.825,z-.09)<.048?'l':'p';else if(f&&ax<.045&&y>.72&&y<.89)o='l';else if(f&&ax<.115&&y<.9)o='k';else if(nz.getY(i)>.6&&y>.85)o='p';else if(!f)o='k'}
  else if(ax<.16&&y>.592&&(ax<.13||y<.64))o='v';
  else if(y>.24){if(ax>.15&&ax<.34&&y>.555)o='p';else if(ax>.5&&ax<.65)o=Math.abs(nz.getY(i))>.45||n<-.4||n>.7&&y>.5?'p':'k';else if(ax>.34&&ax<=.5)o='k'}
  else if(sd||Math.abs(n)<.35){const out=nz.getX(i)*x>0;if(y>-.02&&ax>.14&&out)o=y<.055?'l':'p';else if(y<-.29&&y>-.5)o='p';else if(y<-.6&&y>-.7)o='p';else if(y<-.72&&y>-.8&&Math.abs(z-.07)<.04&&sd)o='l';else if(y<-.8&&z>.12)o='p';else o='k'}
  if(o)ov[i]=1;col.set(cc.setHex(PAL[o||'k']).toArray(),i*3)}
 const g2=g.clone();g2.translate(0,FY,0).scale(S,S,S);g2.setAttribute('color',new T.BufferAttribute(col,3));g2.setAttribute('uv',new T.BufferAttribute(uv,2));g2.setAttribute('ovr',new T.BufferAttribute(ov,1));g2.setAttribute('skinIndex',new T.BufferAttribute(si,4));g2.setAttribute('skinWeight',new T.BufferAttribute(sw,4));G=g2;INFO.B=B}
