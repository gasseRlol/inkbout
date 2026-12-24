// The picture: a small pixel picture of the 3D scene, ink lines round the fighters, 2D effects on top, then blown up with hard pixels.
import*as T from'three';
const FS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function makeView(canvas){
 const r=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});r.setPixelRatio(1);r.autoClear=false;r.shadowMap.enabled=true;r.shadowMap.type=T.BasicShadowMap;r.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),over=new T.Scene(),cam=new T.PerspectiveCamera(62,1.6,8,9000);
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.Camera();quad.frustumCulled=false;qs.add(quad);
 const tA=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}),tB=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false});
 const D={value:tA.depthTexture},px={value:new T.Vector2()},nf={value:new T.Vector2(8,9000)};
 const DEPTH=`uniform sampler2D tD;uniform vec2 px,nf;float dz(vec2 u){float z=texture2D(tD,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}`;
 const ink=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:tA.texture},tD:D,px,nf,uTn:{value:new T.Vector4(0,0,0,0)},uV:{value:0}},vertexShader:FS,fragmentShader:`varying vec2 vUv;uniform sampler2D tC;uniform vec4 uTn;uniform float uV;${DEPTH}
  void main(){vec4 c=texture2D(tC,vUv);float z=dz(vUv);bool me=c.a<.95;if(!me&&uTn.w>.004){float lu=dot(clamp(c.rgb,0.,1.),vec3(.3,.55,.15));c.rgb=mix(c.rgb,uTn.rgb*(lu*1.15+.012),uTn.w*.92)*(1.-uV);}float th=max(9.,z*.02);bool l=false;
   for(int i=0;i<4;i++){vec2 d=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);vec2 u=vUv+d*px;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;float a=texture2D(tC,u).a,w=dz(u);if(a<.95&&(me?(z-w>th||abs(a-c.a)>.02&&w<z):w<z+3.))l=true;}
   gl_FragColor=vec4(l?vec3(.0045,.0033,.008):c.rgb,1.);}`});
 const end=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:tB.texture},px,uImp:{value:0},tA:{value:tA.texture},uHurt:{value:0},uRes:{value:new T.Vector2()}},vertexShader:FS,fragmentShader:`varying vec2 vUv;uniform sampler2D tC,tA;uniform vec2 px,uRes;uniform float uImp,uHurt;
  float b4(vec2 p){vec2 q=mod(floor(p),4.);float i=q.x+q.y*4.;return(i==0.?0.:i==1.?8.:i==2.?2.:i==3.?10.:i==4.?12.:i==5.?4.:i==6.?14.:i==7.?6.:i==8.?3.:i==9.?11.:i==10.?1.:i==11.?9.:i==12.?15.:i==13.?7.:i==14.?13.:5.)/16.-.47;}
  void main(){vec2 p=floor(vUv/px),u=(p+.5)*px;vec3 c=texture2D(tC,u).rgb;float a=texture2D(tA,u).a;c=clamp(c,0.,1.);c=mix(1.055*pow(c,vec3(.41667))-.055,c*12.92,step(c,vec3(.0031)));if(a>.95)c=floor(c*22.+.5+b4(p)*.75)/22.;
   if(uImp>.5)c=a<.95?vec3(.04,.03,.06):vec3(1.,.98,.94);vec2 v=vUv-.5;c=mix(c,vec3(.6,.03,.06),uHurt*smoothstep(.12,.55,length(v))*.95);gl_FragColor=vec4(c,1.);}`});
 /* a 2D picture in the world: hidden by what is in front of it */
 const spriteMat=(map,n=1)=>new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{map:{value:map},tD:D,px,nf,uF:{value:0},uN:{value:n},uA:{value:1}},vertexShader:`varying vec2 vU;varying float vZ;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vZ=-p.z;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec2 vU;varying float vZ;uniform sampler2D map;uniform float uF,uN,uA;${DEPTH}void main(){vec4 c=texture2D(map,vec2((vU.x+uF)/uN,vU.y));if(c.a<.4||dz(gl_FragCoord.xy*px)<vZ-16.)discard;if(uA<.99&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)>uA*2.)discard;gl_FragColor=vec4(pow(c.rgb,vec3(2.2)),1.);}`});
 let W=0,H=0,k=1;const V={r,scene,over,cam,spriteMat,end,ink,rows:340,get low(){return[W,H]},size(){const w=canvas.clientWidth||1280,h=canvas.clientHeight||720;k=Math.max(1,Math.round(h/V.rows));const a=Math.ceil(w/k),b=Math.ceil(h/k);if(a===W&&b===H&&canvas.width===a*k)return;W=a;H=b;r.setSize(W*k,H*k,false);tA.setSize(W,H);tB.setSize(W,H);px.value.set(1/W,1/H);cam.aspect=W/H;cam.updateProjectionMatrix()},
  draw(){V.size();r.shadowMap.autoUpdate=false;V.n=(V.n||0)+1;if(V.n%2)r.shadowMap.needsUpdate=true;nf.value.set(cam.near,cam.far);r.setRenderTarget(tA);r.setClearColor(0x2a2238,1);r.clear();r.render(scene,cam);r.setRenderTarget(tB);quad.material=ink;r.render(qs,qc);r.render(over,cam);r.setRenderTarget(null);quad.material=end;r.render(qs,qc)}};
 return V}
