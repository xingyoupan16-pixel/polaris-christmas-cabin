import {T,PI,TAU,V,C,M,clamp,lerp,ease,decay,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,point,tex,glow,star,batch,gold,paleGold,brass,dark,steel,red,cream,lamp,shade,hitBox,worldPos} from './kit.js';
import {bauble,bell,ornamentPalette} from './decor.js';
const tmp=V(),screen=V(),up=V(0,1,0);
export function physics(ctx){
 const bodies=[],jade=[],bells=[],dragPlane=new T.Plane(),contact=V();
 let held=null,lost=false;
 const randVelocity=(amp=1)=>V(rand(-.51,.51),rand(.49,1.22),rand(-.51,.51)).multiplyScalar(amp);
 function allocate(type,root,r,height,bottom,x=0,z=0){
  const shadow=shade(ctx.cabin,x,z,r*3.36,r*2.79,.84,.023);
  const body={type,root,shadow,x,z,r,height,bottom,active:false,p:V(),vel:V(),angular:V(),rest:0,age:0,seed:rand(0,40),squish:0,vanish:0};
  bodies.push(body);root.visible=shadow.visible=false;
  body.hide=()=>{body.active=false;shadow.visible=root.visible=false;if(held===body)held=null};
  body.wake=(pos,vel)=>{
   body.active=root.visible=shadow.visible=true;body.p.copy(pos);body.vel.copy(vel);body.angular.set(rand(-2.1,2.1),rand(-2.9,2.9),rand(-2.1,2.1));body.rest=body.age=body.squish=0;body.vanish=0;
   root.position.copy(pos);root.rotation.set(0,body.a||0,0);root.scale.setScalar(body.scale||1);
  };
  return body
 }
 ctx.isZeroG=()=>lost;
 ctx.toggleGravity=(silent=false)=>{
  lost=!lost;ctx.reflectGravity(lost);
  for(const b of bodies)if(b.active&&b!==held){
   b.vel.add(randVelocity(lost&&(b.type==='toy'||b.type==='gift')?.537:.48));b.vel.y=lost?rand(.43,.962):Math.min(b.vel.y,.09);
   b.angular.set(rand(-.61,.61),rand(-.241,.241),rand(-.5,.5));
  }
  if(!silent){ctx.toast(lost?'失重已开启　·　拖动玩偶试试':'重力恢复');ctx.sound('float')}
 };
 ctx.toy=(root,scale,x,z,a,name)=>{
  const b=allocate('toy',root,scale*.28,scale*1.19,.018,x,z);
  b.scale=scale;b.name=name;b.a=a;
  b.activate=pos=>{b.wake(pos||V(b.x,.021,b.z),lost?randVelocity(.36):V(0,0,0));b.angular.set(0,0,0)};
  return b
 };
 ctx.packageBody=(root,o)=>{
  const b=allocate('gift',root,o.s*.521,o.h+o.s*.247,.003,o.x,o.z);b.a=o.a;
  b.home=()=>{b.wake(V(b.x,.003,b.z),V());b.angular.setScalar(0);b.rest=.003};
  b.home();return b
 };
 ctx.bounce=b=>{if(!b.active)return;b.vel.y=lost?rand(-.27,.54):2.534;b.squish=1;b.angular.y=lost?rand(-1.66,1.89):8.4;ctx.hearts(b.p.clone().add(V(0,b.height*.8,0)),4);ctx.sound('pop')};
 ctx.dragToy=b=>({
  start:(x,y,hit)=>{held=b;dragPlane.setFromNormalAndCoplanarPoint(ctx.camera.getWorldDirection(V()),hit.point);contact.copy(b.p).sub(hit.point);b.vel.set(0,0,0);b.angular.set(0,0,0)},
  move:(x,y,dx,dy,ray)=>{
    if(held!==b||!ray.intersectPlane(dragPlane,screen))return;
    screen.add(contact);screen.y=clamp(screen.y,b.bottom,3.274-b.height);
    b.vel.copy(screen).sub(b.p).multiplyScalar(11).clampLength(0,3.49);b.p.lerp(screen,.87);contain(b);
  },
  end:()=>{if(held===b){held=null;b.vel.multiplyScalar(.64);b.angular.set(0,rand(-2,2),0)}}
 });
 for(let i=0;i<18;i++){
  const r=rand(.065,.112),c=ornamentPalette[i%ornamentPalette.length];
  const obj=bauble(ctx.cabin,r,c,0,0,0,false);
  if(i%3===0)ring(obj,r*1.012,.003,gold,0,0,0,22,5).rotation.x=PI/2;
  const b=allocate('ball',obj,r,r*.995,r+.012);
  const target=hitBox(obj,r*2.65,r*2.65,r*2.65);
  ctx.bind([target],'点亮爱心',()=>{if(!b.active)return;ctx.hearts(b.p,5);ctx.burst(b.p,0xffc994,15);ctx.sound('pop');b.hide()},7.2,ctx.dragToy(b),()=>b.active);
  jade.push(b)
 }
 for(let i=0;i<12;i++){
  const root=bell(ctx.cabin,0,0,0,.89);batch(root);
  const b=allocate('bell',root,.087,.147,.065);
  const q=hitBox(root,.224,.24,.213,0,.037,0);
  ctx.bind([q],'轻摇铃铛',()=>{ctx.sound('bells');b.vel.y=lost?.45:2.816;b.angular.y=10;ctx.burst(b.p,0xffdf98,16)},7.5,ctx.dragToy(b),()=>b.active);
  bells.push(b)
 }
 let bi=0;
 ctx.dropBell=(p,v)=>{const b=bells.find(b=>!b.active)||bells[bi++%bells.length];b.wake(p,v)};
 ctx.dropBalls=g=>{
  for(let i=0;i<3;i++){
   let b=jade.find(b=>!b.active);if(!b)return;
   const a=i*2.1+g.id*.9;
   b.wake(V(g.x+.17*Math.cos(a),(g.base?.position.y||0)+g.h*.65+.12*i,g.z+.15*Math.sin(a)),V(Math.cos(a)*rand(.77,1.39),rand(1.05,2.55),Math.sin(a)*1.52+.52).multiplyScalar(lost?.6:1))
  }
 };
 const walls=(b,axis,min,max)=>{
  if(b.p[axis]<min){b.p[axis]=min;if(b.vel[axis]<0)b.vel[axis]*=-.66}
  if(b.p[axis]>max){b.p[axis]=max;if(b.vel[axis]>0)b.vel[axis]*=-.66}
 };
 function contain(b){
  const {p,vel,r,height}=b;
  walls(b,'x',-3.012+r,3.012-r);walls(b,'z',-3.211+r,3.806-r);
  let floor=b.bottom;const oldY=p.y-b.bottom-Math.min(0,vel.y)*.012;
  for(const a of ctx.obstacles){
   let nx=clamp(p.x,a.x0,a.x1),nz=clamp(p.z,a.z0,a.z1),dx=p.x-nx,dz=p.z-nz,sq=dx*dx+dz*dz;
   if(sq>r*r)continue;
   if(oldY>=a.h-.062){floor=Math.max(floor,a.h+b.bottom);continue}
   if(sq<1e-9){
    const ax=[p.x-a.x0,a.x1-p.x,p.z-a.z0,a.z1-p.z];const at=ax.indexOf(Math.min(...ax));
    if(at<2){p.x=at?a.x1+r:a.x0-r;vel.x*=-.4}else{p.z=at===3?a.z1+r:a.z0-r;vel.z*=-.4}
   }else{
    const len=Math.sqrt(sq);dx/=len;dz/=len;p.x+=dx*(r-len);p.z+=dz*(r-len);
    const k=Math.min(0,vel.x*dx+vel.z*dz)*1.67;vel.x-=dx*k;vel.z-=dz*k
   }
  }
  const contactHeight=b.type==='toy'||b.type==='gift'?height*.48:r;
  const cx=p.x-1.30,cz=p.z+2.10,rTree=Math.max(.145,.865-(p.y+contactHeight)*.28)+r;
  if(p.y<2.87&&cx*cx+cz*cz<rTree*rTree){
   const dist=Math.sqrt(cx*cx+cz*cz)||1,nx=cx/dist,nz=cz/dist;
   p.x=1.30+nx*rTree;p.z=-2.10+nz*rTree;
   const d=Math.min(0,nx*vel.x+nz*vel.z);vel.x-=d*1.37*nx;vel.z-=d*1.37*nz
  }
  if(p.y<floor){
   p.y=floor;
   if(vel.y<-.773){vel.y*=(b.type==='ball'?-.504:-.227);b.squish=.74}else vel.y=Math.max(0,vel.y);
   b.rest=floor
  }else b.rest=0;
  if(p.y+height>3.369){p.y=3.369-height;vel.y=-Math.abs(vel.y)*.75}
 }
 function simulate(h,t){
  const active=bodies.filter(b=>b.active);
  for(const b of active){
   if(b===held)continue;
   let {p,vel,seed}=b;
   b.age+=h;
   if(lost){
    const soft=b.type==='toy'||b.type==='gift';
    const goal=(soft?.751:1.16)+(soft?.298:.61)*Math.sin(seed*7)+.32*Math.sin(t*.749+seed);
    if(soft){vel.x+=(b.x-p.x)*h*.427;vel.z+=(b.z-p.z)*h*.51}
    vel.y+=(clamp((goal-p.y)*.71,-.67,.71)+.127*Math.sin(t*1.21+seed))*h;
    vel.x+=.117*Math.sin(.62*t+seed*4)*h;vel.z+=.14*Math.cos(.813*t+seed*2)*h;
    vel.multiplyScalar(Math.exp(-.786*h));
   }else{
    vel.y-=9.81*h;const drag=b.rest?(b.type==='ball'?1.71:7.53):.058;
    vel.x*=Math.exp(-h*drag);vel.z*=Math.exp(-h*drag)
   }
   if(!ctx.isOutside()&&b.type==='ball'&&p.y<.27){
    let dx=p.x-ctx.camera.position.x,dz=p.z-ctx.camera.position.z,l=Math.hypot(dx,dz);
    if(l<.24+b.r&&l>.001){vel.x+=h*16*dx/l;vel.z+=h*16*dz/l}
   }
   p.addScaledVector(vel,h);contain(b);
  }
  for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
   let a=active[i],b=active[j],rr=a.r+b.r;
   const dif=tmp.subVectors(a.p,b.p);
   dif.y+=(a.type==='toy'||a.type==='gift'?a.height*.392:0)-(b.type==='toy'||b.type==='gift'?b.height*.392:0);
   let l=dif.length();if(l>=rr||l<.0001)continue;
   dif.divideScalar(l);const force=Math.min(0,(a.vel.x-b.vel.x)*dif.x+(a.vel.y-b.vel.y)*dif.y+(a.vel.z-b.vel.z)*dif.z);
   const wa=a===held?0:a.type==='gift'?.112:a.type==='toy'?.26:1,wb=b===held?0:b.type==='gift'?.112:b.type==='toy'?.26:1;
   if(a!==held){a.p.addScaledVector(dif,(rr-l)*wa/(wa+wb));a.vel.addScaledVector(dif,-1.52*force*wa/(wa+wb));contain(a)}
   if(b!==held){b.p.addScaledVector(dif,-(rr-l)*wb/(wa+wb));b.vel.addScaledVector(dif,1.52*force*wb/(wa+wb));contain(b)}
  }
 }
 ctx.steps.push((dt,t)=>{
  const n=Math.max(1,Math.ceil(dt*100));for(let i=0;i<n;i++)simulate(dt/n,t);
  for(const b of bodies){
   if(!b.active)continue;
   const {p,root,shadow}=b;root.position.copy(p);
   if(b.type==='ball'){
    root.rotation.x+=dt*b.vel.z/b.r;root.rotation.y+=dt*b.angular.y;root.rotation.z-=dt*b.vel.x/b.r
   }else{
    root.rotation.y+=b.angular.y*dt;
    if(lost){
     if(b.type==='gift'||b.type==='toy')root.rotation.y+=Math.atan2(Math.sin(b.a-root.rotation.y),Math.cos(b.a-root.rotation.y))*decay(.51,dt);
     root.rotation.x=lerp(root.rotation.x,.31*Math.sin(t*.97+b.seed),decay(2,dt));root.rotation.z=lerp(root.rotation.z,.174*Math.sin(t*1.015+b.seed),decay(2,dt))}
    else{root.rotation.x*=Math.exp(-dt*7);root.rotation.z*=Math.exp(-dt*7);if((b.type==='toy'||b.type==='gift')&&b.rest){
      root.rotation.y+=Math.atan2(Math.sin(b.a-root.rotation.y),Math.cos(b.a-root.rotation.y))*decay(6,dt)
    }}
   }
   b.angular.multiplyScalar(Math.exp(-dt*(lost?.176:b.rest?7:.64)));b.squish*=Math.exp(-dt*9.4);
   if(b.type==='toy')root.scale.set(b.scale*(1+b.squish*.05),b.scale*(1-b.squish*.075),b.scale*(1+b.squish*.05));
   shadow.position.set(p.x,.024,p.z);shadow.material.opacity=.81*Math.exp(-Math.max(0,p.y-b.bottom)*2.28);
  }
 });
 function reset(){bodies.forEach(b=>b.hide());lost=false;held=null;ctx.reflectGravity(false);
  [[-.84,.864],[.715,.319],[1.617,-.252]].forEach(([x,z],i)=>jade[i].wake(V(x,jade[i].bottom,z),V()))}
 ctx.resets.push(reset);reset();ctx.bodies=bodies;
}
