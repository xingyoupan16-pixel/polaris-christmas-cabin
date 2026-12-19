import {T,PI,TAU,V,C,clamp,lerp,ease,rand,pick,group,mesh,mat,solid,plane,point,tex,glow,star,lightMap} from './kit.js';
import {SparkRenderer,SplatMesh} from '@sparkjsdev/spark';
function fireflyTexture(){
 return tex(128,128,(c,w,h)=>{let g=c.createRadialGradient(64,64,0,64,64,64);[[0,1],[.15,1],[.21,.62],[.4,.27],[1,0]].forEach(([k,a])=>g.addColorStop(k,'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#ffe5b462';c.beginPath();c.moveTo(64,0);c.lineTo(69,59);c.lineTo(126,64);c.lineTo(69,69);c.lineTo(64,126);c.lineTo(59,69);c.lineTo(0,64);c.lineTo(59,59);c.fill()})
}
function particleBuffer(parent,n,map,additive=true){
 const g=new T.BufferGeometry();const pos=new T.BufferAttribute(new Float32Array(n*3),3),color=new T.BufferAttribute(new Float32Array(n*4),4),size=new T.BufferAttribute(new Float32Array(n),1);
 [pos,color,size].forEach(a=>a.setUsage(T.DynamicDrawUsage));
 g.setAttribute('position',pos);g.setAttribute('tint',color);g.setAttribute('width',size);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:map},height:{value:800}},blending:additive?T.AdditiveBlending:T.NormalBlending,
 vertexShader:`attribute vec4 tint; attribute float width;uniform float height;varying vec4 vTint;void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(projectionMatrix[1][1]*width*.5*height/max(.05,-p.z),1.,165.);vTint=tint;vTint.a*=smoothstep(.06,.32,-p.z);
 }`,fragmentShader:`uniform sampler2D map;varying vec4 vTint;void main(){vec4 texel=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vTint.rgb*texel.rgb,texel.a*vTint.a);}`});
 const obj=new T.Points(g,m);obj.frustumCulled=false;obj.renderOrder=6;obj.visible=false;parent.add(obj);
 return {pos,color,size,obj,apply(count,height){g.setDrawRange(0,count);obj.visible=count>0;[pos,color,size].forEach(a=>{a.clearUpdateRanges();if(count>0)a.addUpdateRange(0,count*a.itemSize);a.needsUpdate=true});m.uniforms.height.value=height}}
}
export function effects(ctx){
 const p=group(ctx.cabin),dust=particleBuffer(p,900,fireflyTexture()),soft=particleBuffer(p,9500,lightMap,false);
 const particles=[],hearts=[],clouds=[];
 let spark,field,enabled=!ctx.mobile&&typeof SparkRenderer==='function';
 const cap=8900;
 const webgl=ctx.renderer.getContext();
 if(!webgl.getExtension('EXT_color_buffer_float')||!window.Worker)enabled=false;
 if(enabled)try{
  spark=new SparkRenderer({renderer:ctx.renderer,enableLod:false,enableDriveLod:false,maxPixelRadius:75,minPixelRadius:.16,maxStdDev:2.6,sortRadial:true,minSortIntervalMs:20,enableLodFetching:false});
  field=new SplatMesh({raycastable:false,editable:false,enableLod:false});
  field.packedSplats.ensureSplats(cap);p.add(spark,field);spark.renderOrder=3;
  field.packedSplats.setSplat(0,V(0,-4,0),V(.01,.01,.01),new T.Quaternion(),0,C(0xffffff));
  field.numSplats=field.packedSplats.numSplats=1;field.packedSplats.needsUpdate=true;field.updateVersion();
  ctx.spark=spark;
 }catch(e){console.warn('高斯加速未启用',e.message);enabled=false}
 let warm=0;
 const axis=V(0,1,0),center=V(),radii=V(),quat=new T.Quaternion(),col=C(0xffffff);
 ctx.explode=(g,c)=>{
  const list=[],N=ctx.low?610:ctx.mobile?850:ctx.ultra?1710:1100;
  for(let i=0;i<N;i++){
   // Positions originate on the six faces of the box, so the coloured cloud starts as the wrapped gift.
   const q=V(rand(-.5,.5),rand(-.5,.5),rand(-.5,.5)),face=i%6;
   q.setComponent(face%3,face<3?-.5:.5);
   const ribbon=Math.abs(q.x)<.077||Math.abs(q.z)<.074;
   let color=C(ribbon?g.t:g.c).convertLinearToSRGB().multiplyScalar(rand(.63,1.42));
   if(rand()<.097)color=C(pick([0xffedbb,0xffddb9,0xffe6ce])).convertLinearToSRGB();
   q.multiply(V(g.s,g.h,g.s*.937)).applyAxisAngle(axis,g.a);
   const v=q.clone().normalize().add(V(rand(-.5,.5),rand(-.12,.8),rand(-.49,.51))).multiplyScalar(rand(.55,2.56));
   if(i%14===0)v.multiplyScalar(1.46);
   const normal=v.clone().normalize();const q0=new T.Quaternion().setFromUnitVectors(axis,normal);
   list.push({q,v,q0,color,r:g.s*rand(.0068,.033),fade:rand(.53,1.42),spin:rand(-1.57,1.57),stretch:rand(1,1.88)})
  }
  clouds.push({c:c.clone(),t:0,list});
  if(clouds.length>5)clouds.shift()
 };
 ctx.burst=(origin,color,n=20,power=1)=>{
  for(let i=0;i<n;i++){
   const dir=V(rand(-1,1),rand(-.46,1.44),rand(-1,1)).normalize().multiplyScalar(rand(.54,2.15)*power);
   particles.push({p:origin.clone(),v:dir,t:0,life:rand(.51,1.45),s:rand(.02,.156),color:C(i%3?color:0xffebbf).convertLinearToSRGB(),phase:rand(0,7)})
  }
  if(particles.length>900)particles.splice(0,particles.length-900)
 };
 const heartShape=new T.Shape();heartShape.moveTo(0,.235);heartShape.bezierCurveTo(-.22,.55,-.57,.396,-.485,.06);heartShape.bezierCurveTo(-.45,-.144,-.164,-.343,0,-.481);heartShape.bezierCurveTo(.164,-.343,.45,-.144,.485,.06);heartShape.bezierCurveTo(.57,.396,.22,.55,0,.235);
 const heartG=new T.ExtrudeGeometry(heartShape,{depth:.095,bevelEnabled:true,bevelThickness:.049,bevelSize:.043,bevelSegments:3,curveSegments:10});
 for(let i=0;i<30;i++){
  const color=pick([0xff3e5d,0xff7f8e,0xfda55e,0xfc637e,0xff9c89]);
  const m=mat(color,.39,.065,{emissive:color,emissiveIntensity:.39,transparent:true,depthWrite:false});
  const h=mesh(p,heartG,m);h.renderOrder=7;h.visible=false;glow(h,0,0,-.05,2.17,color,.26);hearts.push({h,life:0})
 }
 let index=0;
 ctx.hearts=(origin,n=4)=>{
  for(let i=0;i<n;i++){
   const v=hearts[index++%hearts.length];v.t=-.058*i;v.life=rand(1.26,1.87);v.p=origin.clone();v.s=rand(.099,.196);v.d=V(rand(-.52,.52),rand(.72,1.18),rand(-.28,.28));v.phase=rand(0,TAU)
  }
 };
 ctx.snow=()=>{
  for(let j=0;j<9;j++)ctx.burst(V(rand(-1.47,1.47),rand(1.3,2.738),rand(-2.36,1)),pick([0xffcc7f,0xfa696c,0x99dacc]),30,.72)
 };
 ctx.steps.push((dt,t)=>{
   for(let i=particles.length-1;i>=0;i--){
    const f=particles[i];f.t+=dt;if(f.t>f.life){particles.splice(i,1);continue}
    f.v.y-=dt*(ctx.isZeroG()?.06:1.24);f.v.multiplyScalar(Math.exp(-dt*1.1));f.p.addScaledVector(f.v,dt)
   }
   if(particles.length||dust.obj.visible){
    for(let i=0;i<particles.length;i++){
     const {p:v,t:a,s,life,color:c,phase}=particles[i],u=a/life;
     dust.pos.setXYZ(i,v.x,v.y,v.z);dust.size.setX(i,s*(1-u*.65));dust.color.setXYZW(i,c.r,c.g,c.b,(.78+.22*Math.cos(a*19+phase))*(1-ease(u)))
    }
    dust.apply(particles.length,ctx.height())
   }
   for(let h of hearts){
    if(h.life===0)continue;
    h.t+=dt;
    if(h.t>=h.life){h.h.visible=false;h.life=0;continue}
    h.h.visible=h.t>=0;if(!h.h.visible)continue;
    let f=h.t/h.life;
    h.h.position.copy(h.p).addScaledVector(h.d,f);
    h.h.position.x+=Math.sin(f*5+h.phase)*.075;h.h.position.y+=.12;
    h.h.quaternion.copy(ctx.camera.quaternion);h.h.rotateY(Math.sin(f*6+h.phase)*.51);h.h.rotateZ(.24*Math.cos(f*8+h.phase));
    h.h.scale.setScalar(h.s*ease(f*6)*(1-f*f*.28));h.h.material.opacity=1-ease((f-.63)/.36)
   }
   let total=0;const accelerated=enabled&&ctx.ultra&&!ctx.low;
   for(let i=clouds.length-1;i>=0;i--){
    const e=clouds[i];e.t+=dt;if(e.t>1.45){clouds.splice(i,1);continue}
    const a=e.t,j=(1-Math.exp(-a*2.22))*.779,wind=Math.sin(a*4)*.3;
    for(const s of e.list){
     if(a>=s.fade||total>=cap)continue;
     const f=a/s.fade,op=(1-ease((f-.04)/.97))*.92;
     center.copy(e.c).add(s.q).addScaledVector(s.v,j);center.y+=a*.33-.61*a*a;center.x+=wind*s.spin*a;center.z+=.147*s.spin*f;
     let r=s.r*(1+.73*Math.sin(f*PI))*(1-f*.46);radii.set(r,r*s.stretch,r*.86);
     if(accelerated)field.packedSplats.setSplat(total,center,radii,s.q0,op,s.color);
     else{
      soft.pos.setXYZ(total,center.x,center.y,center.z);soft.size.setX(total,r*6.62);soft.color.setXYZW(total,s.color.r,s.color.g,s.color.b,op)
     }
     total++
    }
   }
   if(enabled){
    spark.visible=field.visible=accelerated&&(total>0||warm>0);if(warm>0)warm--;
    if(accelerated&&total>0){
     field.numSplats=field.packedSplats.numSplats=total;field.packedSplats.needsUpdate=true;field.updateVersion()
    }
   }
   if(soft.obj.visible||!accelerated&&total>0)soft.apply(accelerated?0:total,ctx.height());
   ctx.splatCount=total;ctx.splatMode=accelerated?'Spark':'sprites'
 });
 ctx.resets.push(()=>{particles.length=0;clouds.length=0;hearts.forEach(v=>{v.h.visible=false;v.life=0});dust.obj.visible=soft.obj.visible=false});
}
