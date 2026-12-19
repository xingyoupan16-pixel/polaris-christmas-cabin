import {sleepyCat,hearth} from './christmas.js';
import {woodenToys} from './toys.js';
import {sleigh} from './sleigh.js';
import {mantel} from './mantel.js';
import {T,PI,TAU,V,C,M,clamp,lerp,ease,decay,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,planeFloor,point,tex,imgs,repeat,label,glow,star,surface,batch,gold,paleGold,brass,dark,steel,red,cream,lamp,shade,hitBox,lightMap,lightPool,bounds} from './kit.js';
import {bow,bauble,cane,ornamentPalette,bell,velvet,knit,wool,garland,stocking,berry,ivory,tartan} from './decor.js';
import {bed} from './quilt.js';
import {tree} from './tree.js';
export function studioReflection(renderer,scene){
 const gl=renderer.getContext();if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return;
 const w=256,h=128,data=new Float32Array(w*h*4);
 for(let i=0;i<h;i++)for(let j=0;j<w;j++){
  let u=j/w,v=i/h,k=(i*w+j)*4;
  const band=(x,y,dx,dy)=>Math.exp(-Math.pow(Math.abs(u-x)/dx,6)-Math.pow(Math.abs(v-y)/dy,6));
  let warm=band(.14,.60,.021,.24)*4+band(.40,.68,.038,.156)*2.45+band(.89,.7,.087,.026)*3+band(.5,.32,.021,.20)*1.45+band(.29,.5,.04,.032)*5.35;
  let cool=band(.735,.47,.075,.139)*1.28+band(.54,.74,.12,.073)*.66;
  let a=.058+.26*Math.pow(Math.sin(v*PI*.81),2);
  data[k]=a+warm+cool*.56;data[k+1]=a*.86+warm*.63+cool*.79;data[k+2]=a*.86+warm*.32+cool;data[k+3]=1;
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;
 const pmrem=new T.PMREMGenerator(renderer),rt=pmrem.fromEquirectangular(t);pmrem.dispose();t.dispose();scene.environment=rt.texture;scene.environmentIntensity=.53;
}
function floorAndWalls(ctx,p,m){
 const {wood,walnut,plank,light,trim}=m;
 const rear=4.1;
 box(p,6.58,.12,8.3,dark,0,-.092,0);
 const planks=Array.from({length:4},(_,i)=>{
  let t=repeat(imgs['dark_wood-Diffuse'],1.65,.64,i%2?0:PI);t.offset.set(rand(),rand());
  return mat([0x736367,0x6c5e64,0x716268,0x6d5d65][i],.395,.15,{map:t,normalMap:repeat(imgs['wood_table_001-nor_gl'],1.68,.42),normalScale:new T.Vector2(.28,.28)})
 });
 for(let i=0;i<14;i++){
  let z=-3.82+i*.583;
  for(let j=0;j<3;j++){
   const x=(j-1)*2.95+(i%3-1)*.81;
   box(p,2.948,.054,.581,pick(planks),x,-.027,z,.007)
  }
 }
 for(const side of [-1,1]){
  box(p,.16,3.69,8.48,trim,3.29*side,1.77,0);
  for(let i=0;i<6;i++){
   const z=-3.38+i*1.357;
   box(p,.106,3.2,1.326,i%2?wood:walnut,side*3.187,1.75,z,.016);
   box(p,.16,.6,1.253,wood,side*3.142,.46,z,.033);
   box(p,.11,1.48,1.185,i%2?walnut:wood,side*3.099,1.846,z,.023);
   box(p,.13,.59,1.255,wood,side*3.124,2.991,z,.045);
   box(p,.16,.034,.442,brass,side*3.056,2.821,z,.009);
   box(p,.16,.027,.232,paleGold,side*3.035,2.816,z,.009);
   for(let j=0;j<2;j++)box(p,.19,.74,.046,j?brass:trim,side*3.116,.459,z+.53-j*.06);
   box(p,.146,3.11,.039,brass,side*3.119,1.78,z+.676,.011);
   if(i%2===0){
    box(p,.169,.61,.124,dark,side*3.049,1.71,z+.61,.026);
    box(p,.135,.44,.041,light,side*3.026,1.71,z+.61,.01);
    glow(p,side*2.984,1.71,z+.61,.18,0xffb95f,.43,.74)
   }
  }
  for(let [y,w,c] of [[.115,.176,trim],[.245,.023,gold],[.86,.115,trim],[.933,.021,brass],[1.005,.073,wood],[2.632,.076,trim],[3.265,.109,trim]])box(p,.223,w,8.29,c,side*3.112,y,0,.008);
  box(p,.117,.68,8.35,wood,side*2.913,3.41,0,.05).rotation.z=side*.91;
  box(p,.124,.063,8.38,brass,side*2.659,3.529,0,.02);
  for(let j=0;j<3;j++){const z=(j-1)*2.777;
   box(p,.111,.045,2.57,light,2.81*side,3.369,z,.018).rotation.z=side*.61;
   box(p,.104,.045,2.57,light,3.027*side,.105,z,.008)
  }
  lightPool(p,side*3.03,0,.73,8.4,0xfaa252,.22)
 }
 box(p,6.47,.15,8.37,dark,0,3.703,0);
 for(let i=0;i<7;i++){
  const x=(i-3)*.849;
  box(p,.831,.159,8.36,i%2?walnut:wood,x,3.647,0,.025);
 }
 for(let i=0;i<=4;i++){
 const z=-4.04+i*2.037;
 box(p,5.64,.158,.138,trim,0,3.53,z,.021);box(p,4.41,.025,.068,brass,0,3.446,z,.012);
 for(let side of [-1,1]){box(p,.315,.038,.21,trim,side*2.34,3.45,z,.026);box(p,.139,.029,.085,light,side*2.34,3.424,z,.012)}
 }
 for(let s of [-1,1]){
  box(p,2.42,3.74,.21,wood,s*2.08,1.75,rear,.05);box(p,.968,3.36,.13,walnut,s*1.85,1.77,rear-.142,.045);
  box(p,.69,1.087,.142,trim,s*2.69,2.09,rear-.139,.051);
  box(p,.555,.958,.142,wood,s*2.69,2.09,rear-.194,.04);
  for(let i=0;i<6;i++)box(p,.39,.021,.067,dark,s*2.69,1.89+.066*i,rear-.261,.016);
  box(p,.122,2.97,.15,brass,s*1.06,1.564,rear-.201,.046);
  box(p,.051,2.16,.046,light,s*1.06,1.537,rear-.302,.012)
 }
 box(p,2.03,3.8,.171,trim,0,1.76,rear);
 box(p,1.89,3.03,.167,walnut,0,1.455,rear-.133,.08,2);
 box(p,1.79,2.75,.137,dark,0,1.46,rear-.201,.066,2);
 for(let i=0;i<2;i++){let x=i?.426:-.426;box(p,.828,2.616,.129,wood,x,1.46,rear-.267,.053);for(let j=0;j<3;j++)box(p,.521,.088,.079,trim,x,.49+j*.165,rear-.309,.024)}
 const r=group(p,0,1.97,3.741);
 for(let i=0;i<3;i++)ring(r,.438+i*.055,.027,i===2?gold:steel,0,0,0,54);
 cyl(r,.428,.428,.035,solid(0x0a1525)).rotation.x=PI/2;
 star(r,0,0,-.038,.217,paleGold,8,.39,.019);
 label(r,'P O L A R I S',1.4,.195,0,1.245,-.069,'#ffe1ab','',undefined,true).rotation.y=PI;
 shade(p,0,3.95,6.4,.65,.72)
}
function observatory(ctx,p,m){
 const {wood,walnut,trim,light}=m;
 // Radiused window moulding, open through the hull for the exit camera.
 const frame=group(p,0,2.127,-4.01);
 box(frame,6.56,1.119,.24,walnut,0,-1.656,0,.042);
 box(frame,6.64,.57,.24,walnut,0,1.402,0,.045);
 for(let s of [-1,1])box(frame,.87,3.69,.238,wood,s*2.842,-.281,0,.06);
 const W=2.48,H=1.145,R=.38;
 const corners=[[1,1,0],[-1,1,PI/2],[-1,-1,PI],[1,-1,1.5*PI]];
 function contour(d,z){
 const pts=[];for(let [a,b,t] of corners)for(let i=0;i<=9;i++){let q=t+i*PI/18;pts.push(V(a*(W-R)+Math.cos(q)*(R+d),b*(H-R)+Math.sin(q)*(R+d),z))}return pts}
 for(let [d,z,r,c] of [[.08,.048,.129,trim],[-.044,.128,.064,brass],[-.11,.092,.054,dark],[-.159,.08,.022,steel],[-.183,.084,.009,paleGold]]){
 const pts=contour(d,z);const curve=new T.CurvePath();
 for(let i=0;i<pts.length;i++)curve.add(new T.LineCurve3(pts[i],pts[(i+1)%pts.length]));
 mesh(frame,new T.TubeGeometry(curve,132,r,7,true),c)
 }
 for(let v of contour(.055,.184)){
 if(Math.abs(v.x)>2.45||Math.abs(v.y)>1.167)ball(frame,.019,.019,.015,paleGold,v.x,v.y,v.z,8)
 }
 for(let side of [-1,1]){
  for(let i=0;i<4;i++){
   const h=1.07+i*.43;
   box(p,.607,.385,.106,trim,side*2.864,h,-3.872,.035);
   box(p,.528,.308,.092,walnut,side*2.864,h,-3.843,.032);
   box(p,.273,.027,.09,brass,side*2.864,h+.02,-3.794,.009)
  }
  box(p,.256,.85,.143,dark,2.869*side,2.963,-3.825,.046);
  box(p,.083,.665,.125,light,2.869*side,2.963,-3.78,.022);
  glow(p,2.864*side,2.96,-3.623,.38,0xffbc58,.54,.99)
 }
 // Window console and nav panel.
 box(p,5.98,.837,.68,trim,0,.383,-3.713,.075);
 box(p,5.93,.111,.806,wood,0,.869,-3.641,.039);
 box(p,5.86,.017,.798,paleGold,0,.834,-3.604,.009);
 for(let i=-4;i<=4;i++){
  const x=i*.627;box(p,.591,.584,.177,walnut,x,.43,-3.338,.036);
  box(p,.38,.347,.084,trim,x,.385,-3.258,.025);
  for(let j=0;j<4;j++)box(p,.32,.018,.071,brass,x,.321+j*.052,-3.243,.008)
 }
 const panel=group(p,.929,.906,-3.535);panel.rotation.x=-.54;
 box(panel,1.69,.294,.112,trim,0,.08,0,.026);box(panel,1.638,.245,.069,dark,0,.084,.064,.019);
 for(let i=-2;i<=2;i++){
  if(i!==0){box(panel,.272,.175,.036,solid(0x102535),i*.306,.093,.093,.015);
   for(let j=0;j<8;j++){let h=rand(.023,.125);box(panel,.021,h,.016,solid(pick([0x648da6,0xdca16a,0x59bac1])),i*.306-.101+.029*j,.039+h/2,.112)}}
 }
 label(panel,'12   ·   25',.309,.128,0,.082,.112,'#ffce76','',undefined,true);
 for(let i=0;i<16;i++)box(panel,.038,.026,.032,solid(pick([0xff7237,0xffcc62,0x5adedf,0x96e879])),i*.078-.6,-.024,.112,.007);
 garland(p,[[-2.72,3.23,-3.643],[-2.03,3.032,-3.64],[-1.32,3.231,-3.64],[-.46,3.073,-3.643],[.15,3.22,-3.64],[1.31,3.074,-3.64],[2.38,3.27,-3.64]],.088,37);
 for(let i=0;i<6;i++){
 let g=group(p,-1.76+i*.533,.955,-3.521);
 if(i>=2)continue;
 if(i%2===0){cyl(g,.128,.074,.18,mat(0x884329),0,.068,0,16);
  for(let j=0;j<18;j++){let a=j*2.4;ball(g,.043,.131,.043,mat(pick([0x45693b,0x194632,0x466231])),Math.sin(a)*.096,.19+rand(0,.1),Math.cos(a)*.096,10).rotation.set(Math.cos(a)*.97,0,-Math.sin(a)*.97)}
 }else{cyl(g,.103,.114,.183,brass,0,.08);cyl(g,.074,.074,.175,ivory,0,.14);ball(g,.019,.04,.019,lamp,0,.26);glow(g,0,.261,.004,.32,0xffa330,.75)}
 }
 ctx.bind([hitBox(ctx.cabin,4.61,1.942,.086,0,2.12,-3.978)],'点窗 · 召唤驯鹿雪橇',()=>ctx.callSanta(),11);
 ctx.obstacles.push(bounds(-3.2,3.2,-4.08,-3.205,1.04));
}
function tableLamp(p,x,y,z,s=1){
 const g=group(p,x,y,z);g.scale.setScalar(s);
 cyl(g,.149,.177,.05,brass,0,.029);cyl(g,.13,.14,.025,gold,0,.064);cyl(g,.022,.031,.421,brass,0,.28);
 ball(g,.089,.138,.089,mat(0x2f513e,.27,.32),0,.226,0);
 const shadeM=solid(0xffc575,2.07,{side:T.DoubleSide});
 cyl(g,.161,.264,.339,shadeM,0,.612,0,48,true);
 for(let [h,r] of [[.443,.265],[.783,.165]])ring(g,r,.011,paleGold,0,h,0).rotation.x=PI/2;
 for(let i=0;i<42;i++){let a=i*TAU/42;rod(g,V(.162*Math.sin(a),.78,.162*Math.cos(a)),V(.265*Math.sin(a),.446,.265*Math.cos(a)),.003,solid(0xd99654),4)}
 glow(g,0,.56,.04,1.65,0xffad42,.4);glow(g,0,.501,.084,.89,0xffbf66,.29);
 return g
}
function book(p,x,y,z,w,h,d,c){
 const g=group(p,x,y,z);box(g,w*.94,h*.83,d*.97,cream,0,0,0,.008);
 for(let i of [-1,1])box(g,w,.013,d,c,0,i*h/2,0,.005);
 box(g,w,h,.026,c,0,0,d*.494,.009);
 for(let s of [-1,1])box(g,.012,h*.72,.008,paleGold,s*w*.334,0,d*.532);return g
}
function desk(ctx,p,m){
 const {wood,walnut,trim}=m;
 const table=group(p,2.69,0,-.157);table.rotation.y=-PI/2;
 box(table,2.316,.125,1.024,wood,0,.959,0,.045);
 box(table,2.271,.044,1.011,brass,0,.896,0,.016);
 box(table,2.228,.856,.921,trim,0,.437,0,.03);
 const drawers=[];
 for(const s of [-1,1]){
 box(table,.082,.894,1,walnut,s*1.119,.465,0,.024);
 for(let i=0;i<3;i++){
 const y=.204+i*.277,zc=-.157+s*.54;
 const drawer=group(ctx.cabin,2.69,0,zc);drawer.rotation.y=-PI/2;
 const slide=group(drawer,0,y,0);
 box(slide,1.062,.252,.091,wood,0,0,.47,.02);
 box(slide,.96,.19,.025,walnut,0,0,.523,.013);
 path(slide,[[-.169,0,.508],[-.154,0,.582],[0,0,.59],[.154,0,.582],[.169,0,.508]],.017,paleGold,26);
 for(let k of [-1,1]){ball(slide,.027,.027,.031,brass,k*.164,0,.536);box(slide,.052,.211,.69,wood,k*.483,-.01,.075,.012)}
 box(slide,1.034,.025,.75,walnut,0,-.11,.089,.008);
 const letter=group(slide,0,-.082,.122);letter.rotation.y=-.18;
 if(i===2){
 box(letter,.491,.023,.271,cream,0,0,0,.007);
 for(let s of [-1,1])rod(letter,V(.231*s,.016,-.13),V(0,.016,.037),.0039,brass,6);
 cyl(letter,.041,.044,.018,berry,0,.019,.036);star(letter,0,.03,.036,.023,gold,5,.49,.003).rotation.x=-PI/2;
 cane(slide,-.32,-.06,.112,1).rotation.set(PI/2,.1,-.3);
 }else if(i===1){
  for(let a=0;a<6;a++)bauble(letter,.061,pick(ornamentPalette),Math.sin(a*2.4)*.31,.073,.136*Math.cos(a*2.4),false);
  star(letter,0,.051,0,.112,gold,5,.46,.055).rotation.x=-PI/2
 }else{
  book(slide,-.153,-.057,.081,.45,.048,.233,velvet).rotation.y=.08;
  book(slide,-.151,.014,.091,.431,.058,.223,mat(0x225951)).rotation.y=-.083;
  bell(slide,.244,-.017,.136,.8)
 }
 batch(slide);
 const state={open:false,drag:false,s,i,slide};drawers.push(state);let amount=0;
 const other=()=>{for(let d of drawers)if(d!==state&&d.s===s)d.open=false};
 function toggle(){ctx.refreshLighting?.();ctx.sound('drawer');if(state.open){
 other();if(i===2)ctx.toast('抽屉里有一封信，点它读一读');else if(i===1)ctx.sound('chime',1);else ctx.sound('bells')}}
 const handle=hitBox(slide,1.059,.246,.139,0,0,.56);
 ctx.bind([handle],()=>state.open?'推回抽屉':'拉开抽屉',()=>{state.open=!state.open;toggle()},7.7,{
 start:()=>{amount=slide.position.z;state.drag=true;other()},
 move:(x,y,dx,dy)=>{slide.position.z=clamp(amount+(-dx+dy*.74)*.0045,0,.636)},
 end:()=>{state.drag=false;state.open=slide.position.z>.25;toggle()}});
 const inside=hitBox(slide,.79,.104,.366,0,-.042,.097);
 ctx.bind([inside],i===2?'读信':i===1?'点亮星星':'轻摇铃铛',()=>{
 if(i===2)ctx.readLetter(true);else{ctx.sound('bells');ctx.burst(inside.getWorldPosition(V()),0xffbc43,46,.72)}
 },6.7,null,()=>state.open&&slide.position.z>.47);
 }
 const zc=-.157+s*.54,collider=bounds(2.069,3.205,zc-.527,zc+.527,.89);
 ctx.obstacles.push(collider);const column=drawers.filter(d=>d.s===s);
 ctx.steps.push(dt=>{
  let extension=0;for(const d of column){if(!d.drag)d.slide.position.z=lerp(d.slide.position.z,d.open?.636:0,decay(9.8,dt));extension=Math.max(extension,d.slide.position.z)}
  collider.x0=2.069-extension
 })
 }
 ctx.resets.push(()=>{for(const d of drawers){d.drag=d.open=false;d.slide.position.z=0}});
 ctx.tourDrawer=on=>{const d=drawers.find(v=>v.s===-1&&v.i===2);d.open=on;ctx.sound('drawer')};
 if(__CHECK__)ctx.drawers=drawers;
 woodenToys(ctx);
 const base=group(table,.34,0,-.612);base.scale.setScalar(.79);base.position.y=.212;
 const cup=group(base,-.224,1.024,.38);cup.rotation.y=-.36;
 cyl(cup,.118,.097,.204,mat(0x284b3c,.29),0,.11);ring(cup,.118,.009,paleGold,0,.212).rotation.x=PI/2;
 cyl(cup,.108,.102,.012,mat(0x422212,.23),0,.209);
 path(cup,[[.09,.186,0],[.19,.171,0],[.205,.093,0],[.16,.05,0],[.089,.048,0]],.018,mat(0x284b3c,.29));
 cyl(base,.199,.178,.025,ivory,.2,1.042,.362);ring(base,.175,.005,gold,.2,1.057,.362).rotation.x=PI/2;
 for(let i=0;i<4;i++){const x=.20+Math.cos(i*2.2)*.074,z=.363+.065*Math.sin(i*2.2);cyl(base,.081,.084,.032,mat(0xc48740),x,1.07+i*.023,z,12);for(let j=0;j<5;j++)ball(base,.009,.005,.01,mat(0x522819),x+rand(-.049,.053),1.088+i*.023,z+rand(-.049,.049),7)}
 label(table,'NORTH  •  01',.44,.102,.016,.962,.52,'#f9ce88');
 point(ctx.cabin,0xffd19b,2.17,2.694,2.02,2.045,-.083);
 lightPool(table,.43,.19,1.78,.82,0xffbb56,.32,1.025);shade(p,2.46,-.17,1.993,3.079,.88);
 // Brass-rimmed chronometer, wooden shelves, books.
 tableLamp(table,-.87,1.021,-.335,.734);
 const wall=group(p,3.0,0,-.16);wall.rotation.y=-PI/2;
 const clock=group(wall,-.741,2.207,.027);cyl(clock,.298,.307,.075,brass).rotation.x=PI/2;
 cyl(clock,.265,.27,.035,mat(0x162c2b),0,0,.048).rotation.x=PI/2;ring(clock,.257,.009,paleGold,0,0,.069);
 for(let i=0;i<12;i++){let a=TAU*i/12;box(clock,.009,.034,.01,paleGold,Math.sin(a)*.222,Math.cos(a)*.222,.072).rotation.z=-a}
 for(let [a,len] of [[-.98,.134],[.97,.211]])rod(clock,V(0,0,.081),V(Math.sin(a)*len,Math.cos(a)*len,.081),.01,paleGold);
 ball(clock,.018,.018,.014,gold,0,0,.095);
 box(wall,1.216,.069,.335,walnut,.342,2.014,.108,.017);
 for(let i=0;i<8;i++){
  const h=rand(.225,.382);const g=book(wall,.21+.089*i,2.057+h/2,.106,h,.068,.196,pick([velvet,mat(0x174b43),mat(0x1e3549),brass]));g.rotation.z=PI/2
 }
 box(wall,1.064,.018,.048,lamp,.362,1.966,.207,.006);
 ctx.obstacles.push(bounds(2.081,3.205,-1.33,1.029,1.021));

}
function readingCorner(ctx,p,m){
 const {wood,walnut,trim}=m;
 const g=group(p,-2.14,0,2.59);g.rotation.y=2.239;
 const leather=mat(0x733224,.54,.02),welt=mat(0xcd8952,.49);
 for(let i of [-1,1])for(let j of [-1,1]){cyl(g,.062,.048,.332,brass,.46*i,.153,.395*j,12);ball(g,.067,.024,.06,gold,.46*i,.034,.395*j)}
 box(g,1.29,.341,1.013,leather,0,.393,0,.142,3);
 box(g,1.181,.949,.287,leather,0,.893,-.483,.131,3).rotation.x=-.14;
 box(g,.99,.22,.85,mat(0x995440,.59),0,.626,.015,.107,3);
 for(let s of [-1,1]){
  box(g,.197,.431,1.04,leather,.569*s,.62,-.03,.088,3);
  box(g,.231,.117,1.046,brass,.573*s,.813,-.035,.056,2)
 }
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)ball(g,.024,.024,.016,welt,-.42+i*.211,1.01+j*.162,-.344-j*.022,10);
 const pillow=box(g,.55,.463,.24,knit('#185347'),.19,.967,-.134,.098,3);pillow.rotation.set(-.31,-.19,.148);
 const carpet=mat(0xffe4bc,.85,0,{map:repeat(tartan('#64322a','#381b21','#9e3827','#d0a569',2),2,3)});planeFloor(p,2.05,2.42,carpet,-2.017,.016,2.624);
 for(let side of [-1,1]){box(p,.044,.012,2.39,cream,-2.019+side*.984,.021,2.624);box(p,1.96,.012,.044,cream,-2.019,.021,2.624+side*1.175)}
 shade(p,-2.1,2.613,1.92,1.62,.8,.044);
 // A turntable doubles as the music switch.
 const table=group(p,-2.71,0,1.137);
 box(table,.82,.72,.773,walnut,0,.398,0,.047);box(table,.87,.069,.82,wood,0,.762,0,.028);
 box(table,.766,.125,.63,trim,.012,.86,0,.025);cyl(table,.249,.253,.049,steel,0,.943,0,44);
 const disc=group(ctx.cabin,-2.71,.976,1.137);
 cyl(disc,.239,.239,.013,dark,0,0,0,50);
 for(let i=0;i<5;i++)ring(disc,.104+.0242*i,.0021,mat(0x35333a,.22,.47),0,.007,0).rotation.x=PI/2;
 cyl(disc,.092,.092,.014,velvet,0,.009);star(disc,0,.019,.007,.052,gold,5,.47,.002).rotation.x=-PI/2;
 cyl(table,.042,.042,.163,brass,.279,.956,-.213);
 path(table,[[.279,1.026,-.213],[.247,1.026,-.038],[.157,1.026,.092]],.013,gold);
 box(table,.053,.042,.049,cream,.157,1.006,.092,.009);
 box(table,.074,.017,.093,lamp,.283,.934,.196,.009);
 ctx.bind([hitBox(disc,.842,.39,.79)],'唱片机 · 播放或暂停',()=>ctx.music(),7);
 ctx.steps.push((dt)=>{if(ctx.audioActive())disc.rotation.y-=dt*3.49});
 ctx.obstacles.push(bounds(-3.23,-2.273,.726,1.526,1.009),bounds(-2.839,-1.489,1.926,3.249,1.322));
 hearth(ctx,p,m);
}
export function makeCabin(ctx){
 const wood=mat(0xc89f7b,.54,.06,{map:imgs['wood_table_001-Diffuse'],normalMap:imgs['wood_table_001-nor_gl'],normalScale:new T.Vector2(.63,.63)}),
 walnut=mat(0xc6865e,.53,.09,{map:repeat(imgs['dark_wood-Diffuse'],1.2,.87)}),
 plank=mat(0x996549,.45,.06,{map:imgs['wood_table_001-Diffuse']}),
 trim=mat(0x32282b,.44,.44),light=solid(0xffcf85,3.13),m={wood,walnut,plank,trim,light};
 const rigid=group(ctx.cabin);
 floorAndWalls(ctx,rigid,m);observatory(ctx,rigid,m);desk(ctx,rigid,m);readingCorner(ctx,rigid,m);
 bed(ctx,rigid,m);
 mantel(ctx,rigid,m);
 tableLamp(rigid,-2.618,1.07,-2.557,.934);
 point(ctx.cabin,0xffba69,2.51,3.3,-2.373,1.69,-2.261);
 point(ctx.cabin,0xffba6d,2.22,3.33,-2.29,2.096,1.6);
 batch(rigid);
 tree(ctx);sleigh(ctx);sleepyCat(ctx);
 const amb=new T.HemisphereLight(0xffdfc2,0xac7774,.37);ctx.cabin.add(amb);
 point(ctx.cabin,0x90caff,3.35,4.3,.046,2.36,-3.26);

 const key=new T.SpotLight(0xffdfc4,13.74,8,1.17,.83,2);key.position.set(-.634,3.412,.563);key.target.position.set(-.077,.1,-.697);
 key.castShadow=true;key.shadow.mapSize.set(ctx.mobile?512:1024,ctx.mobile?512:1024);key.shadow.normalBias=.011;key.shadow.bias=-.00027;key.shadow.camera.near=.16;key.shadow.camera.far=8;key.shadow.radius=2;
 ctx.cabin.add(key,key.target);ctx.key=key;
}
