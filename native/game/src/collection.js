import {T,TAU,PI,group,mat,solid,tex,cyl,ring,star,batch,shade,decay,clamp} from './kit.js';
import {$,body} from './interface.js';

// Render the models already living inside their parcels in an orthographic
// close-up view. No other WebGL context, texture downloads or duplicate meshes.
const notes=[
 ['南极小邮差','POLAR POST','从地球捎来一封信。等大家都到齐了，就一起拆开吧。'],
 ['雪球先生','SNOWBALL','说好只带一顶毛线帽，结果又偷偷塞进了三颗雪花。'],
 ['围巾小熊','CINNAMON','它把一年里最暖的一天，织进了这条红围巾。'],
 ['驯鹿松果','PINECONE','鼻尖那盏红灯，能照亮回家的最后一小段路。'],
 ['星星小兔','TWINKLE','从月亮旁边捡到一颗小星星，刚好别在耳朵上。']
];
export function collection(ctx){
 const panel=$('collection'),pad=$('spin'),rail=$('stubs'),badge=$('collectionButton');
 let scene,cam,model,sky,orbit,pieces=[],page=0,latest=0,drag=null,turn=0,pitch=0,velocity=0,t=0,pause=0,zoom=1;
 const slow=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const peek=ctx.collection={active:false};
 function build(){
   scene=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,.03,12);
   scene.environment=ctx.scene.environment;scene.environmentIntensity=.58;
   const ringGroup=group(scene),golden=mat(0xf5ca82,.36,.59),ink=mat(0x123c39,.64),velvet=mat(0x8a1e2b,.76);
   sky=tex(1024,512,(d,w,h)=>{
    const bg=d.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#0b2427');bg.addColorStop(.62,'#0b1d23');bg.addColorStop(1,'#110e1a');d.fillStyle=bg;d.fillRect(0,0,w,h);
    const g=d.createRadialGradient(w*.29,h*.44,5,w*.29,h*.44,h*.71);g.addColorStop(0,'#4a7470');g.addColorStop(.47,'#255251');g.addColorStop(1,'#15333200');d.fillStyle=g;d.fillRect(0,0,w,h);
    let seed=305;const draw=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<550;i++){
     const x=draw()*w,y=draw()*h,r=draw()**5*1.38+.36;d.fillStyle='rgba(255,230,175,'+(.09+draw()*.68)*(x>w*.55?.46:1)+')';
     d.beginPath();d.arc(x,y,r,0,TAU);d.fill();
     if(r>1.52){d.fillRect(x-.37,y-4.6,.74,9.2);d.fillRect(x-3,y-.37,6,.74)}
    }
   });
   scene.background=sky;
   scene.add(new T.HemisphereLight(0xfff6ef,0xc99780,1.38));
   for(const [x,y,z,v,c] of [[-3,5,4,2.13,0xfff1dc],[3,2,3,.79,0xd9ecff],[2,3,-3,2.18,0xffdfa3]]){
    const l=new T.DirectionalLight(c,v);l.position.set(x,y,z);scene.add(l)
   }
   cyl(ringGroup,.477,.48,.048,ink,0,-.059,0,72);
   cyl(ringGroup,.453,.478,.026,golden,0,-.022,0,72);
   cyl(ringGroup,.44,.45,.024,velvet,0,.001,0,72);
   cyl(ringGroup,.49,.484,.012,golden,0,-.084,0,72);
   shade(scene,0,0,.848,.711,.8,.016);
   batch(ringGroup);
   orbit=group(scene,0,.53,-.63);
   const gl=solid(0xe1b768,.85),line=solid(0xdabb80,.38);
   for(const r of [.675,.71])ring(orbit,r,.0018,line,0,0,0,102,4);
   for(let i=0;i<48;i++){
    const a=i*TAU/48,cs=Math.cos(a),sn=Math.sin(a);
    if(i%6===0)star(orbit,.691*cs,.691*sn,0,i%12?.027:.042,gl,4,.245,.005).rotation.z=a;
    else cyl(orbit,.002,.002,.011,line,.691*cs,.691*sn,0,4).rotation.z=PI/2+a
   }
   batch(orbit);
   model=group(scene,0,.017,0);
   pieces=ctx.gifts.map((g,i)=>{
    const toy=g.figure.clone(true);toy.visible=false;
    toy.scale.setScalar([.943,.96,1.01,.928,.90][i]);model.add(toy);return toy
   })
 }
 function show(i){
  if(!ctx.gifts[i]?.opened)return;
  page=i;t=0;turn=-.083;velocity=pitch=0;zoom=1;pause=0;drag=null;
  const [title,latin,note]=notes[i];
  $('modelTitle').textContent=title;$('modelSubtitle').textContent=latin;
  $('modelText').textContent=note;$('modelNumber').textContent='Nº 0'+(i+1);
  pieces.forEach((obj,n)=>obj.visible=n===i);
  for(const [k,b] of Array.from(rail.children).entries()){
    const locked=!ctx.gifts[k].opened;
    b.disabled=locked;b.textContent=locked?'✧':'0'+(k+1);
    b.setAttribute('aria-label',locked?'未拆开的第 '+(k+1)+' 份礼物':notes[k][0]);
    b.setAttribute('aria-pressed',String(k===page))
  }
  if(!slow)$('modelCopy').animate?.([{transform:'translateY(7px)',opacity:.35},{transform:'none',opacity:1}],{duration:260});
 }
 for(let i=0;i<notes.length;i++){
   const b=document.createElement('button');b.addEventListener('click',()=>show(i));rail.append(b)
 }
 peek.reveal=i=>{latest=i;badge.setAttribute('aria-label','查看已拆开的立体玩偶');badge.title='查看已拆开的立体玩偶';badge.classList.add('found')};
 ctx.resets.push(()=>{latest=0;badge.title='去看五份礼物';badge.classList.remove('found');badge.setAttribute('aria-label',badge.title)});
 badge.onclick=()=>{
  if(ctx.inTransit()||ctx.isOutside()||ctx.touring())return;
  const available=ctx.gifts.filter(g=>g.opened&&g.age>.29);
  if(!available.length){ctx.focusSpot('gifts');ctx.toast('点一下礼盒，拆开你的第一份惊喜');return}
  if(!scene)build();
  ctx.release();document.exitPointerLock?.();
  peek.active=true;panel.hidden=false;body.classList.add('collecting');$('hud').inert=true;
  const g=available.find(g=>g.id===latest)||available.at(-1);
  show(g.id);$('leaveCollection').focus({preventScroll:true});peek.draw(.016);
 };
 peek.close=()=>{
  if(!peek.active)return;peek.active=false;drag=null;
  panel.hidden=true;body.classList.remove('collecting');$('hud').inert=false;ctx.renderer.shadowMap.needsUpdate=true;
  badge.focus({preventScroll:true});ctx.draw()
 };
 const back=$('leaveCollection');
 back.onclick=peek.close;
 // A few mobile browsers suppress the next synthetic click after a fast
 // swipe on the turntable. Accept a completed tap, but not a slide off.
 let tap=null;
 back.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&e.isPrimary)tap={id:e.pointerId,x:e.clientX,y:e.clientY}
 });
 back.addEventListener('pointercancel',()=>{tap=null});
 back.addEventListener('pointerup',e=>{
  const start=tap;tap=null;
  if(!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>12)return;
  if(!back.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
  const later=setTimeout(()=>{back.removeEventListener('click',cancel);peek.close()},140);
  function cancel(){clearTimeout(later)}
  back.addEventListener('click',cancel,{once:true})
 });
 pad.onpointerdown=e=>{if(drag)return;pad.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};velocity=0};
 pad.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const a=e.clientX-drag.x,b=e.clientY-drag.y;
  drag.x=e.clientX;drag.y=e.clientY;
  const dx=ctx.sideways?b:a,dy=ctx.sideways?-a:b,k=6.2/Math.min(ctx.rect.width,ctx.rect.height);
  turn+=dx*k;pitch=clamp(pitch+dy*k*.52,-.28,.28);velocity=clamp(dx*k*24,-4.8,4.8)
 };
 pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{if(drag?.id===e.pointerId){drag=null;pause=2.31}};
 window.addEventListener('keydown',e=>{
  if(!peek.active)return;
  if(e.key==='Escape'){e.preventDefault();peek.close()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();const step=e.key==='ArrowRight'?1:-1;
   for(let n=1;n<6;n++){let i=(page+step*n+5)%5;if(ctx.gifts[i].opened){show(i);break}}
  }
 });
 peek.draw=dt=>{
   t+=dt;pause-=dt;
   const a=ctx.camera.aspect,tall=a<1.11;
   const h=tall?Math.max(2.58,1.54/a):Math.max(1.69,2.61/a),w=h*a;
   cam.position.set(0,1.2,4.09);cam.lookAt(0,.581,0);
   cam.left=-w*(tall?.5:.289);cam.right=cam.left+w;
   cam.top=h*(tall?.285:.5);cam.bottom=cam.top-h;cam.updateProjectionMatrix();
   if(!drag){turn+=velocity*dt;velocity*=Math.exp(-5.7*dt);pitch*=Math.exp(-2.54*dt);
     if(pause<=0&&!slow)turn+=Math.sin(.98*t)*.153*dt
   }
   if(!slow)orbit.rotation.z+=dt*.033;
   zoom=slow?1:1-.118*Math.exp(-12*t)*Math.cos(14*t);
   model.scale.setScalar(zoom);model.rotation.set(pitch,turn,0,'YXZ');
   ctx.renderer.render(scene,cam)
 }
}
