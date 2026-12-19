import {T,V,PI,clamp,lerp,ease,decay,deviceCoarse,worldPos,ring,solid} from './kit.js';
import {$,body} from './interface.js';
export function controls(ctx){
 const canvas=$('view'),{camera,pressed}=ctx;
 const picker=new T.Raycaster(),objects=[],rules=new Map(),pointers=new Map(),uv=new T.Vector2();
 const floor=new T.Plane(V(0,1,0),-.015),land=V(),tag=$('mark'),spot=V();
 let drag=null,pinch=0,lookAtMouse=false,cursor=null,lastAction=0,stickId=-1,locked=false,lastHover=0,placeTime=-1,held=null;
 const marker=ring(ctx.cabin,.127,.009,solid(0xffdb96,1,{transparent:true,opacity:.85,depthWrite:false}),0,.028,0,36);marker.rotation.x=-PI/2;marker.visible=false;
 ctx.walkMarker=p=>{marker.position.set(p.x,.028,p.z);placeTime=ctx.time();marker.visible=true};
 ctx.bind=(list,title,act,dist=7,handle=null,enabled=()=>true)=>{
  const o={list,title,act,dist,handle,enabled};for(const mesh of list){objects.push(mesh);rules.set(mesh,o)}return o
 };
 ctx.locked=()=>locked;
 function showTip(str,x,y){
  tag.style.display='block';tag.textContent=str;const size=ctx.rect;
  tag.style.left=clamp(x,Math.min(size.width*.5,94),size.width-Math.min(size.width*.5,94))+'px';tag.style.top=clamp(y,92,size.height-61)+'px'
 }
 function ray(x,y){
  const r=ctx.rect;
  uv.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);
  picker.setFromCamera(uv,camera);return picker.ray
 }
 function centerXY(){const r=ctx.rect;return [r.left+r.width*.5,r.top+r.height*.5]}
 function pick(x,y){
  if(ctx.isOutside()||ctx.inTransit()||ctx.touring())return null;
  if(locked||x==null)[x,y]=centerXY();ray(x,y);
  const res=picker.intersectObjects(objects,false);
  for(const hit of res){
   const rule=rules.get(hit.object);
   if(rule&&!rule.enabled())continue;
   if(hit.distance>rule.dist)return null;
   return {hit,rule}
  }
  return null
 }
 function interact(target,x,y,walk=true){
  if(ctx.touring()){ctx.stopTour();return}
  if(target){target.rule.act(target.hit);return}
  if(ctx.isOutside()||!walk||locked||ctx.inTransit())return;
  const r=ray(x,y);
  if(r.direction.y<-.05&&r.intersectPlane(floor,land)&&Math.abs(land.x)<3.13&&land.z>-3.23&&land.z<3.974)ctx.destination(land)
 }
 function hover(t){
   if(ctx.touring()||ctx.inTransit()||drag||ctx.isOutside()||document.querySelector('dialog[open]')){tag.style.display='none';canvas.style.cursor=drag?'grabbing':'grab';return}
   if(t-lastHover<.033)return;lastHover=t;
   let target;
   if(locked||t-lastAction<1.137&&pressed.size>0)target=pick(null,null);
   else if(cursor&&t-lastAction<2.6)target=pick(cursor.x,cursor.y);
   canvas.style.cursor=target?'pointer':'grab';
   let title='';
   if(target){
    title=typeof target.rule.title==='function'?target.rule.title():target.rule.title;spot.copy(target.hit.point);spot.project(camera)
   }else if(!ctx.gifts[0].opened&&t-ctx.startTime>1.21&&t-ctx.startTime<8.1&&t-lastAction>1.11){
    spot.copy(ctx.gifts[0].base.position);spot.y+=.939;spot.project(camera);title='点击拆礼物'
   }
   if(title&&spot.z>=-1&&spot.z<=1&&Math.abs(spot.x)<1.014&&Math.abs(spot.y)<.947){
    showTip(title,(spot.x*.5+.5)*ctx.rect.width,(.5-spot.y*.5)*ctx.rect.height-19)
   }else tag.style.display='none'
 }
 ctx.steps.push((dt,t)=>{
  if(marker.visible){
   let f=clamp((t-placeTime)/.79,0,1);marker.material.opacity=(1-f)*.94;marker.scale.setScalar(.6+f*1.3);if(f>=1)marker.visible=false
  }
 });
 ctx.hover=hover;
 const input=()=>{ctx.lastInput=lastAction=ctx.time();ctx.resumeAudio()};
 function cancel(){
  if(drag?.item?.rule.handle&&drag.moved)drag.item.rule.handle.end?.();drag=null;pinch=0;pointers.clear();
  tag.style.display='none';ctx.release()
 }
 ctx.resets.push(()=>{cancel();marker.visible=false;cursor=null});
 function distance(){let [a,b]=pointers.values();return a&&b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):0}
 canvas.addEventListener('pointerdown',e=>{
  input();e.preventDefault();
  if(ctx.touring()){ctx.stopTour();ctx.toast('自由探索');return}
  if(ctx.inTransit())return;
  if(e.button===2&&e.pointerType==='mouse'){
   if(locked){document.exitPointerLock();return}
   if(canvas.requestPointerLock){try{canvas.requestPointerLock()?.catch(()=>ctx.toast('请按住左键拖动环视'))}catch{}}
   return
  }
  if(e.button!==0)return;
  let x=ctx.sideways?e.clientY:e.clientX,y=ctx.sideways?innerWidth-e.clientX:e.clientY;
  if(locked)[x,y]=centerXY();
  if(e.pointerType==='touch'){body.classList.add('touch');cursor=null}
  pointers.set(e.pointerId,{x,y});
  if(!locked)canvas.setPointerCapture?.(e.pointerId);
  if(pointers.size>1){
   if(drag?.moved)drag.item?.rule.handle?.end?.();
   drag=null;pinch=distance();return
  }
  const item=pick(x,y);drag={id:e.pointerId,x,y,lx:x,ly:y,item,moved:false,kind:e.pointerType};canvas.style.cursor=item?'pointer':'grabbing'
 });
 canvas.addEventListener('pointermove',e=>{
  if(locked)return;
  const x=ctx.sideways?e.clientY:e.clientX,y=ctx.sideways?innerWidth-e.clientX:e.clientY;
  if(e.pointerType==='mouse'){cursor={x,y};if(!drag){lastAction=ctx.time();return}}
  if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x,y});
  if(pinch&&pointers.size===2){const n=distance();ctx.zoom(Math.log(pinch/n)*905);pinch=n;return}
  if(!drag||drag.id!==e.pointerId)return;
  input();
  const dx=x-drag.x,dy=y-drag.y;
  if(!drag.moved){
    if(dx*dx+dy*dy<(e.pointerType==='touch'?81:23))return;
    drag.moved=true;drag.item?.rule.handle?.start(drag.x,drag.y,drag.item.hit)
  }
  let handler=drag.item?.rule.handle;
  if(handler)handler.move?.(x,y,dx,dy,ray(x,y));
  else{
    const k=e.pointerType==='touch'?1.28:1;
    ctx.look((x-drag.lx)*k,(y-drag.ly)*k)
  }
  drag.lx=x;drag.ly=y
 });
 function up(e){
  pointers.delete(e.pointerId);if(pointers.size<2)pinch=0;
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;
  if(d.moved)d.item?.rule.handle?.end?.();
  else if(e.type==='pointerup')interact(d.item,d.x,d.y)
 }
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);
 canvas.addEventListener('pointerleave',()=>{cursor=null});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('dblclick',()=>ctx.orbit());
 canvas.addEventListener('wheel',e=>{e.preventDefault();input();ctx.zoom(clamp(e.deltaY,-240,240))},{passive:false});
 document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;body.classList.toggle('aim',locked);ctx.hints();cancel()});
 document.addEventListener('mousemove',e=>{if(locked){input();ctx.look((ctx.sideways?e.movementY:e.movementX)*.68,(ctx.sideways?-e.movementX:e.movementY)*.68)}});
 const stick=$('stick'),knob=$('nub');
 function padMove(e){
  if(stickId!==e.pointerId)return;const r=stick.getBoundingClientRect(),sx=e.clientX-r.left-r.width/2,sy=e.clientY-r.top-r.height/2,dx=ctx.sideways?sy:sx,dy=ctx.sideways?-sx:sy;
  const d=Math.hypot(dx,dy),radius=r.width*.322,f=Math.max(radius,d);
  ctx.movePad.x=dx/f;ctx.movePad.y=dy/f;knob.style.transform='translate('+dx/f*radius+'px,'+dy/f*radius+'px)';input()
 }
 ctx.unstick=()=>{stickId=-1;knob.style.transform='none';ctx.movePad.x=ctx.movePad.y=0};
 stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);padMove(e)});
 stick.addEventListener('pointermove',padMove);
 for(let name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,ctx.unstick);
 for(const [id,key] of [['up','KeyQ'],['down','KeyZ']]){
   const el=$(id);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pressed.add(key);input()};el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>pressed.delete(key)
 }
 const moveKeys=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyZ','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','ShiftLeft','ShiftRight','PageUp','PageDown']);
 const commands={
 KeyV:ctx.explore,KeyC:ctx.toggleCrouch,KeyE:ctx.toggleSpace,KeyG:()=>{if(!ctx.isOutside()&&!ctx.inTransit())ctx.toggleGravity()},KeyF:ctx.toggleFull,KeyT:ctx.toggleTour,KeyM:ctx.music,
 KeyR:()=>ctx.show('again'),KeyP:ctx.snapshot,KeyH:ctx.hide,Slash:()=>ctx.show('info'),F1:()=>ctx.show('info'),Space:()=>interact(pick(null,null),null,null,false),
 Escape:()=>{if(body.classList.contains('hide'))ctx.hide();else if(ctx.touring())ctx.toggleTour();else if(ctx.inTransit()||ctx.isOutside())ctx.toggleSpace();else cancel()}
 };
 window.addEventListener('keydown',e=>{
  if(ctx.collection?.active||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT'||document.querySelector('dialog[open]'))return;
  if(!moveKeys.has(e.code)&&!commands[e.code])return;
  if(e.code==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
  e.preventDefault();
  input();if(moveKeys.has(e.code)){if(ctx.touring())ctx.stopTour();pressed.add(e.code);return}
  if(!e.repeat)commands[e.code]?.()
 });
 window.addEventListener('keyup',e=>pressed.delete(e.code));window.addEventListener('blur',cancel);
 window.addEventListener('resize',cancel);
 if(__CHECK__)Object.assign(ctx,{pickAt:pick,objects,rules})
}
