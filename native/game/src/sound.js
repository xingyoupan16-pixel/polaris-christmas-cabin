const notes=[0,2,4,7,9,12,14,16,19,21,24];
const hz=m=>440*Math.pow(2,(m-69)/12);
export function soundSystem(ctx){
 let audio=null,master,fx,bgm,echo,repeat,enabled=false,playing=false,nextTime=0,beat=0,timer=0;
 function init(){
  if(!audio){
   const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
   audio=new A();master=audio.createGain();master.gain.value=.53;
   const limiter=audio.createDynamicsCompressor();limiter.threshold.value=-14;limiter.knee.value=10;limiter.ratio.value=6;master.connect(limiter);limiter.connect(audio.destination);
   fx=audio.createGain();fx.gain.value=.82;fx.connect(master);bgm=audio.createGain();bgm.gain.value=.44;bgm.connect(master);
   echo=audio.createDelay(.8);echo.delayTime.value=.31;repeat=audio.createGain();repeat.gain.value=.213;
   const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=2150;
   echo.connect(filter);filter.connect(repeat);repeat.connect(echo);repeat.connect(master);fx.connect(echo);bgm.connect(echo);
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  return true
 }
 function tone(out,f,time,len,vol,kind='sine',att=.007,glide=0){
  if(!audio||!enabled)return;
  const o=audio.createOscillator(),g=audio.createGain();o.type=kind;o.frequency.setValueAtTime(f,time);
  if(glide)o.frequency.exponentialRampToValueAtTime(Math.max(1,f*glide),time+len*.85);
  g.gain.setValueAtTime(.00001,time);g.gain.exponentialRampToValueAtTime(vol,time+att);g.gain.exponentialRampToValueAtTime(.00001,time+len);
  o.connect(g);g.connect(out);o.start(time);o.stop(time+len+.025);o.onended=()=>{o.disconnect();g.disconnect()}
 }
 function bell(out,midi,at,size=.091,duration=1.41){
  const f=hz(midi);tone(out,f,at,duration,size);tone(out,f*2.007,at,duration*.68,size*.29);tone(out,f*3.02,at,duration*.38,size*.08);tone(out,f*4.19,at,duration*.21,size*.038)
 }
 function rustle(len,level,from,to){
  if(!enabled||!audio)return;
  const time=audio.currentTime,buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate),samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();src.buffer=buffer;filter.type='bandpass';filter.Q.value=.66;filter.frequency.setValueAtTime(from,time);filter.frequency.exponentialRampToValueAtTime(to,time+len);
  g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(level,time+len*.22);g.gain.exponentialRampToValueAtTime(.00001,time+len);src.connect(filter);filter.connect(g);g.connect(fx);src.start(time);
  src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect()}
 }
 ctx.sound=(name,k=0)=>{
  if(!enabled||!audio)return;
  const t=audio.currentTime;
  if(name==='chime')bell(fx,[64,69,72,67,74][k%5],t,.15,1.17);
  if(name==='open'){rustle(.54,.115,1600,226);[0,4,7,12,16].forEach((n,i)=>bell(fx,60+[0,5,7,2,0][k%5]+n,t+i*.061,.087,1.85))}
  if(name==='pop'){tone(fx,387,t,.219,.128,'sine',.012,2.64);bell(fx,88,t+.074,.049,.72)}
  if(name==='float'){[57,64,72,76].forEach((m,i)=>tone(fx,hz(m),t+i*.085,1.19,.065,'sine',.13,1.024))}
  if(name==='bells'){for(let i=0;i<8;i++)bell(fx,[89,84,93,96,91,86,88,91][i],t+i*.072,.062,1.13)}
  if(name==='drawer'){rustle(.38,.094,729,196);tone(fx,117,t+.27,.114,.16,'triangle',.008,.77)}
  if(name==='purr'){
    for(let j=0;j<9;j++){tone(fx,63+j%3,t+.084*j,.18,.08,'triangle',.04,1.13);tone(fx,126,t+.084*j,.145,.028,'sine',.036,.97)}
    tone(fx,487,t+.66,.467,.056,'triangle',.13,.69)
  }
  if(name==='wind'){[74,78,81,86,90,86,81,78,74,71,66,69,76,79,83,81,79,74,71,74].forEach((m,i)=>bell(fx,m,t+i*.22,.05,.875))}
  if(name==='cloth')rustle(.31,.05,1222,640);
  if(name==='space'){rustle(1.84,.064,238,1317);tone(fx,116,t,2.93,.103,'sine',.692,2.018);bell(fx,76,t+.95,.061,3.6)}
  if(name==='letter'){[72,76,79,84,86,91].forEach((n,j)=>bell(fx,n,t+j*.12,.071,2.55))}
 };
 // Original 8-bar music-box loop over softly voiced broken chords.
 const chords=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,65],[40,47,55,62],[45,52,60,69],[41,48,57,64],[43,50,60,67]];
 const tune=[[76,79,83,81,79,74],[72,76,79,0,74,76],[77,81,84,83,81,0],[79,74,71,0,72,74],[76,79,86,83,79,0],[81,76,72,0,76,79],[77,81,84,88,86,84],[83,79,74,0,71,0]];
 function schedule(){
  if(!playing||!enabled||!audio||document.hidden)return;
  if(nextTime<audio.currentTime-.15)nextTime=audio.currentTime+.07;
  while(nextTime<audio.currentTime+.3){
   const bar=Math.floor(beat/6)%8,i=beat%6,c=chords[bar],mel=tune[bar][i],t=nextTime;
   if(i===0){for(const m of c)tone(bgm,hz(m),t,3.67,.075,'sine',.36);tone(bgm,hz(c[0]-12),t,2.759,.087,'sine',.24)}
   tone(bgm,hz(c[[0,1,2,3,2,1][i]]),t,1.69,.096,'triangle',.058);
   if(mel)bell(bgm,mel,t+.021,i===0?.125:.09,2.38);
   if(beat%12===8)bell(bgm,c[2]+24,t+.164,.042,1.273);
   nextTime+=.379;beat=(beat+1)%48
  }
 }
 const $=id=>document.getElementById(id);
 const deck=$('deck'),notice=$('musicNotice'),name=$('trackName'),level=$('level');
 const media=POLARIS_RECORD;
 let turntable,builtin,pending,source,startAt=0,offset=0,state=0,initialized=false,fallback;
 const hasTrack=Boolean(media.mp3);
 $('record').hidden=!hasTrack;
 let current=hasTrack?'record':'box',localTitle='',local=null,held=false,paused=false;
 const memory=(k,d)=>{try{return localStorage.getItem('p4.'+k)??d}catch{return d}};
 const keep=(k,v)=>{try{localStorage.setItem('p4.'+k,String(v))}catch{}};
 let volume=+memory('volume','62');
 if(!(volume>=0&&volume<=100))volume=62;
 paused=memory('mute','0')==='1';
 function label(){
  name.textContent=current==='record'?(media.title||'随船唱片'):current==='box'?'星夜小调':localTitle;
  $('artist').textContent=current==='record'?(media.artist||'RECORD'):current==='box'?'MUSIC BOX　/　01':'LOCAL　/　02';
  $('silence').textContent=paused?'▶':'Ⅱ';
  $('silence').setAttribute('aria-label',paused?'继续播放':'暂停音乐和音效');
  $('record').setAttribute('aria-pressed',String(current==='record'));
  $('goOffline').setAttribute('aria-pressed',String(current==='box'));
  $('localTrack').classList.toggle('selected',current==='local');
  deck.classList.toggle('spinning',!paused&&initialized&&!held);
  $('music').dataset.sound=paused?'off':'on';
  ctx.musicButton(!paused);
  notice.textContent=paused?'音乐和音效已暂停。':current==='record'?'随船唱片  ·  循环播放':current==='local'?'仅在本次游玩中使用。':'原创音乐盒  ·  循环播放';
 }
 function gain(){
  const value=volume/100*(paused||held?0:1);
  if(turntable)turntable.gain.setTargetAtTime(value,audio.currentTime,.028);
  if(master)master.gain.setTargetAtTime(.6*value,audio.currentTime,.026);
  if(fallback)fallback.volume=value;
  $('levelText').textContent=volume+'%';level.value=volume;
  level.style.setProperty('--vol',volume+'%');
 }
 function context(){
  if(!init())return false;
  if(!turntable){
    turntable=audio.createGain();turntable.gain.value=0;turntable.connect(audio.destination);
  }
  if(audio.state!=='running'&&!held)audio.resume().catch(()=>{});
  gain();return true
 }
 function decode(data){
  return new Promise((resolve,reject)=>audio.decodeAudioData(data,resolve,reject))
 }
 function record(){
  if(builtin)return Promise.resolve(builtin);
  if(!pending){
   let b=atob(media.mp3),arr=new Uint8Array(b.length);
   for(let i=0;i<b.length;i++)arr[i]=b.charCodeAt(i);
   pending=decode(arr.buffer).then(buf=>{builtin=buf;return buf}).catch(e=>{pending=null;throw e})
  }
  return pending
 }
 function position(){
  if(!source)return offset;
  let t=offset+Math.max(0,audio.currentTime-startAt);
  if(t>source.loopEnd)t=source.loopStart+(t-source.loopStart)%(source.loopEnd-source.loopStart);
  return t
 }
 function halt(reset=false){
  state++;clearInterval(timer);playing=false;
  if(source){
   offset=position();const prev=source;source=null;
   prev.stop();prev.disconnect()
  }
  if(fallback){offset=fallback.currentTime||0;fallback.pause();fallback.removeAttribute('src');fallback.load();fallback=null}
  if(reset){offset=0;beat=0}
 }
 function mediaBackup(){
  if(current!=='record')return;
  const m=fallback=new Audio('data:audio/mpeg;base64,'+media.mp3);
  m.loop=true;m.playsInline=true;m.currentTime=offset;m.volume=volume/100;
  m.ontimeupdate=()=>{if(m.currentTime>=media.end-.12)m.currentTime=media.start};
  m.play().catch(()=>{if(m===fallback)notice.textContent='请点播放键，或切换到音乐盒。'})
 }
 async function begin(){
  if(paused||held||source||fallback||playing)return;
  const turn=++state;initialized=true;enabled=true;label();
  if(!context()){mediaBackup();return}
  if(current==='box'){
   playing=true;nextTime=audio.currentTime+.04;schedule();timer=setInterval(schedule,115);return
  }
  try{
   const buffer=current==='record'?await record():local;
   if(turn!==state||paused||held||!buffer)return;
   const src=audio.createBufferSource();
   src.buffer=buffer;src.loop=true;
   src.loopStart=current==='record'?Math.min(media.start,buffer.duration*.5):0;
   src.loopEnd=current==='record'?Math.min(media.end,buffer.duration):buffer.duration;
   src.connect(turntable);source=src;
   if(offset>=src.loopEnd)offset=src.loopStart;
   startAt=audio.currentTime;src.start(startAt,offset)
  }catch{if(turn===state)mediaBackup()}
 }
 function pause(muted){
  paused=muted;keep('mute',muted?1:0);
  if(muted){enabled=false;halt();gain()}else{if(volume===0){volume=52;keep('volume',volume)}begin()}
  label()
 }
 function select(key){
  if(current!==key){halt(true);current=key}
  pause(false)
 }
 // On iOS, playback needs a real gesture. The same gesture still controls
 // the cabin. Never require an extra loading screen or advance on a timer.
 function first(e){
  if(!e.isTrusted||held||paused)return;
  if(e.type==='keydown'&&(/^(Shift|Control|Alt|Meta)$/.test(e.key)||e.code==='KeyM'))return;
  if(!initialized)begin();else if(audio&&audio.state!=='running')context()
 }
 for(const k of ['pointerdown','pointerup','touchend','keydown','click'])window.addEventListener(k,first,{capture:true,passive:true});
 ctx.hideAlbum=()=>{deck.hidden=true;$('music').setAttribute('aria-expanded','false')};
 ctx.openAlbum=()=>{
  deck.hidden=false;$('music').setAttribute('aria-expanded','true');
  if(!paused&&!initialized)begin();label()
 };
 ctx.music=()=>{pause(!paused);if(deck.hidden)ctx.toast(paused?'声音已关闭':name.textContent+'  ·  继续播放',1250)};
 $('minimize').onclick=ctx.hideAlbum;
 $('silence').onclick=()=>pause(!paused);
 $('record').onclick=()=>select('record');$('goOffline').onclick=()=>select('box');
 level.oninput=()=>{
  volume=+level.value;keep('volume',volume);
  if(volume>0&&paused)pause(false);else gain()
 };
 document.addEventListener('pointerdown',e=>{
  if(!deck.hidden&&!deck.contains(e.target)&&!$('music').contains(e.target))ctx.hideAlbum()
 },true);
 document.addEventListener('keydown',e=>{if(!deck.hidden&&e.key==='Escape')ctx.hideAlbum()});
 $('songFile').onchange=async e=>{
   const file=e.target.files?.[0];e.target.value='';if(!file)return;
   if(!context()||file.size>36*1024*1024){notice.textContent='请选择小于 36 MB 的普通音频文件。';return}
   notice.textContent='正在读取音乐…';
   try{
    const decoded=await decode(await file.arrayBuffer());
    if(current==='local')halt(true);
    local=decoded;localTitle=file.name.replace(/\.[^.]*$/,'');select('local')
   }catch{notice.textContent='无法播放这份文件，请选择 MP3 或 M4A。'}
 };
 function hide(value){
  if(held===value)return;held=value;
  if(held){
   if(audio)audio.suspend().catch(()=>{});
   if(fallback)fallback.pause();
   if(playing){playing=false;clearInterval(timer)}
  }else if(initialized&&!paused){
   if(audio)context();if(fallback)fallback.play().catch(()=>{});else if(!source)begin()
  }
  label()
 }
 ctx.audioActive=()=>initialized&&!paused&&!held;
 ctx.resumeAudio=()=>{if(initialized&&enabled&&!held&&audio&&audio.state!=='running')context()};
 document.addEventListener('visibilitychange',()=>hide(document.hidden));
 window.addEventListener('pagehide',()=>hide(true));
 window.addEventListener('pageshow',()=>hide(document.hidden));
 window.addEventListener('polaris-hide',()=>hide(true));
 window.addEventListener('polaris-show',()=>hide(document.hidden));
 gain();
 if(paused)label();
 if(__CHECK__)ctx.audioInfo=()=>({status:audio?.state,beat,playing,current,enabled,paused,held,position:position(),duration:source?.buffer.duration,loop:[source?.loopStart,source?.loopEnd],fallback:!!fallback,gain:turntable?.gain.value})
}
