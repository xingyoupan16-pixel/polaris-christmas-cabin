import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export {T};
export const PI=Math.PI,TAU=2*PI, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x),M=T.MathUtils,clamp=M.clamp,lerp=M.lerp, ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}, mix=(a,b,t)=>lerp(a,b,ease(t)),decay=(r,dt)=>1-Math.exp(-r*dt);
let seed=948472;
export function rand(a=0,b=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
export const pick=a=>a[Math.floor(rand()*a.length)];
export function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g}
export function mesh(parent,g,m,x=0,y=0,z=0,cast=true){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast&&!m.transparent&&!m.isMeshBasicMaterial;o.receiveShadow=!m.isMeshBasicMaterial&&!m.transparent;parent?.add(o);return o}
const materials=new Map(),geos=new Map();
export function mat(color,roughness=.62,metalness=0,extra){
 let k=[color,roughness,metalness].join('|');if(!extra&&materials.has(k))return materials.get(k);
 const m=new T.MeshStandardMaterial({color,roughness,metalness,...extra});if(!extra)materials.set(k,m);return m
}
export function solid(color,bright=1,extra){
 const k='b'+color+'_'+bright;if(!extra&&materials.has(k))return materials.get(k);
 const m=new T.MeshBasicMaterial({color:C(color).multiplyScalar(bright),toneMapped:false,...extra});if(!extra)materials.set(k,m);return m
}
export const gold=mat(0xe5a543,.24,.78),paleGold=mat(0xffdb96,.26,.69),brass=mat(0xa26736,.36,.69),dark=mat(0x1a2027,.39,.4),steel=mat(0x89969b,.35,.76),red=mat(0xa41a2c,.65),cream=mat(0xf1debc,.82),lamp=solid(0xffce72,5.6);
function cached(key,make){if(!geos.has(key))geos.set(key,make());return geos.get(key)}
export function box(p,w,h,d,m,x=0,y=0,z=0,r=0,s=1){
 if(r&&Math.min(w,h,d)<.024&&r<.012)r=0;if(r){s=Math.min(s,Math.max(w,h,d)<.3?1:3);return mesh(p,cached(['b',w,h,d,r,s].join(),()=>new RoundedBoxGeometry(w,h,d,s,r)),m,x,y,z)}
 let b=mesh(p,cached('unit',()=>new T.BoxGeometry(1,1,1)),m,x,y,z);b.scale.set(w,h,d);return b
}
export function ball(p,a,b,c,m,x=0,y=0,z=0,seg=20){if(Math.max(a,b,c)<.076)seg=Math.min(10,seg);else if(Math.max(a,b,c)<.135)seg=Math.min(14,seg);let o=mesh(p,cached('s'+seg,()=>new T.SphereGeometry(1,seg,Math.max(6,Math.floor(seg*.66)))),m,x,y,z);o.scale.set(a,b,c);return o}
export function cyl(p,r1,r2,h,m,x=0,y=0,z=0,n=24,open=false){return mesh(p,cached(['c',r1,r2,h,n,open].join(),()=>new T.CylinderGeometry(r1,r2,h,n,1,open)),m,x,y,z)}
export function rod(p,a,b,r,m,n=9,r2=r){const d=b.clone().sub(a),len=d.length();let o=cyl(p,r2,r,len,m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,n);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
export function ring(p,r,t,m,x=0,y=0,z=0,n=36,radial=6){if(r<.125){n=Math.min(n,20);radial=Math.min(radial,5)}return mesh(p,cached(['t',r,t,n,radial].join(),()=>new T.TorusGeometry(r,t,radial,n)),m,x,y,z)}
export function path(p,pts,r,m,segments=28,radial=7,closed=false){
 const curve=new T.CatmullRomCurve3(pts.map(v=>v.isVector3?v:V(...v)),closed);
 return mesh(p,new T.TubeGeometry(curve,segments,r,radial,closed),m)
}
export function plane(p,w,h,m,x=0,y=0,z=0){const o=mesh(p,cached('plane',()=>new T.PlaneGeometry()),m,x,y,z,false);o.scale.set(w,h,1);return o}
export function planeFloor(p,w,d,m,x=0,y=.006,z=0){const o=plane(p,w,d,m,x,y,z);o.rotation.x=-PI/2;return o}
export function point(p,color,intensity,range,x,y,z,decay=2){const l=new T.PointLight(color,intensity,range,decay);l.position.set(x,y,z);p.add(l);return l}
export function tex(w,h,draw,color=true){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h,c);const t=new T.CanvasTexture(c);t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
export const imgs={};
export async function loadAssets(progress){
 let done=0;
 const loader=new T.TextureLoader();
 await Promise.all(Object.entries(CABIN_ASSETS).map(async ([name,url])=>{
  const bitmap=typeof CABIN_PRELOAD!=='undefined'?await CABIN_PRELOAD[name]:null;
  let t;
  if(bitmap){t=new T.Texture(bitmap);t.needsUpdate=true}
  else try{t=await loader.loadAsync(url)}catch{throw Object.assign(new Error(name),{missing:true})}
  t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;
  if(!/nor_gl|Rough|clouds/.test(name))t.colorSpace=T.SRGBColorSpace;
  imgs[name]=t;progress(++done/Object.keys(CABIN_ASSETS).length)
 }))
}
export function repeat(t,x,y,rot=0){const v=t.clone();v.repeat.set(x,y);v.rotation=rot;v.center.set(.5,.5);v.needsUpdate=true;return v}
export function label(p,word,w,h,x,y,z,col='#f6d797',bg='',font='600 54px Georgia',glow=false){
 const W=Math.max(192,Math.round(96*w/h)),t=tex(W,96,(c,a,b)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,a,b)}c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(word,a/2,b/2+2,a*.96)});
 const m=glow?solid(0xffffff,1,{map:t,transparent:true,depthWrite:false}):mat(0xffffff,.65,0,{map:t,transparent:true,depthWrite:false});
 return plane(p,w,h,m,x,y,z)
}
export const shadowMap=tex(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);[[0,.96],[.29,.83],[.58,.48],[.82,.13],[1,0]].forEach(([s,a])=>g.addColorStop(s,'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,w,h)});
export const lightMap=tex(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);[[0,1],[.07,.91],[.14,.58],[.26,.3],[.45,.12],[.72,.046],[1,0]].forEach(([s,a])=>g.addColorStop(s,'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,w,h)});
export function shade(p,x,z,w,d,alpha=.72,y=.009){const o=planeFloor(p,w,d,solid(0x130806,1,{transparent:true,map:shadowMap,opacity:alpha,depthWrite:false}),x,y,z);o.renderOrder=1;return o}
export function glow(p,x,y,z,size,col=0xffb13d,opacity=.63,sy=size){
 const key='g'+col+'_'+opacity;
 if(!materials.has(key))materials.set(key,new T.SpriteMaterial({map:lightMap,color:col,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 const o=new T.Sprite(materials.get(key));o.position.set(x,y,z);o.scale.set(size,sy,1);o.renderOrder=4;p.add(o);return o
}
export function lightPool(p,x,z,w,d,col=0xffad5d,op=.2,y=.014){return planeFloor(p,w,d,solid(col,1,{map:shadowMap,transparent:true,blending:T.AdditiveBlending,opacity:op,depthWrite:false}),x,y,z)}
export function star(p,x,y,z,r,m,pts=5,inner=.48,depth=.05){
 const s=new T.Shape();for(let i=0;i<pts*2;i++){const a=PI/2+PI*i/pts,rr=r*(i%2?inner:1);s[i?'lineTo':'moveTo'](Math.cos(a)*rr,Math.sin(a)*rr)}s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:r>.056,bevelThickness:r*.08,bevelSize:r*.06,bevelSegments:2});g.translate(0,0,-depth*.5);
 return mesh(p,g,m,x,y,z)
}
export function surface(n,m,mapper){
 const pos=[],uv=[],idx=[];for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){let u=j/n,v=i/m;pos.push(...mapper(u,v));uv.push(u,1-v);let k=i*(n+1)+j;if(i<m&&j<n)idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
}
// Keep transforms for moving parts. Rigid parts use indexed geometry and vertex colours
// so every painted or brass detail need not trigger a separate WebGL draw.
const finishes=new Map();
function finishFor(m){
 if(m.map||m.normalMap||m.bumpMap||m.vertexColors||m.emissive?.getHex()||(!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial))return m;
 const id=m.isMeshBasicMaterial?'light':m.metalness>.46?'metal':m.roughness<=.45?'enamel':'wool';
 const key=id+m.side;
 if(!finishes.has(key)){
  const p={side:m.side,vertexColors:true};
  const value=id==='light'?new T.MeshBasicMaterial({...p,toneMapped:false}):new T.MeshStandardMaterial({...p,
   roughness:id==='metal'?.284:id==='enamel'?.325:.775,metalness:id==='metal'?.702:id==='enamel'?.175:.025});
  finishes.set(key,value)
 }
 return finishes.get(key)
}
function bakeGlows(p,items,inv){
 const pos=[],size=[],rgb=[],faces=[];
 let i=0;
 for(const o of items){
   const mat=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),center=V().setFromMatrixPosition(mat),scale=V().setFromMatrixScale(mat);
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     pos.push(...center.toArray());size.push(scale.x*.5*u,scale.y*.5*v,u,v);
     rgb.push(...o.material.color.clone().multiplyScalar(o.material.opacity).toArray())
   }
   faces.push(i,i+1,i+2,i,i+2,i+3);i+=4;o.removeFromParent()
 }
 const geo=new T.BufferGeometry();geo.setIndex(faces);
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('corner',new T.Float32BufferAttribute(size,4));
 geo.setAttribute('tint',new T.Float32BufferAttribute(rgb,3));
 const mat=new T.ShaderMaterial({uniforms:{flare:{value:lightMap}},vertexShader:`
  attribute vec4 corner;attribute vec3 tint;varying vec2 st;varying vec3 color0;
  void main(){vec4 q=modelViewMatrix*vec4(position,1.);q.xy+=corner.xy;gl_Position=projectionMatrix*q;st=corner.zw*.5+.5;color0=tint;}`,
  fragmentShader:`varying vec2 st;varying vec3 color0;uniform sampler2D flare;
  void main(){gl_FragColor=vec4(color0,texture2D(flare,st).a);
   #include <colorspace_fragment>
  }`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const q=mesh(p,geo,mat,0,0,0,false);q.renderOrder=4
}
export function batch(p){
 p.updateWorldMatrix(true,true);const inv=p.matrixWorld.clone().invert(),buckets=new Map(),glows=[];
 p.traverse(o=>{
  if(o.isSprite&&o.material.map===lightMap&&!o.userData.dynamic){glows.push(o);return}
  if(!o.isMesh||!o.visible||o.isInstancedMesh||!o.material.visible||o.material.transparent||Array.isArray(o.material)||o.userData.dynamic)return;
  const material=finishFor(o.material);let group=buckets.get(material);if(!group)buckets.set(material,group=[]);group.push(o)
 });
 if(glows.length>2)bakeGlows(p,glows,inv);
 for(const [m,items] of buckets){
  if(items.length<2)continue;
  const gs=items.map(o=>{
   let g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
   const n=g.attributes.position.count;
   if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i));
   if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));
   if(m.vertexColors&&!g.attributes.color){const col=new Float32Array(n*3);for(let j=0;j<n;j++)o.material.color.toArray(col,j*3);g.setAttribute('color',new T.BufferAttribute(col,3))}
   return g
  });
  const g=mergeGeometries(gs,false);
  if(g){items.forEach(o=>o.removeFromParent());const q=mesh(p,g,m);q.castShadow=items.some(o=>o.castShadow)}
  gs.forEach(g=>g.dispose())
 }
 return p
}
export function bounds(x0,x1,z0,z1,h){return {x0,x1,z0,z1,h}}
export function hitBox(parent,w,h,d,x=0,y=0,z=0){
 const o=box(parent,w,h,d,solid(0xffffff,1,{visible:false}),x,y,z);o.name='interaction';o.castShadow=false;return o
}
export function worldPos(obj){return obj.getWorldPosition(V())}
export function deviceCoarse(){return matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<960}
