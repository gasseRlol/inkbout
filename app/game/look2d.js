// The drawn 2D look: few flat colours, hard shadow shapes, ink lines inside and out, real low-res pixels.
import*as T from'three';
/* shadow, main, light for each material */
const hx=R=>R.map(r=>r.map(h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16))));
export const PALS={phantom:{RAMP:hx([['15121d','2f2b38','5a5466'],['47207c','7d38c6','a96cf0'],['544e5e','857e90','bdb6c8'],['8f80a0','cdbedb','f6effc'],['300a3d','5c1a74','8d3fac'],['b52cec','e452ff','ffb0ff'],['5c0f22','ae222f','e0463e']]),KEY:[[42,38,48],[125,56,198],[125,118,134],[200,186,214],[90,24,112],[228,82,255],[190,20,30]]}};
const RAMP=[['17152a','353249','5d5b78'],['7d4526','dc9a38','ffdc7c'],['58122a','ae222f','dd4238'],['a08f98','efe3cf','fffaf0'],['5a3630','9c6c3e','dcae66'],['a83210','ff7a1a','ffc25a']].map(r=>r.map(h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16))));
const KEY=[[47,43,53],[217,160,74],[163,38,44],[236,224,204],[107,75,48],[255,122,26]],INK=[14,9,22];
const mkLut=(KEY,red)=>{const LUT=new Uint8Array(32768);for(let i=0;i<32768;i++){const r=(i>>10)*8+4,g=(i>>5&31)*8+4,b=(i&31)*8+4,mx=Math.max(r,g,b),mn=Math.min(r,g,b);let k=0,best=1e9;for(let q=0;q<KEY.length;q++){const c=KEY[q],d=(r-c[0])**2+(g-c[1])**2+(b-c[2])**2;if(d<best){best=d;k=q}}if(red&&r===mx&&mx>95&&mx-mn>mx*.62&&(g-b)<(mx-mn)*.22)k=2;if(red&&r>215&&g<150&&b<60)k=5;LUT[i]=k}return LUT};
PALS.arcanist={KEY:[[42,36,56],[116,52,188],[107,85,104],[178,148,138],[74,31,110],[222,108,255],[124,74,68]],RAMP:hx([['14111f','2a2438','4b4260'],['43207a','7434bc','a566f0'],['3a2c3c','6b5568','9a8294'],['7a5e5a','b99c90','ead2c2'],['2c1048','4f2680','7c46b0'],['b040ec','de6cff','ffc4ff'],['43262a','7c4a44','aa6e5c']])};
PALS.jugg={RAMP,KEY};for(const k in PALS)PALS[k].LUT=mkLut(PALS[k].KEY,k==='jugg');
export function stage2d(size=256,span=3.4,K=3,pal='jugg'){const{RAMP,LUT}=PALS[pal]||PALS.jugg,gw=pal==='phantom'?1.3:2;const H=size*K,r=new T.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});r.setSize(H,H,false);r.setClearColor(0,0);
 const s=new T.Scene(),turn=new T.Group();s.add(turn);turn.rotation.y=-.42;s.add(new T.AmbientLight(0xffffff,Math.PI));
 const h=span/2,c=new T.OrthographicCamera(-h,h,h,-h,7,13);c.position.set(-10,span*.25,0);c.lookAt(0,span*.25,0);
 const mk=n=>{const v=document.createElement('canvas');v.width=v.height=n;return[v,v.getContext('2d',{willReadFrequently:true})]},[,hg]=mk(H),[cv,g]=mk(size);
 const dm=new T.MeshDepthMaterial({side:T.DoubleSide}),nm=new T.MeshNormalMaterial({side:T.DoubleSide});
 const grab=o=>{s.overrideMaterial=o;r.render(s,c);hg.clearRect(0,0,H,H);hg.drawImage(r.domElement,0,0);return hg.getImageData(0,0,H,H).data};
 const N=size*size,on=new Uint8Array(N),mt=new Uint8Array(N),dp=new Float32Array(N),li=new Float32Array(N),tn=new Uint8Array(N);
 return{scene:turn,renderer:r,canvas:cv,at(v){v.project(c);return[+((v.x+1)/2*size).toFixed(1),+((1-v.y)/2*size).toFixed(1)]},shot(){const A=grab(null),D=grab(dm),M=grab(nm);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const n=[0,0,0,0,0,0,0];let q=0,z=0,l=0;for(let v=0;v<K;v++)for(let u=0;u<K;u++){const i=((y*K+v)*H+x*K+u)*4;if(A[i+3]<128)continue;q++;n[LUT[(A[i]>>3)<<10|(A[i+1]>>3)<<5|A[i+2]>>3]]++;z=Math.max(z,D[i]);l+=(M[i]/127.5-1)*.42+(M[i+1]/127.5-1)*.78+(M[i+2]/127.5-1)*.46}
   const i=y*size+x;on[i]=q*2>=K*K?1:0;let b=0;for(let k=1;k<7;k++)if(n[k]*(k===1?1.25:k===5?gw:1)>n[b])b=k;mt[i]=b;dp[i]=z;li[i]=q?l/q:0}
  /* light smoothed over the part it is on, so shadows become clean shapes */
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x;if(!on[i])continue;let a=0,w=0;for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const X=x+u,Y=y+v,j=Y*size+X;if(X<0||Y<0||X>=size||Y>=size||!on[j]||Math.abs(dp[j]-dp[i])>4)continue;a+=li[j];w++}a/=w;tn[i]=a<.16?0:a>.8?2:1}
  const I=g.createImageData(size,size),O=I.data;for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x,nb=[x?i-1:-1,x<size-1?i+1:-1,y?i-size:-1,y<size-1?i+size:-1];let c=null;
   if(on[i]){c=RAMP[mt[i]][tn[i]];/* a part passing in front draws an ink line on what is behind it */if(nb.some(j=>j>=0&&on[j]&&dp[j]-dp[i]>5))c=INK;else if(!nb.some(j=>j>=0&&on[j]&&mt[j]===mt[i])){const j=nb.find(j=>j>=0&&on[j]);if(j!==undefined)c=RAMP[mt[j]][tn[j]]}}
   else if(nb.some(j=>j>=0&&on[j]))c=INK;
   if(c){O[i*4]=c[0];O[i*4+1]=c[1];O[i*4+2]=c[2];O[i*4+3]=255}}
  g.putImageData(I,0,0);return cv}}}
