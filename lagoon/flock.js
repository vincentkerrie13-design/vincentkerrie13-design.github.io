import*as THREE from"./lib/three.module.min.js";const V2=a=>a.map(([x,y])=>new THREE.Vector2(x,y));const STAND=V2([[-.6,1.2],[-.41,1.35],[-.15,1.49],[.12,1.53],[.35,1.51],[.54,1.58],[.63,1.77],[.55,1.98],[.45,2.17],[.47,2.38],[.61,2.49],[.75,2.42],[.76,2.25]]);const FEED=V2([[-.6,1.52],[-.41,1.55],[-.15,1.54],[.12,1.47],[.34,1.37],[.54,1.24],[.69,1.05],[.74,.82],[.7,.59],[.64,.38],[.54,.2],[.4,.11],[.27,.17]]);const SLEEP=V2([[-.64,1.24],[-.43,1.36],[-.16,1.47],[.12,1.5],[.35,1.5],[.55,1.59],[.6,1.78],[.47,1.93],[.27,1.97],[.08,1.9],[-.06,1.79],[-.19,1.72],[-.3,1.66]]);const FLY=V2([[-.64,1.5],[-.43,1.5],[-.16,1.5],[.12,1.5],[.35,1.51],[.56,1.51],[.77,1.5],[.98,1.48],[1.19,1.47],[1.38,1.48],[1.53,1.5],[1.68,1.45],[1.76,1.31]]);const RAD=V2([[.012,.012],[.1,.075],[.215,.16],[.285,.2],[.205,.16],[.098,.088],[.06,.054],[.047,.043],[.043,.04],[.046,.042],[.074,.056],[.052,.038],[.006,.006]]);function buildGeometry(){const pos=[],idx=[];const grid=(nu,nv,part,wrap)=>{const base=pos.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)pos.push(i/nu,j/nv,part);for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=base+i*(nv+1)+j,b=a+nv+1;idx.push(a,b,a+1,b,b+1,a+1)}};grid(72,14,0);grid(18,6,1);grid(18,6,2);grid(22,10,3);grid(22,10,4);const g=new THREE.InstancedBufferGeometry;g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);return g}const BIRD_VERT=`
precision highp float;
uniform vec2 uStand[13], uFeed[13], uSleep[13], uFly[13], uRad[13];
uniform float uTime, uMirror;
attribute vec4 iPos, iRot, iPose, iLeg, iMore;
varying vec3 vN, vW; varying vec4 vC; varying float vPart, vSeed, vSpread, vLocalY;
const float PI = 3.14159265;
vec2 cr(vec2 a, vec2 b, vec2 c, vec2 d, float t){
  return .5*((2.*b)+(-a+c)*t+(2.*a-5.*b+4.*c-d)*t*t+(-a+3.*b-3.*c+d)*t*t*t);
}
vec2 pt(int i){
  i = clamp(i,0,12);
  float st = 1. - iPose.x - iPose.y - iPose.z;
  vec2 p = uStand[i]*st + uFeed[i]*iPose.x + uSleep[i]*iPose.y + uFly[i]*iPose.z;
  float n = smoothstep(4.,10.,float(i));
  p.x += n*(sin(uTime*.7+iRot.w*31.)*.018*(1.-iPose.z) + iMore.y);
  p.y += n*(cos(uTime*.53+iRot.w*17.)*.01 + iMore.z);
  return p;
}
vec3 spine(float s){
  float f = s*12.; int i = int(min(floor(f),11.)); float t = f-float(i);
  vec2 p = cr(pt(i-1),pt(i),pt(i+1),pt(i+2),t);
  float n = smoothstep(.36,.9,s);
  return vec3(p, iMore.x*n*n);
}
vec2 rad(float s){
  float f = s*12.; int i = int(min(floor(f),11.)); float t = f-float(i);
  return max(vec2(.004), cr(uRad[max(i-1,0)],uRad[i],uRad[min(i+1,12)],uRad[min(i+2,12)],t));
}
vec3 leg(float a, float side){
  float up = side>0. ? iLeg.x : 0.;
  float w = sin(iLeg.z + (side>0.?PI:0.))*iLeg.y, l = max(0.,cos(iLeg.z+(side>0.?PI:0.)))*iLeg.y;
  vec3 h = vec3(0.,1.3,side*.075), k = vec3(-.03+w*.12,.7+l*.12,side*.075), f = vec3(w*.34,l*.2,side*.075);
  k = mix(k, vec3(-.34,1.06,side*.08), up); f = mix(f, vec3(.1,1.2,side*.08), up);
  float fl = iPose.z;
  h = mix(h, vec3(-.25,1.44,side*.06), fl); k = mix(k, vec3(-.8,1.45,side*.045), fl); f = mix(f, vec3(-1.38,1.42,side*.03), fl);
  return a<.5 ? mix(h,k,a*2.) : mix(k,f,a*2.-1.);
}
vec3 wing(float u, float v, float side){
  float pr = pow(max(0.,sin(PI*pow(mix(.06,.985,u),.78))),.62);
  float th = mix(1.32,-.62,v);
  vec3 F = vec3(mix(.42,-.68,u)-.05*v*u, 1.5+sin(th)*.3*pr - u*u*.17, side*(cos(th)*.225*pr+.004));
  float ph = iLeg.w;
  float a1 = .62*sin(ph)+.12, a2 = .95*sin(ph-.85)+.02;
  float L=1.42, j=.42;
  float ui = min(u,j), uo = max(u-j,0.);
  float yy = L*(sin(a1)*ui+sin(a2)*uo), zz = L*(cos(a1)*ui+cos(a2)*uo);
  float ch = mix(.52,.4,smoothstep(0.,.5,u))*(1.-pow(u,5.)*.72);
  float lead = .33 + .1*sin(u*PI*.9) - u*u*.42;
  vec3 O = vec3(lead - v*ch, 1.56+yy - sin(v*PI)*-.035, side*(.09+zz));
  return mix(F,O,iPose.w);
}
void main(){
  float a=position.x, b=position.y, part=position.z;
  vec3 P, N; vC = vec4(a,b,0.,0.);
  if(part<.5){
    float th=b*2.*PI; vec3 c=spine(a), d=normalize(spine(min(a+.012,1.))-spine(max(a-.012,0.)));
    vec3 up=normalize(vec3(-d.y,d.x,0.)), sd=normalize(cross(d,up)); vec2 r=rad(a);
    P=c+up*sin(th)*r.x+sd*cos(th)*r.y; N=normalize(up*sin(th)/r.x+sd*cos(th)/r.y);
  } else if(part<2.5){
    float side = part<1.5?1.:-1., th=b*2.*PI; vec3 c=leg(a,side), d=normalize(leg(min(a+.02,1.),side)-leg(max(a-.02,0.),side)+vec3(1e-4));
    vec3 up=normalize(vec3(-d.y,d.x,0.)), sd=normalize(cross(d,up));
    float r=.019+.016*exp(-pow((a-.5)*17.,2.))+.05*exp(-a*9.);
    float web=smoothstep(.93,1.,a);
    P=c+up*sin(th)*r+sd*cos(th)*(r+web*.05); N=normalize(up*sin(th)+sd*cos(th));
  } else {
    float side = part<3.5?1.:-1.;
    P=wing(a,b,side);
    vec3 du=wing(min(a+.02,1.),b,side)-wing(max(a-.02,0.),b,side), dv=wing(a,min(b+.03,1.),side)-wing(a,max(b-.03,0.),side);
    N=normalize(cross(du,dv)+vec3(1e-5))*side*-1.;
  }
  vLocalY=P.y;
  // pitch and roll about the body, then heading
  vec3 q=P-vec3(0.,1.5,0.);
  float cp=cos(iRot.y), sp=sin(iRot.y), cr_=cos(iRot.z), sr=sin(iRot.z), cy=cos(iRot.x), sy=sin(iRot.x);
  #define ROT(v) { v=vec3(v.x*cp-v.y*sp, v.x*sp+v.y*cp, v.z); v=vec3(v.x, v.y*cr_-v.z*sr, v.y*sr+v.z*cr_); v=vec3(v.x*cy+v.z*sy, v.y, -v.x*sy+v.z*cy); }
  ROT(q) ROT(N)
  vec3 W=(q+vec3(0.,1.5,0.))*iPos.w+iPos.xyz;
  if(uMirror>.5){
    float dpt=max(W.y,0.);
    W.x+=sin(W.y*9.+uTime*1.7+iPos.x*3.)*.02*(.3+dpt); W.z+=sin(W.y*6.-uTime*1.3)*.012*dpt;
    W.y=-W.y;
  }
  vN=N; vW=W; vPart=part; vSeed=iRot.w; vSpread=iPose.w;
  gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`;const BIRD_FRAG=`
precision highp float;
uniform vec3 uSunDir,uSunCol,uAmb,uBounce,uHaze,uWater,uPink,uDeep,uDark; uniform float uMirror,uFog,uRim,uTime;
varying vec3 vN,vW; varying vec4 vC; varying float vPart,vSeed,vSpread,vLocalY;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){
  float u=vC.x,v=vC.y; vec3 V=normalize(cameraPosition-vW), N=normalize(vN);
  if(uMirror>.5) V.y=-V.y;
  vec3 c; float thin=0., gloss=0.;
  vec3 pink=mix(uPink,uDeep,.25+.35*fract(vSeed*7.3)*1.);
  if(vPart<.5){
    c=mix(pink,mix(pink,vec3(1.),.3),smoothstep(.34,.6,u));
    c=mix(c,uDeep,.35*smoothstep(.3,.02,u));
    float bill=smoothstep(.868,.876,u), tip=smoothstep(.934,.942,u);
    c=mix(c,vec3(1.,.86,.8),bill); c=mix(c,uDark,tip); gloss=bill;
    float side=abs(cos(v*6.28318)), e=length(vec2((u-.838)*30.,(sin(v*6.28318)-.28)*.85)); 
    float eye=step(.5,side)*(1.-smoothstep(.3,.34,e)), pup=step(.5,side)*(1.-smoothstep(.14,.18,e));
    c=mix(c,vec3(1.,.88,.45),eye); c=mix(c,uDark,pup);
    float f=sin(u*150.)*sin(v*44.+floor(u*48.)*3.14); c*=1.+.035*f*step(u,.4);
  } else if(vPart<2.5){
    c=mix(pink,uDeep,.45); c=mix(c,uDark,.35*exp(-pow((u-.5)*14.,2.))); gloss=.4;
  } else {
    float row=v*4.6, k=u*mix(9.,13.,vSpread)+step(1.,mod(row,2.))*.5;
    float scal=clamp(abs(fract(k)-.5)*2.,0.,1.);
    float edge=1.-.15*pow(scal,2.2);
    if(v>edge && vSpread>.35) discard;
    float fr=fract(row-pow(scal,2.2)*.3); float fl=smoothstep(0.,.55,fr)*.75+.25*smoothstep(1.,.8,fr);
    c=mix(uDeep,pink,.45+.4*v); c*=mix(.8,1.06,fl);
    float dark=smoothstep(.52,.54,v-.07*pow(scal,2.)+smoothstep(.55,1.,u)*.42)*smoothstep(.25,.7,vSpread);
    c=mix(c,uDark*(.8+.4*fl),dark);
    float tail=smoothstep(.82,.98,u)*(1.-vSpread); c=mix(c,uDark,tail*.55*smoothstep(.35,.7,v));
    thin=vSpread*(1.-dark*.7);
    if(dot(N,V)<0.) N=-N;
  }
  float nl=dot(N,uSunDir), diff=smoothstep(-.35,1.,nl); 
  float under=smoothstep(.2,-1.,N.y);
  vec3 lit=c*(uAmb*(.72+.28*N.y)+uBounce*under+uSunCol*diff);
  float rim=pow(clamp(1.-dot(N,V),0.,1.),2.6);
  float back=max(0.,dot(-V,uSunDir));
  lit+=c*.16; lit+=uSunCol*rim*uRim*(uMirror>.5?.2:1.)*(.25+back)*(.35+c);
  lit+=uSunCol*c*thin*max(0.,-nl)*.5;
  vec3 H=normalize(V+uSunDir); lit+=uSunCol*gloss*pow(max(dot(N,H),0.),40.)*.6;
  float d=length(cameraPosition-vW), fog=1.-exp(-pow(d*uFog,1.7));
  lit=mix(lit,uHaze,fog);
  float al=1.;
  if(uMirror>.5){ float dp=max(-vW.y,0.); float gap=sin(vW.y*34.+sin(vW.x*5.+uTime*1.1)*1.6+uTime*2.1)*.5+.5;
    if(gap<.02+dp*.2) discard; lit=mix(lit,uWater,min(.75,.36+.12*dp)); }
  gl_FragColor=vec4(lit,al);
}`;const SKY_FRAG=`
precision highp float;
#define RINGS 14
uniform vec3 uTop,uMid,uHor,uSunCol,uDisc,uDeepW,uNearW; uniform vec3 uSunDir,uCam; uniform mat4 uInv;
uniform float uTime,uSunR,uGlow,uStars,uChop; uniform vec4 uRing[RINGS]; varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 sky(vec3 d,float soft){
  float y=max(d.y,0.); vec3 c=mix(uHor,uMid,smoothstep(0.,.2,y)); c=mix(c,uTop,smoothstep(.12,.62,y));
  float a=acos(clamp(dot(d,uSunDir),-1.,1.));
  c+=uSunCol*uGlow*exp(-a*4.2)*.55;
  float band=n(vec2(d.x/max(.12,d.y+.1)*1.1+uTime*.004,d.y*24.))*n(vec2(d.x*3.+4.,d.y*60.));
  c=mix(c,mix(uSunCol,uHor,.45),smoothstep(.2,.62,band)*.34*smoothstep(.02,.1,y)*smoothstep(.55,.2,y));
  float disc=1.-smoothstep(uSunR-soft,uSunR+soft,a); c=mix(c,uDisc,disc*step(0.,d.y+.02));
  if(uStars>.01){vec2 g=vec2(atan(d.x,-d.z)*70.,d.y*80.);vec2 i=floor(g);float r=h(i);float s=step(.965,r)*smoothstep(.28,.0,length(fract(g)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.5));c+=(1.-disc)*s*uStars*(.5+.5*sin(uTime*(1.+r*3.)+r*90.))*smoothstep(.05,.3,y);}
  return c;
}
void main(){
  vec4 p=uInv*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(p.xyz/p.w-uCam); vec3 c;
  if(d.y>=0.){c=sky(d,.0025);}
  else{
    float t=uCam.y/-d.y; vec2 w=uCam.xz+d.xz*t; float far=exp(-t*.035);
    vec2 g=vec2(0.); vec2 q=w*vec2(.9,2.6);
    float e=.12;
    #define W(z) (n(z*1.1+uTime*vec2(.12,.34))*.6+n(z*2.7-uTime*vec2(.2,.27))*.28+n(z*6.1+uTime*.5)*.1)
    float b=W(q); g=vec2(W((q+vec2(e,0.)))-b,W((q+vec2(0.,e)))-b)/e*uChop;
    for(int i=0;i<RINGS;i++){vec4 r=uRing[i];float age=uTime-r.z;if(age<0.||age>4.5)continue;vec2 o=w-r.xy;float l=length(o)+1e-3,R=age*.85;float k=exp(-pow((l-R)*4.5,2.))*sin((l-R)*26.)*r.w*exp(-age*.9);g+=o/l*k;}
    vec3 N=normalize(vec3(-g.x*far,1.,-g.y*far)); vec3 r=reflect(d,N); r.y=abs(r.y);
    float fr=.18+.82*pow(clamp(1.-dot(-d,N),0.,1.),3.);
    vec3 body=mix(uNearW,uDeepW,smoothstep(2.,26.,t));
    c=mix(body,sky(r,.02),fr*.9);
    float a=acos(clamp(dot(r,uSunDir),-1.,1.)); c+=uSunCol*exp(-a*13.)*.75*uGlow;
    c=mix(c,uHor,smoothstep(.02,0.,-d.y)*.7);
  }
  c+=(h(gl_FragCoord.xy+fract(uTime))-.5)/180.;
  gl_FragColor=vec4(c,1.);
}`;const hex=s=>{const n=parseInt(s.slice(1),16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};export const mood=m=>{const o={};for(const k in m)o[k]=typeof m[k]==="string"?hex(m[k]):m[k];return o};const mixv=(a,b,t)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*t):a+(b-a)*t;export const mixMood=(a,b,t)=>{const o={};for(const k in a)o[k]=mixv(a[k],b[k],t);return o};export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));export const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};export const lerp=(a,b,t)=>a+(b-a)*t;export const rng=s=>()=>{s|=0;s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};export function createLagoon(canvas,{max=40,dprCap=1.75,fov=30}={}){const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=false;const scene=new THREE.Scene,cam=new THREE.PerspectiveCamera(fov,1,.1,200);const cs={x:0,y:1.5,z:11,tx:0,ty:1.45,tz:0,fov};const col=()=>({value:new THREE.Vector3(1,1,1)});const U={uTime:{value:0},uSunDir:{value:new THREE.Vector3(0,.1,-1)},uSunCol:col()};const skyU={...U,uTop:col(),uMid:col(),uHor:col(),uDisc:col(),uDeepW:col(),uNearW:col(),uCam:col(),uInv:{value:new THREE.Matrix4},uSunR:{value:.1},uGlow:{value:1},uStars:{value:0},uChop:{value:.16},uRing:{value:Array.from({length:14},()=>new THREE.Vector4(0,0,-99,0))}};const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:skyU,depthTest:false,depthWrite:false,vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:SKY_FRAG}));quad.frustumCulled=false;quad.renderOrder=-10;scene.add(quad);const geo=buildGeometry(),names=["iPos","iRot","iPose","iLeg","iMore"],A={};for(const n of names){A[n]=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);A[n].setUsage(THREE.DynamicDrawUsage);geo.setAttribute(n,A[n])}const birdU={...U,uStand:{value:STAND},uFeed:{value:FEED},uSleep:{value:SLEEP},uFly:{value:FLY},uRad:{value:RAD},uAmb:col(),uBounce:col(),uHaze:col(),uWater:col(),uPink:col(),uDeep:col(),uDark:col(),uFog:{value:.02},uRim:{value:1}};const mk=m=>{const mesh=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:{...birdU,uMirror:{value:m}},vertexShader:BIRD_VERT,fragmentShader:BIRD_FRAG,side:THREE.DoubleSide}));mesh.frustumCulled=false;mesh.renderOrder=m?1:2;scene.add(mesh);return mesh};mk(1);mk(0);const TV="varying vec2 vUv;varying float vY,vX;uniform float uMirror,uTime,uH;void main(){vUv=uv;vec3 p=position;p.y+=uH*.5;vec4 w=modelMatrix*vec4(p,1.);vX=w.x;if(uMirror>.5){w.x+=sin(w.y*7.+uTime*1.6)*.03*(.3+w.y);w.y=-w.y;}vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}";const TF="precision highp float;varying vec2 vUv;varying float vY,vX;uniform float uMirror,uTime,uIn;uniform sampler2D uMap;uniform vec3 uCol,uWater;void main(){float a=texture2D(uMap,vUv).a*uIn;if(a<.02)discard;vec3 c=uCol;if(uMirror>.5){float d=max(-vY,0.);float g=sin(vY*30.+sin(vX*4.+uTime)*1.6+uTime*2.)*.5+.5;a*=step(.04+d*.22,g)*.75;c=mix(c,uWater,.35);}gl_FragColor=vec4(c,a);}";function word(cv,h,x,z){const t=new THREE.CanvasTexture(cv);t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.premultiplyAlpha=false;const w=h*cv.width/cv.height,u={uTime:U.uTime,uMap:{value:t},uCol:{value:new THREE.Vector3(1,1,1)},uWater:birdU.uWater,uH:{value:h},uIn:{value:1}},ms=[];for(const m of[1,0]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h,1,40),new THREE.ShaderMaterial({uniforms:{...u,uMirror:{value:m}},vertexShader:TV,fragmentShader:TF,transparent:true,depthWrite:false,side:THREE.DoubleSide}));q.position.set(x,0,z);q.renderOrder=3+m*-.5;q.frustumCulled=false;scene.add(q);ms.push(q)}return{w,h,u,set(o){for(const q of ms){if(o.x!=null)q.position.x=o.x;if(o.y!=null)q.position.y=o.y;if(o.z!=null)q.position.z=o.z;if(o.s!=null)q.scale.setScalar(o.s);q.visible=(o.a??u.uIn.value)>.01}if(o.a!=null)u.uIn.value=o.a;if(o.color)u.uCol.value.set(...o.color)}}}const birds=[];let time=0,ringI=0;function add(o={}){const seed=o.seed??Math.random();const b={x:0,y:0,z:0,s:1,yaw:0,pitch:0,roll:0,seed,feed:0,sleep:0,fly:0,spread:0,leg:0,walk:0,step:seed*6,flap:seed*6,look:0,lx:0,ly:0,state:"idle",on:true,t:0,next:1+seed*5,act:"stand",...o};birds.push(b);return b}const ripple=(x,z,a=.5)=>{skyU.uRing.value[ringI++%14].set(x,z,time,a)};function arrive(b,x,z,{from,dur=5,face=null}={}){const f=from||[x+(b.seed>.5?1:-1)*(9+b.seed*5),4+b.seed*2,z-9-b.seed*6];Object.assign(b,{on:true,state:"arrive",t:0,dur,f,to:[x,0,z],hdg:Math.atan2(-(z-f[2]),x-f[0]),face:face??(b.seed*73%1>.5?.25:Math.PI-.25)+(b.seed*31%1-.5)*.7,feed:0,sleep:0,leg:0,wet:false})}function leave(b,{to:to2,dur=4.6,delay=0}={}){const dir=Math.cos(b.yaw)>=0?1:-1;Object.assign(b,{state:"leave",t:-delay,dur,f:[b.x,0,b.z],to:to2||[b.x+dir*17,5.5+b.seed*2.5,b.z-7-b.seed*5],y0:b.yaw});b.hdg=Math.atan2(-(b.to[2]-b.z),b.to[0]-b.x)}const ang=(a,b,t)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*t};const to=(b,k,v2,r,dt)=>{b[k]+=(v2-b[k])*(1-Math.exp(-r*dt))};function sim(b,dt){b.t+=dt;if(b.state==="arrive"){const p=clamp(b.t/b.dur),e=1-Math.pow(1-p,1.9);b.x=lerp(b.f[0],b.to[0],e);b.z=lerp(b.f[2],b.to[2],e);b.y=b.f[1]*Math.pow(1-e,1.35);const land=ss(.74,.95,p);b.fly=1-land;b.spread=1-ss(.9,1,p);b.yaw=ang(b.hdg,b.face,ss(.8,1,p));b.pitch=.42*Math.sin(Math.PI*ss(.55,1,p))-.1*(1-p);b.roll=Math.sin(b.t*1.1+b.seed*9)*.1*(1-p);b.flap+=dt*lerp(7.5,13,ss(.6,.9,p));b.walk=land*(1-ss(.94,1,p));b.step+=dt*11;if(!b.wet&&p>.86){b.wet=true;ripple(b.x,b.z,.9)}if(p>=1){b.state="idle";b.t=0;b.act="stand";b.next=1.5+b.seed*3;b.y=0;b.pitch=b.roll=0}}else if(b.state==="leave"){if(b.t<0){to(b,"feed",0,9,dt);to(b,"sleep",0,9,dt);to(b,"leg",0,9,dt);return}const p=clamp(b.t/b.dur),e=Math.pow(p,1.75);if(b.wet!==2){b.wet=2;ripple(b.x,b.z,1)}to(b,"feed",0,10,dt);to(b,"sleep",0,10,dt);to(b,"leg",0,12,dt);b.x=lerp(b.f[0],b.to[0],e);b.z=lerp(b.f[2],b.to[2],e);b.y=b.to[1]*Math.pow(ss(.12,1.25,p),1.2)*1.12;b.yaw=ang(b.y0,b.hdg,ss(0,.3,p));b.spread=ss(0,.1,p);b.fly=ss(.14,.4,p);b.pitch=.3*Math.sin(Math.PI*ss(.05,.8,p));b.flap+=dt*lerp(14,8,p);b.walk=1-ss(.2,.36,p);b.step+=dt*15;if(p>=1){b.state="gone";b.on=false}}else if(b.state==="idle"){if(b.t>b.next){b.t=0;const r=Math.random();b.act=r<.4?"stand":r<.7?"feed":r<.84?"sleep":"one";b.next=b.act==="feed"?4+Math.random()*6:5+Math.random()*8;b.gx=(Math.random()-.5)*.22}to(b,"feed",b.act==="feed"?1:0,1.7,dt);to(b,"sleep",b.act==="sleep"?1:0,1.4,dt);to(b,"leg",b.act==="sleep"||b.act==="one"?1:0,2,dt);to(b,"spread",0,5,dt);to(b,"fly",0,5,dt);to(b,"walk",0,5,dt);if(!b.held){to(b,"look",b.act==="stand"?b.gx||0:0,1.5,dt);to(b,"lx",0,2,dt);to(b,"ly",0,2,dt)}}}const step=dt=>{time+=dt;for(const b of birds)if(b.on)sim(b,dt)};function setMood(m){const s=(u,v2)=>Array.isArray(v2)?u.value.set(...v2):u.value=v2;s(skyU.uTop,m.top);s(skyU.uMid,m.mid);s(skyU.uHor,m.hor);s(skyU.uDisc,m.disc);s(U.uSunCol,m.sun);s(skyU.uDeepW,m.deepW);s(skyU.uNearW,m.nearW);s(skyU.uSunR,m.sunR);s(skyU.uGlow,m.glow);s(skyU.uStars,m.stars);s(skyU.uChop,m.chop);s(birdU.uAmb,m.amb);s(birdU.uBounce,m.bounce);s(birdU.uHaze,m.hor);s(birdU.uWater,m.nearW);s(birdU.uPink,m.pink);s(birdU.uDeep,m.deep);s(birdU.uDark,m.dark);s(birdU.uRim,m.rim);s(birdU.uFog,m.fog);U.uSunDir.value.set(Math.sin(m.az)*Math.cos(m.el),Math.sin(m.el),-Math.cos(m.az)*Math.cos(m.el))}let W=0,H=0;function resize(w,h){const d=Math.min(devicePixelRatio||1,dprCap);if(w===W&&h===H)return false;W=w;H=h;renderer.setPixelRatio(d);renderer.setSize(w,h,false);cam.aspect=w/h;return true}function render(){cam.fov=cs.fov;cam.position.set(cs.x,cs.y,cs.z);cam.lookAt(cs.tx,cs.ty,cs.tz);cam.updateProjectionMatrix();cam.updateMatrixWorld();skyU.uCam.value.copy(cam.position);skyU.uInv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);U.uTime.value=time;const list=birds.filter(b=>b.on).sort((a,b)=>b.z-a.z).slice(0,max);list.forEach((b,i)=>{A.iPos.setXYZW(i,b.x,b.y,b.z,b.s);A.iRot.setXYZW(i,b.yaw,b.pitch,b.roll,b.seed);A.iPose.setXYZW(i,b.feed,b.sleep,b.fly,b.spread);A.iLeg.setXYZW(i,b.leg,b.walk,b.step,b.flap);A.iMore.setXYZW(i,b.look,b.lx,b.ly,0)});geo.instanceCount=list.length;for(const n of names)A[n].needsUpdate=true;renderer.clear();renderer.render(scene,cam)}const v=new THREE.Vector3;const project=(x,y,z)=>{v.set(x,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};const ray=new THREE.Raycaster,plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);const ground=(px,py)=>{ray.setFromCamera(new THREE.Vector2(px/W*2-1,1-py/H*2),cam);return ray.ray.intersectPlane(plane,new THREE.Vector3)};return{birds,word,setDpr(d){dprCap=d;const w=W,h2=H;W=0;resize(w,h2)},add,arrive,leave,step,render,resize,setMood,plumage(p,d){birdU.uPink.value.set(...p);birdU.uDeep.value.set(...d)},ripple,project,ground,cam:cs,renderer,get time(){return time}}}export const MOODS={gold:mood({top:"#5FA6C4",mid:"#FFC98F",hor:"#FF9A5C",disc:"#FFF3C4",sun:"#FFB45C",deepW:"#E8805C",nearW:"#2E7F8C",sunR:.085,glow:.9,stars:0,chop:.16,amb:"#D9B5B4",bounce:"#5A3A30",pink:"#FF6F91",deep:"#F0386B",dark:"#2A1420",rim:1,fog:.02,az:.12,el:.16}),dusk:mood({top:"#3B2A78",mid:"#E0527E",hor:"#FF7A4D",disc:"#FFD36B",sun:"#FF7D4F",deepW:"#B23A66",nearW:"#2B1F5C",sunR:.1,glow:1,stars:.1,chop:.15,amb:"#9A6A9C",bounce:"#4A1E38",pink:"#FF6F91",deep:"#E02F6A",dark:"#1B0B22",rim:1.3,fog:.022,az:.06,el:.035}),night:mood({top:"#070A2B",mid:"#16205C",hor:"#4A3B8F",disc:"#FFF7E0",sun:"#A9B8FF",deepW:"#161C52",nearW:"#060822",sunR:.04,glow:.45,stars:1,chop:.13,amb:"#4F528F",bounce:"#1A1C4A",pink:"#FF7FA6",deep:"#D63C7C",dark:"#080618",rim:1.1,fog:.02,az:-.16,el:.26}),day:mood({top:"#7FD0DF",mid:"#BDE9E6",hor:"#F3FBF4",disc:"#FFFFFF",sun:"#FFF2D8",deepW:"#A9E0DC",nearW:"#3FB3B5",sunR:.05,glow:.35,stars:0,chop:.12,amb:"#B9B4BE",bounce:"#3E5C60",pink:"#FF7C9B",deep:"#F0406F",dark:"#2A1420",rim:.5,fog:.016,az:.5,el:.7})};