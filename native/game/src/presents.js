import {T,PI,TAU,V,C,M,clamp,lerp,ease,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,planeFloor,point,tex,imgs,repeat,label,glow,star,surface,batch,gold,paleGold,brass,dark,steel,red,cream,lamp,shade,hitBox,lightMap,lightPool} from './kit.js';
import {bow,tartan,velvet,knit,wool,ivory,berry,twill,evergreen} from './decor.js';
const glass=mat(0x15141b,.2,.18),nose=mat(0xe27831,.56),pink=wool(0xe58e7b),snow=wool(0xfff4da),azure=wool(0x356b83),seal=wool(0x283443),fawn=wool(0xb77241),bear=wool(0xf1cf92),pom=wool(0xf1e4ce),cocoa=wool(0x67402c),scarf=wool(0xb2202b);
const design=[
 {x:.126,z:-.774,s:.761,h:.651,a:-.196,c:0xbf1c28,t:0xffc368,paper:['#bf1e25','#590521','#481722','#f0a557',0],pet:0,name:'南极小邮差'},
 {x:-.504,z:-1.754,s:.553,h:.59,a:.22,c:0x06444e,t:0xffe5af,paper:['#135360','#243133','#9c8828','#eadc9a',1],pet:1,name:'雪球先生'},
 {x:1.197,z:-.871,s:.586,h:.52,a:-.167,c:0x12704a,t:0xe83e48,paper:['#176444','#082718','#24523c','#a9ab56',0],pet:2,name:'围巾小熊'},
 {x:-.782,z:.176,s:.476,h:.489,a:.184,c:0x61c2e5,t:0xf0fafb,paper:['#3d8eb2','#217ca7','#9cdce6','#ebffff',2],pet:3,name:'驯鹿松果'},
 {x:1.55,z:.375,s:.432,h:.39,a:-.321,c:0x8a2648,t:0xffd691,paper:['#892344','#67213c','#f9a388','#fcb88e',1],pet:4,name:'星星小兔'}
];
const eye=(p,x,y,z,r=.024)=>{ball(p,r,r*1.24,r*.75,glass,x,y,z,14);ball(p,r*.291,r*.318,r*.26,solid(0xfff9e5),x-r*.26,y+r*.41,z+r*.63,8)};
function beanie(p,x,y,z,colour){
 const g=group(p,x,y,z);g.rotation.z=-.16;
 ball(g,.277,.211,.257,colour,0,.093,0);ring(g,.248,.055,snow,0,.051,0,34,11).rotation.x=PI/2;
 for(let i=0;i<24;i++)ball(g,.03,.046,.03,snow,.262*Math.cos(i*TAU/24),.06,.256*Math.sin(i*TAU/24),9);
 ball(g,.079,.079,.079,pom,.056,.314,0,16)
}
function wrap(p,y,c,r=.222){
 ring(p,r,.059,c,0,y,0,30,12).rotation.set(PI/2,0,.03);
 box(p,.107,.219,.066,c,.146,y-.116,r+.017,.03,2).rotation.z=.21;
 for(let i=0;i<5;i++)cyl(p,.007,.007,.049,cream,.138+i*.018,y-.233,r+.023,7)
}
function plush(id){
 const p=group(null);
 if(id===0){
  ball(p,.318,.347,.291,azure,0,.375,0,29);ball(p,.252,.277,.107,snow,0,.353,.211,27);
  ball(p,.307,.292,.298,azure,0,.735,.021,30);
  for(let s of [-1,1]){
   ball(p,.159,.153,.058,snow,.089*s,.704,.262,22);
   ball(p,.118,.062,.147,nose,s*.135,.078,.136,18);
   ball(p,.091,.211,.115,azure,s*.31,.413,.053).rotation.z=.39*s;
   eye(p,s*.105,.739,.319);ball(p,.045,.022,.015,pink,.157*s,.675,.319,12)
  }
  ball(p,.067,.041,.064,nose,0,.68,.334);wrap(p,.548,scarf,.234);beanie(p,0,.867,.019,scarf);
  const satchel=group(p,-.162,.332,.295);satchel.rotation.z=-.166;
  box(satchel,.243,.145,.032,cream,0,0,0,.017);
  for(let s of [-1,1])rod(satchel,V(s*.114,.068,.018),V(0,-.009,.02),.004,brass,5);
  ball(satchel,.023,.023,.014,berry,0,-.012,.024,12);
 }
 if(id===1){
  ball(p,.33,.333,.317,snow,0,.33,0,27);ball(p,.281,.267,.271,snow,0,.762,.006,26);
  for(let i=0;i<3;i++)ball(p,.029,.028,.024,cocoa,0,.222+i*.115,.308-(i===2?.018:0));
  for(let s of [-1,1]){eye(p,s*.095,.791,.259);ball(p,.039,.023,.016,pink,.145*s,.726,.23);
   path(p,[[.235*s,.40,0],[.38*s,.49,.051],[s*.453,.66,.057]],.023,cocoa,12);rod(p,V(.408*s,.561,.049),V(.511*s,.588,.051),.017,cocoa,7)}
  cyl(p,.002,.045,.159,nose,0,.738,.331).rotation.x=PI/2;
  path(p,[[-.065,.691,.261],[0,.675,.269],[.065,.691,.26]],.009,cocoa,12);
  wrap(p,.565,evergreen,.232);beanie(p,0,.897,.005,azure)
 }
 if(id>=2){
  const skin=[null,null,bear,fawn,snow][id],r=id===4?.292:.315;
  ball(p,.253,.311,.226,skin,0,.367,0,22);ball(p,.172,.204,.096,pom,0,.354,.167);
  ball(p,r,.283,.273,skin,0,.729,0,28);
  for(let s of [-1,1]){
   ball(p,.121,.101,.151,skin,s*.153,.117,.095);
   ball(p,.078,.053,.071,pink,.155*s,.106,.202,14);
   ball(p,.086,.181,.109,skin,s*.236,.398,.101).rotation.z=s*.44;
   if(id===2){ball(p,.121,.134,.073,skin,s*.225,.933,-.039,18);ball(p,.076,.077,.045,pink,s*.226,.942,.019,14)}
   if(id===3){
    ball(p,.076,.148,.056,skin,.304*s,.853,-.024).rotation.z=-.794*s;
    ball(p,.047,.096,.034,pink,.307*s,.85,.004).rotation.z=-.794*s;
    path(p,[[s*.138,.905,-.031],[s*.197,1.059,-.061],[s*.259,1.113,-.059],[s*.285,1.2,-.042]],.028,cocoa,14);
    path(p,[[s*.205,1.064,-.061],[s*.18,1.153,-.033]],.023,cocoa,9);ball(p,.029,.039,.029,cocoa,.284*s,1.199,-.045)
   }
   if(id===4){ball(p,.081,.264,.079,snow,.138*s,1.071,-.023).rotation.z=-s*.225;ball(p,.048,.193,.025,pink,.142*s,1.086,.041).rotation.z=-s*.225}
   eye(p,s*.121,.75,.252,.023);ball(p,.044,.027,.015,pink,.179*s,.693,.218,12)
  }
  ball(p,.133,.1,.066,ivory,0,.673,.245);
  ball(p,id===3?.062:.039,id===3?.055:.028,.037,id===3?berry:glass,0,.71,.311);
  path(p,[[0,.681,.313],[0,.652,.311],[.038,.64,.303],[.055,.652,.305]],.007,cocoa,12);
  wrap(p,.501,id===4?azure:scarf,.223);
  if(id===4)star(p,.212,.928,.168,.072,gold,5,.53,.016)
 }
 return batch(p)
}
export function presents(ctx){
 const gifts=[];
 for(const [id,o] of design.entries()){
  const base=group(ctx.cabin,o.x,0,o.z);base.rotation.y=o.a;
  const carrier=ctx.packageBody(base,o),ground=carrier.shadow;
  const normal=group(base),lid=group(normal,0,o.h,0),body=group(normal);
  const paper=mat(0xffffff,.52,.058,{map:tartan(...o.paper),bumpMap:twill(),bumpScale:.003});
  const silk=mat(o.t,.264,id===3?.24:.58,{side:T.DoubleSide});
  const w=o.s,d=o.s*.937,h=o.h,band=w*.147;
  box(body,w,h-.058,d,paper,0,h/2-.018,0,.019,2);
  for(let side of [-1,1]){
   box(body,band,h-.041,.012,silk,0,h/2-.016,side*(d/2+.003),.004);
   box(body,.012,h-.041,band,silk,side*(w/2+.002),h/2-.016,0,.004);
   box(lid,band,.112,.016,silk,0,0,side*(d/2+.018),.005);
   box(lid,.019,.112,band,silk,side*(w/2+.016),0,0,.006);
  }
  box(lid,w+.034,.109,d+.032,paper,0,0,0,.015,2);
  box(lid,w+.052,.015,band,silk,0,.055,0,.005);
  box(lid,band,.017,d+.047,silk,0,.058,0,.005);
  const b=bow(lid,0,.061,0,w*1.096,silk);b.rotation.y=-.24;
  const tag=group(lid,.145*w,.018,d/2+.034);tag.rotation.z=-.24;
  box(tag,.131,.078,.009,ivory,0,0,0,.004);
  label(tag,'Nº 0'+(id+1),.116,.061,0,0,.005,'#873f21','', 'bold 58px Georgia');
  path(lid,[[.006,.113,.036],[w*.155,.079,d*.318],[w*.146,.063,d*.51],[w*.143,.039,d/2+.04]],.004,paleGold,14,5);
  batch(body);batch(lid);
  const proxy=hitBox(base,w+.046,h+.21,d+.04,0,h/2+.114,0);
  const toyRoot=group(ctx.cabin,o.x,.02,o.z),pl=plush(o.pet);toyRoot.add(pl);toyRoot.rotation.y=o.a;
  const scale=(.483+o.s*.344)*[1,1.035,1.05,1.035,1.04][id];
  const toyHit=hitBox(toyRoot,[.69,.68,.72,.71,.68][id],1.195,.603,0,.587,0);
  const toy=ctx.toy(toyRoot,scale,o.x,o.z,o.a,o.name);
  const state={...o,id,base,carrier,originalX:o.x,originalZ:o.z,originalA:o.a,baseY:0,normal,body,lid,ground,proxy,toyRoot,toyHit,toy,scale,figure:pl,opened:false,age:0};
  gifts.push(state);
  ctx.bind([proxy],'拆开礼物  0'+(id+1),()=>ctx.openGift(id),8,null,()=>!state.opened);
  ctx.bind([toyHit],o.name+' · 拖动或轻点',()=>ctx.bounce(toy),6,ctx.dragToy(toy),()=>state.toy.active);
 }
 let count=0;
 function drawCount(){ctx.setCount(count,gifts.length)}
 ctx.gifts=gifts;
 ctx.openGift=(id)=>{
   const g=gifts[id];if(!g||g.opened)return;
   g.opened=true;g.age=0;g.carrier.active=false;g.x=g.base.position.x;g.baseY=g.base.position.y;g.z=g.base.position.z;g.a=g.base.rotation.y;g.toyRoot.position.set(g.x,g.baseY,g.z);ctx.sound('chime',id);ctx.lastOpenTime=ctx.time();
 };
 const spark=point(ctx.cabin,0xffad43,0,2.62,0,0,0);
 ctx.steps.push((dt,t)=>{
  spark.intensity*=Math.exp(-dt*8);
  for(const g of gifts){
   if(!g.opened||g.age>1.89)continue;
   const old=g.age,a=g.age+=dt;
   g.normal.rotation.z=Math.sin(a*46)*.042*(1-ease(a*3));
   g.lid.position.y=g.h+.51*ease((a-.12)/.34);
   g.lid.rotation.x=-.313*ease((a-.1)/.36);g.lid.rotation.z=.23*ease((a-.13)/.31);
   if(old<.29&&a>=.29){
    const c=V(g.x,g.baseY+g.h*.65,g.z);spark.position.copy(c);spark.intensity=5.5;
    ctx.collection?.reveal(g.id);ctx.explode(g,c);ctx.burst(c,0xffbd52,56);ctx.sound('open',g.id);ctx.dropBalls(g);
    g.normal.visible=false;g.toyRoot.visible=true;g.toyRoot.scale.setScalar(.001);
    count++;drawCount();
    if(count===gifts.length)ctx.celebrate();else if(!ctx.touring())ctx.toast(g.name+(count===1?'　·　点左下礼物看近景':'　·　'+count+' / '+gifts.length))
   }
   if(a>=.29&&a<1.32&&!g.toy.active){
    const f=clamp((a-.29)/.995,0,1),s=1-(1-f)**3*Math.cos(6.1*f);
    g.toyRoot.scale.setScalar(Math.max(.01,g.scale*s));
    g.toyRoot.position.y=g.baseY+.025+.359*Math.sin(f*PI)*(1-f*.46)+.042*Math.sin(f*TAU);
    g.toyRoot.rotation.y=g.a+(1-f)**2*3.56;
    g.ground.material.opacity=.83*(1-ease((a-.24)/.41));
   }
   if(a>=1.3&&!g.toy.active){g.toy.activate(V(g.x,g.baseY+.021,g.z));g.ground.visible=false}
  }
 });
 ctx.resets.push(()=>{count=0;drawCount();spark.intensity=0;
  for(const g of gifts){g.carrier.home();g.x=g.originalX;g.z=g.originalZ;g.a=g.originalA;g.opened=false;g.age=0;g.ground.visible=g.normal.visible=true;g.normal.rotation.z=0;g.ground.material.opacity=.87;g.toyRoot.visible=false;g.lid.position.y=g.h;g.lid.rotation.set(0,0,0)}
 });
 drawCount()
}
