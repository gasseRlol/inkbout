// One ultimate per class, on G. Each is an event: time stops for a scene (IN), then there is a moment to get away, and whoever is caught gets the closing scene (OUT).
// It fills with the harm he does: one and a half health bars. Guard and deflect do not stop it. Leave the ring, get behind a wall, or (Earthbreaker) jump the wave.
import{rnd}from'./rng.js';import{add,pic,tex,up,finish,area,spot,flatAim,mv,cast,to,room,ctx,decal,orbit}from'./magic.js';import{W,move,floorAt,ray,R}from'./world.js';
const hy=Math.hypot,during=(f,m)=>f.st==='atk'&&f.mv===m;
const fx=(...a)=>ctx().fx(...a),snd=(...a)=>ctx().snd(...a),shake=(...a)=>ctx().shake(...a);
const RED={cls:'jugg'};
export const REACH={phantom:620,jugg:900,arcanist:480},CRASH=270;
/* a ring on the floor: this far, and no further */
function ring(f,x,y,z,r,n){add({by:f,k:'ultring',go(q){if(q.t>n||f.st==='ko'){finish(q);return}if(q.t%4===1)for(let i=0;i<9;i++){const a=i/9*6.2832+q.t*.03,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;fx('glintR',X,floorAt(X,Z,y+60)+22,Z,f,[0,1,0],1.1)}}})}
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
export function begin(f){f.ulP=null;film('in',f,IN[f.cls].n)}
/* one tick of the scene; the fight stands still meanwhile */
export function roll(){const g=G(),c=g.cine,S=(c.k==='in'?IN:OUT)[c.cls];c.t++;S.go(c,c.t,c.f);if(c.t>=c.n){finish(c.q);g.cine=null;g.sky={cls:c.cls,until:g.t+(c.k==='in'?110:40)};S.end?.(c,c.f)}}
export const shot=(c,t)=>(c.k==='in'?IN:OUT)[c.cls].cam(c,t);
/* how dark the world gets behind them: [colour of the class, all black] */
export const gloom=(c,t)=>c.k==='in'?[ease(t/16),0]:OUT[c.cls].gloom(t);
export const TINT={phantom:[.34,.13,.66],jugg:[.86,.2,.05],arcanist:[.2,.34,.95]};

const IN={
 /* folded arms, a look, and the night comes out of the ground round him */
 phantom:{n:112,go(c,t,f){const[x,y,z]=c.o;c.pose=t<44?['a_u_fold',0]:t<74?['a_u_low',(t-44)/30]:['a_u_wide',(t-74)/16];if(t===1){loud('charge')}if(t%4===0&&t<76){const a=rnd()*6.28,r=110+rnd()*90;fx('smoke',x+Math.cos(a)*r-c.d[0]*90,y+4+rnd()*16,z+Math.sin(a)*r-c.d[1]*90,f,[0,1,0],.55)}
   if(t===26){const p=from(c,16,-9,124);fx('glint',...p,f,[0,1,0],1);loud('tell')}if(t===44){loud('swish');fx('dust',x-c.d[0]*60,y+5,z-c.d[1]*60,f,[0,1,0],.8)}
   if(t>=74&&t<100&&t%3===0){const a=t*.9;fx('rise',x+Math.cos(a)*120,y+50,z+Math.sin(a)*120,f,[0,1,0],1.7)}if(t===78){loud('super');loud('shatter');jolt(16);fx('ring',x,y+8,z,f,[0,1,0],4);fx('slash2',x,y+90,z,f,[c.r[0],.3,c.r[1]],3.4,20);fx('slash2',x,y+90,z,f,[-c.r[0],.3,-c.r[1]],3.4,-20)}},
  cam(c,t){if(t<44)return cut(from(c,mix(128,96,t/44),mix(-46,-30,t/44),mix(92,108,t/44)),from(c,0,0,118),40,.06);if(t<74)return cut(from(c,-150,mix(70,40,(t-44)/30),26),from(c,120,0,96),58,-.05);const k=(t-74)/38,a=.5+k*.9;return cut(from(c,Math.cos(a)*mix(150,400,ease(k)),Math.sin(a)*mix(150,400,ease(k)),mix(40,210,ease(k))),from(c,0,0,92),56,0)}},
 /* he stamps, the street breaks, the fist goes up */
 jugg:{n:112,go(c,t,f){const[x,y,z]=c.o;c.pose=t<16?['a_c_slam',.1]:t<44?['a_c_slam',.55]:['a_u_fist',(t-44)/18];if(t===1)loud('charge');
   if(t===16){loud('heavy');loud('ko');jolt(24);fx('ground',x,y+5,z,f,[0,1,0],2.4);fx('dust',x,y+8,z,f,[0,1,0],2.4);for(let i=0;i<11;i++)c.q.S.length<11&&pic(c.q,'a_spk1')}
   c.q.S.forEach((s,i)=>{/* none in front, where the camera is */const a=Math.atan2(c.d[1],c.d[0])+1+(i+.5)/11*4.28,r=150+(i%3)*46;tex(s,(t>>2)%2?'a_spk2':'a_spk3');up(s,x+Math.cos(a)*r,y,z+Math.sin(a)*r,150+(i%4)*30,Math.min(1,(t-16-i*.7)/7),i%2?1:-1)});
   if(t>18&&t%5===0){const a=rnd()*6.28,r=60+rnd()*160;fx('dust',x+Math.cos(a)*r,y+20,z+Math.sin(a)*r,f,[0,1,0],1.2)}if(t===58){loud('super');fx('starR',...from(c,0,-22,212),f,[0,1,0],1)}if(t===84){loud('shatter');jolt(20);fx('ring',x,y+9,z,f,[0,1,0],4.4);for(const s of[-1,1])fx('rise',...from(c,0,s*90,60),f,[0,1,0],2.4)}},
  cam(c,t){if(t<44)return cut(from(c,mix(170,140,t/44),mix(70,50,t/44),16),from(c,0,0,mix(40,110,ease((t-10)/30))),58,.05);if(t<78)return cut(from(c,mix(200,165,(t-44)/34),-80,mix(60,48,(t-44)/34)),from(c,0,0,mix(100,140,ease((t-44)/22))),58,-.07);const k=ease((t-78)/34);return cut(from(c,mix(200,430,k),mix(-60,-160,k),mix(50,150,k)),from(c,0,0,mix(110,96,k)),56,0)}},
 /* a spark in his hands goes up into the sky and opens there */
 arcanist:{n:118,go(c,t,f){const[x,y,z]=c.o,p=c.q;c.pose=t<40?['a_u_hold',0]:['a_u_wide',(t-40)/16];if(t===1){loud('charge');pic(p,'a_core');pic(p,'a_orb')}
   const s=p.S[0],o=p.S[1],h=from(c,40,0,100);if(s){s.visible=t<78;const k=t<40?0:ease((t-40)/34);ctx().drawFlat(s,h[0],h[1]+k*640,h[2],t<40?mix(10,50,ease(t/36)):84,t*.08)}if(t<40&&t%5===0){const a=rnd()*6.28;fx('glint',h[0]+Math.cos(a)*44,h[1]+rnd()*40-20,h[2]+Math.sin(a)*44,f,[0,1,0],.4)}
   if(t===42){loud('dash');fx('ring',h[0],h[1],h[2],f,[0,1,0],1.8);jolt(6)}if(o){o.visible=t>=78;const q=c.sky;if(t>=78){ctx().drawFlat(o,q[0],q[1],q[2],mix(60,760,ease((t-78)/26)),-t*.03)}}if(t===78){loud('super');loud('shatter');jolt(14)}if(t>=80&&t%4===0){const a=rnd()*6.28;fx('star',c.sky[0]+Math.cos(a)*300,c.sky[1]+Math.sin(a)*220,c.sky[2],f,[0,1,0],1.6)}},
  cam(c,t){c.sky||=[c.o[0]+c.d[0]*900,c.o[1]+900,c.o[2]+c.d[1]*900];if(t<40)return cut(from(c,mix(150,112,t/40),mix(56,34,t/40),112),from(c,20,0,104),40,-.05);if(t<78)return cut(from(c,-250,130,mix(70,30,(t-40)/38)),from(c,70,0,mix(110,520,ease((t-44)/30))),62,.04);return cut(from(c,-190,-70,34),[mix(c.o[0],c.sky[0],.5),c.o[1]+mix(420,470,(t-78)/40),mix(c.o[2],c.sky[2],.5)],64,0)}}};

const OUT={
 /* black. He goes through them again and again, stands with his back to them, and then it all opens */
 phantom:{n:150,gloom:t=>[1,t>126?1-(t-126)/24:Math.min(1,t/5)],go(c,t,f){const V=c.V,b=t<44?8:5,n=V.length;for(const e of V){e.t=4+(t%5<2?1:0);e.px=[e.x,e.y,e.z,e.yaw]}
   if(t<92&&(t<44?(t-1)%8===0:(t-44)%5===0)){const i=t<44?(t-1)/8:6+(t-44)/5,e=V[i%n],a=i*2.4+.5,d=[Math.cos(a),Math.sin(a)];ctx().ghost(f);put(f,e.x+d[0]*115,e.y+(i%3===1?46:0),e.z+d[1]*115);face(f,d[0],d[1]);ctx().ghost(f);c.e=e;c.a=a;c.i=i;c.pose=['a_u_cut',i%2];e.flash=6;fx(i%2?'slash2':'slash',e.x,e.y+84,e.z,f,[d[0],(i%3-1)*.7,d[1]],3.2,i*47);fx('speed',e.x-d[0]*60,e.y+80,e.z-d[1]*60,f,[d[0],0,d[1]],2.6);if(i%3===0)fx('blood',e.x,e.y+85,e.z,f,[d[0],.4,d[1]],1);loud('slash');loud(i%3?'hit':'heavy');jolt(7)}
   if(t===92){const e=V[0];ctx().ghost(f);put(f,...from(c,190,0,0,[e.x,e.y,e.z]));face(f,...c.d);c.pose=['a_u_sheath',0];loud('swish')}if(t===116){c.pose=['a_u_sheath',1];fx('glint',f.x+c.d[0]*24,f.y+88,f.z+c.d[1]*24,f,[0,1,0],1.8);loud('click');loud('tell')}
   if(t===126){flash(5);jolt(34);loud('shatter');loud('ko');loud('heavy');for(const e of V){for(const r of[-60,-20,20,60,100])fx('slash2',e.x,e.y+84,e.z,f,[c.r[0],0,c.r[1]],3.4,r);fx('star',e.x,e.y+85,e.z,f,[0,1,0],3);fx('gore',e.x,e.y+90,e.z,f,[c.d[0],.6,c.d[1]],1.4);fx('blood',e.x,e.y+90,e.z,f,[-c.d[0],.6,-c.d[1]],1.6)}}if(t>126)for(const e of V){e.y+=(150-t)*.16;e.px=[e.x,e.y,e.z,e.yaw]}},
  cam(c,t){const e=c.e||c.V[0],o=[e.x,e.y,e.z];if(t<92){const i=c.i||0,a=(c.a||0)+Math.PI/2+(i%2?.35:-.35),r=mix(250,215,(t%8)/8);return cut([o[0]+Math.cos(a)*r,o[1]+(i%3===0?40:i%3===1?150:92),o[2]+Math.sin(a)*r],[o[0],o[1]+84,o[2]],52,i%2?.13:-.13)}const v=c.V[0],w=[v.x,v.y,v.z],k=ease((t-92)/34);return cut(from(c,mix(410,360,k),mix(74,52,k),mix(66,82,k),w),from(c,120,0,96,w),46,0)},
  end(c,f){const X=ctx();put(f,...c.o);face(f,...c.d);f.vx=f.vy=f.vz=0;const once=new Set(X.foes(f));area(f,...c.o,300,{dmg:1},{once,wall:220});for(const e of c.V){e.juggle=e.combo=e.safe=0;const l=hy(e.x-f.x,e.z-f.z)||1;hit(f,e,{dmg:340,kb:[16,-13],hs:44,kd:1,stop:8},[(e.x-f.x)/l,(e.z-f.z)/l])}f.t=Math.max(f.t,f.mv?.s+f.mv?.a||0)}},
 /* from the sky, past him, down to them. Then from the ground, up. Then the street */
 jugg:{n:122,gloom:t=>[1,0],go(c,t,f){const[x,y,z]=c.p,K=70;for(const e of c.V){if(t<K)e.t=2;e.px=[e.x,e.y,e.z,e.yaw]}c.pose=t<K?['a_u_fist',1]:['a_c_slam',.6];
   put(f,x,t<K?y+(t<40?mix(1100,560,t/40):mix(560,0,((t-40)/(K-40))**2)):y,z);face(f,...c.d);if(t===1)loud('charge');if(t<K&&t%3===0)fx('speed',x+c.d[0]*90+(rnd()-.5)*200,f.y+20+rnd()*60,z+c.d[1]*90+(rnd()-.5)*200,f,[0,-1,0],1);if(t===40)loud('tell');
   if(t===K){flash(7);jolt(46);for(const s of['ko','heavy','shatter','super'])loud(s);fx('ground',x,y+5,z,f,[0,1,0],4.2);fx('ring',x,y+9,z,f,[0,1,0],5);fx('star',x,y+80,z,f,[0,1,0],3.6);for(let i=0;i<20;i++)pic(c.q,'a_spk1')}
   if(t>=K){c.q.S.forEach((s,i)=>{const in1=i<8,a=i/(in1?8:12)*6.2832+.2,r=in1?130:mix(170,400,ease((t-K)/30));tex(s,(t>>1)%2?'a_spk2':'a_spk3');up(s,x+Math.cos(a)*r,y,z+Math.sin(a)*r,in1?230:270,Math.min(1,(t-K-(in1?0:3))/6)*(t>112?(122-t)/10:1),i%2?1:-1)});for(const e of c.V){e.t=5;e.y=c.y[c.V.indexOf(e)]+Math.sin(Math.min(1,(t-K)/44)*1.7)*230;e.px=[e.x,e.y,e.z,e.yaw]}if(t%4===0){const a=rnd()*6.28;fx('dust',x+Math.cos(a)*260,y+20,z+Math.sin(a)*260,f,[0,1,0],2);jolt(8)}}},
  cam(c,t){const[x,y,z]=c.p,f=c.f,v=c.V[0];if(t<40)return cut([x-c.d[0]*110+c.r[0]*50,f.vis[1]+290,z-c.d[1]*110+c.r[1]*50],[x+c.d[0]*40,f.vis[1]-160,z+c.d[1]*40],60,.08);if(t<70)return cut([v.x+(v.x-x)*.4+c.d[0]*150+c.r[0]*90,y+24,v.z+(v.z-z)*.4+c.d[1]*150+c.r[1]*90],[x,y+mix(330,90,ease((t-40)/30)),z],66,-.06);const k=ease((t-70)/40);return cut([x+c.d[0]*mix(330,620,k)+c.r[0]*mix(120,260,k),y+mix(60,330,k),z+c.d[1]*mix(330,620,k)+c.r[1]*mix(120,260,k)],[x,y+100,z],58,0)},
  end(c,f){land(f,c);for(const e of c.V){e.juggle=e.combo=e.safe=0;const l=hy(e.x-f.x,e.z-f.z)||1;hit(f,e,{dmg:350,kb:[14,-9],hs:44,kd:1,stop:8},[(e.x-f.x)/l,(e.z-f.z)/l])}wave(f,400,new Set(c.V))}},
 /* they look up. It fills the sky. He lets go */
 arcanist:{n:132,gloom:t=>[1,0],go(c,t,f){const[x,y,z]=c.p,K=84,p=c.q;for(const e of c.V){if(t<K)e.t=2;e.px=[e.x,e.y,e.z,e.yaw]}c.pose=t<46?['a_u_wide',1]:['a_c_slam',Math.min(.6,(t-46)/20)];if(t===1){pic(p,'a_orb');loud('charge')}const h=t<46?mix(980,640,t/46):t<66?640:mix(640,40,((t-66)/(K-66))**2);
   if(t<K){ctx().drawFlat(p.S[0],x,y+h+120,z,700,-t*.04);if(t%5===0)fx('glint',x+(rnd()-.5)*600,y+h+rnd()*200,z+(rnd()-.5)*600,f,[0,1,0],1.6)}if(t===50){loud('dash');fx('ring',f.x,f.y+90,f.z,f,[0,1,0],2.2)}
   if(t===K){p.S[0].visible=false;flash(7);jolt(46);for(const s of['ko','heavy','shatter','super'])loud(s);fx('ground',x,y+5,z,f,[0,1,0],4.6);fx('ring',x,y+9,z,f,[0,1,0],6);fx('star',x,y+90,z,f,[0,1,0],4.4);for(let i=0;i<18;i++)pic(p,'a_pil1')}
   if(t>=K){for(let i=1;i<p.S.length;i++){const s=p.S[i],a=i/18*6.2832*2,r=i%2?170:360;tex(s,'a_pil'+(1+((t>>2)+i)%3));up(s,x+Math.cos(a)*r,y,z+Math.sin(a)*r,i%2?250:210,Math.min(1,(t-K-(i%2?0:5))/7)*(t>122?(132-t)/10:1),i%2?1:-1)}c.V.forEach((e,i)=>{e.t=5;e.y=c.y[i]+Math.sin(Math.min(1,(t-K)/44)*1.7)*220;e.px=[e.x,e.y,e.z,e.yaw]});if(t%4===0){const a=rnd()*6.28,r=rnd()*320;fx('star',x+Math.cos(a)*r,y+60+rnd()*160,z+Math.sin(a)*r,f,[0,1,0],1.8)}}},
  cam(c,t){const[x,y,z]=c.p,v=c.V[0],f=c.f;if(t<46)return cut([v.x-c.d[0]*150+c.r[0]*60,v.y+22,v.z-c.d[1]*150+c.r[1]*60],[mix(v.x,x,.5),y+mix(150,520,ease(t/34)),mix(v.z,z,.5)],66,.05);if(t<66)return cut(from(c,mix(215,185,(t-46)/20),-70,60,[f.x,f.y,f.z]),from(c,0,0,mix(96,72,(t-46)/20),[f.x,f.y,f.z]),48,-.08);const k=ease((t-80)/44);return cut([x-c.d[0]*mix(560,760,k)+c.r[0]*mix(430,520,k),y+mix(110,380,k),z-c.d[1]*mix(560,760,k)+c.r[1]*mix(430,520,k)],[x,y+mix(260,110,ease((t-66)/22)),z],60,0)},
  end(c,f){const[x,y,z]=c.p;area(f,x,y,z,REACH.arcanist,{dmg:1},{once:new Set(ctx().foes(f)),wall:420,up:320});for(const e of c.V){e.juggle=e.combo=e.safe=0;const l=hy(e.x-x,e.z-z)||1;hit(f,e,{dmg:270,kb:[13,-10],hs:44,kd:1,stop:8},[(e.x-x)/l,(e.z-z)/l])}}}};
const land=(f,c)=>{const p=room(...c.p)?c.p:c.o;put(f,p[0],p[1],p[2]);f.vx=f.vy=f.vz=0;f.t=Math.max(f.t,(f.mv?.s||0)+2)};

/* ================= the moment in between ================= */
/* Phantom: whoever is still in the ring when it closes */
function nightfall(f){const X=ctx(),V=X.foes(f).filter(e=>!X.invul(e)&&hy(e.x-f.x,e.z-f.z)<REACH.phantom&&Math.abs(e.y-f.y)<330&&seen(f,e)).sort((a,b)=>hy(a.x-f.x,a.z-f.z)-hy(b.x-f.x,b.z-f.z));f.ulP=null;fx('ring',f.x,f.y+80,f.z,f,[0,1,0],3);snd('dash',f);
 if(!V.length){snd('shatter',f);fx('slash2',f.x,f.y+90,f.z,f,[1,.2,0],3.2);area(f,f.x,f.y,f.z,300,{dmg:1},{once:new Set(X.foes(f)),wall:220});f.t=Math.max(f.t,f.mv.s+f.mv.a);return}
 const held=V.filter(e=>{hit(f,e,{dmg:12,hs:60,stop:0,keep:1});return e.st==='hit'});if(held.length)film('out',f,OUT.phantom.n,held)}
/* Juggernaut: up out of sight, the ring under his aim, and down */
function breaker(f){const m=f.mv,p=spot(f,900,160),o=[f.x,f.y,f.z];let x=p.x,z=p.z,y=p.y;snd('dash',f);snd('heavy',f);fx('dust',f.x,f.y+5,f.z,f,[0,1,0],2.4);fx('ground',f.x,f.y+5,f.z,f,[0,1,0],1.8);f.ulP={x,z,r:CRASH};
 add({by:f,k:'leap',go(q){const X=ctx(),t=q.t;if(!during(f,m)){finish(q);f.ulP=null;return}const a=spot(f,1100,120),l=hy(a.x-x,a.z-z)||1,k=t<44?Math.min(5,l):0;x+=(a.x-x)/l*k;z+=(a.z-z)/l*k;if(l<200)y=a.y;f.ulP={x,z,r:CRASH};f.vx=f.vy=f.vz=0;f.x=mix(o[0],x,Math.min(1,t/40));f.z=mix(o[2],z,Math.min(1,t/40));f.y=o[1]+Math.min(1,t/16)*1000;if(t<16&&t%3===0)X.ghost(f);
  if(t%4===1)for(let i=0;i<8;i++){const g=i/8*6.2832+t*.04;fx('glintR',x+Math.cos(g)*CRASH,floorAt(x+Math.cos(g)*CRASH,z+Math.sin(g)*CRASH,y+60)+22,z+Math.sin(g)*CRASH,f,[0,1,0],1.2)}
  if(t<52)return;finish(q);f.ulP=null;y=floorAt(x,z,y+60);const V=X.foes(f).filter(e=>!X.invul(e)&&hy(e.x-x,e.z-z)<CRASH+R&&Math.abs(e.y-y)<230),c={p:[x,y,z],o,y:V.map(e=>e.y)};f.yaw=Math.atan2(x-o[0],z-o[2])||f.yaw;for(const e of V){hit(f,e,{dmg:12,hs:60,stop:0,keep:1})}area(f,x,y,z,250,{dmg:1},{once:new Set(X.foes(f)),wall:760,up:260});const H=V.filter(e=>e.st==='hit');c.y=H.map(e=>e.y);
  if(!H.length||!film('out',f,OUT.jugg.n,H,c)){land(f,c);fx('ground',x,y+5,z,f,[0,1,0],3.4);fx('ring',x,y+9,z,f,[0,1,0],4);for(const s of['heavy','shatter','ko'])snd(s,f);shake(30,f);wave(f,230,new Set)}}})}
/* the street goes up round him: jump it */
function wave(f,r0,once){const x=f.x,z=f.z,y=floorAt(x,z,f.y+30),NP=16;const q=add({by:f,k:'wave',go(q){const X=ctx(),r=r0+q.t*21,k=Math.min(1,(REACH.jugg-r)/160);q.r=r;if(r>REACH.jugg){finish(q);return}for(const e of X.foes(f)){const d=hy(e.x-x,e.z-z);if(once.has(e)||X.invul(e)||Math.abs(d-r)>48)continue;const g=floorAt(e.x,e.z,e.y+30);if(e.y>g+48||Math.abs(g-y)>140)continue;once.add(e);hit(f,e,{dmg:220,kb:[9,-20],kd:1,hs:42,stop:9},[(e.x-x)/(d||1),(e.z-z)/(d||1)])}
  q.S.forEach((s,i)=>{const a=i/NP*6.2832+.2,X1=x+Math.cos(a)*r,Z1=z+Math.sin(a)*r;s.visible=Math.abs(X1)<W.X&&Math.abs(Z1)<W.Z;tex(s,q.t%4<2?'a_spk2':'a_spk3');up(s,X1,floorAt(X1,Z1,y+40),Z1,190,Math.max(.1,k),i%2?1:-1)});if(q.t%4===0){for(let i=0;i<5;i++){const a=rnd()*6.28;fx('dust',x+Math.cos(a)*r,y+8,z+Math.sin(a)*r,f,[0,1,0],1.5)}area(f,x,y,z,r,{dmg:1},{once:new Set(X.foes(f)),wall:26});shake(10,{x,y,z})}}});for(let i=0;i<NP;i++)pic(q,'a_spk1')}
/* Arcanist: the star hangs over the ring he moves, small ones fall out of it, then it comes down itself */
function starfall(f){const p=spot(f,1300,200),Rr=REACH.arcanist,m=f.mv;let x=p.x,z=p.z,y=p.y;f.ulP={x,z,r:Rr};
 const drop=(x,z)=>{const y1=floorAt(x,z,y+60),N=14,q=add({by:f,k:'star',go(q){const k=q.t/N;if(k<1){ctx().drawFlat(s,x,y1+30+760*(1-k),z,105,q.t*.2);if(q.t%3===0)fx('speed',x,y1+60+760*(1-k),z,f,[0,-1,0],1.1);return}finish(q);area(f,x,y1,z,120,{dmg:34,kb:[2,-4],hs:26,stop:3,ult:1},{wall:120,up:200});fx('ground',x,y1+4,z,f,[0,1,0],1.2);fx('star',x,y1+40,z,f,[0,1,0],1.3);snd('heavy',{x,z});shake(6,{x,z})}}),s=pic(q,'a_core')};
 const q=add({by:f,k:'starfall',go(q){const X=ctx(),t=q.t;if(!during(f,m)){finish(q);f.ulP=null;return}const a=spot(f,1300,120),l=hy(a.x-x,a.z-z)||1,k=t<60?Math.min(4.5,l):0;x+=(a.x-x)/l*k;z+=(a.z-z)/l*k;if(l<200)y=a.y;f.ulP={x,z,r:Rr};X.drawFlat(big,x,y+1100-t*2,z,620,-t*.03);
  if(t%5===1)for(let i=0;i<9;i++){const g=i/9*6.2832+t*.02,X1=x+Math.cos(g)*Rr,Z1=z+Math.sin(g)*Rr;fx('glintR',X1,floorAt(X1,Z1,y+60)+22,Z1,f,[0,1,0],1.1)}for(const e of X.foes(f))if(hy(e.x-x,e.z-z)<Rr&&Math.abs(e.y-y)<200){e.slow=X.G.t+4;e.juggle=e.combo=0;/* the small ones never put him on the ground, where the big one would pass over him */if(e.kd)e.kd=0}
  if(t>=8&&t<=56&&t%6===2){const E=X.foes(f).filter(e=>hy(e.x-x,e.z-z)<Rr&&Math.abs(e.y-y)<260),e=t%12===2&&E[rnd()*E.length|0],g=rnd()*6.28,r=Math.sqrt(rnd())*Rr*.9;drop(e?e.x+e.vx*8:x+Math.cos(g)*r,e?e.z+e.vz*8:z+Math.sin(g)*r)}if(t<74)return;
  finish(q);f.ulP=null;y=floorAt(x,z,y+60);const V=X.foes(f).filter(e=>!X.invul(e)&&hy(e.x-x,e.z-z)<Rr+R&&Math.abs(e.y-y)<320).sort((a,b)=>hy(a.x-x,a.z-z)-hy(b.x-x,b.z-z));for(const e of V){e.juggle=0;hit(f,e,{dmg:12,hs:60,stop:0,keep:1})}const H=V.filter(e=>e.st==='hit');
  if(!H.length||!film('out',f,OUT.arcanist.n,H,{p:[x,y,z],y:H.map(e=>e.y)})){area(f,x,y,z,Rr,{dmg:1},{once:new Set(X.foes(f)),wall:420,up:320});fx('ground',x,y+5,z,f,[0,1,0],3.6);fx('ring',x,y+9,z,f,[0,1,0],5.4);fx('star',x,y+80,z,f,[0,1,0],3.4);for(const s of['ko','shatter','heavy'])snd(s,{x,z});shake(28,{x,z})}}}),big=pic(q,'a_orb')}
const near=(f,r)=>{f.ulP={x:f.x,z:f.z,r};ring(f,f.x,f.y,f.z,r,34)};

const M={cd:0,stay:1,inv:[0,140]};
export const ULT={
 phantom:mv('Nightfall','c_two',[36,6,12],{...M,cast:[[1,f=>near(f,REACH.phantom)],[36,nightfall]]}),
 jugg:mv('Earthbreaker','c_slam',[56,8,16],{...M,cast:[[1,breaker],[63,()=>{}]]}),
 arcanist:mv('Starfall','c_up',[70,16,12],{...M,cast:[[1,starfall],[85,()=>{}]]})};
