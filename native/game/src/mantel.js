import {T,PI,TAU,V,C,M,clamp,lerp,ease,decay,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,planeFloor,point,tex,imgs,repeat,label,glow,star,surface,batch,gold,paleGold,brass,dark,steel,red,cream,lamp,shade,hitBox,lightMap,lightPool,bounds} from './kit.js';
import {cane,garland,knit,velvet,berry,ivory} from './decor.js';
function makeStocking(p,i){
 const g=group(p),skin=mat([0xb61626,0x932434,0xc52030,0x952237][i],.88);
 // Cross sections form a hooked stocking, with the ankle and toe on the same continuous surface.
 const c=new T.CatmullRomCurve3([V(0,-.053,0),V(.001,-.203,0),V(.005,-.337,0),V(.032,-.40,.004),V(.14,-.417,0),V(.227,-.376,0),V(.267,-.351,0)]);
 function tube(start,end,m,steps,scale=1){
  const geo=surface(16,steps,(u,v)=>{
   const t=start+v*(end-start),k=c.getPoint(t),d=c.getTangent(t),a=TAU*u;
   let r=(.114-.012*Math.sin(t*PI)+.012*Math.sin(8*t))*(1-ease((t-.825)*5.76));
   const f=r*scale*Math.cos(a);
   return [k.x-d.y*f,k.y+d.x*f,k.z+r*.813*Math.sin(a)*scale]
  });m.side=T.DoubleSide;
  return mesh(g,geo,m)
 }
 tube(0,.825,skin,21);tube(.815,1,ivory,8,1.02);
 const cuff=knit(i%2?'#7c1722':'#b51920');
 box(g,.227,.119,.153,cuff,0,-.216,.031,.04);
 for(const a of [0,.116])ring(g,.111,.009,paleGold,0,-.157-a,.012,24).rotation.x=PI/2;
 ring(g,.041,.009,gold,-.049,.025,0,14);
 cyl(g,.126,.135,.105,ivory,0,-.065,.01,24);
 cyl(g,.081,.081,.011,skin,0,-.01,.01,18);
 for(let j=0;j<15;j++){const a=TAU*j/15;ball(g,.036,.051,.033,cream,.106*Math.cos(a),-.081+.005*Math.cos(3*a),.01+.095*Math.sin(a),7)}
 const stick=cane(g,.011,.064,-.004,.832);stick.rotation.z=.31-i*.18;
 return batch(g)
}
function ribbonFlight(ctx,source,i){
 const count=7,steps=23,geo=new T.BufferGeometry(),col=[],faces=[];
 const tint=[0xffb433,0xf64952,0x2ddb9d,0xeddb87,0xf587bb,0x53c3ff,0xe13720],set=[];
 for(let j=0;j<count;j++){
  const tone=C(tint[(j+i)%tint.length]);set.push({angle:TAU*j/count+i*.62,seed:rand(0,TAU),v:rand(1.98,3.33),delay:.026*j});
  for(let k=0;k<=steps;k++){
   let n=col.length/3;const edge=tone.clone().lerp(C(0xfff0ae),.1+.09*Math.cos(k));
   col.push(...tone.toArray(),...edge.toArray());if(k<steps)faces.push(n,n+1,n+2,n+1,n+3,n+2)
  }
 }
 const pos=new T.BufferAttribute(new Float32Array(col.length),3);pos.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(faces);
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false});
 const r=mesh(ctx.cabin,geo,m,0,0,0,false);r.frustumCulled=false;r.visible=false;
 let time=9;
 return {fire(){
   time=0;r.visible=true;r.position.copy(source.getWorldPosition(V()));r.position.x+=.064;
   ctx.burst(r.position,0xffd16d,26,.72)
  },reset(){time=9;r.visible=false},tick(dt){
   if(!r.visible)return;time+=dt;if(time>2.88){r.visible=false;return}
   m.opacity=1-ease((time-1.79)/1.045);let n=0;
   for(const a of set)for(let k=0;k<=steps;k++){
    const f=k/steps,t=Math.max(0,time-a.delay-f*.254),angle=a.angle;
    const rise=a.v*(1-Math.exp(-t*3.47))*.327,spread=1-Math.exp(-t*1.82);
    const spiral=TAU*(f*1.79+t*.78)+a.seed;
    const x=(.187+.22*(1+Math.cos(angle)))*spread+.054*Math.sin(spiral)*spread+.067*t;
    const z=.46*Math.sin(angle)*spread+.066*Math.cos(spiral)*spread+.13*Math.sin(t*2.85+a.seed)*t;
    const y=rise-.273*t*t+Math.sin(spiral*.7)*spread*.042-.16*f*spread;
    const w=.014*ease(t*7)*Math.sin(.41+2.2*f)*(1+.5*spread);
    const dx=w*Math.sin(spiral+.25),dz=w*Math.cos(spiral+.25);
    pos.setXYZ(n++,x+dx,y+w*.27,z+dz);pos.setXYZ(n++,x-dx,y-w*.27,z-dz)
   }
   pos.needsUpdate=true
  }}
}
export function mantel(ctx,rigid,m){
 const where=group(rigid,-2.919,0,-1.32);where.rotation.y=PI/2;
 box(where,2.946,.085,.204,m.walnut,0,2.374,.056,.021);
 box(where,2.96,.014,.032,brass,0,2.347,.17,.005);
 garland(where,[[-1.42,2.454,.2],[-.92,2.344,.21],[-.44,2.457,.212],[.21,2.364,.19],[.87,2.49,.195],[1.43,2.389,.17]],.081,29);
 const stockings=[];
 for(let i=0;i<4;i++){
   const anchor=group(ctx.cabin,-2.667,2.343+Math.cos(i*1.97)*.018,-.398-i*.615);
   anchor.rotation.y=.97;
   const sock=makeStocking(anchor,i);
   const hit=hitBox(sock,.469,.647,.271,.068,-.223,.03);
   const origin=group(sock,0,-.02,.036);const papers=ribbonFlight(ctx,origin,i);
   const rest=-.175+.048*i;
   let since=5;
   const fire=()=>{since=0;ctx.refreshLighting?.(.8);papers.fire();ctx.sound('cloth');ctx.sound('chime',i);ctx.sound('pop')};
   ctx.bind([hit],'圣诞袜 · 放彩带',fire,8.1);
   ctx.steps.push((dt,t)=>{
    if(since<5)since+=dt;
    const impulse=Math.sin(since*14.1)*Math.exp(-since*2.63);
    sock.rotation.z=rest+.035*Math.sin(t*1.77+.8*i)+impulse*1.188;sock.rotation.x=-.1+impulse*.27;
    sock.scale.y=1-.26*Math.sin(since*18.33)*Math.exp(-since*3.32);
    papers.tick(dt)
   });
   ctx.resets.push(()=>{since=5;papers.reset()});stockings.push({hit,sock,fire,papers})
 }
 ctx.stockings=stockings;
}
