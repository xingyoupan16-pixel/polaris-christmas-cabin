import {T,PI,V,clamp,group,loadAssets,deviceCoarse} from './kit.js';
import {buildSky,makeCraft} from './space.js';
import {makeCabin,studioReflection} from './cabin.js';
import {physics} from './physics.js';
import {presents} from './presents.js';
import {effects} from './effects.js';
import {soundSystem} from './sound.js';
import {ui,$,body} from './interface.js';
import {motion} from './motion.js';
import {addReflection} from './floor.js';
import {finish} from './finish.js';
import {controls} from './controls.js';
import {collection} from './collection.js';
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
function progress(n,msg){$('loadbar').style.width=n+'%';$('loadmsg').textContent=msg}
function fail(e){
 console.error(e);
 $('load').style.display='grid';$('load').classList.remove('done');
 progress(100,e?.missing?'游戏文件不完整，请重新打开原文件。':'此设备需要支持 WebGL 2 的浏览器和图形加速。 '+String(e?.message||'').slice(0,90))
}
async function start(){
 const canvas=$('view');
 let lost=false;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;$('load').style.display='grid';$('load').classList.remove('done');progress(93,'正在恢复图形设备…')});
 canvas.addEventListener('webglcontextrestored',()=>{location.reload()});
 const mobile=!/PolarisPC\//.test(navigator.userAgent)&&(deviceCoarse()||/iPhone|iPad|Android|PolarisPhone/i.test(navigator.userAgent));
 // WebKit compositors can lose the displayed WebGL layer after a backing-store
 // resize. Keep that layer persistent and crop a centered viewport instead.
 const stableSurface=mobile&&/AppleWebKit/i.test(navigator.userAgent)&&!/Chrome\/|Chromium\/|Android/i.test(navigator.userAgent);
 const budget=mobile&&((navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||6)<5);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:mobile?'default':'high-performance',alpha:false,stencil:false});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.096;
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.034,425);
 scene.add(camera);
 let time=0,height=innerHeight,width=innerWidth,pixels=1,mode='auto',perf=1,frames=0,measure=0;
 let surface=0,viewW=1,viewH=1,left=0,bottom=0;
 if(stableSurface){
  surface=Math.min(budget?1040:1280,Math.ceil(Math.max(width,height,screen.width,screen.height)*devicePixelRatio/2)*2);
  renderer.setSize(surface,surface,false);renderer.setScissorTest(true)
 }
 const cabin=group(scene),ctx={scene,cabin,camera,renderer,steps:[],resets:[],obstacles:[],time:()=>time,height:()=>viewH,width:()=>viewW,
  mobile,budget,ultra:false,low:mobile,format:0,rect:{},startTime:0,lastInput:0};
 function resize(){
  // Keep a single WebGL context and a single set of game objects. WeChat
  // and iOS can report a fixed portrait viewport even on a sideways phone.
  ctx.sideways=mobile&&innerWidth<innerHeight;
  const pageW=ctx.sideways?innerHeight:innerWidth,pageH=ctx.sideways?innerWidth:innerHeight;
  const root=document.documentElement.style;
  root.setProperty('--vw',pageW*.01+'px');root.setProperty('--vh',pageH*.01+'px');
  body.classList.toggle('turned',ctx.sideways);
  body.classList.toggle('handheld',mobile);
  let w=pageW,h=pageH,aspect=ctx.format===1?16/9:ctx.format===2?9/16:0;
  if(aspect){w=Math.min(w,h*aspect);h=w/aspect}
  width=Math.round(w);height=Math.round(h);
  for(const el of [canvas,$('veil'),$('hud')]){el.style.width=width+'px';el.style.height=height+'px'}
  ctx.ultra=mode==='fine';ctx.low=mode==='fast'||mode==='auto'&&(mobile||perf<=.72);
  const area=width*height;
  const max=ctx.ultra?(mobile?1510000:3970000):mode==='fast'?(mobile?425000:1010000):mobile?(budget?544000:884000):2115000;
  const base=Math.min(devicePixelRatio*(ctx.ultra?(mobile?1:1.27):1),Math.sqrt(max/area));
  pixels=Math.max(.245,base*(mode==='auto'?perf:1));
  if(stableSurface){
   pixels=Math.min(pixels,surface/Math.max(width,height));
   viewW=Math.max(2,2*Math.floor(width*pixels*.5));viewH=Math.max(2,2*Math.floor(height*pixels*.5));
   left=(surface-viewW)/2;bottom=(surface-viewH)/2;
   // On a high-density screen, avoid an extra smoothing pass if the compositor falls behind.
   canvas.style.imageRendering=devicePixelRatio>2.3&&(mode==='fast'||mode==='auto'&&perf<.81)?'pixelated':'auto';
   renderer.setViewport(left,bottom,viewW,viewH);renderer.setScissor(left,bottom,viewW,viewH);
   canvas.style.transform='scale('+surface/viewW+','+surface/viewH+')';
   canvas.style.clipPath='inset('+100*bottom/surface+'% '+100*left/surface+'%)';

  }else{
   renderer.setDrawingBufferSize(width,height,pixels);renderer.setViewport(0,0,width,height);
   viewW=canvas.width;viewH=canvas.height
  }
  ctx.rect={left:(pageW-width)/2,top:(pageH-height)/2,width,height};
  camera.aspect=width/height;
  const a=camera.aspect;
  camera.fov=a>=1.49?54.5:a>=.925?54.5+(1.49-a)*16:clamp(63.54+(.925-a)*55,64,89.45);
  camera.updateProjectionMatrix();$('hud').classList.toggle('narrow',width<660);$('hud').classList.toggle('mini',width<476);$('hud').classList.toggle('tiny',width<352);$('hud').classList.toggle('flat',height<308);
  renderer.shadowMap.enabled=!(budget||mode==='fast');renderer.shadowMap.needsUpdate=true;
 }
 ctx.snapshotURL=()=>{
  if(!stableSurface)return canvas.toDataURL('image/jpeg',.96);
  const photo=document.createElement('canvas');photo.width=viewW;photo.height=viewH;
  photo.getContext('2d').drawImage(canvas,left,bottom,viewW,viewH,0,0,viewW,viewH);
  return photo.toDataURL('image/jpeg',.96)
 };
 ctx.resize=resize;ctx.setQuality=m=>{mode=m;perf=1;frames=measure=0;resize()};ctx.quality=()=>mode;
 resize();window.addEventListener('resize',resize);
 window.addEventListener('orientationchange',()=>{requestAnimationFrame(resize);setTimeout(resize,370)});
 await loadAssets(f=>progress(8+f*36,'正在装入地球与月球'));
 await nextFrame();studioReflection(renderer,scene);
 ctx.sky=buildSky(scene);ctx.craft=makeCraft(scene);
 progress(51,'正在点亮船舱');await nextFrame();
 ui(ctx);soundSystem(ctx);motion(ctx);controls(ctx);
 makeCabin(ctx);
 progress(73,'正在系好最后一个蝴蝶结');await nextFrame();
 physics(ctx);effects(ctx);presents(ctx);collection(ctx);
 function update(dt){
  time+=dt;
  ctx.cameraStep(dt,time);camera.updateMatrixWorld();
  ctx.sky.update(time,ctx.travelWarp(),pixels);ctx.craft.update(time);
  ctx.steps.forEach(f=>f(dt,time));ctx.hover(time)
 }
 ctx.finish=finish(ctx);addReflection(ctx);
 let shadowTime=-10,priorOut=false,animatedUntil=0;
 ctx.refreshLighting=(duration=1.4)=>{animatedUntil=time+duration;renderer.shadowMap.needsUpdate=true};
 function draw(){
  const out=ctx.isOutside();
  if(renderer.shadowMap.enabled&&!out){
   const moving=time<animatedUntil||ctx.isZeroG()||time-ctx.lastOpenTime<2.1||time<.6;
   if(priorOut||time-shadowTime>(moving?(ctx.ultra?.043:ctx.mobile?.17:.092):1.7)){
    renderer.shadowMap.needsUpdate=true;shadowTime=time
   }
  }
  priorOut=out;
  if(ctx.finish&&!ctx.low)ctx.finish.draw();else renderer.render(scene,camera)
 }
 ctx.draw=draw;
 progress(87,'正在校准舷窗');await nextFrame();
 update(1/60);draw();progress(100,'舱门已开启');
 let last=0,paused=false,skip=9,stable=0,watchTime=0,watchFrames=0,visible=true;
 const speed=$('fps');
 const domPaused=()=>{visible=!document.querySelector('dialog[open]');last=0};
 for(const d of document.querySelectorAll('dialog')){new MutationObserver(domPaused).observe(d,{attributes:true,attributeFilter:['open']})}
 document.addEventListener('visibilitychange',()=>{last=0;frames=measure=0});
 function schedule(now){
  requestAnimationFrame(schedule);
  const raw=last?Math.max(.0005,(now-last)*.001):.01667;last=now;
  if(document.hidden||lost||paused||!visible)return;
  if(ctx.collection.active){ctx.collection.draw(Math.min(.077,raw));return}
  update(Math.min(.077,raw));draw();
  if(skip){skip--;return}
  watchTime+=raw;watchFrames++;
  if(watchTime>.69){ctx.frameRate=Math.round(watchFrames/watchTime);if(speed&&!speed.hidden)speed.textContent=ctx.frameRate+' FPS';watchTime=watchFrames=0}
  if(mode!=='auto'||raw>.7)return;
  measure+=raw;frames++;
  if(measure>1.48||(measure>.83&&frames/measure<27)){
   const hz=frames/measure;let target=perf;
   const minPerf=stableSurface&&devicePixelRatio>2.3?.67:.56;
   if(hz<44&&perf>minPerf+.01){
    target=Math.max(minPerf,perf*(hz<30?.79:.905));stable=0
   }else if(hz>57.2&&perf<.994){
    if(++stable>=6){target=Math.min(1,perf+.056);stable=0}
   }else stable=0;
   if(target!==perf){perf=target;resize();skip=7}
   measure=frames=0
  }
 }
 if(__CHECK__)window.test={ctx,render:draw,step:(dt)=>{update(dt);draw()},pause:v=>{paused=v},advance:(duration,renderNow=true)=>{const n=Math.ceil(duration*60);for(let i=0;i<n;i++)update(duration/n);if(renderNow)draw()}};
 await nextFrame();$('load').classList.add('done');setTimeout(()=>{$('load').style.display='none'},750);
 document.body.dataset.ready='yes';requestAnimationFrame(schedule);
}
start().catch(fail);
