import {T,PI,TAU,V,C,M,clamp,lerp,ease,decay,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,planeFloor,point,tex,imgs,repeat,label,glow,star,surface,batch,gold,paleGold,brass,dark,steel,red,cream,lamp,shade,hitBox,lightMap,lightPool,bounds} from './kit.js';
// The entire convoy is outside the glass. Tiny unlit materials keep its silhouette
// and red suit legible when backlit by the Earth.
const coat=solid(0xd81a2e,1.11),wine=solid(0x800d1c),white=solid(0xffeed5,1.25),skin=solid(0xf8b48d),boots=solid(0x21172a),honey=solid(0xffc456,1.58),brown=solid(0xa35a2c),umber=solid(0x69381f),cream0=solid(0xffd29e),gleam=solid(0xffed9d,3.5);
function sled(p){
 const s=group(p),cart=group(s);
 for(let z of [-.245,.245]){
  path(cart,[[-.742,-.19,z],[-.618,-.22,z],[.48,-.223,z],[.734,-.139,z],[.71,-.016,z],[.626,-.027,z]],.019,honey,28,6);
  for(let side of [-1,1])rod(cart,V(.39*side,-.208,z),V(.27*side,.015,z),.024,honey,7)
 }
 const shape=new T.Shape();shape.moveTo(-.741,.405);shape.bezierCurveTo(-.42,.377,-.421,.099,.049,.14);shape.quadraticCurveTo(.449,.134,.599,.344);
 shape.bezierCurveTo(.553,.054,.51,-.034,.336,-.049);shape.lineTo(-.429,-.049);shape.quadraticCurveTo(-.665,-.056,-.741,.405);
 const car=mesh(cart,new T.ExtrudeGeometry(shape,{depth:.56,bevelSegments:1,bevelThickness:.015,bevelSize:.011,curveSegments:10}),coat,0,0,-.28,false);
 for(let f of [-1,1]){
   const z=f*.31;
   path(cart,[[-.74,.405,z],[-.52,.333,z],[-.26,.183,z],[.078,.14,z],[.356,.19,z],[.599,.344,z]],.022,honey,26,5);
   path(cart,[[-.604,.152,z],[-.374,.028,z],[.423,.045,z],[.533,.18,z]],.009,honey,15,5)
 }
 ball(cart,.314,.352,.251,wine,-.421,.409,0,16);
 for(let j=0;j<3;j++){
   let x=j*.126-.518,y=.614+.08*(j%2),z=(j-1)*.096;
   const parcel=group(cart,x,y,z);parcel.rotation.z=.4-j*.41;
   box(parcel,.2,.24,.18,[solid(0x11724c),coat,solid(0x377abe)][j]);
   box(parcel,.039,.249,.194,honey);box(parcel,.207,.043,.181,honey)
 }
 ball(cart,.201,.244,.197,coat,.079,.392,0,16);
 cyl(cart,.203,.19,.048,boots,.087,.332,0,16);box(cart,.052,.076,.08,honey,.28,.334,0);
 const face=group(cart,.119,.734,.022);face.rotation.y=.39;
 ball(face,.183,.19,.182,white,0,0,0,16);
 ball(face,.157,.155,.149,skin,.05,.022,.048,16);
 ball(face,.16,.19,.127,white,.072,-.104,.067,13);
 for(const s of [-1,1]){
  ball(face,.091,.04,.067,white,.129+s*.062,-.051,.167,10).rotation.z=s*.17;
  ball(face,.017,.023,.014,boots,.095+s*.049,.052,.177,8)
 }
 ball(face,.039,.031,.043,skin,.12,.007,.195,10);
 const cap=group(face,0,.163,0);cap.rotation.z=.283;
 cyl(cap,.047,.174,.203,coat,-.03,.11,0,18).rotation.z=.213;
 ball(cap,.102,.055,.067,coat,-.111,.181,0,12);ball(cap,.065,.065,.067,white,-.219,.131,.015,12);
 ring(cap,.17,.047,white,0,0,0,19).rotation.x=PI/2;
 rod(cart,V(.139,.458,-.11),V(.395,.394,-.12),.071,coat);
 ball(cart,.067,.069,.067,white,.404,.387,-.12,10);
 const hand=group(s,.04,.493,.18);
 rod(hand,V(0,0,0),V(-.09,.235,.109),.074,coat,10,.061);
 ball(hand,.078,.045,.077,white,-.092,.226,.116,10);
 ball(hand,.061,.078,.061,coat,-.101,.312,.123,10);
 ball(hand,.029,.046,.039,coat,-.041,.302,.122,8);
 star(cart,-.513,.153,.322,.064,honey,5,.45,.014);
 batch(hand);batch(cart);
 return t=>{hand.rotation.z=.55+.54*Math.sin(t*6.1);s.rotation.z=.047*Math.sin(t*3.91)}
}
function reindeer(p,x,i){
 const h=group(p,x,.25+i*.039,0),rigid=group(h);
 ball(rigid,.285,.143,.149,brown,0,0,0,12);
 ball(rigid,.196,.089,.134,cream0,.018,-.052,.015,11);
 ball(rigid,.098,.207,.094,brown,.197,.128,0,12).rotation.z=-.42;
 ball(rigid,.137,.132,.136,brown,.283,.319,0,12);
 ball(rigid,.113,.074,.081,cream0,.383,.292,.022,10);
 ball(rigid,.043,.043,.046,i===2?solid(0xff2a14,3.5):boots,.487,.316,.031,9);
 ball(rigid,.087,.04,.047,cream0,-.29,.071,0,9).rotation.z=-.55;
 for(const side of [-1,1]){
  ball(rigid,.02,.024,.021,boots,.32,.341,side*.123,8);
  ball(rigid,.065,.03,.031,brown,.186,.389,side*.103,9).rotation.z=-.43;
  const a=group(rigid,.249,.427,side*.063);a.rotation.x=side*.37;
  path(a,[[0,0,0],[-.069,.096,0],[-.149,.137,0],[-.184,.228,0]],.015,cream0,10,5);
  rod(a,V(-.112,.115,0),V(-.088,.224,0),.012,cream0,6,.006);
  rod(a,V(-.063,.089,0),V(-.012,.186,.039),.015,cream0,5,.006)
 }
 ring(rigid,.108,.021,coat,.202,.135,.002,15,5).rotation.set(PI/2,-.52,0);
 ball(rigid,.031,.031,.027,gleam,.205,.101,.117,8);
 ring(rigid,.148,.016,wine,-.067,0,0,18,4).rotation.y=PI/2;
 const legs=[];
 for(let side of [-1,1])for(const front of [-1,1]){
   const joint=group(h,.162*front,-.045,.073*side),knee=group(joint,0,-.148,0);
   cyl(joint,.045,.027,.175,front<0?umber:brown,0,-.074,0,7);
   cyl(knee,.026,.017,.138,umber,0,-.067,0,6);
   ball(knee,.041,.029,.026,boots,.016,-.145,.002,7);batch(knee);
   legs.push({joint,knee,front,side})
 }
 batch(rigid);
 if(i===2)glow(h,.494,.32,.066,.27,0xff3a18,.77);
 return t=>{
  const cycle=7.95*t-i*1.125;
  h.position.y=.227+i*.054+.052*Math.sin(cycle);
  h.rotation.z=.128*Math.cos(cycle);
  for(let k of legs){
    const ph=cycle+k.side*.76;
    k.joint.rotation.z=.62*Math.sin(ph)*k.front+k.front*.33;
    k.knee.rotation.z=-.442-.425*Math.sin(ph+.67)
  }
 }
}
export function sleigh(ctx){
 const sky=group(ctx.cabin),train=group(sky),wave=sled(train);
 const deer=[1.325,2.339,3.346].map((x,i)=>reindeer(train,x,i));
 const reins=group(train);
 for(let z of [-.142,.124])path(reins,[[.41,.399,z],[.845,.244,z],[1.26,.318,z],[1.806,.164,z],[2.29,.311,z],[2.72,.208,z],[3.314,.346,z]],.0087,honey,39,4);
 batch(reins);
 const trail=group(train),pos=[],seed=[];
 for(let i=0;i<158;i++){let k=rand(0,1);pos.push(-.61-k*3.415,(rand(-.41,.47)*k+.04)*1.22,rand(-.25,.25));seed.push(rand(0,6.28))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('phase',new T.Float32BufferAttribute(seed,1));
 const streak=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{time:{value:0},sy:{value:1}},
 vertexShader:`uniform float time,sy;attribute float phase;varying float intensity;
 void main(){vec3 p=position;p.y+=sin(phase+time*4.3)*.04;vec4 q=modelViewMatrix*vec4(p,1.);
 intensity=(1.+p.x*.241)*(.58+.42*sin(5.*time+phase));gl_Position=projectionMatrix*q;gl_PointSize=clamp(sy*(.019+intensity*.13)/(-q.z),1.,30.);}`,
 fragmentShader:`varying float intensity;void main(){vec2 q=abs(gl_PointCoord-.5);float flare=exp(-min(q.x,q.y)*46.-max(q.x,q.y)*7.);gl_FragColor=vec4(1.,.672,.216,intensity*(exp(-length(q)*11.)+flare*1.33));}`});
 trail.add(new T.Points(g,streak));
 let age=-2.21;const length=7.45;
 function launch(){
  age=.001;ctx.sound('bells');
  if(!ctx.touring())ctx.toast('看窗外，驯鹿来了！',1560)
 }
 sky.visible=false;
 ctx.callSanta=launch;
 ctx.steps.push((dt,t)=>{
  age+=dt;
  if(age>length){sky.visible=false;age=-20.35}
  sky.visible=age>=0&&!ctx.isOutside()&&!ctx.inTransit();
  if(!sky.visible)return;
  let f=age/length;
  const z=-8.8;
  const cam=ctx.camera.position;
  const dist=(cam.z-z)/Math.max(1.38,cam.z+3.9);
  const left=cam.x+(-2.395-cam.x)*dist-.7,right=cam.x+(2.395-cam.x)*dist+.7;
  const y=cam.y+(2.198-cam.y)*dist;
  const x=lerp(left-4.33,right+2.434,f);
  train.position.set(x,y+.171*Math.sin(6.283*f-.4)+.041*Math.sin(3.91*t),z);
  train.rotation.z=.046*Math.sin(6.283*f);train.rotation.y=-.086;
  streak.uniforms.time.value=t;streak.uniforms.sy.value=ctx.height()*ctx.camera.projectionMatrix.elements[5]*.56;
  wave(t);for(let d of deer)d(t);
 });
 ctx.resets.push(()=>{age=-2.21;sky.visible=false});
 if(__CHECK__)ctx.sleighRig={sky,train,setAge:v=>age=v,age:()=>age}
}
