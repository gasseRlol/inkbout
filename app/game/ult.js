// One ultimate per class, on G. Each is an event: time stops for a scene (IN), then there is a moment to get away, and whoever is caught gets the closing scene (OUT).
// It fills with the harm he does: one and a half health bars. Guard and deflect do not stop it. Leave the ring, get behind a wall (Red Horizon), or jump the wave (Earthbreaker).
import{rnd}from'./rng.js';import{add,pic,tex,up,finish,area,spot,mv,ctx}from'./magic.js';import{W,floorAt,ray,R}from'./world.js';
const hy=Math.hypot,during=(f,m)=>f.st==='atk'&&f.mv===m;
const fx=(...a)=>ctx().fx(...a),snd=(...a)=>ctx().snd(...a),shake=(...a)=>ctx().shake(...a);
export const REACH={phantom:1500,jugg:2000,arcanist:850},CRASH=650;
/* a picture flat on the floor (or, from below, on the sky); never in front of what stands there */
const flat=(s,x,y,z,w,rot=0,sky=0)=>{s.position.set(x,y+(sky?0:6),z);s.rotation.set(sky?Math.PI/2:-Math.PI/2,0,rot);s.scale.set(w,w,1);s.renderOrder=-2};
/* this far, and no further: the circle on the floor, and marks along it that also show on steps and behind walls */
const RIM=236/84/2*2;
function ring(f,x,y,z,r,n,post){const q=add({by:f,k:'ultring',go(q){const t=q.t;if(t>n||f.st==='ko'){finish(q);return}flat(q.S[0],x,y+2,z,r*RIM*(1+Math.sin(t*.5)*.008),t*.004);
  if(post)/* it beats outwards, so that whoever is inside sees it */flat(q.S[post+1],x,y+3,z,r*RIM*((t%21)/21));for(let i=1;i<=(post||0);i++){const a=i/post*6.2832,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;q.S[i].visible=Math.abs(X)<W.X&&Math.abs(Z)<W.Z;up(q.S[i],X,floorAt(X,Z,y+60),Z,74,Math.min(1,t/10)*(.8+.2*Math.sin(t*.4+i)))}
  if(!post&&t%4===1)for(let i=0;i<9;i++){const a=i/9*6.2832+t*.03,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;fx('glintR',X,floorAt(X,Z,y+60)+22,Z,f,[0,1,0],1.1)}}});pic(q,'a_u_ring');for(let i=0;i<(post||0);i++)pic(q,'a_u_cut');if(post)pic(q,'a_u_ring')}
/* what it leaves on the floor for a while */
function scar(f,n,x,y,z,w,life){const q=add({by:f,k:'scar',go(q){const t=q.t,s=q.S[0];if(t>life){finish(q);return}flat(s,x,y,z,w*Math.min(1,.5+t/8));s.material.uniforms.uA.value=t>life-50?(life-t)/50*.9:1}});pic(q,n)}
/* a falling rock: x, y, z is where its glowing end is */
const rock=(s,x,y,z,w,k)=>ctx().drawFlat(s,x,y+w*s.material.uniforms.map.value.image.height/s.material.uniforms.map.value.image.width*k,z,w,0);
const hit=(f,e,h,d)=>{const l=hy(e.x-f.x,e.z-f.z)||1;return ctx().hurt(f,e,{hs:40,kb:[0,0],stop:6,ult:1,...h},d||[(e.x-f.x)/l,(e.z-f.z)/l],[e.x,e.y+80,e.z],1)};
const seen=(f,e)=>{const a=[f.x,f.y+92,f.z],v=[e.x-a[0],e.y+80-a[1],e.z-a[2]],l=hy(...v)||1;return l<130||!ray({x:a[0],y:a[1],z:a[2]},{x:v[0]/l,y:v[1]/l,z:v[2]/l},l-20,b=>b.soft||b.prop)};

/* ================= the film ================= */
const ease=k=>k<=0?0:k>=1?1:k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>ease((t-a)/(b-a)),G=()=>ctx().G;
const film=(k,f,n,V=[],o={})=>{const g=G();if(g.cine)return false;const d=[Math.sin(f.yaw),Math.cos(f.yaw)];g.cine={k,cls:f.cls,f,t:0,n,V,d,r:[-d[1],d[0]],o:[f.x,f.y,f.z],q:{by:f,S:[],B:[]},pose:null,...o};for(const e of g.F){e.kick=null}return true};
/* a place seen from him: ahead, to his right, up */
const from=(c,a,s,y,o=c.o)=>[o[0]+c.d[0]*a+c.r[0]*s,o[1]+y,o[2]+c.d[1]*a+c.r[1]*s];
const cut=(p,at,fov=50,roll=0)=>[...p,...at,fov,roll];
const put=(f,x,y,z)=>{f.x=x;f.y=y;f.z=z;f.px=[x,y,z,f.yaw]},face=(f,x,z)=>{f.yaw=Math.atan2(x,z);f.px=[f.x,f.y,f.z,f.yaw]};
const loud=(k)=>ctx().snd(k),jolt=n=>{const g=G();g.shake=Math.max(g.shake,n)},flash=n=>{G().imp=n};
export function begin(f){f.ulP=null;const y=f.y;/* from the air he comes down first: all of it happens on the ground */if(film('in',f,IN[f.cls].n)){const c=G().cine;c.o[1]=floorAt(f.x,f.z,y+30);c.y0=y;f.vx=f.vy=f.vz=0}}
/* one tick of the scene; the fight stands still meanwhile */
export function roll(){const g=G(),c=g.cine,S=(c.k==='in'?IN:OUT)[c.cls];c.t++;if(c.k==='in'&&c.t<=30&&c.y0>c.o[1])put(c.f,c.f.x,mix(c.y0,c.o[1],(c.t/30)**2),c.f.z);S.go(c,c.t,c.f);if(c.t>=c.n){finish(c.q);g.cine=null;g.sky={cls:c.cls,until:g.t+(c.k==='in'?110:40)};S.end?.(c,c.f)}}
export const shot=(c,t)=>(c.k==='in'?IN:OUT)[c.cls].cam(c,t);
/* how dark the world gets behind them: [colour of the class, all black] */
export const gloom=(c,t)=>c.k==='in'?[ease(t/16),0]:OUT[c.cls].gloom(t);
export const TINT={phantom:[.66,.05,.1],jugg:[.95,.36,.05],arcanist:[.42,.16,.9]};

const IN={
 /* low, the blade lit. He is a streak, a row of cuts stands up behind him, and he goes up over it */
 phantom:{n:122,go(c,t,f){const[x,y,z]=c.o,q=c.q,P=[[190,-330],[330,250],[120,0]],j=t<42?-1:Math.min(2,(t-42)/6|0);
   if(t===1){loud('charge');for(let i=0;i<7;i++)pic(q,'a_u_cut');for(let i=0;i<3;i++)pic(q,'a_u_line');pic(q,'a_u_burst')}
   const C=q.S.slice(0,7),L=q.S.slice(7,10),b=q.S[10];c.pose=t<42?['a_u_low',t/42]:t<62?['a_u_cut',j%2]:t<88?['a_u_sheath',0]:['a_u_wide',(t-88)/14];
   if(t<42&&t%5===0)fx('smoke',...from(c,-70-rnd()*70,rnd()*220-110,10+rnd()*20),f,[0,1,0],.5);if(t===24){fx('glint',...from(c,34,-30,70),f,[0,1,0],1.6);loud('tell')}
   if(t>=42&&t<60&&(t-42)%6===0){ctx().ghost(f);const p=j<2?from(c,P[j][0],P[j][1],0):c.o,d=[p[0]-f.x,p[2]-f.z];put(f,...p);if(hy(...d)>1)face(f,...d);ctx().ghost(f);loud('dash');loud('slash');jolt(8)}if(t===60)face(f,...c.d);
   L.forEach((s,i)=>{const k=t-42-i*6,A=i?P[i-1]:[0,0],B=P[i];s.visible=k>=0&&k<11;if(s.visible){const m=from(c,(A[0]+B[0])/2,(A[1]+B[1])/2,80);ctx().drawFlat(s,...m,560,[.12,-.16,.06][i]);s.scale.y*=.5*(1-k/11)}});
   C.forEach((s,i)=>{const k=t-62-i*2.4,p=from(c,-90-(i%2)*70,(i-3)*150,0);s.visible=k>=0&&k<34+i;if(s.visible){up(s,p[0],y,p[2],[150,190,230,170,240,180,150][i],Math.min(1,k/3)*(k>26?Math.max(.05,1-(k-26)/9):1),i%2?1:-1);if(k<1){loud('slash');jolt(9)}}});
   if(t>=88){const k=ease((t-88)/12);put(f,x,y+k*230,z);if(t===88){loud('dash');fx('dust',x,y+6,z,f,[0,1,0],2)}}b.visible=t>=88&&t<104;if(b.visible)up(b,x,y,z,420,Math.min(1,(t-88)/4)*(t>98?(104-t)/6:1));
   if(t===102){loud('super');loud('shatter');jolt(20);fx('ring',x,y+300,z,f,[0,1,0],4)}},
  cam(c,t){if(t<42)return cut(from(c,mix(170,128,t/42),mix(-90,-60,t/42),mix(34,46,t/42)),from(c,0,0,70),42,.07);if(t<88)return cut(from(c,mix(640,700,(t-42)/46),mix(90,-60,(t-42)/46),mix(120,90,(t-42)/46)),from(c,40,0,130),60,-.04);const k=ease((t-88)/26);return cut(from(c,mix(260,215,k),mix(-120,-60,k),mix(30,150,k)),from(c,0,0,mix(110,315,k)),62,.06)},
  end(c,f){put(f,...c.o);face(f,...c.d);f.vx=f.vy=f.vz=0}},
 /* both fists up, both fists in the ground, and the ground gives */
 jugg:{n:122,go(c,t,f){const[x,y,z]=c.o,q=c.q,K=38;if(t===1){loud('charge');for(const n of['a_u_vein','a_u_crack'])pic(q,n);for(let i=0;i<11;i++)pic(q,'a_u_erupt')}c.pose=['a_u_quake',t<K-6?.1:t<K?.55:1];
   const[v,g,...E]=q.S;v.visible=g.visible=t>=K;if(t>=K){flat(g,x,y,z,mix(120,CRASH*2.1,ease((t-K)/26)));flat(v,x,y-1,z,mix(200,3400,ease((t-K-6)/50)),.35)}
   E.forEach((s,i)=>{const k=t-K-26-i*2,a=Math.atan2(c.d[1],c.d[0])+.75+(i+.5)/11*4.78,r=560+(i%3)*110;s.visible=k>=0;if(k>=0)up(s,x+Math.cos(a)*r,y,z+Math.sin(a)*r,210+(i%4)*50,Math.min(1,k/6)*(.88+.12*Math.sin(t*.9+i*2)),i%2?1:-1);if(k>=0&&k<1&&i%3===0)loud('heavy')});
   if(t===26)loud('swish');if(t===K){for(const s of['ko','heavy','shatter','super'])loud(s);flash(4);jolt(42);fx('ground',x,y+5,z,f,[0,1,0],3);fx('dust',x,y+8,z,f,[0,1,0],2.6)}if(t>K&&t%3===0)jolt(10);if(t>62&&t%5===0){const a=rnd()*6.28,r=80+rnd()*300;fx('dust',x+Math.cos(a)*r,y+20,z+Math.sin(a)*r,f,[0,1,0],1.4)}},
  cam(c,t){if(t<38)return cut(from(c,mix(210,180,t/38),mix(80,55,t/38),mix(20,40,t/38)),from(c,0,0,mix(105,95,t/38)),58,.06);if(t<62)return cut(from(c,mix(170,200,(t-38)/24),mix(-70,-90,(t-38)/24),34),from(c,20,0,46),52,-.07);const k=ease((t-62)/46);return cut(from(c,mix(330,960,k),mix(-110,-300,k),mix(120,720,k)),from(c,0,0,mix(60,40,k)),60,0)}},
 /* the light goes up out of his hands, and the sky opens */
 arcanist:{n:126,go(c,t,f){c.sky||=[c.o[0]+c.d[0]*900,c.o[1]+850,c.o[2]+c.d[1]*900];const[x,y,z]=c.o,p=c.q;c.pose=t<40?['a_u_hold',0]:['a_u_wide',(t-40)/16];if(t===1){loud('charge');pic(p,'a_core');pic(p,'a_u_rift');pic(p,'a_u_rift');for(let i=0;i<6;i++)pic(p,'a_u_met')}
   const[s,o,w,...M]=p.S,h=from(c,40,0,100);s.visible=t<78;const k=t<40?0:ease((t-40)/34);ctx().drawFlat(s,h[0],h[1]+k*640,h[2],t<40?mix(10,50,ease(t/36)):84,t*.08);/* the wheel behind him */{const b=from(c,-46,0,104);w.visible=t>14&&t<40;ctx().drawFlat(w,...b,mix(10,250,ease((t-14)/14)),t*.05)}
   if(t<40&&t%5===0){const a=rnd()*6.28;fx('glint',h[0]+Math.cos(a)*44,h[1]+rnd()*40-20,h[2]+Math.sin(a)*44,f,[0,1,0],.4)}if(t===42){loud('dash');fx('ring',h[0],h[1],h[2],f,[0,1,0],1.8);jolt(6)}
   const S0=c.sky;o.visible=t>=78;if(t>=78){flat(o,S0[0],S0[1],S0[2],mix(60,2100,ease((t-78)/22)),t*.03,1);if(t===78){loud('super');loud('shatter');jolt(16)}}
   M.forEach((m,i)=>{const k=(t-90-i*4)/22,a=i*2.4,r=180+(i%3)*190;m.visible=k>0&&k<1;if(m.visible)rock(m,S0[0]+Math.cos(a)*r,S0[1]-k*k*900,S0[2]+Math.sin(a)*r,130+(i%3)*50,.3);if(k>0&&k<.05)loud('swish')})},
  cam(c,t){if(t<40)return cut(from(c,mix(190,150,t/40),mix(56,34,t/40),112),from(c,20,0,108),46,-.05);if(t<78)return cut(from(c,-250,130,mix(70,30,(t-40)/38)),from(c,70,0,mix(110,520,ease((t-44)/30))),62,.04);return cut(from(c,-230,-80,34),[mix(c.o[0],c.sky[0],.5),c.o[1]+mix(330,360,(t-78)/40),mix(c.o[2],c.sky[2],.5)],68,0)}}};

const OUT={
 /* black. He goes through them again and again, stands with his back to them, and then it all opens */
 phantom:{n:166,gloom:t=>[1,t>138?1-(t-138)/28:Math.min(1,t/5)],go(c,t,f){const V=c.V,b=t<44?8:5,n=V.length;for(const e of V){e.t=4+(t%5<2?1:0);e.px=[e.x,e.y,e.z,e.yaw]}
   if(t<92&&(t<44?(t-1)%8===0:(t-44)%5===0)){const i=t<44?(t-1)/8:6+(t-44)/5,e=V[i%n],a=i*2.4+.5,d=[Math.cos(a),Math.sin(a)];ctx().ghost(f);put(f,e.x+d[0]*115,e.y+(i%3===1?46:0),e.z+d[1]*115);face(f,d[0],d[1]);ctx().ghost(f);c.e=e;c.a=a;c.i=i;c.pose=['a_u_cut',i%2];e.flash=6;fx(i%2?'slash2':'slash',e.x,e.y+84,e.z,f,[d[0],(i%3-1)*.7,d[1]],3.2,i*47);fx('speed',e.x-d[0]*60,e.y+80,e.z-d[1]*60,f,[d[0],0,d[1]],2.6);if(i%3===0)fx('blood',e.x,e.y+85,e.z,f,[d[0],.4,d[1]],1);loud('slash');loud(i%3?'hit':'heavy');jolt(7)}
   if(t===92){const e=V[0];ctx().ghost(f);put(f,...from(c,190,0,0,[e.x,e.y,e.z]));face(f,...c.d);c.pose=['a_u_sheath',0];loud('swish')}if(t===116){c.pose=['a_u_sheath',1];fx('glint',f.x+c.d[0]*24,f.y+88,f.z+c.d[1]*24,f,[0,1,0],.8);loud('click');loud('tell')}
   if(t===126){for(const n of['a_u_line','a_u_line','a_u_burst','a_u_cuts','a_u_cut','a_u_cut'])pic(c.q,n);flash(5);jolt(38);loud('shatter');loud('ko');loud('heavy');for(const e of V){fx('star',e.x,e.y+85,e.z,f,[0,1,0],3);fx('gore',e.x,e.y+90,e.z,f,[c.d[0],.6,c.d[1]],1.4);fx('blood',e.x,e.y+90,e.z,f,[-c.d[0],.6,-c.d[1]],1.6)}}if(t>=126){const e=V[0],k=Math.min(1,(t-125)/4),o=t>150?(166-t)/16:1,[a,b,g,m,l,h]=c.q.S,Y=c.e0??=e.y;[a,b].forEach((s,i)=>{ctx().drawFlat(s,e.x,Y+150,e.z,1500*k,i?-.74:.74);s.scale.y*=.5*Math.max(.04,o)});const p=from(c,-60,0,0,[e.x,Y,e.z]);up(g,p[0],p[1],p[2],760,k*Math.max(.05,o));ctx().drawFlat(m,e.x,Y+150,e.z,520*(1+(t-126)*.012),.3);m.visible=t<148&&t%8<6;[l,h].forEach((s,i)=>{const q=from(c,-120,i?330:-330,0,[e.x,Y,e.z]);up(s,q[0],q[1],q[2],210,k*Math.max(.05,o))})}
   if(t>126)for(const e of V){e.y+=(166-t)*.11;e.px=[e.x,e.y,e.z,e.yaw]}},
  cam(c,t){const e=c.e||c.V[0],o=[e.x,e.y,e.z];if(t<92){const i=c.i||0,a=(c.a||0)+Math.PI/2+(i%2?.35:-.35),r=mix(250,215,(t%8)/8);return cut([o[0]+Math.cos(a)*r,o[1]+(i%3===0?40:i%3===1?150:92),o[2]+Math.sin(a)*r],[o[0],o[1]+84,o[2]],52,i%2?.13:-.13)}const v=c.V[0],w=[v.x,v.y,v.z],k=ease((t-92)/34);if(t<126)return cut(from(c,mix(410,360,k),mix(74,52,k),mix(66,82,k),w),from(c,120,0,96,w),46,0);const j=ease((t-126)/10);w[1]=c.e0??w[1];return cut(from(c,mix(520,700,j),mix(30,0,j),mix(70,64,j),w),from(c,0,0,mix(130,190,j),w),58,0)},
  end(c,f){const X=ctx();put(f,...c.o);face(f,...c.d);f.vx=f.vy=f.vz=0;broad(f,c.o);for(const e of c.V){e.juggle=e.combo=e.safe=0;const l=hy(e.x-f.x,e.z-f.z)||1;hit(f,e,{dmg:340,kb:[16,-13],hs:44,kd:1,stop:8},[(e.x-f.x)/l,(e.z-f.z)/l])}f.t=Math.max(f.t,f.mv?.s+f.mv?.a||0)}},
 /* his fists go deeper, everything under them comes up, and then they come down */
 jugg:{n:132,gloom:t=>[1,0],go(c,t,f){const[x,y,z]=c.p,K=28,D=94,q=c.q;if(t===1){loud('charge');pic(q,'a_u_crack');pic(q,'a_u_vein');for(let i=0;i<20;i++)pic(q,'a_u_erupt')}c.pose=['a_u_quake',t<K-6?1:t<K?.55:1];const[g,v,...E]=q.S;flat(g,x,y,z,CRASH*2.1);flat(v,x,y-1,z,2900,.35);
   if(t<K&&t%4===0)jolt(7);if(t===K||t===D){flash(t===K?7:3);jolt(48);for(const s of['ko','heavy','shatter','super'])loud(s)}if(t===K){fx('ground',x,y+5,z,f,[0,1,0],4.6);fx('ring',x,y+9,z,f,[0,1,0],6)}
   E.forEach((s,i)=>{const in1=i<7,a=i/(in1?7:13)*6.2832+.2,r=in1?300:700,k=t-K-(in1?0:4)-(i%3)*2;s.visible=k>0&&t<128;if(s.visible)up(s,x+Math.cos(a)*r,y,z+Math.sin(a)*r,(in1?160:270)+(i%4)*40,Math.min(1,k/5)*(.86+.14*Math.sin(t*.8+i*2))*(t>112?(128-t)/16:1),i%2?1:-1)});
   c.V.forEach((e,i)=>{e.t=t<K?2:5;const k=t<K?0:Math.min(1,(t-K)/(D-K));e.y=c.y[i]+Math.sin(k*Math.PI)*460;if(t===D){fx('ground',e.x,e.y+5,e.z,f,[0,1,0],2.4);fx('dust',e.x,e.y+8,e.z,f,[0,1,0],2);fx('star',e.x,e.y+40,e.z,f,[0,1,0],2)}e.px=[e.x,e.y,e.z,e.yaw]});if(t>K&&t%4===0){const a=rnd()*6.28;fx('dust',x+Math.cos(a)*300,y+20,z+Math.sin(a)*300,f,[0,1,0],2);jolt(9)}},
  cam(c,t){const[x,y,z]=c.p;if(t<28)return cut(from(c,mix(165,135,t/28),mix(64,44,t/28),26,c.p),from(c,18,0,44,c.p),50,.08);const v=c.V[0],l=hy(v.x-x,v.z-z)||1,a=[(v.x-x)/l,(v.z-z)/l],k=ease((t-28)/66);return cut([x+a[0]*mix(1040,1150,k)-a[1]*mix(340,480,k),y+mix(210,560,k),z+a[1]*mix(1040,1150,k)+a[0]*mix(300,420,k)],[mix(x,v.x,.6),y+80+Math.sin(Math.max(0,Math.min(1,(t-28)/66))*Math.PI)*310,mix(z,v.z,.6)],64,0)},
  end(c,f){f.t=Math.max(f.t,(f.mv?.s||0)+2);for(const e of c.V){e.y=c.y[c.V.indexOf(e)];e.juggle=e.combo=e.safe=0;const l=hy(e.x-f.x,e.z-f.z)||1;hit(f,e,{dmg:350,kb:[14,-11],hs:44,kd:1,stop:8},[(e.x-f.x)/l,(e.z-f.z)/l])}rent(f,c.p);wave(f,CRASH,new Set(c.V))}},
 /* they look up. It fills the sky. He lets go */
 arcanist:{n:132,gloom:t=>[1,0],go(c,t,f){const[x,y,z]=c.p,K=84,p=c.q;for(const e of c.V){if(t<K)e.t=2;e.px=[e.x,e.y,e.z,e.yaw]}c.pose=t<46?['a_u_wide',1]:['a_c_slam',Math.min(.6,(t-46)/20)];if(t===1){for(const n of['a_u_giant','a_u_rift','a_u_crater'])pic(p,n);loud('charge')}const[g,o,s]=p.S,h=t<46?mix(1000,620,t/46):t<66?mix(620,580,(t-46)/20):mix(580,30,((t-66)/(K-66))**2);o.visible=t<K+20;flat(o,x,y+980,z,1900,t*.03,1);s.visible=t>=K;if(t>=K)flat(s,x,y,z,REACH.arcanist*2.1*Math.min(1,(t-K+2)/7));
   if(t<K){rock(g,x,y+h+100,z,760,.29);if(t%5===0)fx('glint',x+(rnd()-.5)*600,y+h+rnd()*200,z+(rnd()-.5)*600,f,[0,1,0],1.6)}if(t===50)loud('dash');
   /* it stays where it fell, half in the ground */if(t>=K)rock(g,x,y-60,z,760,.29);if(t===K){flash(7);jolt(46);for(const s of['ko','heavy','shatter','super'])loud(s);fx('ground',x,y+5,z,f,[0,1,0],4.6);fx('ring',x,y+9,z,f,[0,1,0],6);fx('star',x,y+90,z,f,[0,1,0],4.4);for(let i=0;i<18;i++)pic(p,'a_pil1')}
   if(t>=K){for(let i=3;i<p.S.length;i++){const s=p.S[i],a=i/18*6.2832,r=i%2?560:760;tex(s,'a_pil'+(1+((t>>2)+i)%3));up(s,x+Math.cos(a)*r,y,z+Math.sin(a)*r,i%2?190:250,Math.min(1,(t-K-(i%2?0:5))/7)*(t>122?(132-t)/10:1),i%2?1:-1)}c.V.forEach((e,i)=>{e.t=5;e.y=c.y[i]+Math.sin(Math.min(1,(t-K)/44)*1.7)*220;e.px=[e.x,e.y,e.z,e.yaw]});if(t%4===0){const a=rnd()*6.28,r=rnd()*320;fx('star',x+Math.cos(a)*r,y+60+rnd()*160,z+Math.sin(a)*r,f,[0,1,0],1.8)}}},
  cam(c,t){const[x,y,z]=c.p,v=c.V[0],f=c.f;if(t<46)return cut([v.x-c.d[0]*150+c.r[0]*60,v.y+22,v.z-c.d[1]*150+c.r[1]*60],[mix(v.x,x,.5),y+mix(150,520,ease(t/34)),mix(v.z,z,.5)],66,.05);if(t<66)return cut(from(c,mix(215,185,(t-46)/20),-70,60,[f.x,f.y,f.z]),from(c,0,0,mix(96,72,(t-46)/20),[f.x,f.y,f.z]),48,-.08);const k=ease((t-80)/44);return cut([x-c.d[0]*mix(860,1150,k)+c.r[0]*mix(620,740,k),y+mix(130,600,k),z-c.d[1]*mix(860,1150,k)+c.r[1]*mix(620,740,k)],[x,y+mix(260,110,ease((t-66)/22)),z],60,0)},
  end(c,f){const[x,y,z]=c.p;area(f,x,y,z,REACH.arcanist,{dmg:1},{once:new Set(ctx().foes(f)),wall:420,up:320});scar(f,'a_u_crater',x,y,z,REACH.arcanist*2.1,420);for(const e of c.V){e.juggle=e.combo=e.safe=0;const l=hy(e.x-x,e.z-z)||1;hit(f,e,{dmg:270,kb:[13,-10],hs:44,kd:1,stop:8},[(e.x-x)/l,(e.z-z)/l])}}}};

/* ================= the moment in between ================= */
/* houses near him are cut as well */
const broad=(f,o)=>area(f,...o,650,{dmg:1},{once:new Set(ctx().foes(f)),wall:240,up:260});
/* Phantom: whoever is still in the ring when it closes. One cut goes all the way round, and the ground answers everywhere */
function horizon(f){const X=ctx(),r=REACH.phantom,o=[f.x,f.y,f.z],V=X.foes(f).filter(e=>!X.invul(e)&&hy(e.x-f.x,e.z-f.z)<r&&Math.abs(e.y-f.y)<330&&seen(f,e)).sort((a,b)=>hy(a.x-f.x,a.z-f.z)-hy(b.x-f.x,b.z-f.z));f.ulP=null;fx('ring',f.x,f.y+80,f.z,f,[0,1,0],4);snd('dash',f);snd('slash',f);snd('shatter',f);shake(26,f);
 const P=[];for(let i=0;i<24;i++){const a=i/24*6.2832+rnd()*.3,l=r*(.18+.78*((i*7%24)/24)),x=o[0]+Math.cos(a)*l,z=o[2]+Math.sin(a)*l;P.push([x,floorAt(x,z,o[1]+60),z,170+rnd()*150,2+rnd()*12])}
 const q=add({by:f,k:'horizon',go(q){const t=q.t;/* the cut goes round, and a moment later the picture is black */if(t===13&&held.length){finish(q);const H=held.filter(e=>e.st!=='ko');if(!H.length||!film('out',f,OUT.phantom.n,H))broad(f,o);return}if(t>40){finish(q);return}const[m,n,a,b,...C]=q.S,w=t/9;for(const[s,k]of[[m,0],[n,Math.PI]]){s.visible=t<16;flat(s,o[0],o[1]+64,o[2],r*2*Math.min(1,.55+t/14),f.yaw+k-w*3.6);s.renderOrder=0}
   [a,b].forEach((s,i)=>{s.visible=t<26;X.drawFlat(s,o[0],o[1]+210,o[2],3000*Math.min(1,t/4),i?-.6:.6);s.scale.y*=.34*(t>10?Math.max(.03,1-(t-10)/16):1)});
   C.forEach((s,i)=>{const[x,y,z,w,d]=P[i],k=t-d;s.visible=k>0&&k<24&&Math.abs(x)<W.X&&Math.abs(z)<W.Z;if(s.visible)up(s,x,y,z,w,Math.min(1,k/3)*(k>14?Math.max(.04,1-(k-14)/10):1),i%2?1:-1)})}});for(const n of['a_u_moon','a_u_moon','a_u_line','a_u_line',...P.map(()=>'a_u_cut')])pic(q,n);
 const held=V.filter(e=>{hit(f,e,{dmg:12,hs:60,stop:13,keep:1});return e.st==='hit'});if(!held.length){broad(f,o);f.t=Math.max(f.t,f.mv.s+f.mv.a)}}
/* the cracks stay open for a while */
const rent=(f,[x,y,z])=>{scar(f,'a_u_vein',x,y-1,z,REACH.jugg*1.7,330);scar(f,'a_u_crack',x,y,z,CRASH*2.1,420)};
/* Juggernaut: his fists are in the ground. What is close goes up with him; what is far has the wave to jump */
function breaker(f){const m=f.mv,x=f.x,y=floorAt(f.x,f.z,f.y+30),z=f.z,N=56;f.ulP={x,z,r:CRASH};ring(f,x,y,z,CRASH,N-1);
 const q=add({by:f,k:'crack',go(q){const X=ctx(),t=q.t;if(!during(f,m)){finish(q);f.ulP=null;return}const[g,v,...E]=q.S;flat(g,x,y,z,CRASH*2.1);flat(v,x,y-1,z,mix(1500,REACH.jugg*1.7,ease(t/N)),.35);E.forEach((s,i)=>{const a=i/12*6.2832+(t/14|0)*1.1,k=(t+i*3)%14/14,r=170+(i%4)*140;up(s,x+Math.cos(a)*r,y,z+Math.sin(a)*r,60+t*1.6,Math.sin(k*Math.PI),i%2?1:-1)});
  if(t%6===0){shake(8+t*.2,{x,y,z});snd('heavy',f)}if(t%5===0){const a=rnd()*6.28,r=rnd()*CRASH;fx('dust',x+Math.cos(a)*r,y+10,z+Math.sin(a)*r,f,[0,1,0],1.2)}if(t<N)return;
  finish(q);f.ulP=null;const V=X.foes(f).filter(e=>!X.invul(e)&&hy(e.x-x,e.z-z)<CRASH+R&&Math.abs(e.y-y)<230);for(const e of V)hit(f,e,{dmg:12,hs:60,stop:0,keep:1});area(f,x,y,z,260,{dmg:1},{once:new Set(X.foes(f)),wall:760,up:260});area(f,x,y,z,CRASH,{dmg:1},{once:new Set(X.foes(f)),wall:300,up:260});const H=V.filter(e=>e.st==='hit'),c={p:[x,y,z],y:H.map(e=>floorAt(e.x,e.z,e.y+30))};
  if(!H.length||!film('out',f,OUT.jugg.n,H,c)){fx('ground',x,y+5,z,f,[0,1,0],4);fx('ring',x,y+9,z,f,[0,1,0],5);for(const s of['heavy','shatter','ko'])snd(s,f);shake(34,f);rent(f,[x,y,z]);wave(f,230,new Set)}}});for(const n of['a_u_crack','a_u_vein'])pic(q,n);for(let i=0;i<12;i++)pic(q,'a_u_erupt')}
/* the street goes up round him, all the way out: jump it */
function wave(f,r0,once){const x=f.x,z=f.z,y=floorAt(x,z,f.y+30),NP=32;const q=add({by:f,k:'wave',go(q){const X=ctx(),r=r0+q.t*25,k=Math.min(1,(REACH.jugg-r)/160);q.r=r;if(r>REACH.jugg){finish(q);return}for(const e of X.foes(f)){const d=hy(e.x-x,e.z-z);if(once.has(e)||X.invul(e)||Math.abs(d-r)>48)continue;const g=floorAt(e.x,e.z,e.y+30);if(e.y>g+48||Math.abs(g-y)>140)continue;once.add(e);hit(f,e,{dmg:220,kb:[7,-27],kd:1,hs:46,stop:9},[(e.x-x)/(d||1),(e.z-z)/(d||1)])}
  q.S.forEach((s,i)=>{const a=i/NP*6.2832+.2,X1=x+Math.cos(a)*r,Z1=z+Math.sin(a)*r;s.visible=Math.abs(X1)<W.X&&Math.abs(Z1)<W.Z;up(s,X1,floorAt(X1,Z1,y+40),Z1,200+r*.09,Math.max(.1,k)*(.85+.15*Math.sin(q.t+i*2)),i%2?1:-1)});if(q.t%4===0){for(let i=0;i<5;i++){const a=rnd()*6.28;fx('dust',x+Math.cos(a)*r,y+8,z+Math.sin(a)*r,f,[0,1,0],1.5)}area(f,x,y,z,r,{dmg:1},{once:new Set(X.foes(f)),wall:26});shake(12,{x,y,z})}}});for(let i=0;i<NP;i++)pic(q,'a_u_erupt')}
/* Arcanist: the sky is open over the ring he moves. Meteors come out of it, and then the big one */
function starfall(f){const p=spot(f,1300,200),Rr=REACH.arcanist,m=f.mv,H0=880;let x=p.x,z=p.z,y=p.y,L=0;f.ulP={x,z,r:Rr};
 const drop=(x,z,w)=>{const y1=floorAt(x,z,y+60),N=16,r=w*.86,q=add({by:f,k:'star',go(q){const k=q.t/N;if(k<1){flat(o,x,y1,z,r*RIM*(.5+k*.5));rock(s,x,y1+20+H0*(1-k),z,w,.3);return}finish(q);area(f,x,y1,z,r,{dmg:36,kb:[2,-4],hs:26,stop:3,ult:1},{wall:150,up:200});/* no cloud in his own face */if(hy(x-f.x,z-f.z)>330)fx('ground',x,y1+4,z,f,[0,1,0],w/110);fx('star',x,y1+40,z,f,[0,1,0],w/130);snd('heavy',{x,z});shake(8,{x,z});scar(f,'a_u_crater',x,y1,z,r*1.7,110)}}),s=pic(q,'a_u_met'),o=pic(q,'a_u_ring')};
 const boom=()=>{area(f,x,y,z,Rr,{dmg:1},{once:new Set(ctx().foes(f)),wall:420,up:320});fx('ground',x,y+5,z,f,[0,1,0],4.4);fx('ring',x,y+9,z,f,[0,1,0],6);fx('star',x,y+80,z,f,[0,1,0],4);for(const s of['ko','shatter','heavy'])snd(s,{x,z});shake(34,{x,z});scar(f,'a_u_crater',x,y,z,Rr*2.1,420)};
 const q=add({by:f,k:'starfall',go(q){const X=ctx(),t=q.t;/* nobody was there: it still comes down */if(L){L++;const k=L/10;rift.visible=false;mark.visible=false;rock(big,x,y+20+600*(1-k*k),z,760,.29);if(L>=10){finish(q);boom()}return}
  if(!during(f,m)){finish(q);f.ulP=null;return}const a=spot(f,1300,120),l=hy(a.x-x,a.z-z)||1,k=t<60?Math.min(4.5,l):0;x+=(a.x-x)/l*k;z+=(a.z-z)/l*k;if(l<200)y=a.y;f.ulP={x,z,r:Rr};flat(rift,x,y+H0+80,z,2200*Math.min(1,.3+t/14),t*.03,1);flat(mark,x,y+2,z,Rr*RIM,t*.006);big.visible=t>46;if(big.visible)rock(big,x,y+H0+60-(t-46)*11,z,760*Math.min(1,.4+(t-46)/20),.29);
  if(t%5===1)for(let i=0;i<9;i++){const g=i/9*6.2832+t*.02,X1=x+Math.cos(g)*Rr,Z1=z+Math.sin(g)*Rr;fx('glintR',X1,floorAt(X1,Z1,y+60)+22,Z1,f,[0,1,0],1.1)}for(const e of X.foes(f))if(hy(e.x-x,e.z-z)<Rr&&Math.abs(e.y-y)<200){e.slow=X.G.t+4;e.juggle=e.combo=0;/* the small ones never put him on the ground, where the big one would pass over him */if(e.kd)e.kd=0}
  if(t>=8&&t<=56&&t%3===2){const E=X.foes(f).filter(e=>hy(e.x-x,e.z-z)<Rr&&Math.abs(e.y-y)<260),e=t%12===2&&E[rnd()*E.length|0],g=rnd()*6.28,r=Math.sqrt(rnd())*Rr*.9,w=160+rnd()*100;drop(e?e.x+e.vx*8:x+Math.cos(g)*r,e?e.z+e.vz*8:z+Math.sin(g)*r,w)}if(t<74)return;
  f.ulP=null;y=floorAt(x,z,y+60);const V=X.foes(f).filter(e=>!X.invul(e)&&hy(e.x-x,e.z-z)<Rr+R&&Math.abs(e.y-y)<320).sort((a,b)=>hy(a.x-x,a.z-z)-hy(b.x-x,b.z-z));for(const e of V){e.juggle=0;hit(f,e,{dmg:12,hs:60,stop:0,keep:1})}const H=V.filter(e=>e.st==='hit');
  if(H.length&&film('out',f,OUT.arcanist.n,H,{p:[x,y,z],y:H.map(e=>e.y)}))finish(q);else L=1}}),rift=pic(q,'a_u_rift'),mark=pic(q,'a_u_ring'),big=pic(q,'a_u_giant')}
const near=(f,r)=>{f.ulP={x:f.x,z:f.z,r};ring(f,f.x,floorAt(f.x,f.z,f.y+30),f.z,r,72,28)};

const M={cd:0,stay:1,inv:[0,140]};
export const ULT={
 phantom:mv('Red Horizon','c_reap',[72,6,14],{...M,cast:[[1,f=>near(f,REACH.phantom)],[72,horizon]]}),
 jugg:mv('Earthbreaker','c_quake',[56,8,16],{...M,cast:[[1,breaker],[63,()=>{}]]}),
 arcanist:mv('Starfall','c_up',[70,16,12],{...M,cast:[[1,starfall],[85,()=>{}]]})};
