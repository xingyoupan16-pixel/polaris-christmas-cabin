import {T,PI,TAU,V,C,M,clamp,lerp,ease,decay,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,planeFloor,point,tex,imgs,repeat,label,glow,star,surface,batch,gold,paleGold,brass,dark,steel,red,cream,lamp,shade,hitBox,lightMap,lightPool,bounds} from './kit.js';
import {berry,velvet,evergreen,ivory,cane} from './decor.js';
const spruce=mat(0x164235,.48,.17),redPaint=mat(0x9b1422,.39,.13),ink=mat(0x192538,.396,.15),ebony=mat(0x261619,.44),china=mat(0xffeac1,.49),chestnut=mat(0x883c1c,.52),goldLeaf=solid(0xffbc52,2.9),solidW=solid(0xffefd8,.98);
function carousel(ctx,scene){
 const base=group(scene,-.787,0,.105),still=group(base),turn=group(base),trim=group(turn);
 shade(base,0,0,.722,.693,.92,.007);
 for(const [y,r,h,m] of [[.029,.286,.058,spruce],[.066,.283,.016,paleGold],[.088,.263,.041,redPaint],[.119,.261,.025,brass]])cyl(still,r,r,h,m,0,y,0,32);
 for(let j=0;j<18;j++){
   let a=TAU*j/18;
   ball(still,.009,.009,.009,goldLeaf,Math.sin(a)*.283,.032,Math.cos(a)*.283,6)
 }
 cyl(trim,.037,.052,.449,brass,0,.334,0,18);
 cyl(trim,.063,.063,.085,redPaint,0,.337,0,16);
 for(let j=0;j<12;j++){
  const a=TAU*j/12+PI/12,b=a+TAU/12;
  const surfaceG=surface(4,5,(u,v)=>{
   let r=.008+v*.311,p=lerp(a,b,u);
   return [r*Math.sin(p),.713-.193*Math.pow(v,.726)+.011*Math.sin(PI*u)*v,r*Math.cos(p)]
  });
  const m=j%2?redPaint:china;m.side=T.DoubleSide;
  mesh(trim,surfaceG,m);
  rod(trim,V(.007*Math.sin(a),.703,.007*Math.cos(a)),V(.32*Math.sin(a),.521,.32*Math.cos(a)),.0045,gold,5);
  ball(trim,.012,.016,.012,goldLeaf,.318*Math.sin(a),.507,.318*Math.cos(a),7)
 }
 ring(trim,.313,.009,gold,0,.52,0,40,6).rotation.x=PI/2;
 ring(trim,.275,.021,redPaint,0,.507,0,36,6).rotation.x=PI/2;
 star(trim,0,.748,0,.062,goldLeaf,5,.45,.014);
 const horses=[];
 for(let i=0;i<4;i++){
  const a=i*TAU/4,post=group(turn,.182*Math.sin(a),.295,.182*Math.cos(a));post.rotation.y=a;
  cyl(trim,.006,.006,.401,paleGold,post.position.x,.325,post.position.z,7);
  const horse=group(post);
  const clr=i%2?china:chestnut;
  ball(horse,.083,.044,.046,clr,0,0,0,10);
  ball(horse,.037,.073,.036,clr,.061,.038,0,10).rotation.z=.307;
  ball(horse,.043,.034,.034,clr,.084,.087,0,10);
  cyl(horse,0,.011,.036,clr,.072,.125,0,7);
  ball(horse,.042,.019,.049,i%2?redPaint:evergreen,-.007,.037,0,8);
  path(horse,[[-.062,.019,0],[-.097,-.009,0],[-.121,.027,0]],.013,brass,6,5);
  for(let j=-1;j<2;j+=2){
   ball(horse,.005,.005,.005,ebony,.094,.096,.032*j,6);
   rod(horse,V(.052,-.013,.018*j),V(.099,-.079+.019*j,.021*j),.012,clr,5,.008);
   rod(horse,V(-.044,-.014,.018*j),V(-.091,-.068+.019*j,.021*j),.013,clr,5,.008)
  }
  horses.push(batch(horse))
 }
 batch(trim);batch(still);
 let phase=0,t=0,vel=0;
 const run=()=>{t=7.26;ctx.sound('wind');ctx.burst(base.localToWorld(V(0,.63,0)),0xffbf52,20,.43)};
 ctx.bind([hitBox(base,.634,.792,.59,0,.403,0)],'旋转木马',run,7.3);
 ctx.steps.push(dt=>{
  t=Math.max(0,t-dt);if(t<=0&&vel<.001)return;
  vel=lerp(vel,t>1.43?1.875:0,decay(t>1.43?4.5:3.1,dt));phase+=dt*vel;turn.rotation.y=phase;
  for(let i=0;i<4;i++){horses[i].position.y=.035*Math.sin(phase*3+i*PI/2);horses[i].rotation.z=.08*Math.cos(phase*3+i*PI/2)}
 });
 ctx.resets.push(()=>{t=phase=vel=turn.rotation.y=0;horses.forEach(h=>{h.position.y=h.rotation.z=0})});
 ctx.playCarousel=run
}
function snowyBook(ctx,scene){
 const base=group(scene,-.148,.008,.07),bottom=group(base),hinge=group(base,0,.029,0),fold=group(base,0,.055,0);
 shade(base,.17,0,.681,.592,.79,.002);
 function page(p){
   box(p,.329,.024,.442,redPaint,.163,0,0,.012);
   box(p,.303,.022,.416,ivory,.162,.018,0,.009);
   for(let j=0;j<4;j++)box(p,.192-j*.007,.0018,.005,brass,.153,.030,.102+.017*j)
 }
 page(bottom);page(hinge);hinge.position.y=.027;
 // The outside of the front cover is the underside of the rotating leaf.
 box(hinge,.328,.017,.443,velvet,.159,-.012,0,.01);
 for(let side of [-1,1]){
  box(hinge,.012,.005,.398,gold,.16+.144*side,-.021,0);
  box(hinge,.288,.005,.008,gold,.16,-.021,.197*side)
 }
 star(hinge,.159,-.024,0,.083,gold,8,.34,.006).rotation.x=PI/2;
 ring(hinge,.096,.0041,paleGold,.159,-.026,0,23).rotation.x=PI/2;
 cyl(bottom,.021,.021,.454,brass,0,.023,0,9).rotation.x=PI/2;
 const back=group(fold,0,0,-.101);
 for(let j=0;j<4;j++){
  const s=.021*Math.cos(j*2.42);
  ball(back,.118,.153+s,.009,spruce,-.174+.117*j,.118,.006*j,14)
 }
 ball(back,.035,.035,.008,goldLeaf,.079,.214,.042,15);
 for(let i=0;i<23;i++){let x=rand(-.21,.21);ball(back,.003,.003,.002,solidW,x,rand(.095,.194),.052,5)}
 for(let j=0;j<3;j++){
  const g=group(fold,-.143+j*.101,.019,-.017-j*.014);g.scale.setScalar(j===1?1.13:.846);
  box(g,.089,.086,.055,j===2?ivory:chestnut,0,.046,0);
  for(let i of [-1,1])box(g,.071,.013,.067,whitePaper, .024*i,.111,.0).rotation.z=-i*.643;
  for(let i of [-1,1])box(g,.018,.029,.008,goldLeaf,i*.019,.051,.029);
 }
 for(let j=0;j<6;j++){
  const tree=group(fold,(j%2?1:-1)*(.174+j*.014),.003,.069-.032*j);tree.scale.setScalar(.64+.16*j);
  for(let k=0;k<3;k++)cyl(tree,.001,.041-.008*k,.089,k%2?spruce:evergreen,0,.05+.037*k,0,7);
  cyl(tree,.001,.017,.041,whitePaper,0,.159,0,7)
 }
 const snow=group(fold,.092,.028,.038);
 ball(snow,.048,.057,.041,china,0,.05,0,12);ball(snow,.038,.04,.037,whitePaper,0,.13,0,11);
 for(let j of [-1,1])ball(snow,.005,.006,.004,ink,j*.015,.131,.033,6);
 cyl(snow,.046,.043,.018,redPaint,0,.096,0,13);cyl(snow,.006,.04,.076,berry,0,.196,0,13).rotation.z=.26;
 ball(snow,.012,.012,.012,china,-.011,.232,0,7);
 batch(bottom);batch(hinge);batch(fold);
 const hit=hitBox(base,.422,.123,.491,.151,.064,0);
 let f=0,open=false;const change=()=>{open=!open;ctx.sound('cloth');ctx.sound('chime',3);ctx.refreshLighting?.(1)};
 ctx.bind([hit],()=>open?'合上立体书':'翻开立体书',change,7.2);
 function layout(){
  const h=ease(f);
  hinge.rotation.z=PI*h;hinge.position.y=.069-.068*h;
  fold.visible=h>.53;fold.scale.y=Math.max(.002,ease((h-.53)/.47));
  hit.position.x=.151*(1-h);hit.position.y=.064+.103*h;hit.scale.set(.412+.247*h,.128+h*.217,.48)
 }
 // Hinge opens from the top of the right page, swinging all the way to the left.
 const oldPage=hinge.children;
 for(let o of oldPage)o.rotation.x=PI;
 layout();
 ctx.steps.push((dt)=>{if(f===(open?1:0))return;f=clamp(f+dt*(open?1:-1)*1.39,0,1);layout()});
 ctx.resets.push(()=>{open=false;f=0;layout()});ctx.turnBook=change
}
const whitePaper=mat(0xfff8ea,.8);
function rabbitBox(ctx,scene){
 const base=group(scene,.445,0,.273),body=group(base),lid=group(base,0,.304,-.136);
 shade(base,0,0,.498,.47,.89,.006);
 box(body,.293,.281,.275,spruce,0,.152,0,.019);
 for(let j of [-1,1]){
  box(body,.308,.019,.295,gold,0,.149+.13*j,0,.004);
  box(body,.014,.266,.014,brass,.132*j,.146,.141)
 }
 box(body,.246,.016,.245,ink,0,.289,0);
 ring(body,.093,.005,gold,0,.16,.144,24,4);star(body,0,.159,.15,.072,paleGold,8,.39,.009);
 box(lid,.308,.032,.293,redPaint,0,.012,.138,.008);box(lid,.32,.011,.311,paleGold,0,-.004,.138);
 box(lid,.276,.013,.267,velvet,0,-.011,.138);star(lid,0,-.023,.138,.06,paleGold,5,.4,.006).rotation.x=PI/2;
 const crank=group(base,.151,.156,.016);
 rod(crank,V(),V(.043,0,0),.013,brass,7);rod(crank,V(.041,0,0),V(.04,-.059,0),.012,gold,8);
 ball(crank,.03,.025,.024,berry,.058,-.06,0,10);batch(crank);
 const bunny=group(base),spring=group(base,0,.3,0);
 const wire=[];for(let j=0;j<55;j++)wire.push([.041*Math.cos(j*.69),j*.00336,.041*Math.sin(j*.69)]);
 path(spring,wire,.006,paleGold,72,5);
 ball(bunny,.075,.065,.062,evergreen,0,-.038,0,11);ball(bunny,.079,.063,.071,china,0,.048,0,14);
 for(let j of [-1,1]){
  ball(bunny,.023,.074,.024,china,.037*j,.142,0,9).rotation.z=-j*.2;
  ball(bunny,.012,.051,.01,mat(0xef9990),.04*j,.15,.015,9).rotation.z=-j*.19;
  ball(bunny,.008,.009,.008,ink,.032*j,.056,.062,8);
  ball(bunny,.026,.021,.021,whitePaper,.064*j,-.022,.034,8);
 }
 ball(bunny,.009,.006,.006,chestnut,0,.043,.077,7);ring(bunny,.049,.014,redPaint,0,-.003,0,12).rotation.x=PI/2;
 batch(bunny);batch(lid);batch(body);
 let open=false,t=3;
 const trigger=()=>{open=!open;t=0;ctx.sound('pop');ctx.refreshLighting?.(.94);
   if(open){ctx.burst(base.localToWorld(V(0,.46,.0)),0xffd974,38,.62);ctx.sound('chime',4)}
 };
 ctx.bind([hitBox(base,.383,.408,.388,0,.198,0)],()=>open?'收起弹簧兔':'弹簧惊喜盒',trigger,7.4);
 const head=hitBox(base,.307,.371,.326,0,.532,.015);
 ctx.bind([head],'弹簧小兔',trigger,7.4,null,()=>open);
 function anim(){
  const a=open?ease(t*5.08):1-ease((t-.18)*4.4);
  const b=open?ease((t-.073)*3.7):1-ease(t*4.23);
  const f=Math.max(.002,b+(open?.363*Math.sin((t-.311)*22)*Math.exp(-Math.max(0,t-.31)*4.56)*ease((t-.254)*12):0));
  lid.rotation.x=-1.72*a;crank.rotation.x=(open?1:-1)*TAU*ease(t*1.56);
  bunny.position.set(0,.31+f*.244,.01);bunny.rotation.z=open?Math.sin(t*14)*.322*Math.exp(-1.96*t):0;
  spring.scale.y=f;bunny.scale.setScalar(Math.min(1,b*1.54));bunny.visible=spring.visible=b>.006
 }
 anim();
 ctx.steps.push(dt=>{if(t>=3)return;t+=dt;anim()});ctx.resets.push(()=>{open=false;t=3;anim()});ctx.rabbitBox=trigger
}
function nutcracker(ctx,scene){
 const base=group(scene,.809,0,-.025),body=group(base),head=group(base,0,.389,.008);
 shade(base,0,0,.376,.391,.82,.006);cyl(body,.149,.161,.041,spruce,0,.026,0,23);
 ring(body,.149,.0067,brass,0,.046,0,21).rotation.x=PI/2;
 for(let j of [-1,1]){
  cyl(body,.034,.033,.125,ink,j*.043,.122,0,12);
  box(body,.072,.054,.134,ebony,j*.043,.076,.019,.024);
  cyl(body,.037,.037,.083,cream,j*.043,.217,0,12);
  cyl(body,.039,.039,.012,gold,j*.043,.176,0,12);
 }
 cyl(body,.085,.078,.194,redPaint,0,.314,0,15);
 cyl(body,.09,.086,.031,ink,0,.239,0,18);
 box(body,.041,.036,.021,gold,0,.238,.086);
 for(let i=0;i<3;i++){
  const y=.296+.033*i;
  rod(body,V(-.046,y,.068),V(.045,y,.068),.005,paleGold,6);
  for(let j of [-1,1])ball(body,.009,.009,.009,gold,.046*j,y,.068,7)
 }
 const arms=[];
 for(let j of [-1,1]){
  const pivot=group(base,j*.106,.384,0),arm=group(pivot);
  cyl(arm,.034,.028,.147,redPaint,0,-.067,0,12);cyl(arm,.045,.041,.022,paleGold,0,.004,0,14);
  cyl(arm,.036,.036,.052,ink,0,-.13,0,12);cyl(arm,.037,.037,.012,gold,0,-.15,0,13);
  ball(arm,.031,.035,.031,ivory,0,-.176,0,9);
  if(j===1){
   rod(arm,V(0,-.178,-.037),V(0,-.178,.204),.008,paleGold,7);
   ball(arm,.027,.024,.029,goldLeaf,0,-.178,.197,9)
  }
  arms.push(batch(arm))
 }
 cyl(head,.092,.092,.161,mat(0xe5a474),0,.082,0,19);
 for(let j of [-1,1]){
  ball(head,.011,.015,.012,ink,.037*j,.092,.083,9);
  ball(head,.039,.013,.014,ebony,.035*j,.045,.092,9).rotation.z=j*.228;
  ball(head,.022,.088,.05,ivory,.088*j,.057,0,11)
 }
 box(head,.026,.046,.039,mat(0xb86542),0,.078,.093,.01);
 const jaw=group(base,0,.413,.096);
 box(jaw,.064,.038,.019,ivory,0,0,0,.004);box(jaw,.061,.01,.023,wineRed,0,.005,.001);
 cyl(head,.115,.097,.17,ink,0,.231,0,22);
 for(let i of [-1,1])cyl(head,i>0?.119:.105,i>0?.119:.105,.018,gold,0,.23+.083*i,0,24);
 star(head,0,.226,.111,.045,gold,6,.47,.009);
 ball(head,.031,.08,.022,berry,.04,.362,0,9).rotation.z=-.42;
 batch(body);batch(head);batch(jaw);
 let age=4;
 const run=()=>{age=0;ctx.sound('bells');ctx.refreshLighting?.(2.7)};
 ctx.bind([hitBox(base,.352,.839,.403,0,.401,.036)],'胡桃夹子 · 敬礼',run,7.5);
 function salute(){
  const f=ease(age/.43)*(1-ease((age-1.69)/.49)),g=.5+.5*Math.cos(age*18.33);
  arms[0].rotation.x=-1.177*f;arms[0].rotation.z=.073+f*.825;arms[1].rotation.x=-1.836*f;
  arms[1].rotation.z=.081+f*.156;head.rotation.y=Math.sin(age*5)*.43*f;head.position.y=.389+.014*g*f;
  jaw.position.y=.413-.03*f*g;base.rotation.y=-.183+.088*f*Math.cos(age*9)
 }
 salute();ctx.steps.push(dt=>{if(age<3){age+=dt;salute()}});ctx.resets.push(()=>{age=4;salute()});ctx.salute=run
}
const wineRed=mat(0x741321,.67);
export function woodenToys(ctx){
 const stage=group(ctx.cabin,2.69,1.022,-.157);stage.rotation.y=-PI/2;
 carousel(ctx,stage);snowyBook(ctx,stage);rabbitBox(ctx,stage);nutcracker(ctx,stage)
}
