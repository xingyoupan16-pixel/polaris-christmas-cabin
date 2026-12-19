import {T,PI,TAU,V,C,M,clamp,lerp,ease,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,planeFloor,point,tex,imgs,label,glow,star,surface,batch,gold,paleGold,brass,dark,steel,red,cream,lamp,shade,hitBox,deviceCoarse,lightMap,lightPool} from './kit.js';
import {bow,bauble,cane,ornamentPalette,bell,velvet,knit} from './decor.js';
function bristles(p,all){
 // Each bough is built from multiple offsets of real, tapered needle fans.
 const pos=[],col=[],nor=[],rows=deviceCoarse()?4:6;
 function triangle(a,b,c,tone,tip,n){pos.push(...a.toArray(),...b.toArray(),...c.toArray());col.push(...tone.toArray(),...tone.toArray(),...tip.toArray());for(let j=0;j<3;j++)nor.push(...n.toArray())}
 for(const {a,b,tint,w} of all){
  const dr=b.clone().sub(a),u=V(dr.z,0,-dr.x).normalize(),v=dr.clone().cross(u).normalize();
  const inner=C(tint).multiplyScalar(rand(.56,.89)),outer=C(tint).multiplyScalar(rand(1.1,1.82));
  for(let i=0;i<rows;i++){
   const k=i/rows,q=a.clone().lerp(b,k);q.y+=Math.sin(k*PI)*.022;
   for(let j=0;j<3;j++){
    const ang=TAU*j/3+i*1.81+rand(-.25,.25),up=u.clone().multiplyScalar(Math.cos(ang)).addScaledVector(v,Math.sin(ang)),side=dr.clone().cross(up).normalize();
    const n=up.clone().addScaledVector(V(0,1,0),.44).normalize();
    let r=w*(1-k*.62)*rand(.52,1.24);
    const end=q.clone().addScaledVector(up,r).addScaledVector(dr,rand(.21,.46));end.y+=rand(.002,.032);
    const w0=r*rand(.27,.46);
    triangle(q.clone().addScaledVector(side,-w0),q.clone().addScaledVector(side,w0),end,inner,outer,n)
   }
  }
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geom.setAttribute('color',new T.Float32BufferAttribute(col,3));
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.91,metalness:.01,vertexColors:true,side:T.DoubleSide,emissive:0x010602,emissiveIntensity:.6});
 mesh(p,geom,m)
}
export function tree(ctx,x=1.30,z=-2.10){
 const base=group(ctx.cabin,x,0,z),moving=group(base),g=group(moving),all=[],sparkles=[];
 function width(h){return Math.max(.04,1.043*Math.pow(Math.max(.004,(2.76-h)/2.45),.91))}
 shade(base,0,0,2.22,2.06,.93);
 cyl(base,1.0,1.02,.027,velvet,0,.035,0,56);
 for(let i=0;i<2;i++)ring(base,.92+i*.046,.009,paleGold,0,.054,0,68).rotation.x=PI/2;
 for(let i=0;i<16;i++){const a=TAU*i/16;star(base,.82*Math.sin(a),.052,.82*Math.cos(a),.049,paleGold,5,.45,.007).rotation.x=-PI/2}
 cyl(g,.043,.118,2.57,mat(0x63381d),0,1.3);
 for(let level=0;level<16;level++){
  const levelH=.49+level*.142,wd=width(levelH),num=Math.floor(9+wd*9.5);
  let a0=level*.852;
  cyl(g,wd*.27,wd*.658,.364,mat(pick([0x103629,0x0c2d20,0x224524])),0,levelH+.082,0,17).rotation.y=a0;
  for(let j=0;j<num;j++){
   const a=a0+TAU*(j+rand(-.18,.18))/num,dir=V(Math.cos(a),0,Math.sin(a)),lat=V(-dir.z,0,dir.x);
   const r=wd*rand(.81,1.04),start=V(0,levelH+.188+rand(-.058,.058),0);
   const reach=t=>start.clone().addScaledVector(dir,t*r).addScaledVector(V(0,1),-(.087+.156*r)*t+.035*Math.sin(6*t));
   const tone=pick([0x104329,0x12412c,0x184623,0x215831,0x174936,0x1d5634]);
   const mid=reach(.78);
   rod(g,reach(.22),mid,.023,mat(0x304625),5,.009);
   all.push({a:reach(.48),b:reach(1.035),tint:tone,w:.091});
   for(let n=0;n<4;n++){
    for(const s of [-1,1]){
     const f=.24+n*.145+rand(-.04,.03),o=reach(f);
     const end=reach(Math.min(f+.265,1.065)).addScaledVector(lat,s*(.07+.126*r)*(1-.115*n));
     end.y+=rand(-.083,.097);all.push({a:o,b:end,tint:tone,w:.066})
    }
   }
  }
 }
 bristles(g,all);
 // A single pass draws the filaments, flares, and coloured bulbs. Scatter short
 // strings around the tips as well as the garland so gaps remain between boughs.
 const lights=[];
 for(let i=0;i<=250;i++){
  const f=i/250,a=f*TAU*8.65+1.2,h=.41+2.232*f+.073*Math.cos(a*3+.13),r=width(h)*1.074;
  lights.push(V(r*Math.sin(a),h,r*Math.cos(a)))
 }
 path(g,lights,.0044,brass,264,4);
 for(let i=0;i<1056;i++){
  const f=(i+rand(0,.58))/1056;
  let a=f*TAU*8.65+1.2;
  let h=.41+2.232*f+.073*Math.cos(a*3+.13);
  if(i%3===0){a=i*2.3999;h+=rand(-.056,.062)}
  else{a+=rand(-.064,.044);h+=rand(-.083,.082)}
  const r=width(h)*rand(.882,1.126)+.014;
  sparkles.push({p:V(r*Math.sin(a),h,r*Math.cos(a)),s:rand(.048,.122)*(i%9===0?1.58:1),phase:rand(0,TAU)})
 }
 for(let i=0;i<58;i++){
  const f=(i+rand(0,.83))/58,a=i*2.4+.41;
  const h=.47+2.033*f,r=width(h)*1.094+.018,sz=rand(.047,.086)*(1-.39*f);
  const ornament=bauble(g,sz,pick([0x950918,0xa90f16,0xd28e35,0xb71218,0xcb7143,0xf3cd7a]),r*Math.sin(a),h,r*Math.cos(a));
  if(i%4===0)ring(ornament,sz*1.01,.004,gold).rotation.x=PI/2;
  if(i%13===0){const b=cane(g,Math.sin(a-.54)*r,h+.08,Math.cos(a-.54)*r,.91);b.rotation.set(.08,a-.54,.18+rand(-.15,.21))}
 }
 for(let i=0;i<10;i++){
  let h=.58+i*.199,a=2.39*i,r=width(h)*1.08;
  const b=bow(g,r*Math.sin(a),h,r*Math.cos(a),.43,mat(0xb32723,.5,.16));b.rotation.y=a;b.rotation.x=-.7;
 }
 for(let i=0;i<6;i++){let h=.72+i*.28,a=2.4*i+.35,r=width(h)*1.12;bell(g,r*Math.sin(a),h,r*Math.cos(a),.74)}
 const top=group(g,0,2.922,.06);
 top.rotation.y=-.18;
 for(const [i,z0] of [[0,0],[1,.029],[2,.049]]){
   const starRoot=group(top,0,0,z0);
   if(i===1)starRoot.rotation.z=PI/4;
   star(starRoot,0,0,0,[.206,.144,.165][i],[gold,solid(0xffb32c,3.21),solid(0xffea9b,6)][i],4,.257,.026)
 }
 ball(top,.043,.043,.043,solid(0xfffaea,5),0,0,.07,12);
 glow(top,0,0,.093,.889,0xffaf31,.52);
 batch(g);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(sparkles.flatMap(s=>s.p.toArray()),3));
 geo.setAttribute('size',new T.Float32BufferAttribute(sparkles.map(s=>s.s),1));geo.setAttribute('phase',new T.Float32BufferAttribute(sparkles.map(s=>s.phase),1));
 const twinkle=new T.ShaderMaterial({uniforms:{t:{value:0},height:{value:900},theme:{value:0},pulse:{value:0}},depthWrite:false,blending:T.AdditiveBlending,transparent:true,
 vertexShader:`attribute float size,phase;uniform float t,height,theme,pulse;varying float alpha,blend;varying vec3 bulb;
 void main(){
   vec4 pos=modelViewMatrix*vec4(position,1.);
   float u=fract(phase*.66);
   float wave=.64+.36*sin(t*1.94+phase+position.y*5.);
   blend=.19+.81*pow(max(0.,sin(t*3.05+phase*4.+position.x*2.)),6.);
   alpha=(.68+.48*wave)*(.59+blend*.48)+pulse*.25;
   vec3 warm=mix(vec3(1.,.48,.116),vec3(1.,.904,.57),u);
   vec3 cold=mix(vec3(.05,.56,1.),vec3(.86,1.,1.),u);
   vec3 berry=mix(vec3(1.,.058,.045),u>.65?warm:vec3(.015,1.,.59),step(.4,u));
   bulb=theme<1.?mix(warm,cold,theme):mix(cold,berry,theme-1.);
   gl_Position=projectionMatrix*pos;
   gl_PointSize=clamp(size*height*projectionMatrix[1][1]*.67/max(.12,-pos.z),6.,132.);
 }`,
 fragmentShader:`varying float alpha,blend;varying vec3 bulb;void main(){
   vec2 d=abs(gl_PointCoord-.5)*2.;float r2=dot(d,d);float r=sqrt(r2);
   float core=1.-smoothstep(.055,.225,r),halo=exp(-3.66*r)*(1.-smoothstep(.45,1.,r));
   float streak=exp(-min(d.x,d.y)*64.-max(d.x,d.y)*3.)*blend;
   vec3 c=bulb*(3.61*core+.81*halo+streak*1.56)+vec3(.76,.56,.32)*core;
   gl_FragColor=vec4(c*alpha,smoothstep(0.,.31,halo+.61*streak+core));
   #include <colorspace_fragment>
 }`});
 const lightsMesh=new T.Points(geo,twinkle);lightsMesh.renderOrder=4;moving.add(lightsMesh);
 lightPool(base,-.2,.74,2.38,2.46,0xff9a38,.23,.076);
 const light=point(base,0xffb95f,1.51,3.4,-.37,1.29,1.21);
 const proxy=hitBox(moving,1.4,2.07,1.31,0,1.374,0);
 const spire=hitBox(moving,.528,.68,.59,0,2.716,.035);
 let pulse=0,theme=0;
 function swap(){
  theme=(theme+1)%3;ctx.sound('chime',theme+1);
  if(!ctx.touring())ctx.toast(['暖金灯串','冰蓝星光','红绿彩灯'][theme]+'　·　点树顶换色')
 }
 function shake(){pulse=1;ctx.sound('bells');ctx.refreshLighting?.(1.6);for(let i=0;i<4;i++){
  const a=i*1.7+.24;let pos=V(x+.72*Math.cos(a),1.39+i*.33,z+.72*Math.sin(a));
  ctx.dropBell(pos,V(Math.cos(a)*.93,1.19+rand(-.3,.3),Math.sin(a)*.97));
 }ctx.burst(V(x,2.23,z),0xffd37a,39);if(!ctx.touring())ctx.toast('铃铛掉下来啦。试试点树顶的星星')}
 ctx.changeLights=swap;ctx.shakeTree=shake;ctx.bind([proxy],'摇一摇圣诞树',shake,7.5);
 ctx.bind([spire],'星星 · 换灯色',swap,8);
 const tint=[C(0xffbd6c),C(0x7ad8ff),C(0xf6794b)];
 ctx.steps.push((dt,t)=>{
  pulse=Math.max(0,pulse-dt*.78);moving.rotation.z=pulse*.083*Math.sin((1-pulse)*24);moving.rotation.x=.026*pulse*Math.sin(t*20);
  let un=twinkle.uniforms;un.t.value=t;un.height.value=ctx.height();un.pulse.value=pulse;
  un.theme.value=lerp(un.theme.value,theme,1-Math.exp(-dt*6.9));light.color.lerp(tint[theme],1-Math.exp(-dt*7));
  light.intensity=1.59+pulse*.54+.11*Math.sin(t*2)
 });
 ctx.resets.push(()=>{pulse=theme=twinkle.uniforms.theme.value=0});return base
}
