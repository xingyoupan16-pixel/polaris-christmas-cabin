import {T,PI,TAU,V,C,M,clamp,lerp,ease,decay,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,planeFloor,point,tex,imgs,repeat,label,glow,star,surface,batch,gold,paleGold,brass,dark,steel,red,cream,lamp,shade,hitBox,lightMap,lightPool,bounds} from './kit.js';

import {knit,wool,twill,tartan} from './decor.js';
const duvetMaterial=()=>{
 const map=tex(1024,1280,(c,w,h)=>{
   c.fillStyle='#ffefd5';c.fillRect(0,0,w,h);
   for(let i=0;i<28000;i++){c.fillStyle=pick(['#dbc2a018','#5231180a','#ffffff31']);c.fillRect(rand(0,w),rand(0,h),rand(.8,3.5),1)}
   const line=(x,y,x2,y2,alpha=1)=>{
    c.save();c.lineWidth=1.34;c.strokeStyle='rgba(161,95,62,'+alpha+')';c.setLineDash([3,3]);
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();c.restore()
   };
   for(let i=1;i<=5;i++){let x=w*i/6;line(x,0,x,h,.35);line(x+3,0,x+3,h,.18)}
   for(let i=1;i<=7;i++){let y=h*i/8;line(0,y,w,y,.39);line(0,y+3,w,y+3,.17)}
   for(let i=0;i<2;i++){
    c.save();if(i){c.translate(0,h);c.scale(1,-1)}
    for(const [y,size,color] of [[1,6,'#761e24'],[10,3,'#b49262'],[28,3,'#a1302d'],[42,4,'#b18455'],[53,7,'#701c23'],[61,86,'#99222b'],[148,7,'#701c23'],[161,4,'#b18455'],[174,3,'#a1302d']]){
     c.fillStyle=color;c.fillRect(0,y,w,size)
    }
    c.fillStyle='#f6dac3';
    for(let k=0;k<16;k++){
     c.save();c.translate(32+k*64,104);
     if(k%2){
      c.rotate(PI/4);c.fillRect(-10,-10,20,20);c.fillStyle='#a5252c';c.fillRect(-5,-5,10,10);
     }else for(let j=0;j<8;j++){
      c.rotate(PI/4);c.fillRect(-1.75,0,3.5,30);c.save();c.translate(0,16);c.rotate(.785398);c.fillRect(-1.5,-1.5,11,3);c.rotate(-PI/2);c.fillRect(-10,-1.5,11,3);c.restore()
     }
     c.restore()
    }
    for(let j=0;j<128;j++){c.fillRect(j*8,65,5,3);c.fillRect(j*8,140,5,3);c.fillRect(3+j*8,75,3,3);c.fillRect(3+j*8,131,3,3)}
    c.restore()
   }
   for(const a of [5,13,25,999,1011,1019]){c.fillStyle=a===13||a===1011?'#96292d':'#be874d';c.fillRect(a,0,3,h)}
   line(20,0,20,h,.65);line(w-20,0,w-20,h,.65)
 });
 const b=repeat(twill(),12,14);
 return mat(0xfffbf6,.97,0,{vertexColors:true,map,bumpMap:b,bumpScale:.0056,side:T.DoubleSide})
};
// Shape the resting loft once. The roll follows a moving fold line. The hem and the
// underside share the same moving rim so it still has thickness at grazing angles.
function duvet(ctx,root){
 const U=ctx.mobile?60:84,VN=ctx.mobile?72:96,row=U+1,n=row*(VN+1);
 const p=[],uv=[],idx=[],tint=[],samples=[],F=3.035;
 const tri=(a,b,c,d)=>idx.push(a,c,b,b,c,d);
 for(let j=0;j<=VN;j++)for(let i=0;i<=U;i++){
  let u=i/U,v=j/VN,k=j*row+i;
  const x=(u-.5)*2.525,d=F*v;
  const ux=u+.004*Math.sin(v*22+x)*Math.sin(u*PI),vz=v+.005*Math.cos(x*9+d)*Math.sin(v*PI);
  const q=Math.abs(Math.sin(PI*6*ux)),r=Math.abs(Math.sin(PI*8*vz));
  const tuft=Math.pow(q*r,.54);
  const loft=.041+.035*tuft-.011*(1-q)*(1-r);
  const wave=.013*Math.sin(x*8.6+d*4.7)+.018*Math.cos(x*4.54+Math.sin(d*5.66))+.008*Math.cos(x*10-d*8)+.007*Math.sin(27*x+Math.sin(5*d)*2.9)*Math.sin(d*3.9)+.0055*Math.cos(29*d+5.98*x);
  const pleat=.023*Math.sin(15*d+x+.71*Math.sin(d*6))+.015*Math.sin(29*d-x*3)+.014*Math.sin(23*x+d*3);
  const edge=Math.max(0,Math.abs(x)-.797);
  const fx=clamp(x,-.797,.797)+Math.sign(x)*(.174*Math.sin(Math.min(PI/2,edge/.174))+.075*edge+pleat*ease(edge/.312));
  const side=edge<.273?.174*(1-Math.cos(edge/.174)):.174+(edge-.273);
  const first=.073*Math.exp(-Math.pow((d-.216+.03*Math.sin(x*5))/.172,2));
  const shade=clamp(.813+.175*tuft+.05*wave-(1-r)*(1-q)*.095-.13*side,.53,1);
  const lat=(x+.9)*2.4,wiggle=.037*Math.sin(x*8.96+1.15)+.016*Math.sin(x*16.085);
  samples.push({x,d,fx,side,edge,lat,wiggle,pleat,loft,wave,first,u,v});
  tint.push(shade,shade*.992,shade*.982);
  uv.push(ux,1-vz);p.push(fx,.892,-2.07+d);
  if(j<VN&&i<U)tri(k,k+1,k+row,k+row+1)
 }
 // Back-face surface and a contrasting piped seam around all four sides.
 const topLength=idx.length;
 for(let k=0;k<n;k++){uv.push(uv[k*2],uv[k*2+1]);tint.push(.79,.746,.699);p.push(0,0,0)}
 for(let i=0;i<topLength;i+=3)idx.push(idx[i]+n,idx[i+2]+n,idx[i+1]+n);
 const rim=[];
 for(let a=0;a<U;a++)rim.push(a);
 for(let j=0;j<VN;j++)rim.push(j*row+U);
 for(let a=U;a>0;a--)rim.push(VN*row+a);
 for(let j=VN;j>0;j--)rim.push(j*row);
 const links=[];
 for(let j=0;j<=rim.length;j++){
  const q=rim[j%rim.length];for(let i=0;i<3;i++){
    const k=p.length/3;links.push({k,q,i});p.push(0,0,0);tint.push(1,.94,.86);uv.push(j/rim.length,i===1?.9965:.986);if(i<2&&j<rim.length)tri(k,k+1,k+3,k+4)
  }
 }
 const meshGeo=new T.BufferGeometry();meshGeo.setIndex(idx);
 const pos=new T.Float32BufferAttribute(p,3);pos.setUsage(T.DynamicDrawUsage);meshGeo.setAttribute('position',pos);
 meshGeo.setAttribute('color',new T.Float32BufferAttribute(tint,3));meshGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const cloth=mesh(root,meshGeo,duvetMaterial());
 let fold=0,goal=0,speed=0,skew=0,grip=.68,holding=false,firstX,firstY,was,initial,extra=0,dragged=0,ready=false,last=-1;
 function redraw(){
  const l=fold,aSoft=ease(l/.255),arch=.123+.013*Math.sin(l*PI);
  const theta=aSoft*PI*.977,arcLength=theta*arch;
  for(let i=0;i<n;i++){
   const {x,d,fx,side,edge,lat,wiggle,pleat,loft,wave,first,u,v}=samples[i];
   const fromGrab=u-grip;
   const delta=.14*Math.sin(lat+.4)*l*clamp(l*3,0,1)+skew*fromGrab+(holding?.16:0)*Math.abs(fromGrab);
   const start=3.068-1.692*l+delta;
   const after=Math.max(0,d-start),a=Math.min(theta,after/arch);
   const back=Math.max(0,after-arcLength);
   const foot=d-after+Math.sin(a)*arch+back*Math.cos(theta);
   const over=Math.max(0,foot+.024*wiggle-2.382);
   const drop=over<.254?.162*(1-Math.cos(over/.162)):.162+over-.254;
   const sag=Math.hypot(side,drop)*.905;
   const a0=Math.cos(a),a1=Math.sin(a);
   const layer=ease(after/.49),tip=ease((d-2.17)/.59);
   const crease=.021*Math.sin(17*back+x*2)*layer+.021*pleat;
   const gripW=Math.exp(-5.3*fromGrab*fromGrab)*tip;
   const billow=(.214*Math.max(0,1-Math.abs(l-.415)*2.08)+extra)*gripW;
   const X=fx+layer*(.017*Math.sin(x*5+d*3.4)+.023*pleat)+.037*skew*tip;
   const z=-2.068+Math.min(foot,2.382)+.162*Math.sin(Math.min(PI/2,over/.162))+over*.062+wiggle*(.21+.76*tip)+pleat*ease(over/.3);
   const base=.83+wave+first+arch*(1-a0)+back*Math.sin(theta)-sag+crease+billow+pleat*ease(edge/.23);
   const thick=loft*(1-.63*ease(sag/.32));
   const nx=Math.sign(x)*Math.sin(Math.min(1.57,edge/.174)),ny=Math.cos(Math.min(1.57,Math.hypot(over,edge)/.162));
   const nz=a1+Math.sin(Math.min(1.57,over/.162));
   const dy=thick*a0*ny;
   pos.setXYZ(i,X+nx*thick,Math.max(.212,base+dy),z+nz*thick);
   pos.setXYZ(i+n,X-nx*thick*.63,Math.max(.212,base-dy*.63),z-nz*thick*.63)
  }
  for(let {k,q,i} of links){
   const a=i*.5,fluff=i===1?.016:0;
   pos.setXYZ(k,lerp(pos.getX(q),pos.getX(q+n),a)+(samples[q].u-.5)*fluff*2,lerp(pos.getY(q),pos.getY(q+n),a)+fluff*(samples[q].v>.5?-.64:.46),lerp(pos.getZ(q),pos.getZ(q+n),a)+fluff*(samples[q].v-.5)*2)
  }
  pos.needsUpdate=true;meshGeo.computeVertexNormals();meshGeo.computeBoundingSphere()
 }
 redraw();
 function change(open,quiet=false){
  holding=false;goal=open?1:0;extra=0;
  if(!quiet)ctx.sound('cloth');
  ctx.refreshLighting?.(1.66);if(open&&!ctx.touring()&&!quiet){ctx.focusSpot?.('bed');ctx.toast('枕边藏着一张照片，轻点放大',2550)}
 }
 function start(x,y,h){holding=true;was=goal;initial=fold;grip=h.uv?.x??.6;firstX=x;firstY=y;ctx.sound('cloth');dragged=0;ctx.refreshLighting?.(3)}
 function move(x,y){
  const a=(x-firstX)/Math.min(ctx.rect.width,660),b=(firstY-y)/Math.min(ctx.rect.height,720);
  dragged=Math.hypot(a,b);skew=clamp(a,-.29,.29);goal=clamp(initial+(was?-1:1)*dragged*3.4,0,1);extra=Math.min(.201,dragged*.92)
 }
 function end(){if(!holding)return;holding=false;change(dragged>.063?!was:!!was,true)}
 ctx.setDuvet=change;
 ctx.tourCloth=()=>change(true,true);
 ctx.bind([cloth],()=>goal>.5?'把被子盖好':'掀开被子',()=>change(goal<=.5),7.5,{start,move,end});
 ctx.steps.push((dt,t)=>{
  if(!holding&&fold===goal&&skew===0&&extra===0)return;
  const n=Math.max(1,Math.ceil(dt/.013));
  if(!holding){skew*=Math.exp(-dt*6);if(Math.abs(skew)<.001)skew=0}
  for(let i=0;i<n;i++){
   const h=dt/n;
   speed+=((goal-fold)*(holding?167:91)-speed*(holding?21:15.5))*h;fold=clamp(fold+speed*h,0,1.009);
  }
  if(!holding&&Math.abs(fold-goal)<.0018&&Math.abs(speed)<.022){fold=goal;speed=0}
  redraw()
 });
 ctx.resets.push(()=>{holding=false;goal=fold=speed=skew=extra=0;redraw()});
 if(__CHECK__)ctx.duvet={cloth,fold:()=>fold};
 return ()=>fold
}
function memory(ctx,root,getOpenness){
 const card=group(root,.417,.771,-.196);
 card.rotation.y=.618;const paper=mat(0xfff4d6,.79);
 box(card,.562,.013,.592,paper,0,0,0,.006);
 const cover=planeFloor(card,.508,.447,solid(0xffffff,1.05,{map:imgs.memory}),0,.008,-.037);
 cover.material.map.wrapS=cover.material.map.wrapT=T.ClampToEdgeWrapping;
 const tex=cover.material.map,ratio=(tex.image.width/tex.image.height)/(.508/.447);
 tex.repeat.set(Math.min(1,1/ratio),Math.min(1,ratio));tex.offset.set((1-tex.repeat.x)/2,(1-tex.repeat.y)/2);
 const marker=label(card,'NORTH   •   12.25',.386,.054,0,.0088,.241,'#754937','',undefined,true);marker.rotation.x=-PI/2;
 const guide=glow(card,.249,.038,.208,.195,0xffce6e,.8);
 shade(root,.417,-.19,.81,.72,.65,.757);
 const hit=hitBox(card,.77,.195,.721,0,.063,0);
 // Reuse the already decoded texture. Opening the print doesn't need a second request.
 const slot=document.getElementById('memoImage');
 tex.image.alt=slot.alt;tex.image.id=slot.id;tex.image.draggable=false;
 slot.replaceWith(tex.image);
 const see=()=>{ctx.sound('letter');ctx.show('memory')};
 ctx.bind([hit],'打开合照',see,8.2,null,()=>getOpenness()>.752);
 ctx.steps.push((dt,t)=>{
   let f=ease((getOpenness()-.58)/.4);
   card.position.y=.77+.066*f;card.rotation.x=.229*f;guide.visible=f>.8;
   guide.scale.setScalar(.146+.063*Math.sin(t*3.42))
 });
 if(__CHECK__)ctx.memory={card,hit}
}
export function bed(ctx,rigid,m){
 const x0=-2.067;const g=group(rigid,x0,0,0);const {wood,walnut}=m;
 box(g,1.916,.428,3.409,wood,0,.32,-1.257,.091,2);
 box(g,1.835,.264,3.239,walnut,0,.148,-1.257,.047);
 box(g,1.939,.043,3.408,brass,0,.438,-1.257,.017);
 box(g,1.832,.307,3.286,mat(0xe8deca,.85,0,{map:repeat(tartan("#fff9ea","#e2d9bd","#f1ebda","#cab79f",0),3.5,5)}),0,.598,-1.235,.137,3);
 shade(g,0,-1.184,2.887,4.46,.89);
 for(let j=0;j<5;j++){
  box(g,.388,.492,.197,mat(0x775339,.741),-.785+j*.39,.992,-2.966,.076,2)
 }
 box(g,2.049,.107,.238,wood,0,1.255,-2.966,.025);
 box(g,.543,.267,.484,wood,-.647,.922,-2.54,.04);
 const linen=wool(0xfff0d6),wheat=wool(0xf0d09c);
 for(let j=0;j<2;j++){
  const pillow=group(g,.186+j*.479-.477,.926,-2.557+j*.077);pillow.rotation.set(.322,(j-.5)*.22,.038);
  const c=box(pillow,.888,.35,.589,j?wheat:linen,0,0,0,.168,4);
  const geom=c.geometry.clone(),pos=geom.attributes.position;
  for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);pos.setY(i,y*(1+.21*Math.cos(x*3.6)*Math.cos(z*4.7)+.025*Math.cos(52*x+z*12)))}
  geom.computeVertexNormals();c.geometry=geom;
  const trim=[];for(let k=0;k<36;k++){const a=k*TAU/36;trim.push([Math.sign(Math.cos(a))*.448*Math.pow(Math.abs(Math.cos(a)),.48),.02,Math.sign(Math.sin(a))*.301*Math.pow(Math.abs(Math.sin(a)),.48)])}
  path(pillow,trim,.009,cream,52,6,true)
 }
 const round=group(g,.394,1.069,-2.271);round.rotation.set(-.209,.13,.14);
 box(round,.53,.473,.235,knit(),0,0,0,.117,3);
 const quiltRoot=group(ctx.cabin,x0,0,0);
 const getOpen=duvet(ctx,quiltRoot);
 memory(ctx,quiltRoot,getOpen);
 ctx.obstacles.push(bounds(-3.115,-1.067,-3.126,.59,.973));
}
