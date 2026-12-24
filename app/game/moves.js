// Every move of a class on the shared skeleton. Used by export-all.html (draws the frames) and make-all.mjs (puts them in the game).
// A frame: [clip, time, {l:[clip,time] legs from another clip, ns:1 the sword has left his hand, sh:[[hand,dir]] where a blade points}]
export const lin=(a,b,n,inc=1)=>Array.from({length:n},(_,i)=>a+(b-a)*(inc?(n<2?0:i/(n-1)):i/n));
export const row=(c,a,b,n,o,inc=1)=>lin(a,b,n,inc).map(t=>[c,+t.toFixed(3),o]);
/* an attack: wind-up from t0, the blow from t1 to t2, recovery to t3 */
export const atk=(c,[t0,t1,t2,t3],o,[W,H,R]=[4,3,6])=>({f:[...row(c,t0,t1,W,o,0),...row(c,t1,t2,H,o),...row(c,t2+(t3-t2)/R,t3,R,o)],seg:[[1,W],[W+1,W+H],[W+H+1,W+H+R]]});
const J={l:['Jump_Loop',.4]},JN={l:['NinjaJump_Start',.5]};
const LOW=[0,-.45,-.89],UPF=[0,.62,.78],FLAT=[0,.02,-1],FLATF=[0,.02,1],X1=[0,.88,-.47],X2=[0,.8,.6],DOWN=[0,-.86,.5];
/* what he does with each weapon in his hands: 0 bare, 1 Sword, 2 Gauntlets, 3 Sword and Gauntlet, 5 two Swords */
export const LOAD={0:{h:[],g:[]},1:{h:['r'],g:[]},2:{h:[],g:['l','r']},3:{h:['r'],g:['l']},5:{h:['r','l'],g:[]},9:{h:[],g:[],b:1},4:{h:[],g:[]},6:{h:[],g:['l','r']},7:{h:['r'],g:[],b:1},8:{h:[],g:['l','r'],b:1},10:{h:[],g:[],b:1},11:{h:[],g:[]},12:{h:['r'],g:[]},13:{h:[],g:['l','r']},14:{h:[],g:[],b:1}}; /* 9 = Boots */
export const states=w=>{const S=LOAD[w].h.length,two=S>1,idle=S?{sh:two?[LOW,UPF]:[LOW]}:{},lie=S?{sh:[FLAT,FLATF]}:{};
  return{
  idle:S?row('Sword_Idle',0,1.67,8,idle,0):lin(0,1.67,8,0).map(t=>['Punch_Jab',0,{l:['Sword_Idle',t]}]),
  run:row('Sprint_Loop',0,.667,10,{wind:1.4},0),
  back:row('Walk_Loop',1.333,0,8,S?{sh:two?[LOW,UPF]:[LOW]}:{u:['Punch_Jab',0]},0),
  dash:row('Shield_Dash',.06,.28,4,{wind:2.4,...(S?{sh:two?[LOW,LOW]:[LOW]}:{})}),
  bdash:row('Jump_Start',.2,.42,3,{wind:-.6}),
  adash:row('Sprint_Loop',.12,.2,2,{wind:2.4}),
  crouch:[...row('Crouch_Idle_Loop',0,2.4,4,S?{sh:two?[LOW,UPF]:[LOW]}:{u:['Punch_Jab',0]})],
  guard:S?row('Sword_Block',.2,.62,3,two?{sh:[X1,X2]}:{}):[['Shield_OneShot',.35,{l:['Sword_Idle',0]}],['Shield_OneShot',.42,{l:['Sword_Idle',.5]}],['Shield_OneShot',.49,{l:['Sword_Idle',1]}]],
  air:[['Jump_Start',.11],['Jump_Start',.33],['Jump_Start',.6],['Jump_Loop',.6],['Jump_Loop',1.6],['NinjaJump_Land',0]],
  land:row('NinjaJump_Land',.1,.55,4,{}),
  hit:[['Idle_Shield_Break',.1],['Idle_Shield_Break',.18],['Idle_Shield_Break',.3],['Idle_Shield_Break',.5],['Idle_Shield_Break',.75]],
  blast:row('Hit_Knockback',.07,.34,4,{wind:1.2}),
  down:row('Hit_Knockback',.42,.83,5,lie),
  rise:row('LayToIdle',.3,1.45,7,S?{sh:two?[LOW,UPF]:[LOW]}:{}),
  ko:[['Hit_Knockback',.82,lie]],
  win:row('Yes',0,.1,1,{})}};
/* his attacks, by weapon and by where the game keeps them */
const punch=(c,t,o,n)=>atk(c,t,o,n),reach=[['Spell_Simple_Enter',.05],['Spell_Simple_Enter',.14],['Spell_Simple_Enter',.24],['Spell_Simple_Enter',.36],['Spell_Simple_Enter',.5],['Spell_Simple_Shoot',.12],['Spell_Simple_Shoot',.25],['Spell_Simple_Enter',.4],['Spell_Simple_Enter',.26],['Spell_Simple_Enter',.12]];
const fists={
  jab:punch('Punch_Jab',[.05,.2,.4,.72]),cross:punch('Punch_Cross',[.08,.25,.45,.8]),hook:punch('Melee_Hook',[.02,.27,.36,.47]),
  over:punch('OverhandThrow',[.08,.36,.5,1.15]),stomp:punch('Zombie_Scratch',[.3,.56,.8,1.6]),
  upper:{f:[['OverhandThrow',.56],['OverhandThrow',.5],['OverhandThrow',.44],['OverhandThrow',.39],['OverhandThrow',.35],['OverhandThrow',.33],['OverhandThrow',.3],['OverhandThrow',.26],['OverhandThrow',.2],['OverhandThrow',.14],['OverhandThrow',.07],['OverhandThrow',0]],seg:[[1,4],[5,7],[8,12]]},
  airjab:punch('Punch_Jab',[.05,.2,.4,.72],J),airslam:punch('OverhandThrow',[.11,.36,.5,.8],JN),
  airup:{f:[['OverhandThrow',.5,JN],['OverhandThrow',.42,JN],['OverhandThrow',.36,JN],['OverhandThrow',.33,JN],['OverhandThrow',.3,JN],['OverhandThrow',.22,J],['OverhandThrow',.11,J]],seg:[[1,2],[3,5],[6,7]]},
  splash:{f:[['OverhandThrow',.22,JN],['OverhandThrow',.3,JN],['Roll',.2],['Roll',.26],['Roll',.3],['NinjaJump_Land',.05]],seg:[[1,2],[3,5],[6,6]]},
  chain:{f:[...row('Punch_Cross',.0,.2,4,{}),['Punch_Cross',.28],['Punch_Cross',.33],['Punch_Cross',.38],...row('Punch_Cross',.5,.9,4,{}),['Melee_Hook',.2],['Melee_Hook',.16],['Melee_Hook',.12],['Melee_Hook',.08]],parts:[[1,4,0,15],[5,7,15,55],[8,11,55,67],[7,7,67,71],[12,15,71,91]]},
  cave:{f:[['NinjaJump_Start',0],['NinjaJump_Start',.03],['NinjaJump_Start',.1],['OverhandThrow',.22,JN],['OverhandThrow',.3,JN],['OverhandThrow',.34,JN],['Sword_Regular_C',.83],['Sword_Regular_C',.95],...row('Sword_Regular_C',1.1,1.6,4,{})],parts:[[1,2,0,10],[3,3,10,18],[4,4,18,30],[5,5,30,42],[6,6,42,99],[7,8,99,108],[9,12,108,124]]},
  debt:{f:reach,seg:[[1,4],[5,7],[8,10]]},claim:{f:[...reach.slice(3,7),['Zombie_Scratch',.45],['Zombie_Scratch',.6],['Zombie_Scratch',.7],['Zombie_Scratch',1.2],['Zombie_Scratch',1.5]],seg:[[1,4],[5,7],[8,9]]}};
const swords={
  toss:{f:[...row('OverhandThrow',.08,.33,4,{}),['OverhandThrow',.4,{ns:1}],['OverhandThrow',.48,{ns:1}],['OverhandThrow',.56,{ns:1}],...row('OverhandThrow',.7,1.2,4,{ns:1})],seg:[[1,4],[5,7],[8,11]]},
  gd1:atk('Sword_Regular_Combo',[.03,.23,.33,.55]),gd2:atk('Sword_Regular_Combo',[.55,.70,.80,1.15]),gd3:atk('Sword_Regular_Combo',[1.3,1.62,1.75,2.5]),
  chop:atk('Sword_Attack',[.1,.48,.58,1.25]),low:atk('Sword_Regular_B',[.09,.22,.31,.53]),rise:atk('Sword_Regular_A',[.07,.21,.33,.43]),
  thrust:atk('Sword_Dash',[.02,.24,.42,1.5]),smash:atk('Sword_Heavy_Combo',[2.1,2.63,2.8,3.9]),
  rites:atk('Sword_Heavy_Combo',[1.7,2.63,2.8,4.0],{},[8,3,7]),
  aircut:atk('Sword_Attack',[.2,.38,.52,.9],J),airrise:atk('Sword_Regular_A',[.07,.21,.33,.43],JN),
  plunge:{f:[['Sword_Attack',.26,JN],['Sword_Attack',.34,JN],['Sword_Attack',.48,{...JN,sh:[DOWN,DOWN]}],['Sword_Attack',.51,{...J,sh:[DOWN,DOWN]}],['Sword_Attack',.55,{...J,sh:[DOWN,DOWN]}],['Sword_Attack',.7,{...J,sh:[DOWN,DOWN]}],['Sword_Attack',.89,J]],seg:[[1,2],[3,5],[6,7]]},
  debt:{f:reach,seg:[[1,4],[5,7],[8,10]]},claim:{f:[...reach.slice(3,7),...row('Sword_Regular_A',.2,.33,3,{}),['Sword_Regular_A',.43],['Sword_Idle',0]],seg:[[1,4],[5,7],[8,9]]}};
const mixed={...swords,
  ls2:atk('Punch_Jab',[.05,.2,.4,.72]),
  nail:{f:[...row('OverhandThrow',.08,.33,4,{}),['OverhandThrow',.44,{ns:1}],['OverhandThrow',.56,{ns:1}],...row('Sprint_Loop',0,.667,8,{ns:1,wind:1.4},0),['Punch_Jab',.05,{ns:1}],['Punch_Jab',.14,{ns:1}],['Punch_Jab',.24,{ns:1}],['Punch_Jab',.36,{ns:1}],['Punch_Jab',.55,{ns:1}],['Punch_Jab',.72,{ns:1}]],parts:[[1,4,0,13],[5,6,13,21],[7,14,21,42],[7,14,42,63],[15,16,63,77],[17,18,77,85],[19,20,85,93]]},
  judge:atk('Sword_Regular_C',[.17,.8,1.0,2.0])};
const twin={...swords,
  gu1:atk('Sword_Regular_A',[.03,.21,.33,.43]),gu2:atk('Sword_Regular_B',[.05,.22,.36,.53]),
  gate:{f:[['Shield_Dash',0],['Shield_Dash',.05],['Shield_Dash',.1],...lin(0,.667,8,0).map(t=>['Sword_Block',.42,{l:['Sprint_Loop',t],wind:1.6,sh:[X1,X2]}]),['Sword_Regular_A',.2],['Sword_Regular_A',.27],['Sword_Regular_A',.33],['Sword_Regular_B',.22],['Sword_Regular_B',.31],['Sword_Regular_B',.42],['Sword_Regular_B',.53],['Sword_Idle',0]],parts:[[1,3,0,12],[4,11,12,34],[12,14,34,43],[15,16,43,47],[17,19,47,64]]},
  split:atk('Sword_Heavy_Combo',[1.8,2.63,2.8,4.0],{},[6,3,7])};
/* E, his free arm: takes hold of a tree, rock, log or stump, carries it over his head and hurls it */
const UPA=[[.12,.8,.3],[.02,1,.04]],armed=w=>LOAD[w].h.length?{sh:[LOW,LOW],nl:1}:{};
const FWA=[[.05,.1,1],[0,.3,1]];
export const carry=w=>{const S=states(w),O={};for(const n of['idle','run','back','dash','bdash','adash','crouch','air','land'])O['c_'+n]=S[n].map(([c,t,o={}])=>[c,t,{...o,arm:UPA,nl:1}]);
  for(const n of['idle','run','back','crouch','air','land'])O['g_'+n]=S[n].map(([c,t,o={}])=>[c,t,{...o,arm:FWA,nl:1}]); /* Q held: he holds it out in front as a shield */
  return O};
const lift=w=>{const L={...armed(w)},A=(u,f)=>({...L,arm:[u,f]});return{
  grab:{f:[['PickUp_Table',.08,A([.05,-.5,.7],[0,-.2,1])],['PickUp_Table',.18,A([.05,-.55,.8],[0,-.35,1])],['PickUp_Table',.3,A([.05,-.5,.85],[0,-.4,1])],['PickUp_Table',.4,A([.05,-.45,.9],[0,-.3,1])],['PickUp_Table',.5,A([.05,-.1,1],[0,.1,1])],['PickUp_Table',.62,A([.08,.35,.85],[0,.6,.8])],['Sword_Idle',0,A([.1,.65,.5],[0,.95,.35])],['Sword_Idle',.1,A(...UPA)],['Sword_Idle',.2,A(...UPA)],['Sword_Idle',0,A(...UPA)]],seg:[[1,4],[5,6],[7,10]]},
  hurl:{f:[['Punch_Jab',.02,A([.1,.75,-.45],[0,.7,-.7])],['Punch_Jab',.06,A([.1,.8,-.2],[0,.85,-.5])],['Punch_Jab',.12,A([.1,.8,.3],[0,.9,.3])],['Punch_Jab',.2,A([.05,.45,.85],[0,.5,.9])],['Punch_Jab',.28,A([.05,.15,1],[0,.05,1])],['Punch_Jab',.36,A([.05,-.05,1],[0,-.25,1])],['Punch_Jab',.46,A([.05,-.3,.9],[0,-.5,.8])],['Punch_Jab',.56,A([.05,-.5,.7],[0,-.5,.8])],['Punch_Jab',.66,A([.05,-.6,.6],[0,-.2,1])],['Punch_Jab',.72,A([.05,-.65,.5],[0,.1,1])]],seg:[[1,3],[4,6],[7,10]]}}};
/* Q with the Gauntlets: they fly off his fists */
const tossg={f:[...row('OverhandThrow',.08,.33,4,{}),['OverhandThrow',.4,{ng:1}],['OverhandThrow',.48,{ng:1}],['OverhandThrow',.56,{ng:1}],...row('OverhandThrow',.7,1.2,4,{ng:1})],seg:[[1,4],[5,7],[8,11]]};
/* Skill cards (cards.mjs), only when they are switched on: his free left hand throws a hook on a chain where he aims.
   HKA: the angles there are pictures for (degrees above level), on the ground and in the air. HKF: which picture is which, by name */
export const CARDS=typeof process==='undefined'||process.env.CARDS!=='0';
export const HKA={g:[80,40,0,-35],a:[80,40,0,-40,-80]};
const rd=Math.PI/180,AIR={l:['Jump_Loop',.4]};
/* names: wg/wa wind-up, og/oa thrown (one for each angle), pg/pa first pull (one for each angle), yg/ya arms all the way back, e end */
export const HKF={khook:{},kreel:{},kwreck:{}};
const strip=(kind,L)=>{const f=[],N=HKF[kind]={};for(const[n,fr]of L){N[n]=[f.length+1,fr.length];f.push(...fr)}return{f,parts:f.map((_,i)=>[i+1,i+1,i,i+1])}};
export const cardMoves=w=>{const G=armed(w),A=(u,l,o={})=>({...G,...o,arm:[u,l]}),dir=a=>[.04,Math.sin(a*rd),Math.cos(a*rd)],air=k=>k==='a'?AIR:{};
  const wind=(k,o={})=>[['Punch_Jab',.02,A([.1,-.7,-.6],[0,-.5,-.9],{...air(k),...o})],['Punch_Jab',.05,A([.12,.2,-.95],[0,.75,-.5],{...air(k),...o})],['Punch_Jab',.12,A([.1,.85,.1],[0,.95,.4],{...air(k),...o})]];
  const out=(k,o={})=>HKA[k].map(a=>['Punch_Jab',.3,A(dir(a*.92),dir(a),{...air(k),...o})]);
  const pull=(k,o={})=>HKA[k].map(a=>['Punch_Jab',.55,A([.1,Math.sin(a*rd)*.5-.55,.35],dir(a),{...air(k),...o})]);
  const yank=(k,o={})=>[['Punch_Cross',.3,A([.15,-.45,-.85],[0,.3,.95],{...air(k),...o})]];
  const O={khook:strip('khook',[['wg',wind('g')],['og',out('g')],['pg',pull('g')],['yg',yank('g')],['e',[['Punch_Jab',.66,A([.1,-.75,.1],[0,.2,1])],['Punch_Jab',.72,A([.08,-.7,.35],[0,.35,.95])]]],['wa',wind('a').slice(1)],['oa',out('a')],['pa',pull('a')],['ya',yank('a')]])};
  /* the Sword on the chain: his right hand throws it, his left holds the chain; ns: it has left his hand */
  if(w===1){const N={ns:1},th=k=>[.08,.2,.33].map(t=>['OverhandThrow',t,air(k)]),cut=k=>HKA[k].map(a=>['OverhandThrow',a>20?.42:a<-20?.6:.5,{...air(k),...N,arm:[dir(a*.92),dir(a)]}]),
    pl=k=>pull(k,N),yk=k=>[['Punch_Cross',.3,A([.15,-.45,-.85],[0,.3,.95],{...air(k),...N})]];
    O.kreel=strip('kreel',[['wg',th('g')],['og',cut('g')],['pg',pl('g')],['yg',yk('g')],['e',[['Sword_Regular_A',.43],['Sword_Idle',0,{sh:[LOW]}]]],['wa',th('a').slice(1)],['oa',cut('a')],['pa',pl('a')],['ya',yk('a')]])}
  /* the Gauntlets: caught, then swung once around him; t pictures turn with the body on the chain, r lets go */
  if(w===2){const turn=k=>lin(0,Math.PI*2,8,0).map(y=>{const F=[Math.sin(y),.12,Math.cos(y)];return['Punch_Jab',.04,{l:k==='a'?AIR.l:['Sword_Idle',0],y,wind:1.2,arm:[F,F]}]}),
    rel=k=>[60,10].map(a=>['Punch_Cross',.36,{l:k==='a'?AIR.l:['Punch_Cross',.36],arm:[dir(a),dir(a)]}]);
    O.kwreck=strip('kwreck',[['wg',wind('g')],['og',out('g')],['pg',pull('g')],['yg',yank('g')],['tg',turn('g')],['rg',rel('g')],['e',[['Punch_Jab',.66,A([.1,-.75,.1],[0,.2,1])],['Punch_Jab',.72,A([.08,-.7,.35],[0,.35,.95])]]],['wa',wind('a').slice(1)],['oa',out('a')],['pa',pull('a')],['ya',yank('a')],['ta',turn('a')],['ra',rel('a')]])}
  return O};
export const ANIMS={0:{...fists,...lift(0)},1:{...swords,...lift(1)},2:{...fists,...lift(2),tossg},3:{...mixed,...lift(3)},5:{...twin,...lift(5)}};if(CARDS)for(const w in ANIMS)Object.assign(ANIMS[w],cardMoves(+w));
const fistKeys={'m.0':'jab','m.1':'over','m.2':'stomp','m.3':'upper','m.4':'upper','m.5':'stomp','m.6':'cross','m.7':'hook','m.8':'upper','ab.0':'hook','ab.1':'over','ab.2':'cross',sup:'cave','air.0':'airjab','air.1':'splash','air.2':'airup','air.3':'airslam','air.4':'airup','air.5':'airslam','cab.0':'over','cab.1':'grab','rec.1':'hurl',thr:'over',cnt:'cross'};
const swordKeys={'m.0':'gd1','m.1':'chop','m.2':'low','m.3':'rise','m.4':'gd1','m.5':'gd1','m.6':'gd2','m.7':'gd3','m.8':'rise','ab.0':'chop','ab.0.next':'thrust','ab.1':'smash','ab.2':'rise',cnt:'thrust',sup:'rites','air.0':'aircut','air.1':'plunge','air.2':'airrise','air.3':'aircut','air.4':'airrise','air.5':'aircut','cab.0':'toss','cab.1':'grab','rec.1':'hurl',thr:'toss'};
export const KEYS={0:fistKeys,2:{...fistKeys,'m.0':'cross','m.4':'cross','m.5':'cross','m.6':'jab','m.7':'hook','ab.0':'chain','cab.0':'tossg'},1:swordKeys,
  3:{...swordKeys,'m.0':'low','m.4':'low','m.5':'low','m.6':'ls2','m.7':'smash','ab.0':'nail',sup:'judge'},5:{...swordKeys,'m.0':'gu1','m.4':'gu1','m.5':'gu1','m.6':'gu2','m.7':'gd3','ab.0':'gate',sup:'split'}};
export const cardKeys=K=>{if(CARDS)for(const w in K){K[w]['hk.0']='khook';if(w==='1')K[w]['hk.1']='kreel';if(w==='2')K[w]['hk.1']='kwreck'}return K};
cardKeys(KEYS);
/* without his left arm: sets 6, 7 and 8 are 0, 1 and 2 again. Same pictures by name and number, so the game only swaps the picture. Nothing that needs the left hand */
export const LOAD1={0:{h:[],g:[]},1:{h:['r'],g:[]},2:{h:[],g:['r']}};
export const oneArm=(O,alt)=>{for(const k of Object.keys(O)){const m=/^s([012])_(.+)$/.exec(k);if(!m||/^([cg]_|a_(grab|hurl|khook|kreel|kwreck)$)/.test(m[2]))continue;const S=O[k],x=m[2].startsWith('a_')&&alt[m[2].slice(2)];O[`s${+m[1]+6}_${m[2]}`]={...S,oa:1,f:x?S.f.map((q,i)=>x(q,i,S.f)):S.f}}return O};
/* blows that only the left hand can give: the right hand gives them instead, quicker and straighter than his cross */
const JB=(i,n)=>[.1,.14,.2,.27,.34,.4,.44,.44,.4,.3,.2,.12,.06][Math.round(i*12/(n-1))];
export const ALT={jab:(q,i,L)=>['Punch_Cross',JB(i,L.length),{l:['Punch_Jab',Math.min(q[1],.4)]}],airjab:(q,i,L)=>['Punch_Cross',JB(i,L.length),{...q[2]}]};
/* part of the game; LIMBS=0 leaves it out */
export const LIMBS=typeof process==='undefined'||process.env.LIMBS!=='0';
/* throwing a loose arm: the same throw with every weapon, which he keeps */
export const lob={f:[.08,.2,.33,.4,.48,.56,.8,1.1].map(t=>['OverhandThrow',t,{}]),seg:[[1,3],[4,6],[7,8]]};
export const limbSets=O=>{if(!LIMBS)return O;for(const w of[0,1,2,3,5])O[`s${w}_a_lob`]={w,...lob};return oneArm(O,ALT)};
/* the sets to draw: only what the game shows */
export const sets=()=>{const O={};for(const w of[0,1,2,3,5]){const S=states(w);delete S.win;Object.assign(S,carry(w));for(const k in S)O[`s${w}_${k}`]={w,f:S[k]};for(const a of new Set(Object.values(KEYS[w])))O[`s${w}_a_${a}`]={w,...ANIMS[w][a]}}return limbSets(O)};
