// Random numbers for the rules. In an online fight every game draws the same row of numbers from the same seed; alone it is plain Math.random.
export const RNG={on:0,s:1};
export const rnd=()=>{if(!RNG.on)return Math.random();let t=RNG.s=RNG.s+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
/* for what only this screen shows: does not use up a shared number */
export const mineOnly=fn=>{const k=RNG.on;RNG.on=0;try{return fn()}finally{RNG.on=k}};
