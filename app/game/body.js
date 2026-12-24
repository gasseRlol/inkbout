// A fighter seen from any side: the shared skeleton, drawn in the flat ink colours of his pictures.
import*as T from'three';import{load as loadRig,Fighter}from'./rig.js';import*as MJ from'./moves.js';import*as MP from'./moves-ph.js';import{sets2}from'./sets2.js';import{PALS}from'./look2d.js';import{poses}from'./magic.js';import{ARC,ARCPOSE,PJ,PJPOSE}from'./arc.js';
export const BH=147; // one standing body, world units
const SETS={};export const SCALE={};
const lin=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
const U={};for(const k in PALS){const P=PALS[k],n=7,K=[],R=[];for(let i=0;i<n;i++){const q=P.KEY[Math.min(i,P.KEY.length-1)],r=P.RAMP[Math.min(i,P.RAMP.length-1)];K.push(new T.Vector3(...q));for(const c of r)R.push(new T.Vector3(...lin(c)))}U[k]={uKey:{value:K},uRamp:{value:R},uRed:{value:k==='jugg'?1:0}}}
/* every material of the body ends in one of three flat tones; the alpha says who this is, for the ink lines (scene.js) */
const inked=(m,cls,own)=>{if(m.userData.ink)return;m.userData.ink=1;const old=m.onBeforeCompile;m.onBeforeCompile=(q,r)=>{old&&old.call(m,q,r);Object.assign(q.uniforms,U[cls],own);
  q.fragmentShader='uniform vec3 uKey[7];uniform vec3 uRamp[21];uniform float uRed,uId,uFlash,uSeen;uniform vec3 uTint,uFC;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
  if(uSeen<.99){float d=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.);if(d>.5||uSeen<.3&&mod(floor(gl_FragCoord.x*.5)+floor(gl_FragCoord.y*.5),2.)>.5)discard;}
  vec3 iC=pow(clamp(diffuseColor.rgb,0.,1.),vec3(1./2.2))*255.;int iK=0;float iB=1e9;for(int i=0;i<7;i++){vec3 d=iC-uKey[i];float e=dot(d,d);if(e<iB){iB=e;iK=i;}}
  if(uRed>.5){float mx=max(iC.r,max(iC.g,iC.b)),mn=min(iC.r,min(iC.g,iC.b));if(iC.r>=mx&&mx>95.&&mx-mn>mx*.62&&(iC.g-iC.b)<(mx-mn)*.22)iK=2;if(iC.r>215.&&iC.g<150.&&iC.b<60.)iK=5;}
  float iL=dot(normalize(normal),vec3(.42,.78,.46));int iT=iL<.16?0:iL>.8?2:1;vec3 iO=uRamp[iK*3+iT]*uTint;gl_FragColor=vec4(mix(iO,uFC,uFlash),uId);`)};m.customProgramCacheKey=()=>'ink'+(m.map?1:0)+(m.vertexColors?1:0)+(m.alphaMap?1:0)+(old&&/uCut/.test(old.toString())?'c':'')};
const CAC={arcanist:new Map(),jugg:new Map(),phantom:new Map()};
export async function loadBodies(){await loadRig();SETS.jugg=sets2('jugg',MJ);SETS.phantom=sets2('phantom',MP);SETS.arcanist=sets2('arcanist',MP);for(const k in SETS)poses(SETS[k],k==='arcanist'?ARCPOSE:PJPOSE[k],k==='arcanist'?ARC:PJ[k])}
export const setOf=(cls,k)=>SETS[cls][k];
const V=new T.Vector3();
/* from turn a to turn b, k of the way; k over 1 goes on past b */
const turn=(a,b,k,o)=>{let bx=b.x,by=b.y,bz=b.z,bw=b.w,c=a.x*bx+a.y*by+a.z*bz+a.w*bw;if(c<0){c=-c;bx=-bx;by=-by;bz=-bz;bw=-bw}let p=1-k,q=k;if(c<.9995){const t=Math.acos(c),s=Math.sin(t);p=Math.sin(p*t)/s;q=Math.sin(q*t)/s}return o.set(a.x*p+bx*q,a.y*p+by*q,a.z*p+bz*q,a.w*p+bw*q).normalize()};
/* in a blow the body goes first, then the arm, the forearm, the hand and last the blade */
const LATE=n=>/^hand|^(index|middle|ring|pinky|thumb)/.test(n)?.34:/^lowerarm/.test(n)?.24:/^upperarm/.test(n)?.12:/^(neck|Head)/.test(n)?.1:0,DRAG=.42,LT={};
const STR={arcanist:{},jugg:{},phantom:{}},LQ=new T.Quaternion(),LV=new T.Vector3();
export class Body{
 constructor(cls,id){this.cls=cls;this.holder=new T.Group();this.turn=new T.Group();this.turn.rotation.y=-.42;this.holder.add(this.turn);this.holder.updateMatrixWorld(true);
  this.own={uId:{value:.1+.1*id},uFlash:{value:0},uFC:{value:new T.Vector3(1,1,1)},uSeen:{value:1},uTint:{value:new T.Vector3(1,1,1)}};this.F=new Fighter(cls,this.turn);this.gear='';this.key='';this.idx=-1;this.lift=0;this.dress(0,0,0);
  if(!SCALE[cls]){this.F.frame(SETS[cls].s1_idle.f[0]);this.F.root.updateMatrixWorld(true);const h=this.F.b.Head.getWorldPosition(V).y;SCALE[cls]=BH/(h+.27)}this.k=SCALE[cls];this.pose('s0_idle',0)}
 home(){this.holder.position.set(0,0,0);this.holder.rotation.set(0,0,0);this.holder.scale.setScalar(1);this.holder.updateMatrixWorld(true)}
 paint(){this.holder.traverse(o=>{if(o.isMesh){inked(o.material,this.cls,this.own);o.castShadow=true;o.frustumCulled=false}})}
 dress(w,oa,ol){const g=w+'/'+oa+'/'+ol;if(g===this.gear)return;this.gear=g;this.home();const L=MJ.LOAD[w],a=h=>h==='l'?oa<1:oa<2;this.F.dress(w,{h:L.h.filter(a),g:L.g.filter(a),b:L.b?(ol?['r']:['l','r']):[]});this.F.cut(oa,ol);this.paint();this.key='';this.w=w}
 /* picture i of a set, worked out once in the frame the poses were made in, then kept */
 made(k,i){const S=SETS[this.cls][k],F=this.F,C=CAC[this.cls],id=k+':'+i+':'+this.gear;let B=C.get(id);if(B)return B;this.home();F.cur=null;F.frame(S.f[i]);const o=S.f[i][2]||{};B={r:[F.root.position.clone(),F.root.rotation.clone()],b:[],s:F.swords.map(s=>[s.quaternion.clone(),s.visible]),ng:!o.ng,nb:!o.nb,w:o.wind??.35};for(const n in F.b){const q=F.b[n];B.b.push([n,q.quaternion.clone(),q.position.clone()])}C.set(id,B);return B}
 /* shows picture x of a set: 2.4 is a little less than half of the way from picture 2 to picture 3 (round again from the last to the first in a loop). w: how far he has come from the way he stood when this set began, 0 to 1, a little over 1 to draw further back. Without w it is only looked up, not shown */
 pose(k,x,w,round,id=0){const S=SETS[this.cls][k];if(!S)return false;const N=S.f.length;x=Math.max(0,round?x%N:Math.min(N-1,x));const i=Math.floor(x+1e-6),u=Math.max(0,x-i),i2=round?(i+1)%N:Math.min(N-1,i+1),F=this.F;
  const sk=k+this.gear+id;if(w!=null&&this.sk!==sk){this.sk=sk;this.from=this.now||null;this.now=null}
  if(w==null&&this.key===k&&this.idx===i&&!this.mid)return true;this.key=k;this.idx=i;const A=this.made(k,i),B=u>.02?this.made(k,i2):A,M=this.from,to=w==null||!M||Math.abs(w-1)<.004?null:M;this.mid=B!==A||!!to;const late=d=>Math.max(0,Math.min(1,u*(1+DRAG)-d));F.cur=null;
  const rp=F.root.position.copy(A.r[0]),rr=F.root.rotation.copy(A.r[1]);if(B!==A){rp.lerp(B.r[0],u);/* he turns the way the numbers say, not the short way; round a full turn he goes on */const y=B.r[1].y-A.r[1].y,t=round||Math.abs(y)>3.6?Math.atan2(Math.sin(y),Math.cos(y)):y;rr.set(A.r[1].x+(B.r[1].x-A.r[1].x)*u,A.r[1].y+t*u,A.r[1].z,A.r[1].order)}
  if(to){rp.lerpVectors(to.rp,rp,Math.min(1.05,w));turn(to.rq,F.root.quaternion,w,F.root.quaternion)}
  for(let n=0;n<A.b.length;n++){const[nm,q,p]=A.b[n],o=F.b[nm];if(B!==A){turn(q,B.b[n][1],id?late(LT[nm]??=LATE(nm)):u,o.quaternion);o.position.lerpVectors(p,B.b[n][2],u)}else{o.quaternion.copy(q);o.position.copy(p)}if(to){const h=to.b[n];turn(h[0],o.quaternion,w,o.quaternion);o.position.lerpVectors(h[1],o.position,Math.min(1,w))}}
  F.swords.forEach((s,j)=>{const a=A.s[j],b=B.s[j];if(!a)return;if(b&&B!==A)turn(a[0],b[0],id?late(DRAG):u,s.quaternion);else s.quaternion.copy(a[0]);s.visible=(u<.5||!b?a:b)[1];const h=to&&to.s[j];if(h)turn(h,s.quaternion,w,s.quaternion)});const nr=u<.5?A:B;for(const g of F.gs||[])g.visible=nr.ng;for(const g of F.bt||[])g.visible=nr.nb;
  if(w!=null){const H=this.now||(this.now={rp:new T.Vector3(),rq:new T.Quaternion(),b:A.b.map(()=>[new T.Quaternion(),new T.Vector3()]),s:[]});H.rp.copy(rp);H.rq.copy(F.root.quaternion);A.b.forEach(([nm],n)=>{H.b[n][0].copy(F.b[nm].quaternion);H.b[n][1].copy(F.b[nm].position)});H.s=F.swords.map(s=>s.quaternion.clone())}
  this.wind=nr.w;this.off=/_(c_|g_)?(idle)$/.test(k)?.75:/_(c_|g_)?(run|back|crouch|air|land)$/.test(k)?.42:0;return true}
 /* the two pictures of a run where the left and the right leg reach furthest forward: [[left, right], how many] */
 stride(k){const M=STR[this.cls],o=M[k];if(o)return o;const N=SETS[this.cls][k].f.length,q=[0,0],best=[-1e9,-1e9];for(let i=0;i<N;i++){this.pose(k,i);this.home();const d=this.at('foot_l').z-this.at('foot_r').z;if(d>best[0]){best[0]=d;q[0]=i}if(-d>best[1]){best[1]=-d;q[1]=i}}this.key='';return M[k]=[q,N]}
 place(x,y,z,yaw,dt=1/60,snap,lean,ang){const H=this.holder;H.position.set(x,y,z);H.rotation.set(0,yaw+this.off,0);if(lean){/* his head leans away from the wall, his feet go to it */H.quaternion.premultiply(LQ.setFromAxisAngle(LV.set(lean[1],0,-lean[0]),ang));H.position.x-=lean[0]*ang*34;H.position.z-=lean[1]*ang*34}H.scale.setScalar(this.k);H.updateMatrixWorld(true);this.F.flow(dt,this.wind,snap)}
 /* leans from the feet towards (x, z), back if a is negative; drawn back he also sinks a little */
 tip(x,z,a){const H=this.holder;H.quaternion.premultiply(LQ.setFromAxisAngle(LV.set(z,0,-x),a));H.position.x+=x*a*42;H.position.z+=z*a*42;H.position.y-=Math.max(0,-a)*16;H.updateMatrixWorld(true)}
 /* one whole turn forwards round his middle */
 spin(d,a){const H=this.holder;LQ.setFromAxisAngle(LV.set(d[1],0,-d[0]),a);H.quaternion.premultiply(LQ);const c=LV.set(0,BH*.52,0).applyQuaternion(LQ);H.position.x-=c.x;H.position.y+=BH*.52-c.y;H.position.z-=c.z;H.updateMatrixWorld(true)}
 /* turns a row of bones to point at to, k from 0 to 1 */
 reach(L,to,k){const B=this.F.b,p=new T.Vector3(),q=new T.Vector3(),w=new T.Quaternion(),e=new T.Quaternion();to=new T.Vector3(...to).normalize();for(const[a,c]of L){const A=B[a];if(!A||!B[c])continue;A.getWorldPosition(p);B[c].getWorldPosition(q);q.sub(p).normalize();e.setFromUnitVectors(q,to);w.identity().slerp(e,k);A.getWorldQuaternion(e);w.multiply(e);A.parent.getWorldQuaternion(e);A.quaternion.copy(e.invert().multiply(w));A.updateMatrixWorld(true)}}
 /* flat as a table on one leg: the other leg straight out to d, the weapon arm straight out the other way */
 tee(d,k){this.spin([-d[0],-d[1]],1.12*k);this.reach([['thigh_l','calf_l'],['calf_l','foot_l']],[-d[0]*.08,-1,-d[1]*.08],k);this.reach([['thigh_r','calf_r'],['calf_r','foot_r']],[d[0],.12,d[1]],k);this.reach([['upperarm_r','lowerarm_r'],['lowerarm_r','hand_r']],[-d[0],.12,-d[1]],k);this.reach([['upperarm_l','lowerarm_l'],['lowerarm_l','hand_l']],[d[0],.35,d[1]],k);this.key=''}
 at(bone,v=new T.Vector3()){return this.F.b[bone].getWorldPosition(v)}
 free(){this.F.free();this.holder.removeFromParent()}}
