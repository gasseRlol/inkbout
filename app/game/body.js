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
const STR={arcanist:{},jugg:{},phantom:{}},LQ=new T.Quaternion(),LV=new T.Vector3();
export class Body{
 constructor(cls,id){this.cls=cls;this.holder=new T.Group();this.turn=new T.Group();this.turn.rotation.y=-.42;this.holder.add(this.turn);this.holder.updateMatrixWorld(true);
  this.own={uId:{value:.1+.1*id},uFlash:{value:0},uFC:{value:new T.Vector3(1,1,1)},uSeen:{value:1},uTint:{value:new T.Vector3(1,1,1)}};this.F=new Fighter(cls,this.turn);this.gear='';this.key='';this.idx=-1;this.lift=0;this.dress(0,0,0);
  if(!SCALE[cls]){this.F.frame(SETS[cls].s1_idle.f[0]);this.F.root.updateMatrixWorld(true);const h=this.F.b.Head.getWorldPosition(V).y;SCALE[cls]=BH/(h+.27)}this.k=SCALE[cls];this.pose('s0_idle',0)}
 home(){this.holder.position.set(0,0,0);this.holder.rotation.set(0,0,0);this.holder.scale.setScalar(1);this.holder.updateMatrixWorld(true)}
 paint(){this.holder.traverse(o=>{if(o.isMesh){inked(o.material,this.cls,this.own);o.castShadow=true;o.frustumCulled=false}})}
 dress(w,oa,ol){const g=w+'/'+oa+'/'+ol;if(g===this.gear)return;this.gear=g;this.home();const L=MJ.LOAD[w],a=h=>h==='l'?oa<1:oa<2;this.F.dress(w,{h:L.h.filter(a),g:L.g.filter(a),b:L.b?(ol?['r']:['l','r']):[]});this.F.cut(oa,ol);this.paint();this.key='';this.w=w}
 /* picture i of a set. Worked out once in the frame the poses were made in, then played back from memory */
 pose(k,i){const S=SETS[this.cls][k];if(!S)return false;i=Math.max(0,Math.min(S.f.length-1,i|0));if(this.key===k&&this.idx===i)return true;this.key=k;this.idx=i;const F=this.F,C=CAC[this.cls],id=k+':'+i+':'+this.gear;let B=C.get(id);
  if(!B){this.home();F.cur=null;F.frame(S.f[i]);const o=S.f[i][2]||{};B={r:[F.root.position.clone(),F.root.rotation.clone()],b:[],s:F.swords.map(s=>[s.quaternion.clone(),s.visible]),ng:!o.ng,nb:!o.nb,w:o.wind??.35};for(const n in F.b){const q=F.b[n];B.b.push([n,q.quaternion.clone(),q.position.clone()])}C.set(id,B)}
  else{F.cur=null;F.root.position.copy(B.r[0]);F.root.rotation.copy(B.r[1]);for(const[n,q,p]of B.b){F.b[n].quaternion.copy(q);F.b[n].position.copy(p)}F.swords.forEach((s,j)=>{const q=B.s[j];if(q){s.quaternion.copy(q[0]);s.visible=q[1]}});for(const g of F.gs||[])g.visible=B.ng;for(const g of F.bt||[])g.visible=B.nb}
  this.wind=B.w;this.off=/_(c_|g_)?(idle)$/.test(k)?.75:/_(c_|g_)?(run|back|crouch|air|land)$/.test(k)?.42:0;return true}
 /* the two pictures of a run where the left and the right leg reach furthest forward: [[left, right], how many] */
 stride(k){const M=STR[this.cls],o=M[k];if(o)return o;const N=SETS[this.cls][k].f.length,q=[0,0],best=[-1e9,-1e9];for(let i=0;i<N;i++){this.pose(k,i);this.home();const d=this.at('foot_l').z-this.at('foot_r').z;if(d>best[0]){best[0]=d;q[0]=i}if(-d>best[1]){best[1]=-d;q[1]=i}}this.key='';return M[k]=[q,N]}
 place(x,y,z,yaw,dt=1/60,snap,lean,ang){const H=this.holder;H.position.set(x,y,z);H.rotation.set(0,yaw+this.off,0);if(lean){/* his head leans away from the wall, his feet go to it */H.quaternion.premultiply(LQ.setFromAxisAngle(LV.set(lean[1],0,-lean[0]),ang));H.position.x-=lean[0]*ang*34;H.position.z-=lean[1]*ang*34}H.scale.setScalar(this.k);H.updateMatrixWorld(true);this.F.flow(dt,this.wind,snap)}
 /* one whole turn forwards round his middle */
 spin(d,a){const H=this.holder;LQ.setFromAxisAngle(LV.set(d[1],0,-d[0]),a);H.quaternion.premultiply(LQ);const c=LV.set(0,BH*.52,0).applyQuaternion(LQ);H.position.x-=c.x;H.position.y+=BH*.52-c.y;H.position.z-=c.z;H.updateMatrixWorld(true)}
 /* turns a row of bones to point at to, k from 0 to 1 */
 reach(L,to,k){const B=this.F.b,p=new T.Vector3(),q=new T.Vector3(),w=new T.Quaternion(),e=new T.Quaternion();to=new T.Vector3(...to).normalize();for(const[a,c]of L){const A=B[a];if(!A||!B[c])continue;A.getWorldPosition(p);B[c].getWorldPosition(q);q.sub(p).normalize();e.setFromUnitVectors(q,to);w.identity().slerp(e,k);A.getWorldQuaternion(e);w.multiply(e);A.parent.getWorldQuaternion(e);A.quaternion.copy(e.invert().multiply(w));A.updateMatrixWorld(true)}}
 /* flat as a table on one leg: the other leg straight out to d, the weapon arm straight out the other way */
 tee(d,k){this.spin([-d[0],-d[1]],1.12*k);this.reach([['thigh_l','calf_l'],['calf_l','foot_l']],[-d[0]*.08,-1,-d[1]*.08],k);this.reach([['thigh_r','calf_r'],['calf_r','foot_r']],[d[0],.12,d[1]],k);this.reach([['upperarm_r','lowerarm_r'],['lowerarm_r','hand_r']],[-d[0],.12,-d[1]],k);this.reach([['upperarm_l','lowerarm_l'],['lowerarm_l','hand_l']],[d[0],.35,d[1]],k);this.key=''}
 at(bone,v=new T.Vector3()){return this.F.b[bone].getWorldPosition(v)}
 free(){this.F.free();this.holder.removeFromParent()}}
