import {T,V,PI,TAU,clamp,lerp,ease,mix,decay,deviceCoarse,worldPos} from './kit.js';
import {$,body} from './interface.js';
const yAxis=V(0,1,0),right=V(),ahead=V(),dir=V(),tmp=V(),pointA=V(),lookAt=V();
const tourShots=[
 [0,[.04,1.467,3.22],[.06,1.06,-1.28]],
 [3.1,[-.308,1.278,2.145],[.014,.761,-.788]],
 [5.4,[.24,.87,1.29],[.08,.42,-.768]],
 [7.4,[-.134,.871,1.402],[-.519,.54,-1.263]],
 [9.25,[.798,.965,1.333],[.65,.62,-.797]],
 [11.18,[-.078,1.043,1.745],[1.28,.52,-.296]],
 [13.41,[.092,.91,2.443],[.0,.502,.03]],
 [15.92,[-.724,1.11,2.55],[.588,.84,-.62]],
 [18.13,[-.61,1.348,2.036],[1.17,1.582,-1.94]],
 [20.23,[.37,1.461,1.122],[2.073,.793,-.372]],
 [22.67,[.741,1.873,-.308],[2.517,1.345,-.505]],
 [24.63,[1.052,1.614,-.154],[2.526,1.293,-.244]],
 [26.48,[.95,1.565,-.473],[2.521,1.292,.102]],
 [28.63,[-.026,1.461,-.066],[2.179,1.205,2.431]],
 [31.18,[-.333,1.124,1.531],[2.39,1.107,2.651]],
 [32.89,[-.974,1.436,1.958],[2.287,1.226,.077]],
 [34.79,[-.243,1.741,1.417],[.037,1.235,-1.634]],
 [36.82,[-.828,1.846,.875],[-2.586,2.258,-1.491]],
 [39.07,[-.717,1.839,.254],[-2.57,2.266,-1.22]],
 [41.12,[-.597,1.661,1.213],[-1.895,.836,-.4]],
 [43.03,[-.86,1.549,.733],[-1.693,.869,-.244]],
 [45.27,[-.377,1.454,-.541],[-.541,1.25,-3.429]],
 [46.93,[-.632,1.394,-1.447],[-.522,1.394,-3.34]],
 [48.59,[-.515,1.719,-.738],[-.449,2.105,-4.118]],
 [50.46,[-.116,1.628,.596],[.003,2.211,-4.166]],
 [53.15,[-.14,1.395,2.863],[.176,1.025,-1.318]],
 [55.16,[.252,1.256,1.85],[.15,1.493,-1.756]],
 [57.49,[-.182,1.75,-1.294],[-.34,2.119,-4.644]]
];
function spline(arr){
 const times=arr.map(([t])=>t),points=arr.map(([t,p])=>V(...p));
 const curve=new T.CatmullRomCurve3(points,false,'catmullrom',.42);
 return (t,v)=>{let i=0;while(i<times.length-2&&t>times[i+1])i++;return curve.getPoint((i+clamp((t-times[i])/(times[i+1]-times[i]),0,1))/(times.length-1),v)}
}
const track=spline(tourShots),focus=spline(tourShots.map(([t,p,v])=>[t,v]));
export function motion(ctx){
 const {camera,cabin,craft}=ctx;const ship=craft.ship;
 camera.rotation.order='YXZ';
 const pos=camera.position,returnP=V(),returnQ=new T.Quaternion(),originP=V(),originQ=new T.Quaternion();
 const lookQ=new T.Quaternion(),cursorTarget=V(),flightTarget=V(0,.56,0);
 let outside=false,travel=null,tour=-1,tourStart=null,mode='walk',dest=null;
 let yaw=0,pitch=-.126,cy=.475,cp=.251,cr=18.4,orbitY=cy,orbitP=cp,radius=cr;
 let walkPhase=0,walkAmt=0,duck=false,height=1.478,roll=0,autoYaw=0;
 let flash=0,dragging=false,warp=0;
 const pressed=new Set(),motion={x:0,y:0},timer=[];
 const overlay=document.createElement('div');Object.assign(overlay.style,{position:'fixed',inset:'0',background:'radial-gradient(ellipse at center,#e8f4ff,#65849a)',pointerEvents:'none',opacity:0});$('stage').insertBefore(overlay,$('hud'));
 const orientation=(p,t)=>{lookQ.setFromRotationMatrix(new T.Matrix4().lookAt(p,t,yAxis));return lookQ};
 const coord=()=>{yaw=camera.rotation.y;pitch=camera.rotation.x};
 const isPortrait=()=>camera.aspect<.83;
 function place(){
  pos.set(.032,1.468,isPortrait()?3.401:3.138);yaw=0;pitch=isPortrait()?-.112:-.128;duck=false;height=pos.y;walkAmt=0;
  camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld(true)
 }
 const switchOutside=(on)=>{
  outside=on;cabin.visible=!on;ship.visible=on;ctx.outUI(on);ctx.scene.environmentIntensity=on?.4:.412;
  if(!on){mode='walk';warp=0}
 };
 function release(){pressed.clear();motion.x=motion.y=0;dest=null;ctx.unstick?.()}
 function stopTour(){
  tour=-1;timer.length=0;ctx.tourUI(false);
  if(!outside&&!travel){coord();height=pos.y;duck=pos.y<1.034}
 }
 let focusHeight=0;
 const spots={
  gifts:[[.18,1.142,2.534],[.272,.452,-.56],[.046,1.44,3.254]],
  toys:[[.73,1.736,-.148],[2.54,1.232,-.184],[.014,1.997,-.166]],
  bed:[[-.662,1.661,1.29],[-1.896,.829,-.32],[-.529,1.79,1.65]],
  socks:[[-.545,1.97,.386],[-2.62,2.147,-1.388],[.14,1.902,.571]],
  window:[[-.34,1.66,-.624],[-.313,1.955,-3.863],[-.149,1.616,1.536]],
  cat:[[-.488,1.51,-1.662],[-.564,1.20,-3.315],[-.516,1.592,-1.312]],
  tree:[[-.04,1.531,1.268],[1.279,1.502,-2.13],[.086,1.462,1.78]],
  fire:[[-.787,1.386,1.499],[2.219,1.093,2.496],[-.35,1.381,1.671]]
 };
 ctx.focusSpot=key=>{
  const a=spots[key];if(!a){ctx.home();return}
  if(tour>=0)stopTour();if(outside||travel)ctx.home();release();
  const here=isPortrait()&&a[2]?a[2]:a[0];pos.set(...here);camera.lookAt(...a[1]);coord();
  height=focusHeight=here[1];duck=false;walkAmt=0;ctx.startTime=-10;
  camera.updateMatrixWorld(true);
  if(typeof overlay.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)overlay.animate([{opacity:.21},{opacity:0}],{duration:350});
  if(key==='window')ctx.callSanta?.()
 };
 ctx.home=()=>{focusHeight=0;stopTour();release();travel=null;switchOutside(false);place();overlay.style.opacity=0;ctx.hints()};
 ctx.reset=()=>{ctx.home();ctx.resets.forEach(f=>f());ctx.toast('礼物已重新包好');ctx.startTime=ctx.time()};
 ctx.release=release;ctx.movePad=motion;ctx.pressed=pressed;ctx.touring=()=>tour>=0;ctx.isOutside=()=>outside;ctx.inTransit=()=>!!travel;
 ctx.aiming=()=>mode;ctx.stopTour=stopTour;
 ctx.look=(dx,dy)=>{
  if(travel)return;if(tour>=0)stopTour();dest=null;
  if(outside&&mode==='orbit'){orbitY-=dx*.0068;orbitP=clamp(orbitP+dy*.0056,-1.31,1.31)}
  else {const f=clamp(camera.fov/56,.74,1.51);yaw-=dx*f*.00312;pitch=clamp(pitch-dy*f*.00304,-1.39,1.36)}
 };
 ctx.zoom=amount=>{
  if(!outside||travel)return;
  if(tour>=0)stopTour();
  if(mode==='orbit')radius=clamp(radius*Math.exp(amount*.001),9.8,43);
  else{pos.addScaledVector(camera.getWorldDirection(dir),-amount*.013);constrainFlight()}
 };
 ctx.toggleCrouch=()=>{if(!travel&&!outside&&!ctx.touring()){focusHeight=0;duck=!duck}};
 ctx.destination=(p)=>{if(outside||travel)return;dest=p.clone();dest.y=0;ctx.walkMarker?.(p)};
 function launch(){
  returnP.copy(pos);returnQ.copy(camera.quaternion);release();originP.copy(pos);originQ.copy(camera.quaternion);
  travel={exit:true,t:0,duration:4.67};ctx.sound('space');ctx.outUI(true)
 }
 function dock(){
  if(!outside)return;
  originP.copy(pos);originQ.copy(camera.quaternion);travel={exit:false,t:0,duration:2.42};ctx.sound('space');release()
 }
 ctx.toggleSpace=()=>{
  if(tour>=0)stopTour();if(travel){if(travel.exit){travel=null;switchOutside(false);pos.copy(returnP);camera.quaternion.copy(returnQ);coord();height=pos.y;overlay.style.opacity=0}else ctx.home();return}
  if(outside)dock();else launch()
 };
 function orbit(){
  const r=cr*Math.cos(cp);pos.set(r*Math.sin(cy),cr*Math.sin(cp)+.65,r*Math.cos(cy));camera.lookAt(flightTarget)
 }
 function transfer(dt){
  const a=travel;a.t+=dt;let f=clamp(a.t/a.duration,0,1);
  if(a.exit){
   if(f<.4){
    const w=ease(f/.43);pos.lerpVectors(originP,tmp.set(-.097,2.118,-4.172),w);
    const target=orientation(pos,lookAt.set(-.352,2.243,-6.41));
    camera.quaternion.copy(originQ).slerp(target,ease(f/.276));warp=0
   }else{
    if(!outside)switchOutside(true);
    const z=(f-.4)/.6;warp=ease(z*2.4);
    const theta=lerp(PI,.45,ease(z)),r=mix(5.004,18.24,z);
    pos.set(Math.sin(theta)*r,mix(.44,5.67,z)+3.43*Math.sin(z*PI),Math.cos(theta)*r);
    const dest=lookAt.set(0,.56,0);
    const q=orientation(pos,dest).clone();
    const q1=orientation(pos,pointA.copy(pos).add(tmp.set(-.11,.055,-1)));
    camera.quaternion.copy(q1).slerp(q,ease(z*1.78));
    camera.rotateZ(-.107*Math.sin(z*PI))
   }
   flash=.32*Math.exp(-Math.pow((f-.40)/.056,2));
   if(f===1){
    travel=null;mode='orbit';cy=orbitY=.45;cp=orbitP=Math.atan2(5.67-.65,18.24);cr=radius=Math.hypot(5.67-.65,18.24);orbit();coord();
    if(tour<0)ctx.toast('拖动环绕飞船，滚轮缩放　·　按 E 回舱',3020)
   }
  }else{
   flash=Math.exp(-Math.pow((f-.47)/.124,2));
   if(f<.47){pos.copy(originP).multiplyScalar(1-.096*ease(f/.47));camera.quaternion.copy(originQ)}
   else{
    if(outside)switchOutside(false);
    const u=ease((f-.47)/.53);pos.lerpVectors(tmp.set(-.177,1.912,-2.321),returnP,u);
    camera.quaternion.copy(orientation(pos,lookAt.set(-.24,2.134,-6.41))).slerp(returnQ,u);
    if(f===1){travel=null;coord();height=pos.y;flash=0;ctx.hints()}
   }
  }
  overlay.style.opacity=String(flash)
 }
 const tourLimit=69.72;
 ctx.toggleTour=()=>{
  if(tour>=0){stopTour();if(travel)ctx.home();else ctx.toast('已交还控制');return}
  if(travel)return;
  if(outside)ctx.home();
  release();focusHeight=0;tour=0;tourStart={p:pos.clone(),q:camera.quaternion.clone()};
  ctx.tourUI(true);ctx.startTime=-100;
  const event=(time,f)=>timer.push({time,f,called:false});
  event(3.44,()=>ctx.openGift(0));event(6.42,()=>ctx.openGift(1));event(8.73,()=>ctx.openGift(2));
  event(10.56,()=>ctx.openGift(4));event(12.49,()=>ctx.openGift(3));
  event(15.31,()=>{ctx.hearts(V(.16,.28,-.3),8);ctx.sound('pop')});
  event(17.53,()=>ctx.shakeTree?.());event(17.74,()=>ctx.changeLights?.());event(19.01,()=>ctx.changeLights?.());event(20.225,()=>ctx.changeLights?.());
  event(19.52,()=>ctx.tourDrawer?.(true));event(21.07,()=>ctx.tourDrawer?.(false));
  event(21.91,()=>ctx.playCarousel?.());event(22.79,()=>ctx.turnBook?.());event(24.07,()=>ctx.salute?.());event(24.98,()=>ctx.rabbitBox?.());
  event(29.56,()=>ctx.stoke?.());
  for(let j=0;j<4;j++)event(36.06+j*.428,()=>ctx.stockings[j].fire());
  event(40.59,()=>ctx.tourCloth?.());event(44.51,()=>ctx.setDuvet(false,true));
  event(45.428,()=>ctx.petCat?.());event(45.93,()=>ctx.callSanta?.());
  event(51.85,()=>{if(!ctx.isZeroG())ctx.toggleGravity(true);ctx.sound('float')});
  event(57.461,()=>{launch();returnP.set(.032,1.468,3.15);returnQ.setFromEuler(new T.Euler(-.128,0,0,'YXZ'))});
  event(67.13,()=>dock())
 };
 function direct(dt){
  tour+=dt;$('flight').firstElementChild.style.width=(tour/tourLimit*100)+'%';
  for(const evt of timer)if(!evt.called&&tour>=evt.time){evt.called=true;evt.f()}
  if(tour<57.46){
   const e=ease(tour/2.25);track(tour,cursorTarget);focus(tour,lookAt);
   if(isPortrait()&&tour>19&&tour<28){cursorTarget.x-=ease((tour-19)/2)*ease((28-tour)/1.7)*.81}
   pos.lerpVectors(tourStart.p,cursorTarget,e);camera.quaternion.copy(tourStart.q).slerp(orientation(cursorTarget,lookAt),e);
  }else if(outside&&!travel){orbitY-=dt*.108;orbitP=.27-.129*Math.sin((tour-62.13)*.633);radius=18.86+Math.sin((tour-62.13)*.72)*.82}
  if(tour>=tourLimit){stopTour();ctx.toast('漫游结束，继续自由探索')}
 }
 function pushBox(b,r){
  const x=clamp(pos.x,b.x0,b.x1),z=clamp(pos.z,b.z0,b.z1);
  const dx=pos.x-x,dz=pos.z-z,d=Math.hypot(dx,dz);
  if(d<r&&d>.0001){pos.x+=dx*(r-d)/d;pos.z+=dz*(r-d)/d}
  else if(d<=.0001){
   let a=[pos.x-b.x0,b.x1-pos.x,pos.z-b.z0,b.z1-pos.z],n=a.indexOf(Math.min(...a));
   if(n<2)pos.x=n?b.x1+r:b.x0-r;else pos.z=n===2?b.z0-r:b.z1+r
  }
 }
 function constrain(){
  for(let i=0;i<2;i++){
   pos.x=clamp(pos.x,-2.813,2.846);pos.z=clamp(pos.z,-2.979,3.5);
   for(const b of ctx.obstacles)pushBox(b,.158);
   const dx=pos.x-1.30,dz=pos.z+2.10,r=Math.hypot(dx,dz);
   if(r<1.013){pos.x=1.30+dx/Math.max(.0001,r)*1.014;pos.z=-2.10+dz/Math.max(.0001,r)*1.014}
  }
 }
 function constrainFlight(){
  let d=pos.length();if(d>48)pos.setLength(48);else if(d<6.21)pos.setLength(6.21);
  if(Math.abs(pos.y)<1.35&&Math.abs(pos.x)<10.2&&Math.abs(pos.z+.8)<3.78)pos.y=Math.sign(pos.y||1)*1.35
 }
 const key=(one,two)=>pressed.has(one)||pressed.has(two)?1:0;
 function update(dt,t){
  if(tour>=0)direct(dt);
  if(travel){transfer(dt);return}
  if(tour>=0&&!outside)return;
  const side=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+motion.x,fwd=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')-motion.y,vert=key('KeyQ','PageUp')-key('KeyZ','PageDown');
  const mv=side||fwd||vert,fast=key('ShiftLeft','ShiftRight');
  if(outside){
    if(mode==='orbit'&&mv){mode='fly';coord();ctx.toast('自由飞行　·　Q 上升，Z 下降，双击返回环绕')}
    if(mode==='orbit'){
     if(tour<0&&ctx.time()-ctx.lastInput>4)orbitY+=dt*.031;
     cy=lerp(cy,orbitY,decay(8.4,dt));cp=lerp(cp,orbitP,decay(8.4,dt));cr=lerp(cr,radius,decay(7.6,dt));orbit()
    }else{
     camera.rotation.set(pitch,yaw,0,'YXZ');camera.getWorldDirection(ahead);right.crossVectors(ahead,yAxis).normalize();
     dir.copy(ahead).multiplyScalar(fwd).addScaledVector(right,side).addScaledVector(yAxis,vert).clampLength(0,1);
     pos.addScaledVector(dir,dt*(fast?12:5.4));constrainFlight()
    }
    return
  }
  let input=side||fwd;
  if(input)dest=null;
  if(dest){
   dir.copy(dest).sub(pos);dir.y=0;
   if(dir.length()<.12)dest=null;
   else{dir.normalize();input=1}
  }else{
   const sy=Math.sin(yaw),cy=Math.cos(yaw);
   dir.set(cy*side-sy*fwd,0,-sy*side-cy*fwd).clampLength(0,1)
  }
  if(input){
   focusHeight=0;const x=pos.x,z=pos.z;pos.addScaledVector(dir,dt*(duck?1.13:fast?3.74:1.96));constrain();
   if(dest&&Math.hypot(pos.x-x,pos.z-z)<dt*.09)dest=null
  }else constrain();
  walkAmt=lerp(walkAmt,input?1:0,decay(10,dt));walkPhase+=dt*(fast?12.487:9.142);
  height=lerp(height,focusHeight||(duck?.827:1.468),decay(8.5,dt));
  pos.y=height+.018*Math.sin(walkPhase)*walkAmt;
  camera.rotation.set(pitch,yaw,.0042*Math.sin(walkPhase*.5)*walkAmt,'YXZ')
 }
 ctx.orbit=()=>{
  if(!outside||travel)return;
  mode='orbit';const r=V().copy(pos).sub(V(0,.65,0));cy=orbitY=Math.atan2(r.x,r.z);cp=orbitP=clamp(Math.asin(r.y/r.length()),-1.31,1.31);cr=radius=clamp(r.length(),10.76,37.87);orbit()
 };
 ctx.travelWarp=()=>warp;
 ctx.cameraStep=update;ctx.home()
}
