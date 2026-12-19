import {T,V,PI,TAU,clamp,lerp,ease,decay,deviceCoarse,worldPos} from './kit.js';
export const $=id=>document.getElementById(id),body=document.body;
const iconLib={
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16.4 7.6-2.7 6.1-6.1 2.7 2.7-6.1z"/>',
 play:'<path d="M7 4 20 12 7 20Z"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
 music:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="5.8" cy="18" rx="3.2" ry="2.6"/><ellipse cx="16.8" cy="16" rx="3.2" ry="2.6"/>',
 mute:'<path d="m11 4-6 5H2v6h3l6 5ZM16 9l6 6m0-6-6 6"/>',
 space:'<circle cx="12" cy="12" r="7.5"/><path d="M5.3 11.3Q-.8 16 .8 18C3 21 25 9 23 6Q22 4 17 6M20 1v3m-1.5-1.5h3"/>',
 home:'<path d="M3 10 12 3l9 7v10h-6v-7H9v7H3Z"/>',
 gravity:'<path d="m6 8 4-2M14 4l3-1m-9 9 5-2 4 5M7 5l1-3M4 13l2 3 5-2m2 5 5 1 3-4"/><circle cx="5.5" cy="9" r="2.5"/><circle cx="18.5" cy="7" r="2.5"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 shrink:'<path d="M3 8h5V3m8 0v5h5m0 8h-5v5m-8 0v-5H3"/>',
 help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.1 9a2.95 2.95 0 015.84.42c0 2.24-2.94 2.52-2.94 4.57"/><circle fill="currentColor" cx="12" cy="17.5" r=".6"/>',
 camera:'<path d="M4 7h3l1.5-3h7L17 7h3a2 2 0 012 2v9a2 2 0 01-2 2H4a2 2 0 01-2-2V9a2 2 0 012-2Z"/><circle cx="12" cy="13" r="4"/>',
 reset:'<path d="M3 5v6h6M3.2 10a9 9 0 119 11c-3 0-5.8-1.6-7.2-3.9"/>',
 present:'<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8C3 9 4 1 8 3q3 1 4 5c9 1 8-7 4-5q-3 1-4 5"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 6 8 7 8-7"/>',
 close:'<path d="m5 5 14 14m0-14-14 14"/>'
};
export function icon(el,id){el.querySelector('svg')?.remove();el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24">'+iconLib[id]+'</svg>')}
export function ui(ctx){
 const {$camera}=ctx;
 if(ctx.mobile)body.classList.add('touch');
 if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen)$('fullscreen').hidden=true;
 document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
 let toastTimer=0,award=-1,count=0,notice=0;
 ctx.toast=(text,duration=2150)=>{
  const el=$('toast');clearTimeout(toastTimer);el.textContent=text;el.classList.add('on');
  toastTimer=setTimeout(()=>el.classList.remove('on'),duration)
 };
 ctx.setCount=(a,b)=>{count=a;$('amount').textContent=a+' / '+b;$('letter').classList.toggle('show',a===b)};
 ctx.musicButton=on=>{const b=$('music');icon(b,on?'music':'mute');b.classList.toggle('active',on);b.setAttribute('aria-label',on?'唱片机，正在播放':'唱片机，已暂停')};
 ctx.reflectGravity=on=>{$('gravity').classList.toggle('active',on);$('gravity').setAttribute('aria-pressed',String(on));$('gravity').querySelector('span').textContent=on?'恢复重力':'失重';ctx.hints?.()};
 ctx.hints=()=>{
  const touch=body.classList.contains('touch');const outside=ctx.isOutside?.();
  let a=outside?
  (touch?['滑动环绕','双指缩放','点右上角回舱']:['拖动环绕','滚轮缩放','<b>WASD</b> 飞行','<b>E</b> 回舱']):
  (touch?['左侧移动','右侧滑动','轻触探索']:['拖动环视','<b>WASD</b> 移动','点击物品互动','<b>?</b> 帮助']);
  if(ctx.locked?.())a=['鼠标环视','<b>WASD</b> 移动','单击互动','<b>Esc</b> 释放鼠标'];
  $('hint').innerHTML=a.join('<i>·</i>')
 };
 ctx.outUI=on=>{
  body.classList.toggle('out',on);icon($('exit'),on?'home':'space');$('exit').querySelector('span').textContent=on?'回舱':'出舱';$('exit').setAttribute('aria-label',on?'回舱':'出舱');
  $('gravity').style.display=on?'none':'';$('counter').style.display=on?'none':'';ctx.hints()
 };
 ctx.tourUI=on=>{body.classList.toggle('touring',on);icon($('tour'),on?'stop':'play');$('tour').classList.toggle('active',on);$('tour').querySelector('span').textContent=on?'退出漫游':'漫游';$('tour').setAttribute('aria-label',on?'退出漫游':'自动漫游')};
 ctx.show=(id)=>{
  if(document.querySelector('dialog[open]'))return;ctx.release?.();document.exitPointerLock?.();
  $(id).showModal();$(id).scrollTop=0
 };
 ctx.readLetter=(fromDrawer=false)=>{if(fromDrawer&&count<5){ctx.show('note')}else{ctx.show('postcard')}ctx.sound('letter')};
 ctx.celebrate=()=>{award=1.37;ctx.snow();ctx.sound('letter')};
 ctx.snapshot=()=>{
  if(ctx.snapPending)return;
  ctx.snapPending=true;
  requestAnimationFrame(()=>{
   ctx.snapPending=false;ctx.draw();
   $('shot').src=ctx.snapshotURL();$('save').href=$('shot').src;ctx.show('photo')
  })
 };
 ctx.steps.push(dt=>{
  if(award>0&&(award-=dt)<=0){ctx.snow();if(!ctx.touring())ctx.toast('五份礼物已拆完，点左下角的来信',3700)}
 });
 ctx.resets.push(()=>{award=-1});
 ctx.hide=()=>{body.classList.toggle('hide');if(body.classList.contains('hide')&&!body.classList.contains('touch'))ctx.toast('H 恢复界面')};
 ctx.toggleFull=async()=>{try{
   if(!document.fullscreenElement){
     await document.documentElement.requestFullscreen();
     if(ctx.mobile)try{await screen.orientation?.lock?.('landscape')}catch{}
   }else await document.exitFullscreen()
  }catch{ctx.toast('当前窗口不支持全屏，可使用浏览器全屏')}}
 document.addEventListener('fullscreenchange',()=>icon($('fullscreen'),document.fullscreenElement?'shrink':'expand'));
 for(let el of document.querySelectorAll('dialog')){
  el.querySelectorAll('.close').forEach(b=>b.onclick=()=>el.close());
  el.addEventListener('click',e=>{if(e.target!==el)return;const b=el.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)el.close()})
 }
 ctx.explore=()=>ctx.show('exploreMenu');
 $('explore').onclick=ctx.explore;$('goPlace').onclick=()=>{$('info').close();ctx.explore()};
 for(const b of document.querySelectorAll('[data-spot]'))b.onclick=()=>{$('exploreMenu').close();ctx.focusSpot(b.dataset.spot)};
 const mobileNative=/PolarisPhone\//.test(navigator.userAgent);
 if(mobileNative){
  $('fullscreen').hidden=true;
  $('save').onclick=e=>{
   e.preventDefault();
   const bytes=$('shot').src;
   if(!bytes.startsWith('data:image/jpeg;base64,'))return;
   if(window.webkit?.messageHandlers?.photo)window.webkit.messageHandlers.photo.postMessage(bytes);
   else window.PolarisPhone?.savePhoto(bytes);
  };
 }
 if(/PolarisPC\//.test(navigator.userAgent)){
  const share=$('share');
  share.hidden=false;share.textContent='手机直连';
  share.onclick=()=>window.chrome?.webview?.postMessage('show-lan');
  ctx.toggleFull=()=>window.chrome?.webview?.postMessage('fullscreen');
  $('save').onclick=e=>{e.preventDefault();window.chrome?.webview?.postMessage($('shot').src)};
 }
 window.addEventListener('polaris-back',()=>{
  const modal=document.querySelector('dialog[open]');
  if(modal)modal.close();
  else if(ctx.collection?.active)ctx.collection.close();
  else if(!$('deck').hidden)ctx.hideAlbum();
  else if(ctx.touring())ctx.stopTour();
  else if(ctx.isOutside())ctx.toggleSpace();
  else if(body.classList.contains('hide'))ctx.hide();
  else if(window.PolarisPhone?.leave)window.PolarisPhone.leave()
 });
 $('tracks').onclick=()=>{$('info').close();ctx.openAlbum()};
 $('showFPS').onclick=()=>{const f=$('fps');f.hidden=!f.hidden;$('showFPS').textContent=f.hidden?'显示帧率':'隐藏帧率';$('showFPS').setAttribute('aria-pressed',String(!f.hidden))};
 $('guide').onclick=()=>ctx.show('info');$('letter').onclick=()=>ctx.readLetter();
 $('reset').onclick=()=>ctx.show('again');$('confirm').onclick=()=>{$('again').close();ctx.reset()};
 $('snap').onclick=ctx.snapshot;$('restore').onclick=ctx.hide;
 $('tour').onclick=()=>ctx.toggleTour();$('exit').onclick=()=>ctx.toggleSpace();
 $('gravity').onclick=()=>ctx.toggleGravity();$('music').onclick=()=>{if($('deck').hidden)ctx.openAlbum();else ctx.hideAlbum()};
 $('home').onclick=()=>{$('info').close();ctx.home();ctx.toast('已回到船舱入口')};
 $('fullscreen').onclick=ctx.toggleFull;$('quality').onchange=()=>{ctx.setQuality($('quality').value)};
 const formats=ctx.mobile?['横屏铺满','16:9 横屏']:['自适应','16:9 横屏','9:16 竖屏'];
 $('rendermode').textContent=formats[0]+' ↻';
 $('rendermode').onclick=()=>{ctx.format=(ctx.format+1)%formats.length;$('rendermode').textContent=formats[ctx.format]+' ↻';ctx.resize()};
 ctx.hints()
}
