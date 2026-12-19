import {T,PI,TAU,V,C,M,clamp,lerp,ease,decay,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,planeFloor,point,tex,imgs,repeat,label,glow,star,surface,batch,gold,paleGold,brass,dark,steel,red,cream,lamp,shade,hitBox,lightMap,lightPool,bounds} from './kit.js';
import {wool,knit,ivory,evergreen,berry,velvet,garland,cane} from './decor.js';
const fur=mat(0xc37435,.96),stripe=mat(0x8d4026,.91),milk=mat(0xffe5c6,.92),paw=mat(0xe99079,.93),nose=mat(0x4c2220,.66),eye=mat(0x1c1319,.46);
function ears(head,s){
 const g=group(head,.091*s,.103,.021);g.rotation.z=s*-.295;
 function patch(width,h,z,material){
  const pts=[-width,0,.013+z,width,0,.013+z,0,h,z, 0,0,-.044+z];
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));geom.setIndex([0,1,2,0,2,3,3,2,1,0,3,1]);geom.computeVertexNormals();
  mesh(g,geom,material)
 }
 patch(.067,.115,0,fur);patch(.043,.083,.006,paw)
}
export function sleepyCat(ctx){
 const bed=group(ctx.cabin,-.534,.947,-3.398),g=group(bed),cat=group(bed,-.019,.094,.003);
 const trim=wool(0x9a1e25),fabric=mat(0x8f3c2c,.77);
 ball(g,.481,.088,.283,trim,0,.064,0,27);
 const r=ring(g,.316,.057,fabric,0,.07,0,32);r.rotation.x=PI/2;r.scale.set(1.33,.773,1);
 const band=ring(g,.347,.009,paleGold,0,.086,0,39);band.rotation.x=PI/2;band.scale.set(1.348,.791,1);
 batch(g);
 const core=group(cat,.094,.161,-.025);
 ball(core,.261,.172,.177,fur,0,0,0,19);
 ball(core,.175,.123,.112,milk,.04,-.038,.059,13);
 for(let j=0;j<4;j++){
  const a=-.139+.076*j;
  const pts=[];for(let i=0;i<9;i++){
    let u=i/8*1.38,k=Math.sqrt(1-(a/.261)**2);
    pts.push([a+.017*Math.sin(u*3),Math.cos(u)*.172*k,Math.sin(u)*.179*k])
  }
  path(core,pts,.0125,stripe,10,5)
 }
 batch(core);
 const head=group(cat,-.142,.182,.112),face=group(head),eyes=[];
 ball(face,.162,.148,.133,fur,0,0,0,20);
 for(let s of [-1,1]){
  ears(face,s);
  ball(face,.067,.054,.035,milk,.041*s,-.039,.105,12);
  ball(face,.062,.039,.071,milk,.094*s,-.112,.094,12);
  for(let j of [-1,1])rod(face,V(.078*s,-.038-j*.009,.128),V(.19*s,-.035-j*.027,.15),.0018,cream,4,.0006);
  for(let a of [-.012,.023])ball(face,.021,.008,.014,stripe,.131*s,a,.069,8).rotation.z=-s*.42;
  path(face,[[s*.036,.017,.129],[s*.062,.007,.128],[s*.094,.027,.111]],.0057,eye,8,5);
  const open=group(head,s*.061,.025,.122);
  ball(open,.021,.024,.012,eye,0,0,0,10);
  ball(open,.006,.006,.005,solid(0xfffafa),-.004,.008,.011,7);
  eyes.push(batch(open))
 }
 for(let i=-1;i<=1;i++)ball(face,.013,.044,.01,stripe,i*.038,.093-i*i*.002,.098,9).rotation.z=i*.231;
 ball(face,.017,.011,.012,nose,0,-.021,.147,8);
 path(face,[[-.025,-.051,.146],[-.013,-.056,.148],[0,-.044,.15],[.012,-.056,.148],[.025,-.051,.146]],.0025,nose,10,6);
 batch(face);
 const tail=group(cat,.286,.097,-.039);
 path(tail,[[0,0,0],[.072,.045,.069],[.04,.054,.154],[-.07,.028,.221],[-.192,.019,.236]],.047,fur,21,7);
 ball(tail,.062,.048,.046,milk,-.18,.02,.236,10);
 for(let i=0;i<3;i++){const ring0=ring(tail,.047,.006,stripe,-.131+i*.056,.02+i*.005,.228-i*.009,12,4);ring0.rotation.y=PI/2}
 batch(tail);
 let t=8;
 const pet=()=>{t=0;ctx.sound('purr');ctx.refreshLighting?.(2);ctx.hearts(head.localToWorld(V(.07,.197,.034)),5)};
 const proxy=hitBox(bed,.943,.512,.508,0,.237,.091);
 ctx.bind([proxy],'摸摸小猫',pet,9);
 ctx.petCat=pet;
 ctx.steps.push((dt,time)=>{
   t=Math.min(t+dt,8);let wake=ease(t/.439)*(1-ease((t-2.028)/.854)),breath=.5+.5*Math.sin(time*2.386);
   head.rotation.z=.153-.247*wake+.023*breath;head.rotation.y=.289+wake*.25;
   head.rotation.x=.087-.233*wake;
   head.position.y=.157+wake*.064+.005*breath;
   core.scale.y=.972+.062*breath;core.position.y=.141+.006*breath;
   tail.rotation.z=.045*Math.sin(time*1.74)-wake*.44*(.5+.5*Math.sin(7.56*t));
   for(let i=0;i<2;i++){eyes[i].visible=wake>.42;eyes[i].scale.y=Math.max(.03,wake*(.991-.981*Math.exp(-((t-1.393)**2)/.0035)))}
 });
 ctx.resets.push(()=>{t=8})
}
function firelight(p){
 const material=new T.ShaderMaterial({uniforms:{t:{value:0},level:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float t,level;
 float h(vec2 p){vec3 p3=fract(p.xyx*.1013);p3+=dot(p3,p3.yzx+31.32);return fract((p3.x+p3.z)*p3.y);}
 float n(vec2 q){vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){
  vec2 q=vec2(v.x-.5,v.y);
  float center=1.-smoothstep(.19,.49,abs(q.x));
  vec2 p=vec2(q.x*10.,q.y*3.-t*2.8);p.x+=sin(t*2.31+q.y*7.)*.31;
  float a=n(p)*.55+.27*n(p*2.16+4.)+.18*n(p*4.78);
  float heat=clamp((.47+.57*a+.19*center)-q.y*.84-abs(q.x)*.43,0.,1.);
  float u=smoothstep(.215,.42,a*heat+.097*center);
  vec3 clr=mix(vec3(1.29,.061,.001),vec3(1.94,.62,.038),smoothstep(.19,.51,a*heat));
  clr+=vec3(2.9,2.27,.66)*smoothstep(.496,.715,a*heat);
  float falloff=smoothstep(.0,.122,q.y)*(1.-smoothstep(.734,1.,q.y))*center;
  gl_FragColor=vec4(clr,falloff*level*(u+.081*heat));
  #include <colorspace_fragment>
 }`});
 const flame=plane(p,1.319,.81,material,0,.541,.212);flame.renderOrder=2;
 return material
}
export function hearth(ctx,rigid,m){
 const {wood,walnut,trim}=m;
 const shell=group(rigid,2.426,0,2.627);shell.rotation.y=-1.94;
 const live=group(ctx.cabin,2.426,0,2.627);live.rotation.y=-1.94;
 const bricks=[0x6a2a1f,0x6f3120,0x9a4423,0x893a21,0x522219].map(c=>mat(c,.87));
 box(shell,2.105,1.507,.632,wood,0,.756,-.153,.035);
 box(shell,1.841,1.175,.321,mat(0x241416),0,.665,.076);
 for(let i=0;i<10;i++){
  for(let j=-3;j<4;j++)box(shell,.226,.102,.042,pick(bricks),j*.236+(i%2-.5)*.114,.188+.108*i,.239,.005)
 }
 for(let s of [-1,1]){
  const pillar=group(shell,.858*s,0,.321);
  box(pillar,.368,1.35,.449,walnut,0,.752,0,.032);
  for(let i=-2;i<=2;i++)box(pillar,.024,1.022,.04,brass,i*.055,.694,.222,.008);
  for(let [y,w,h,m] of [[.158,.393,.202,wood],[.264,.411,.045,brass],[1.199,.397,.062,brass],[1.277,.43,.117,wood]])box(pillar,w,h,.501,m,0,y,0,.016)
 }
 box(shell,2.209,.122,.797,trim,0,.081,.238,.041);
 box(shell,2.23,.182,.904,wood,0,1.41,.16,.028);
 box(shell,2.286,.065,.95,walnut,0,1.517,.165,.018);
 box(shell,2.267,.022,.925,gold,0,1.472,.168,.011);
 box(shell,1.439,.13,.273,brass,0,1.248,.357,.025);
 box(shell,1.357,.08,.273,trim,0,1.216,.37,.009);
 for(let i=-1;i<=1;i++){
   const a=i*.98;
   const log=group(shell,-.1*i,.262+i*.026,.411+i*.04);
   log.rotation.set(0,a*.196,-.12*Math.cos(a));
   rod(log,V(-.436,0,0),V(.436,0,0),.067,mat(0x4e2616),11);
   for(let j=0;j<11;j++)box(log,rand(.033,.08),.012,.026,solid(0xf74005,1.62),rand(-.38,.38),.061,.028*rand(.3,1),.003);
 }
 for(let i of [-.48,-.29,.29,.48])box(shell,.039,.264,.048,dark,i,.278,.546,.009);
 box(shell,1.052,.04,.051,brass,0,.284,.558,.009);
 const livePos=group(live,0,0,.118),flames=firelight(livePos);
 const light=point(live,0xff913f,2.068,2.948,0,.793,.589);
 const shine=glow(live,0,.515,.584,2.012,0xff7b24,.47,1.348);
 // A spruce garland wraps the mantel; candlelight sits in front of a framed star chart.
 garland(shell,[[-1.106,1.52,.655],[-.54,1.428,.662],[0,1.524,.672],[.591,1.414,.664],[1.103,1.49,.662]],.077,26);
 box(shell,1.071,.858,.071,brass,0,2.049,-.136,.016);
 box(shell,1.003,.814,.084,mat(0x0e282e),0,2.049,-.131);
 const chart=group(shell,0,2.049,-.078);
 for(let j=0;j<3;j++)ring(chart,.164+.084*j,.004,paleGold,0,0,0,36,4);
 star(chart,0,0,0,.237,gold,8,.33,.007);
 for(let i=0;i<53;i++)ball(chart,.005,.006,.005,lamp,rand(-.477,.476),rand(-.374,.386),.02,5);
 for(let s of [-1,1])for(let j=0;j<2;j++){
   const holder=group(shell,s*(.839-.196*j),1.559,.126+j*.173);
   cyl(holder,.086,.117,.047,brass);cyl(holder,.026,.056,.286-j*.081,paleGold,0,.153,0,12);
   cyl(holder,.069,.056,.108,gold,0,.291-j*.089,0);cyl(holder,.047,.05,.247,cream,0,.446-j*.093,0,13);
   ball(holder,.026,.05,.027,lamp,0,.614-j*.094,0,9);glow(holder,0,.606-j*.091,.013,.498,0xffad2c,.76)
 }
 const carpet=knit('#791921');
 const rug=planeFloor(shell,2.248,1.497,carpet,0,.018,1.242);shade(shell,0,.835,2.276,.677,.86,.024);
 let power=1,k=1;
 const active=()=>{power=power===1?1.74:power>1?.34:1;ctx.sound('cloth');ctx.burst(live.localToWorld(V(0,.551,.516)),0xff7f32,53,.691);if(!ctx.touring())ctx.toast(power>1?'壁炉添了新柴':power<1?'微火守夜':'暖炉已点亮')};
 ctx.bind([hitBox(live,1.688,1.388,.618,0,.738,.357)],'调整壁炉火焰',active,7);
 ctx.stoke=active;
 ctx.steps.push((dt,t)=>{
   k=lerp(k,power,decay(4,dt));const v=.948+.059*Math.sin(t*7.46)+.034*Math.cos(t*18.252)+.024*Math.sin(t*21.43);
   flames.uniforms.t.value=t;flames.uniforms.level.value=k*.963;light.intensity=1.293*k*v;shine.scale.x=1.37+k*.54*v;livePos.scale.y=.721+.27*k
 });
 ctx.resets.push(()=>{power=k=1});
 ctx.obstacles.push(bounds(1.59,3.23,1.48,3.705,1.546))
}
