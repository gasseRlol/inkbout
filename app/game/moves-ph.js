// Phantom's own moves on the shared skeleton. Same frame format as moves.js; extra options: y turn of the whole body (spins), dy lift, out blades along the arms.
import{lin,row,atk,states,LOAD,CARDS,cardMoves,cardKeys,LOAD1,limbSets}from'./moves.js';export{LOAD,LOAD1};
const J={l:['Jump_Loop',.4]},JN={l:['NinjaJump_Start',.5]},F=[0,.05,1],TR=[0,.18,-1],TR2=[0,-.12,-1],LOW=[0,-.45,-.89],DOWN=[0,-.86,.5],UP=[0,.95,.3];
/* blade held toward them on the contact frames, then followed through low */
const face=(q,...S)=>{const[a,b]=q.seg[1];q.f=q.f.map((f,i)=>i<a-1||i>=b?f:[f[0],f[1],{...f[2],sh:[S[Math.min(i-a+1,S.length-1)],S[Math.min(i-a+1,S.length-1)]]}]);return q};
const P=(f,...parts)=>({f,parts});
const spin=(o,n=8)=>lin(0,Math.PI*2,n,0).map(y=>['OverhandThrow',.22,{l:['Sword_Idle',0],y:-y,out:1,wind:.9,...o}]);
export const pstates=w=>{const S=states(w),n=LOAD[w].h.length,back=n?{sh:[TR,TR2]}:{};
  S.run=row('Sprint_Loop',0,.667,10,{wind:1.4,...back},0); /* the ninja run: blade trailing behind him */
  S.dash=[['Sprint_Loop',.1,{wind:2.4,...back}],['Sprint_Loop',.17,{wind:2.4,...back}],['Sprint_Loop',.43,{wind:2.4,...back}],['Sprint_Loop',.5,{wind:2.4,...back}]];
  S.adash=[['Sprint_Loop',.1,{wind:2.4,...back}],['Sprint_Loop',.14,{wind:2.4,...back}]];
  S.bdash=[['NinjaJump_Land',.1,{wind:-.4}],['NinjaJump_Start',.1,{wind:-.4}],['NinjaJump_Land',.2,{wind:-.4}]];
  const a=n?{sh:[TR,TR2]}:{};S.air=[['NinjaJump_Start',.08,a],['NinjaJump_Start',.2,a],['NinjaJump_Start',.4,a],['NinjaJump_Start',.7,a],['Jump_Loop',1.2,a],['NinjaJump_Land',0,a]];
  delete S.win;return S};
/* he vanishes low and comes back out of the same crouch */
const swap=P([['NinjaJump_Start',0],['NinjaJump_Land',.18],['NinjaJump_Land',.12],['NinjaJump_Land',.3],['NinjaJump_Land',.5],['NinjaJump_Land',.7]],[1,2,0,11],[3,3,11,16],[4,6,16,30]);
const palm=(c,t,l)=>[c,t,{l:['Melee_Hook',l]}];
const bare={
  jab:atk('Punch_Jab',[.05,.2,.4,.72]),cross:atk('Punch_Cross',[.08,.25,.45,.8]),
  palm:{f:[palm('Spell_Simple_Enter',.02,.08),palm('Spell_Simple_Enter',.08,.14),palm('Spell_Simple_Enter',.16,.2),palm('Spell_Simple_Shoot',.08,.3),palm('Spell_Simple_Shoot',.15,.35),palm('Spell_Simple_Shoot',.22,.38),palm('Spell_Simple_Shoot',.35,.42),palm('Spell_Simple_Enter',.4,.46),['Punch_Jab',.72],['Punch_Jab',.86]],seg:[[1,3],[4,6],[7,10]]},
  hook:atk('Melee_Hook',[.02,.27,.36,.47]),
  sweep:{f:[['NinjaJump_Land',.15],['Slide_Start',.14],['Slide_Start',.21],['Slide_Start',.28],['Slide_Start',.35],['Slide_Start',.4],['Slide_Exit',.1],['Slide_Exit',.22],['Slide_Exit',.34],['Slide_Exit',.48]],seg:[[1,2],[3,6],[7,10]]},
  upper:{f:[['OverhandThrow',.56],['OverhandThrow',.46],['OverhandThrow',.39],['OverhandThrow',.35],['OverhandThrow',.33],['OverhandThrow',.3],['OverhandThrow',.22],['OverhandThrow',.14],['OverhandThrow',.05]],seg:[[1,3],[4,6],[7,9]]},
  airjab:atk('Punch_Jab',[.05,.2,.4,.72],JN),airup:{f:[['OverhandThrow',.5,JN],['OverhandThrow',.4,JN],['OverhandThrow',.36,JN],['OverhandThrow',.33,JN],['OverhandThrow',.3,JN],['OverhandThrow',.2,J],['OverhandThrow',.1,J]],seg:[[1,2],[3,5],[6,7]]},
  airslam:atk('OverhandThrow',[.11,.36,.5,.8],JN),
  dive:{f:[['NinjaJump_Start',.3],['NinjaJump_Start',.5],['Slide_Start',.28,{dy:.35}],['Slide_Start',.33,{dy:.35}],['Slide_Start',.36,{dy:.35}],['NinjaJump_Land',.05]],seg:[[1,2],[3,5],[6,6]]},
  toss:atk('OverhandThrow',[.08,.36,.5,1.15]),swap};
const gaunts={...bare,
  lunge:P([['NinjaJump_Land',.15],['NinjaJump_Land',.1],['Sprint_Loop',.1,{wind:2.4}],['Sprint_Loop',.17,{wind:2.4}],['Punch_Cross',.27],['Punch_Cross',.36],['Punch_Cross',.42],['Punch_Cross',.6],['Punch_Cross',.8],['Punch_Jab',0]],[1,2,0,8],[3,4,8,15],[5,7,15,20],[8,10,20,30]),
  lunge2:P(row('Melee_Hook',.04,.46,10,{}),[1,4,0,4],[6,8,4,11],[9,10,11,27]),
  whirl:P([['OverhandThrow',.08],['OverhandThrow',.16],...spin({}),['OverhandThrow',.3],['OverhandThrow',.34],['Sword_Regular_C',.83],['Sword_Regular_C',.95],['Sword_Regular_C',1.2],['Sword_Regular_C',1.45],['Sword_Regular_C',1.7]],[1,2,0,10],[3,10,10,22],[3,10,22,34],[3,10,34,46],[11,12,46,53],[13,14,53,60],[15,17,60,72])};
/* sword moves all his blade sets share */
const cut={
  s1:atk('Sword_Regular_A',[.05,.265,.34,.43],{},[3,4,5]),s2:face(atk('Sword_Regular_B',[.08,.255,.3,.53],{},[3,4,5]),[0,.3,.95],F,F,[0,-.25,.97]),s3:face(atk('Sword_Regular_C',[.2,.8,.98,2],{},[5,3,6]),[0,.1,.99],[0,-.2,.98],[0,-.35,.94]),
  cleave:atk('Sword_Attack',[.1,.48,.58,1.25]),low:face(atk('Sword_Regular_B',[.08,.255,.3,.53],{l:['Crouch_Idle_Loop',0]}),[0,-.2,.98],[0,-.35,.94],[0,-.45,.89]),rise:atk('Sword_Regular_A',[.12,.265,.36,.43]),
  aircut:face(atk('Sword_Regular_B',[.08,.255,.3,.53],JN),[0,-.15,.98],[0,-.35,.93],[0,-.5,.86]),airrise:atk('Sword_Regular_A',[.07,.265,.34,.43],JN),airfall:face(atk('Sword_Attack',[.2,.49,.56,.9],JN),[0,-.2,.98],[0,-.5,.86],[0,-.65,.75]),
  plunge:{f:[['Sword_Attack',.26,JN],['Sword_Attack',.34,JN],['Sword_Attack',.48,{...JN,sh:[DOWN,DOWN]}],['Sword_Attack',.51,{...JN,sh:[DOWN,DOWN]}],['Sword_Attack',.55,{...JN,sh:[DOWN,DOWN]}],['Sword_Attack',.89,J]],seg:[[1,2],[3,5],[6,6]]},
  thrust:face(atk('Sword_Dash',[.1,.3,.35,1.5]),F),
  toss:{f:[...row('OverhandThrow',.08,.33,4,{}),['OverhandThrow',.4,{ns:1}],['OverhandThrow',.48,{ns:1}],...row('OverhandThrow',.6,1.2,4,{ns:1})],seg:[[1,4],[5,6],[7,10]]},swap};
const run=i=>['Sprint_Loop',[.1,.17,.43,.5][i],{wind:2.4,sh:[TR,TR2]}];
const sword={...cut,
  cdash:P([['Sword_Regular_A',.05],['Sword_Regular_A',.11],['Sword_Regular_A',.16],run(0),run(1),['Sword_Regular_A',.265],['Sword_Regular_A',.3],['Sword_Regular_A',.34],['Sword_Regular_B',.2],['Sword_Regular_B',.26,{sh:[[0,.25,.97]]}],['Sword_Regular_B',.3,{sh:[[0,-.2,.98]]}],['Sword_Regular_B',.42],['Sword_Regular_B',.53],['Sword_Idle',0,{sh:[LOW]}]],[1,3,0,8],[4,5,8,17],[6,8,17,22],[9,9,22,23],[10,11,23,28],[12,14,28,45]),
  rift:P([['Crouch_Idle_Loop',0,{sh:[LOW]}],['Crouch_Idle_Loop',.6,{sh:[LOW]}],...spin({}),['Sword_Regular_C',.5],['Sword_Regular_C',.67],['Sword_Regular_C',.8,{sh:[[0,.1,.99]]}],['Sword_Regular_C',.92,{sh:[[0,-.25,.97]]}],['Sword_Regular_C',1.2,{sh:[[0,-.3,.95]]}],['Sword_Regular_C',1.5],['Sword_Regular_C',1.9]],[1,2,0,10],[3,10,10,20],[3,10,20,30],[3,10,30,40],[11,12,40,46],[13,14,46,53],[15,17,53,64])};
const fused={...cut,
  pull:atk('Punch_Jab',[.05,.2,.4,.72],{sh:[LOW]}),
  cyc:P([['OverhandThrow',.14],...spin({}),['Sword_Regular_A',.05],['Sword_Regular_A',.11]],[1,1,0,3],[2,9,3,12],[2,9,12,21],[2,9,21,29],[10,11,29,38]),
  cross:P([['Sword_Regular_A',.13],['Sword_Regular_A',.21],['Sword_Regular_A',.265],['Sword_Regular_A',.31],['Sword_Regular_A',.37],['Sword_Regular_B',.18],['Sword_Regular_B',.26,{sh:[[0,.25,.97]]}],['Sword_Regular_B',.3,{sh:[[0,-.2,.98]]}],['Sword_Regular_B',.4],['Sword_Regular_B',.53],['Sword_Idle',0,{sh:[LOW]}]],[1,2,0,7],[3,4,7,11],[5,6,11,15],[7,8,15,20],[9,11,20,37]),
  breaker:P([['Sword_Regular_A',.05],['Sword_Regular_A',.14],run(0),run(1),['Sword_Regular_A',.265],['Sword_Regular_A',.31],['Sword_Regular_A',.37],['Melee_Hook',.16],['Melee_Hook',.27],['Melee_Hook',.33],['Melee_Hook',.36],['Sword_Heavy_Combo',2.47],['Sword_Heavy_Combo',2.63],['Sword_Heavy_Combo',2.8],['Sword_Heavy_Combo',3.3],['Sword_Heavy_Combo',3.6],['Sword_Heavy_Combo',3.9]],[1,2,0,7],[3,4,7,16],[5,7,16,21],[8,8,21,24],[9,11,24,30],[12,12,30,33],[13,14,33,42],[15,17,42,53]),
  over:P([['OverhandThrow',.08],['OverhandThrow',.16],...spin({}),['Sword_Heavy_Combo',2.3],['Sword_Heavy_Combo',2.5],['Sword_Heavy_Combo',2.63],['Sword_Heavy_Combo',2.8],['Sword_Heavy_Combo',3.3],['Sword_Heavy_Combo',3.6],['Sword_Heavy_Combo',3.9]],[1,2,0,9],[3,10,9,18],[3,10,18,27],[3,10,27,36],[3,10,36,45],[11,12,45,50],[13,14,50,58],[15,17,58,73])};
const FF={sh:[F,F]},stabR=['Punch_Cross',.33,{sh:[F,LOW]}],stabL=['Punch_Jab',.3,{sh:[LOW,F]}],pre=['Punch_Jab',.05,{sh:[[0,.3,.95],[0,-.1,1]]}];
const twin={...cut,
  bite1:{f:[pre,['Punch_Cross',.17,{sh:[F,LOW]}],['Punch_Cross',.27,{sh:[F,LOW]}],stabR,['Punch_Cross',.4,{sh:[F,LOW]}],['Punch_Cross',.6,{sh:[F,LOW]}],pre],seg:[[1,2],[3,5],[6,7]]},
  bite2:{f:[pre,['Punch_Jab',.14,{sh:[LOW,F]}],['Punch_Jab',.22,{sh:[LOW,F]}],stabL,['Punch_Jab',.4,{sh:[LOW,F]}],['Punch_Jab',.55,{sh:[LOW,F]}],pre],seg:[[1,2],[3,5],[6,7]]},
  jaws:{f:[['OverhandThrow',.16,{out:1}],['OverhandThrow',.22,{out:1}],['Push_Loop',0,{sh:[[0,.45,.9],[0,-.4,.92]]}],['Push_Loop',.2,{sh:[[0,.2,.98],[0,-.2,.98]]}],['Push_Loop',.4,{sh:[[0,-.3,.95],[0,.35,.94]]}],['Push_Loop',.6,{sh:[[0,-.4,.92],[0,.4,.92]]}],pre,['Sword_Idle',0,{sh:[LOW,UP]}]],seg:[[1,2],[3,5],[6,8]]},
  fang:P([['NinjaJump_Land',.15,{sh:[TR,TR2]}],run(0),run(1),['Sword_Regular_A',.265],['Sword_Regular_A',.31],['Sword_Regular_A',.37],['OverhandThrow',.5,{sh:[DOWN,DOWN]}],['OverhandThrow',.38,{sh:[F,F]}],['OverhandThrow',.34,{sh:[UP,UP]}],['OverhandThrow',.3,{sh:[UP,UP]}],['OverhandThrow',.2,{sh:[UP,LOW]}],['Sword_Idle',0,{sh:[LOW,UP]}]],[1,1,0,6],[2,3,6,14],[4,6,14,19],[7,7,19,21],[8,10,21,28],[11,12,28,42]),
  eclipse:P([pre,['Punch_Cross',.17,{sh:[F,LOW]}],stabR,['Punch_Cross',.45,{sh:[F,LOW]}],stabL,['Punch_Jab',.5,{sh:[LOW,F]}],['OverhandThrow',.22,{sh:[UP,UP]}],['OverhandThrow',.32,{sh:[UP,UP]}],['Sword_Heavy_Combo',2.63,{sh:[[0,-.35,.94],[0,-.62,.78]]}],['Sword_Heavy_Combo',2.8,{sh:[[0,-.45,.89],[0,-.62,.78]]}],['Sword_Heavy_Combo',3.3,{sh:[[0,-.45,.89],[0,-.62,.78]]}],['Sword_Regular_C',1.6,{sh:[LOW,LOW]}],['Sword_Idle',0,{sh:[LOW,UP]}]],[1,2,0,8],...lin(0,8,9).map(j=>[j%2?5:3,j%2?6:4,8+j*4,12+j*4]),[7,8,44,47],[9,10,47,58],[11,13,58,70])};
export const ANIMS={0:bare,1:sword,2:gaunts,3:fused,5:twin};if(CARDS)for(const w in ANIMS)Object.assign(ANIMS[w],cardMoves(+w)); /* skill cards: the same moves as Juggernaut, on his body */
const fist={'m.0':'jab','m.1':'hook','m.2':'sweep','m.3':'upper','m.4':'upper','m.5':'sweep','m.6':'cross','m.7':'palm','m.8':'upper','ab.0':'hook','ab.1':'toss','ab.2':'cross',sup:'palm','air.0':'airjab','air.1':'dive','air.2':'airup','air.3':'airslam','air.4':'airup','air.5':'airslam','cab.0':'toss','rec.0':'swap',thr:'toss',cnt:'cross'};
const bl={'m.0':'s1','m.1':'cleave','m.2':'low','m.3':'rise','m.4':'s1','m.5':'s1','m.6':'s2','m.7':'s3','m.8':'rise','ab.0':'thrust','ab.1':'cleave','ab.2':'rise','air.0':'aircut','air.1':'plunge','air.2':'airrise','air.3':'airfall','air.4':'airrise','air.5':'airfall','cab.0':'toss','rec.0':'swap',cnt:'thrust'};
export const KEYS={0:fist,1:{...bl,'ab.0':'cdash',sup:'rift'},2:{...fist,'m.0':'cross','m.4':'cross','m.5':'cross','m.6':'jab','m.7':'hook','ab.0':'lunge','ab.0.next':'lunge2',sup:'whirl'},
  3:{...bl,'m.0':'pull','m.4':'pull','m.5':'pull','m.6':'cyc','m.7':'cross','ab.0':'breaker',sup:'over'},5:{...bl,'m.0':'bite1','m.4':'bite1','m.5':'bite1','m.6':'bite2','m.7':'jaws','ab.0':'fang',sup:'eclipse'}};cardKeys(KEYS);
export const sets=()=>{const O={};for(const w of[0,1,2,3,5]){const S=pstates(w);for(const k in S)O[`s${w}_${k}`]={w,f:S[k]};for(const a of new Set(Object.values(KEYS[w])))O[`s${w}_a_${a}`]={w,...ANIMS[w][a]}}return limbSets(O)};
