import {T,PI,TAU,V,C,M,clamp,lerp,ease,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,point,tex,imgs,repeat,label,glow,star,surface,batch,gold,paleGold,brass,dark,steel,red,cream,lamp} from './kit.js';
export function buildSky(scene){
 const sky=group(scene);
 const cosmos=mesh(sky,new T.SphereGeometry(310,40,22),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{starmap:{value:imgs['2k_stars_milky_way']},haze:{value:.54}},
  vertexShader:`varying vec2 mapUV;varying vec3 axis;void main(){mapUV=uv;axis=normalize(mat3(modelMatrix)*position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 mapUV;varying vec3 axis;uniform sampler2D starmap;uniform float haze;
  float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float neb(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec2 e=vec2(0.,1.);
    return mix(mix(mix(hash3(i+e.xxx),hash3(i+e.yxx),f.x),mix(hash3(i+e.xyx),hash3(i+e.yyx),f.x),f.y),mix(mix(hash3(i+e.xxy),hash3(i+e.yxy),f.x),mix(hash3(i+e.xyy),hash3(i+e.yyy),f.x),f.y),f.z);
  }
  void main(){
    vec3 d=normalize(axis);
    vec3 q=d*4.32+vec3(6.1,3.4,7.7);
    float cloud=.49*neb(q)+.256*neb(q*2.27)+.139*neb(q*4.67)+.073*neb(q*9.74)+.043*neb(q*21.31);
    float y=dot(d,normalize(vec3(.43,1.,.24)))+.117+(cloud-.5)*.37;
    float glow=exp(-abs(y)*7.64);float mass=pow(max(cloud-.218,.0),2.6)*glow;
    vec3 dust=mix(vec3(.038,.143,.31),vec3(.29,.141,.32),smoothstep(.21,.83,neb(q*.555)))*mass;
    vec3 m=texture2D(starmap,mapUV).rgb;
    vec3 c=m*vec3(.72,.83,1.36)+haze*(dust+vec3(.00097,.00219,.0065)+vec3(.0028,.0052,.0111)*glow);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`}),0,0,0,false);cosmos.rotation.set(.28,-1.9,-.42);cosmos.renderOrder=8;
 const vertices=[],colors=[],sz=[];
 for(let i=0;i<5160;i++){
  let a=rand(0,TAU),b=rand(-1,1),r=rand(205,288);
  vertices.push(Math.cos(a)*r*Math.sqrt(1-b*b),b*r,Math.sin(a)*r*Math.sqrt(1-b*b));
  let k=pick([0xadd8ff,0xffdfb5,0xfff8e1,0xebf8ff,0x92abff]);colors.push(...C(k).multiplyScalar(rand(.45,1.7)).toArray());sz.push(rand(.6,1.35)+Math.pow(rand(),10)*2.5)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('tint',new T.Float32BufferAttribute(colors,3));g.setAttribute('size',new T.Float32BufferAttribute(sz,1));
 const stars=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{pixel:{value:1},time:{value:0}},
 vertexShader:`attribute vec3 tint; attribute float size; uniform float pixel;uniform float time;varying vec3 tone;
 void main(){tone=tint*(.75+.25*sin(position.x*3.+time*1.2));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size*pixel;}`,
 fragmentShader:`varying vec3 tone;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(tone,1.-smoothstep(.04,.5,r));}`}));
 stars.renderOrder=-10;sky.add(stars);
 const earthG=group(sky,-10.5,10.1,-71);earthG.rotation.z=-.21;
 const earthMat=new T.ShaderMaterial({uniforms:{day:{value:imgs['2k_earth_daymap']},night:{value:imgs['2k_earth_nightmap']},clouds:{value:imgs['2k_earth_clouds']},t:{value:0}},
 vertexShader:`varying vec3 vn; varying vec3 vp;varying vec2 vUv;
 void main(){vec4 p=modelMatrix*vec4(position,1.);vp=p.xyz;vn=normalize(mat3(modelMatrix)*normal);vUv=uv;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 vn,vp; varying vec2 vUv; uniform sampler2D day,night,clouds;uniform float t;
 void main(){
 vec3 N=normalize(vn),V=normalize(cameraPosition-vp),L=normalize(vec3(-.80,.56,.54));
 float f=max(0.,dot(N,V));float d=dot(N,L);float light=smoothstep(-.14,.19,d);
 vec3 e=texture2D(day,vUv).rgb;vec3 nocturne=texture2D(night,vUv).rgb;
 float c=texture2D(clouds,vUv+vec2(t*.0036,0.)).r;
 float water=smoothstep(.0,.17,e.b-e.r);
 vec3 sun=mix(e*vec3(1.,1.16,1.36),vec3(1.),clamp(c*1.04,0.,1.));
 sun*=.32+max(d,0.)*1.1;
 vec3 col=mix(nocturne*vec3(2.22,1.64,1.34)+vec3(.001,.004,.021)+c*.013,sun,light);
 col+=vec3(.9,.85,.66)*pow(max(dot(V,reflect(-L,N)),0.),18.)*.48*water*light;
 col+=vec3(.035,.29,.92)*pow(1.-f,2.7)*(.32+light*1.4);
 col+=vec3(.36,.74,.96)*pow(1.-f,8.)*(light+.18);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
 const planet=mesh(earthG,new T.SphereGeometry(8.67,72,48),earthMat,0,0,0,false);planet.rotation.y=-.25;
 mesh(earthG,new T.SphereGeometry(9.075,56,38),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,
 vertexShader:`varying vec3 n;varying vec3 p;void main(){p=(modelViewMatrix*vec4(position,1.)).xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 n;varying vec3 p;void main(){float h=abs(dot(normalize(n),normalize(p)));gl_FragColor=vec4(.19,.63,1.,pow(min(h/.3,1.),3.)*.64);}`}),0,0,0,false);
 const moon=mesh(sky,new T.SphereGeometry(2.04,40,26),new T.ShaderMaterial({uniforms:{d:{value:imgs['2k_moon']}},
 vertexShader:`varying vec3 n;varying vec2 tex;void main(){tex=uv;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 n;varying vec2 tex;uniform sampler2D d;void main(){float f=max(0.,dot(normalize(n),normalize(vec3(-.87,.5,.41))));gl_FragColor=vec4(pow(texture2D(d,tex).rgb,vec3(1.16))*(.167+2.21*f)*vec3(.94,.957,1.04),1.);
 #include <colorspace_fragment>
 }`}),8.9,13.1,-67,false);
 return {earth:planet,moon,stars,update(t,exteriorMix,scale){
  planet.rotation.y=-.45+t*.072;cosmos.material.uniforms.haze.value=.49+exteriorMix*1.05;earthMat.uniforms.t.value=t;moon.rotation.y=1.4+t*.131;moon.rotation.z=-.18+.07*Math.sin(t*.47);
  stars.material.uniforms.time.value=t;stars.material.uniforms.pixel.value=scale;earthG.scale.setScalar(1+.47*exteriorMix);
  earthG.position.set(-10.5+exteriorMix*7.2,8.39-exteriorMix*3.84,-71);moon.position.set(6.45+2.03*Math.sin(.197*t)-53.35*exteriorMix,11.81+.998*Math.cos(t*.197)-7.1*exteriorMix,-67+Math.sin(.197*t)*1.71)
 }}
}
export function makeCraft(scene){
 const ship=group(scene),hull=group(ship),pearl=mat(0xd3c7ac,.38,.3),hullWhite=mat(0xeae4ce,.51,.24),alloy=mat(0x404953,.32,.77),copper=mat(0xb57138,.26,.79),ruby=mat(0xa12229,.37,.47),jet=solid(0x67ccff,2),ice=solid(0x9aeaff),holes=mat(0x0b101b,.39,.5);
 const panels=tex(512,512,(c,w,h)=>{c.fillStyle='#1a3254';c.fillRect(0,0,w,h);for(let row=0;row<12;row++)for(let col=0;col<8;col++){
 let x=col*64,y=row*h/12;c.fillStyle=pick(['#172844','#1e3157','#213760','#122344']);c.fillRect(x+1,y+1,62,h/12-2);c.fillStyle='#6988a5';c.fillRect(x,y,1.4,h/12);c.fillStyle='#a68158';c.fillRect(x+2,y+2,60,1);for(let j=0;j<5;j++){c.fillStyle='#3b5076';c.fillRect(x+5+j*12,y,1,h/12)}
 }});
 const panel=mat(0xffffff,.33,.29,{map:panels,emissive:0x0b1635,emissiveIntensity:.52});
 box(hull,4.15,3.04,7.65,alloy,0,0,0,.63,3);
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const z=-3.21+i*1.29;box(hull,.24,2.46,1.26,i===4?ruby:pearl,s*2.05,.01,z,.1,2);
   box(hull,.27,.2,.94,alloy,s*2.06,-.82,z,.026);
   ring(hull,.355,.07,copper,2.18*s,.38,z).rotation.y=PI/2;
   cyl(hull,.31,.31,.08,lamp,2.19*s,.38,z).rotation.z=PI/2;
   for(let n=0;n<4;n++)box(hull,.024,.048,.44,dark,s*2.17,-.29-n*.09,z,.01);
   let lip=box(hull,.56,.39,1.23,i===4?ruby:hullWhite,s*1.82,1.33,z,.1);lip.rotation.z=-s*.62;
   box(hull,.26,.21,1.26,brass,s*1.37,-1.48,z,.05)
  }
  for(let j=0;j<3;j++)rod(hull,V(s*(1.25+j*.18),1.55,-3.55),V(s*(1.25+j*.18),1.55,3.55),.075,j===1?pearl:copper,11);
  const wing=group(hull,2.05*s,0,-.82);wing.rotation.x=.12;wing.rotation.z=.09*s;
  rod(wing,V(),V(s*7,0,0),.135,pearl,16);
  for(const n of [-1,1])rod(wing,V(s*.1,-.62,n*1.14),V(s*1.8,.01,n*.15),.069,brass);
  for(let i=0;i<3;i++){
   let x=(2.42+1.81*i)*s;
   box(wing,1.81,.13,4.54,copper,x,.08,0,.038);
   for(let q=-1;q<=1;q++)box(wing,1.72,.15,1.417,panel,x,.1,q*1.50,.018);
   box(wing,.044,.047,4.48,paleGold,x,.204,0)
  }
  for(const z of [-2.24,2.24])rod(wing,V(s*1.47,.17,z),V(s*7,.17,z),.049,pearl);
  for(let j=0;j<4;j++){const x=1.50+j*1.82;box(wing,.098,.24,4.54,alloy,s*x,.11,0,.03)}
  const nav=s===1?0x52fec3:0xff4433;
  ball(wing,.09,.09,.09,solid(nav),7*s,.22,2.26);glow(wing,7*s,.22,2.26,.95,nav,.75)
 }
 for(let k=0;k<6;k++)box(hull,2.45,.18,1.28,k===4?ruby:pearl,0,1.51,-3.2+k*1.28,.06);
 box(hull,1.96,.45,3.7,alloy,0,1.64,-.3,.16);
 for(let i=0;i<14;i++)box(hull,1.82,.22,.148,i%3?steel:copper,0,1.81,-1.91+.247*i,.036);
 for(const z of [-3.74,3.74])box(hull,3.77,2.94,.39,pearl,0,0,z,.36,3);
 box(hull,3.5,1.98,.26,dark,0,.29,-3.97,.24,3);box(hull,3.21,1.67,.25,lamp,0,.29,-3.995,.24,3);
 for(let i=-1;i<=1;i++)box(hull,.096,1.78,.25,brass,i*.943,.29,-4.028,.036);
 for(let i=-1;i<=1;i++){box(hull,.75,.11,.03,ice,i,-1.11,-3.95,.03);glow(hull,i,-1.1,-4.02,1.3,0x6bdfff,.7,.4)}
 const plumes=[];
 for(const s of [-1,1]){
  const engine=group(hull,s*1.04,-.31,4.02);engine.rotation.x=PI/2;
  cyl(engine,.79,.88,.86,alloy,0,.28);for(let i=0;i<6;i++)ring(engine,.796-.038*i,.073,i===3?gold:steel,0,i*.132,0,38).rotation.x=PI/2;
  cyl(engine,.852,.55,.67,copper,0,.988,0,42,true).material.side=T.DoubleSide;
  for(let i=0;i<16;i++){let a=TAU*i/16;rod(engine,V(.58*Math.sin(a),.75,.58*Math.cos(a)),V(.85*Math.sin(a),1.3,.85*Math.cos(a)),.028,dark,6)}
  ring(engine,.83,.06,steel,0,1.32,0).rotation.x=PI/2;ring(engine,.65,.03,jet,0,1.28,0).rotation.x=PI/2;
  cyl(engine,.61,.54,.14,ice,0,1.15);cyl(engine,.42,.42,.12,solid(0xe8fdff),0,1.26);glow(engine,0,1.4,0,3.83,0x46b9ff,.92);let flare=glow(engine,0,1.93,0,2.42,0x53a7ff,.58);plumes.push(flare);
  for(let i=0;i<4;i++)glow(engine,0,1.6+i*.49,0,1.6-i*.24,0x2f8bff,.42-i*.081)
 }
 label(hull,'P O L A R I S    •    01',2.91,.46,0,.987,3.948,'#40251c');
 for(let i=0;i<3;i++)box(hull,.45,.084,.038,lamp,(i-1)*.53,.649,3.996,.02);
 let dish=group(hull,-.63,1.72,2.7);dish.rotation.z=-.31;dish.rotation.x=.41;
 cyl(dish,.126,.28,.62,steel,0,.21);
 let g=new T.SphereGeometry(.95,36,18,0,TAU,PI*.7,.3*PI);g.translate(0,1.41,0);
 mesh(dish,g,mat(0xddc999,.44,.44,{side:T.DoubleSide}));ring(dish,.77,.028,brass,0,.85,0).rotation.x=PI/2;rod(dish,V(0,.49,0),V(0,1.15,0),.04,steel);ball(dish,.096,.095,.096,solid(0xff4731),0,1.16);glow(dish,0,1.17,0,.66,0xff5139,.82);
 batch(hull);
 const sun=new T.DirectionalLight(0xffe2bf,3.25);sun.position.set(-9,9,7);ship.add(sun);
 const rim=new T.DirectionalLight(0x97cfff,2.26);rim.position.set(1,2,-8);ship.add(rim);
 ship.visible=false;return {ship,update(t){for(let i=0;i<plumes.length;i++)plumes[i].scale.setScalar(2.22+Math.sin(t*11+i)*.15)}}
}
