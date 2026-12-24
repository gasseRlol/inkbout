// Pictures for the Boots (weapon 9), for parry / stagger / zip / hang, and for bodies with limbs missing. See SWARM.md.
// Only data in here: the frames are drawn by rig.js. The limb-missing sets are made from whatever is in O, so a new attack gets them by itself.
import{MOVES as MJ}from'./kit-jugg.js';import{MOVES as MP}from'./kit-phantom.js';import{states,carry,ANIMS,lob,row}from'./moves.js';
/* angles in the picture, in degrees: 0 towards the enemy, 90 up, -90 down, 180 behind him. R L arms [upper, fore], r l legs [thigh, shin, foot], s blades, p tilt, y turn, h hips this much higher than the clip has them (left out: the lower foot is on the floor) */
const rd=Math.PI/180,D=(a,x)=>{if(Array.isArray(a))[a,x]=a;return[x,+Math.sin(a*rd).toFixed(3),+Math.cos(a*rd).toFixed(3)]};
const P=(b,q)=>{const o={wind:q.w??.35};if(q.p)o.p=+(q.p*rd).toFixed(3);if(q.y)o.y=+(q.y*rd).toFixed(3);if(q.L)o.arm=q.L.map(a=>D(a,.16));if(q.R)o.armr=q.R.map(a=>D(a,-.16));for(const[n,k,x]of[['l','legl',.1],['r','legr',-.1]])if(q[n]){const f=q[n].length<3&&q.h==null?[...q[n],FT]:q[n];o[k]=f.map(a=>D(a,x))}
  if(q.s)o.sh=q.s.map(a=>D(a,0));if(q.h!=null)o.dy=q.h;else if(!q.hop)o.gr=q.gr||0;if(q.hop)o.hop=q.hop;for(const n of['ns','nl','ng','nb'])if(q[n])o[n]=1;return[b[0],b[1],o]};
let FT=-35; /* a foot flat on the floor: Juggernaut -35, Phantom -47 */
const N=['Punch_Jab',0],J=['Jump_Loop',.4],I=['Sword_Idle',0],X=['Punch_Cross',.33];
const wave=(n,f)=>Array.from({length:n},(_,i)=>f(Math.sin(i/n*Math.PI*2),Math.cos(i/n*Math.PI*2),i));
/* ---- new states of a whole body ---- */
const news=(w,ph)=>{const two=w===5,bl=w===1||w===3||two,S=(a,b)=>bl?{s:two?[a,b]:[a]}:{},ST={l:[-52,-100],r:[-118,-122]},BK={l:[-60,-92],r:[-132,-118]},O={};
  O.parry=w===9?[P(N,{p:-4,r:[-98,-112],l:[-20,-110],L:[-60,20],R:[-130,-60]}),P(N,{p:-18,r:[-96,-104],l:[24,40,118],L:[-120,-60],R:[-150,-120],w:.9}),P(N,{p:-24,r:[-100,-112],l:[20,46,124],L:[-130,-70],R:[-160,-130],w:.6}),P(N,{p:-20,r:[-98,-108],l:[18,38,116],L:[-120,-50],R:[-150,-110]})]
   :bl?[P(I,{p:8,y:-20,...ST,R:[-50,-10],L:two?[-70,-20]:[-60,30],...S(20,-20)}),P(I,{p:0,y:4,...ST,R:[-24,8],L:two?[-34,-2]:[-10,50],...S(88,48),w:.9}),P(I,{p:-11,y:8,...BK,R:[-16,24],L:two?[-26,10]:[0,60],...S(106,68),w:.6}),P(I,{p:-6,y:6,...BK,R:[-20,16],L:two?[-30,4]:[-6,54],...S(97,58)})]
   :[P(N,{p:8,...ST,R:[-60,30],L:[-70,40]}),P(N,{p:-2,y:10,...ST,R:[8,78],L:[2,100],w:.9}),P(N,{p:-13,y:14,...BK,R:[18,92],L:[14,112],w:.6}),P(N,{p:-8,y:12,...BK,R:[12,84],L:[8,106]})];
  O.stagger=[P(I,{p:-20,y:18,l:[-48,-80],r:[-116,-108],R:[70,120],L:[50,84],...S(150,110),w:.8}),P(I,{p:-32,y:26,l:[-40,-66,-5],r:[-128,-104],R:[128,164],L:[78,120],...S(196,150),w:1}),P(I,{p:-24,y:18,l:[-54,-96],r:[-128,-118],R:[-170,-140],L:[-20,30],...S(-150,120)})];
  if(w===9)O.stagger[1]=P(I,{p:-32,y:26,l:[8,30,100],r:[-104,-98],R:[128,164],L:[78,120],w:1});
  O.zip=[P(J,{h:.12,p:-52,l:[-4,-14,30],r:[14,-34,10],L:[24,28],R:[-150,-168],...S(-170,-160),w:1.6}),P(J,{h:.12,p:-58,l:[2,-8,34],r:[4,-46,0],L:[28,30],R:[-158,-176],...S(-176,-164),w:2})];
  O.hang=[P(J,{h:.1,p:10,l:[-70,-118,-70],r:[-104,-140,-90],L:[86,90],R:[-110,-80],...S(-120,-100),w:.6}),P(J,{h:.1,p:-8,l:[-52,-96,-60],r:[-84,-112,-80],L:[90,86],R:[-90,-50],...S(-96,-70),w:.9})];
  return O};
const LEFT=/^(zip|hang)$/; /* what the left hand does there: with that arm gone the right one does it */
/* ---- Boots: a kicker's stance, light on the front foot ---- */
const boots=(ph)=>{const S=states(9),A=ph?{L:[-66,-6],R:[-140,-108]}:{},U=ph?N:['Idle_FoldArms_Loop',.4],K=(f,q)=>P(U,{...A,...f,...q});
  S.idle=wave(8,(s,c,i)=>K({l:[-34-3*s,-104-4*s,-62],r:[-97+3*s,-112-6*s]},{p:-5+1.5*c}));
  S.crouch=wave(4,s=>K({l:[-4,-112+2*s],r:[-62,-160-2*s,-78]},{p:10+2*s}));
  S.back=S.back.map(([c,t,o])=>[c,t,{...o,u:undefined,...(ph?{arm:A.L.map(a=>D(a,.16)),armr:A.R.map(a=>D(a,-.16))}:{u:U})}]);
  S.guard=[P(N,{p:-8,r:[-98,-110],l:[-6,-84,0],L:[-80,20],R:[-130,-70]}),P(N,{p:-14,r:[-97,-106],l:[26,-52,40],L:[-90,10],R:[-140,-90]}),P(N,{p:-13,r:[-97,-108],l:[28,-56,38],L:[-88,14],R:[-138,-86]})];
  S.dash=[P(J,{p:-10,r:[-60,-130],l:[-10,-50,0],L:[-100,-60],R:[-150,-160],w:1.8}),P(J,{gr:.04,p:-26,r:[-58,-158,-100],l:[-14,-16,46],L:[-130,-100],R:[-170,-176],w:2.6}),P(J,{gr:.04,p:-30,r:[-54,-160,-100],l:[-12,-14,48],L:[-140,-110],R:[-176,-184],w:2.6}),P(J,{p:-14,r:[-70,-140,-80],l:[-24,-60,0],L:[-110,-70],R:[-150,-140],w:1.6})];
  S.win=undefined;delete S.win;return{...S,...carry(9)}};
/* ---- no arms: kicks ---- */
const kicks=()=>{const f=(...L)=>L,g=(W,S,R)=>({f:[...W,...S,...R],seg:[[1,W.length],[W.length+1,W.length+S.length],[W.length+S.length+1,W.length+S.length+R.length]]}),ST={l:[-52,-100],r:[-116,-120]};return{
  /* straight front kick with the near leg */
  k1:g(f(P(N,{p:6,l:[-64,-104],r:[-60,-140,-70]}),P(N,{p:-6,l:[-78,-100],r:[20,-92,-10]})),f(P(N,{p:-24,l:[-88,-100],r:[4,2,74],w:1.4}),P(N,{p:-30,l:[-90,-98],r:[8,8,82],w:1.2}),P(N,{p:-26,l:[-88,-100],r:[4,-4,70],w:.8})),f(P(N,{p:-8,l:[-78,-104],r:[0,-90,-20]}),P(N,{p:4,...ST}))),
  /* round kick with the far leg, the body turning after it */
  k2:g(f(P(N,{p:4,y:-20,l:[-120,-150,-90],r:[-84,-104]}),P(N,{p:-8,y:20,l:[-10,-110,-30],r:[-92,-102]})),f(P(N,{p:-28,y:50,l:[[14,-.1],[10,-.3],20],r:[-93,-97],w:1.6}),P(N,{p:-34,y:70,l:[[16,-.35],[18,-.5],20],r:[-92,-96],w:1.2}),P(N,{p:-26,y:80,l:[[4,-.6],[-6,-.8],0],r:[-92,-98],w:.8})),f(P(N,{p:-8,y:44,l:[-30,-100],r:[-92,-108]}),P(N,{p:4,...ST}))),
  /* leaves the floor and drives both feet through */
  k3:g(f(P(N,{p:22,l:[-6,-124],r:[-62,-164,-80]}),P(J,{h:.18,p:-16,l:[26,-104,-20],r:[10,-120,-30],w:1}),P(J,{h:.3,p:-52,l:[44,-60,20],r:[36,-70,20],w:1.2})),f(P(J,{h:.34,p:-80,l:[0,2,76],r:[-6,-4,70],w:1.8}),P(J,{h:.32,p:-84,l:[3,4,84],r:[-4,-2,78],w:1.6}),P(J,{h:.26,p:-74,l:[-2,-10,60],r:[-12,-20,54],w:1})),f(P(J,{h:.1,p:-34,l:[-10,-80,-20],r:[-40,-110,-40],w:.4}),P(N,{p:20,l:[-14,-118],r:[-62,-160,-80]}),P(N,{p:4,...ST}))),
  /* heel straight up */
  kup:g(f(P(N,{p:20,l:[-20,-116],r:[-80,-160,-90]}),P(N,{p:2,l:[-76,-104],r:[-10,-70,-10]})),f(P(N,{p:-30,l:[-88,-96],r:[50,52,120],w:.4}),P(N,{p:-44,l:[-92,-96,-62],r:[78,80,140],w:-.4}),P(N,{p:-40,l:[-92,-97,-58],r:[72,64,130],w:-.2})),f(P(N,{p:-12,l:[-80,-102],r:[4,-80,-10]}),P(N,{p:4,...ST}))),
  /* along the floor */
  kdown:g(f(P(N,{p:14,l:[-8,-118],r:[-60,-168,-85]}),P(N,{p:-10,y:-20,l:[4,-128],r:[-46,-96,-30]})),f(P(N,{p:-34,l:[24,-140,-50],r:[-22,-20,42],w:1.4}),P(N,{p:-40,y:16,l:[26,-142,-50],r:[-16,-15,50],w:1.4}),P(N,{p:-32,y:24,l:[20,-138,-50],r:[-20,-24,40],w:.8})),f(P(N,{p:0,l:[-2,-124],r:[-50,-130,-60]}),P(N,{p:8,...ST}))),
  kair:g(f(P(J,{h:.05,p:14,l:[-10,-120,-50],r:[-60,-150,-80]}),P(J,{h:.06,p:-6,l:[-20,-130,-60],r:[24,-100,-10]})),f(P(J,{h:.06,p:-28,l:[-46,-140,-70],r:[-8,-6,64],w:1.4}),P(J,{h:.06,p:-32,l:[-44,-142,-70],r:[-10,-10,66],w:1.2}),P(J,{h:.05,p:-24,l:[-46,-136,-70],r:[-14,-26,50],w:.8})),f(P(J,{h:.04,p:-4,l:[-40,-126,-60],r:[-30,-100,-40]}),P(J,{h:.03,p:4,l:[-50,-110,-60],r:[-90,-130,-80]})))}};
/* ---- one leg: hop states, and the kick with the only leg ---- */
const ARM={L:[-20,8],R:[-162,-170]},BAL=(w,oa)=>w===1?{R:[-140,-126],L:[-10,20],s:[-150]}:{L:[-24,16],R:[-150,-130]};
const hop=(w,oa,ph)=>{const A=BAL(w,oa),B=w===1?{s:[-150]}:{},lg=[-62,-90],H=(q,...h)=>P(I,{...A,l:lg,...q,hop:h}),fly=(s,q)=>H({w:s,...q}),up=(a,d)=>({L:[-24+a,16+a],R:[-150-a*.5,-130-a*.5],...(w===1?{s:[-150-a*.5]}:{}),...d});
  const O={
   /* he never quite finds his balance */
   idle:wave(8,(s,c,i)=>H({p:4+5*s,y:3*c,l:[-58+10*s,-90],...up(16*s)},.0,.05+.02*c,.02*s)),
   /* crouch, spring, float, land, sink: up and down that can be seen */
   run:[[0,.17,-.02,0,18,-30],[0,.03,-.1,.02,22,0],[.12,0,-.12,.2,16,30],[.24,.02,-.02,.3,12,44],[.27,.05,.08,.32,10,40],[.2,.03,.14,.24,12,20],[.06,.02,.14,.08,16,-4],[0,.1,.06,0,20,-26]].map(([lf,sq,z,ri,p,a])=>H({p,...up(a),l:[-54+a*.5,-90],w:1.1},lf,sq,z,ri)),
   back:[[0,.15,0,0,2,-20],[.1,.02,.08,.12,-6,14],[.2,.04,.06,.22,-10,30],[.19,.05,-.04,.21,-8,26],[.05,.02,-.08,.06,-2,4],[0,.1,-.04,0,4,-18]].map(([lf,sq,z,ri,p,a])=>H({p,...up(a),w:-.1},lf,sq,z,ri)),
   dash:[H({p:30,...up(-30),w:1},0,.22,-.08),P(J,{h:.14,p:30,...A,...up(-20),l:[-120,-150],r:[-150,-162,-110],w:2.4}),P(J,{h:.18,p:24,...A,...up(-10),l:[-110,-150],r:[-128,-150,-100],w:2.4}),P(J,{h:.12,p:8,...A,...up(20),l:[-70,-120],r:[-40,-84,-20],w:1.8})],
   bdash:[H({p:-4,...up(20),w:-.4},0,.12,.06),P(J,{h:.1,p:-16,...A,...up(40),l:[-50,-90],r:[-58,-96,-40],w:-.6}),H({p:4,...up(0),w:-.3},.0,.1,-.06)],
   adash:[P(J,{h:.05,p:38,...A,...up(-20),l:[-130,-150],r:[-158,-172,-120],w:2.4}),P(J,{h:.05,p:34,...A,...up(-14),l:[-126,-150],r:[-150,-168,-116],w:2.4})],
   crouch:wave(4,s=>H({p:22+3*s,...up(6*s),l:[-20,-90]},0,.34,0)),
   air:[[4,-84,-96,20],[-2,-70,-110,34],[-4,-50,-118,40],[0,-46,-112,46],[4,-58,-104,60],[6,-72,-96,70]].map(([p,a,b,k])=>P(J,{h:.02,p,...A,...up(k),l:[-50,-100],r:[a,b,-60],w:.4})),
   land:[H({p:26,...up(-10),w:-.3},0,.3,0),H({p:24,...up(4)},0,.26,0),H({p:16,...up(14)},0,.16,0),H({p:8,...up(6)},0,.08,0)],
   parry:null,stagger:null};
  return O};
/* springs off his only leg, kicks with it, comes down on it */
const hopKick=(w)=>{const A=w===1?{R:[-150,-140],L:[-30,0],s:[-160]}:{L:[-30,0],R:[-160,-170]},f=[P(I,{...A,p:24,l:[-50,-90],hop:[0,.26,0]}),P(I,{...A,p:0,l:[-20,-90],hop:[.08,0,-.06,.14],w:.4}),P(J,{...A,h:.26,p:-24,l:[10,-90],r:[30,-90,0],w:1}),
   P(J,{...A,h:.34,p:-54,l:[-50,-90],r:[2,4,78],w:1.8}),P(J,{...A,h:.34,p:-60,l:[-60,-90],r:[5,6,84],w:1.6}),P(J,{...A,h:.28,p:-50,l:[-56,-90],r:[0,-10,66],w:1}),
   P(J,{...A,h:.14,p:-16,l:[-40,-90],r:[-20,-90,-20],w:.4}),P(I,{...A,p:16,l:[-40,-90],hop:[.05,.05,.08,.05]}),P(I,{...A,p:22,l:[-50,-90],hop:[0,.24,.04]}),P(I,{...A,p:8,l:[-58,-90],hop:[0,.08,0]})];return{f,seg:[[1,3],[4,6],[7,10]]}};
/* ---- taking limbs away from a set ---- */
const mir=a=>a&&a.map(([x,y,z])=>[-x,y,z]),clone=q=>[q[0],q[1],{...(q[2]||{})}];
/* the left jab as a blow of the right hand, for the old sets that only name a clip */
const JX=t=>t<.3?.08+t*.93:Math.min(.95,.36+(t-.3)*1.05);
const right=q=>{const o=q[2];if(q[0]==='Punch_Jab'&&q[1]>.12){q[0]='Punch_Cross';if(!o.l)o.l=['Punch_Jab',Math.min(q[1],.4)];q[1]=+JX(q[1]).toFixed(3)}if(o.u&&o.u[0]==='Punch_Jab'&&o.u[1]>.12)o.u=['Punch_Cross',+JX(o.u[1]).toFixed(3)];return q};
const ext=a=>a?Math.max(a[0][2]+a[1][2],a[0][1]+a[1][1]):0; /* how far an arm reaches forward or up */
const strikeOf=S=>S.seg?S.f.slice(S.seg[1][0]-1,S.seg[1][1]):S.f;
export const kicky=S=>strikeOf(S).some(q=>['legl','legr'].some(k=>{const l=(q[2]||{})[k];return l&&l[0][2]>.6&&l[1][1]>-.3&&l[1][2]>.6&&Math.abs((q[2]||{}).p||0)<1.2}));
export const strip=(n,S,oa,ol)=>{const at=n.startsWith('a_'),st=strikeOf(S),mean=k=>st.reduce((a,q)=>a+ext((q[2]||{})[k]),0)/st.length,one=S.f.some(q=>(q[2]||{}).arm&&!(q[2]||{}).armr);
  /* the blow was the left hand's: the right one gives it */
  const sw=oa===1&&S.w!==1&&(LEFT.test(n)||(at&&(one||mean('arm')>mean('armr')+.7)))||oa===1&&S.w===1&&(LEFT.test(n)||at&&one&&/^a_k/.test(n));
  const lies=i=>/^(blast|down|ko)$/.test(n)||n==='rise'&&i<3;const f=S.f.map((q0,i)=>{const q=clone(q0),o=q[2];if(oa){if(sw&&o.arm){const L=o.arm;if(o.armr)o.arm=mir(o.armr);else delete o.arm;o.armr=mir(L)}else if(at&&oa===1&&!o.arm&&!o.armr)right(q);delete o.nl}
    if(oa>1){delete o.sh;delete o.ns}if(ol&&!o.hop&&!lies(i)){o.hop=[0,0,0];delete o.gr;delete o.gz;if(o.wind==null)o.wind=.35}return q});
  const R={...S,f};if(oa)R.oa=oa;if(ol)R.ol=ol;return R};
/* a hop under every ground attack on one leg: he springs into the blow and lands with it */
export const spring=S=>{if(!S.seg)return S;const[a,b]=S.seg[1],n=S.f.length;S.f.forEach(([, ,o],i)=>{if(!o.hop)return;const k=i+1;o.hop=k<a?[0,.1*(k/a),0]:k<=b?(k===a?[.1,0,-.05,.12]:[.07*(b-k)/(b-a||1),.02,.02,.07*(b-k)/(b-a||1)]):[0,.1*(n-k)/(n-b||1),0]});return S};
export const MISSING=[[1,0,[0,1,2,9]],[2,0,[0,9]],[0,1,[0,1,2]],[1,1,[0,1,2]],[2,1,[0]]];
const HANDS=/^a_(grab|hurl|khook|kreel|kwreck|lob|toss|tossg)$/;
export const more=(O,skin)=>{const ph=skin!=='jugg',M=ph?MP:MJ;FT=ph?-47:-35;
  for(const w of[0,1,2,3,5,9]){if(w===9){const S=boots(ph);for(const k in S)O['s9_'+k]={w,f:S[k]};for(const n of['grab','hurl','khook','toss','swap']){const A=O['s0_a_'+n]||ANIMS[0][n];if(A)O['s9_a_'+n]??={...A,w}}O.s9_a_lob??={w,...lob}
      O.s9_a_tossb??={w,f:[...row('OverhandThrow',.08,.33,4,{nb:1}),...[.4,.48,.56].map(t=>['OverhandThrow',t,{nb:1}]),...row('OverhandThrow',.7,1.2,4,{nb:1})],seg:[[1,4],[5,7],[8,11]]}}
    const S=news(w,ph);for(const k in S)O[`s${w}_${k}`]={w,f:S[k]}}
  /* today's one-armed sets (s6, s7, s8) are replaced by s0x10, s1x10, s2x10 */
  for(const k of Object.keys(O))if(/^s[678]_/.test(k))delete O[k];
  const whole=Object.keys(O),K=kicks();
  for(const[oa,ol,W]of MISSING)for(const w of W){const T=`s${w}x${oa}${ol}_`,mv=(M[w]||{}),air=new Set(['A1','A2','AU','AD'].map(k=>mv[k]&&mv[k].an));
    const use=new Set(Object.values(mv).map(m=>m&&m.an).filter(Boolean));for(const k of whole)if(k.startsWith(`s${w}_a_`)){const n=k.slice(3);if(HANDS.test(n)||n==='a_swap'||fromKit(M,ph,w,n.slice(2)))use.add(n.slice(2))}
    for(const k of whole){if(!k.startsWith(`s${w}_`))continue;const n=k.slice(k.indexOf('_')+1);if(/^[cg]_/.test(n))continue;
      if(n.startsWith('a_')){const a=n.slice(2);if(!use.has(a)||/^(grab|hurl|kreel|kwreck)$/.test(a)||oa>1&&(HANDS.test(n)||w!==9&&n!=='a_swap'))continue;if(ol&&kicky(O[k]))continue;
        let S=strip(n,O[k],oa,ol);if(ol&&!air.has(a))S=spring(S);O[T+n]=S;continue}
      O[T+n]=strip(n,oa>1&&w!==9&&n==='parry'?{...O.s9_parry,w}:O[k],oa,ol)}
    if(ol){const H=hop(w,oa,ph);for(const n in H)if(H[n])O[T+n]=strip(n,{w,f:H[n]},oa,ol);O[T+'a_hop']=strip('a_hop',{w,...hopKick(w)},oa,ol)}
    if(oa>1&&!ol&&!(w===9&&mv.L1))for(const n in K)O[T+'a_'+n]={w,oa,...K[n]}}
  return O};
import{POSES as PJ}from'./kit-jugg.js';import{POSES as PP}from'./kit-phantom.js';
const fromKit=(M,ph,w,a)=>!!((ph?PP:PJ)[w]||{})[a];
