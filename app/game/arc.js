// The Arcanist's own moves: one kit per weapon and per fusion, each file in arc/ brings a few. A file that fails to load is reported and left out.
const FILES=['bare','blades','fists','boots','orbs'];
export const ARC={},ARCPOSE={};
await Promise.all(FILES.map(async n=>{try{const m=await import(`./arc/${n}.js`);Object.assign(ARC,m.KIT);Object.assign(ARCPOSE,m.POSE)}catch(e){console.error('arc/'+n,e)}}));

/* the orb of Phantom and Juggernaut: {class:{weapon:{slot:move, or old move => move}}} */
export const PJ={phantom:{},jugg:{}},PJPOSE={phantom:{},jugg:{}};
try{const m=await import('./arc/pj.js');for(const c in PJ){Object.assign(PJ[c],m.KIT[c]);Object.assign(PJPOSE[c],m.POSE[c])}}catch(e){console.error('arc/pj',e)}
