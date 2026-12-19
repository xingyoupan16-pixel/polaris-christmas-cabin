import {T,PI,TAU,V,C,M,clamp,lerp,rand,pick,group,mesh,mat,solid,box,ball,cyl,ring,path,rod,plane,tex,repeat,glow,star,batch,gold,paleGold,brass,dark,steel,red,cream,lamp} from './kit.js';
export const ornamentPalette=[0xa11220,0xe6a54a,0xe8dba1,0x277074,0x93222a,0xc46932,0x324b78];
export const velvet=mat(0x902234,.84),berry=mat(0xc2282c,.4),evergreen=mat(0x155346,.82),fir=mat(0x144838,.88),ivory=mat(0xffebc3,.64);
export const candyWhite=mat(0xffedcb,.29);
export function bauble(p,r,c,x,y,z,cap=true){
 const root=group(p,x,y,z);
 ball(root,r,r,r,mat(c,.18,.52),0,0,0,r>.08?18:12);
 if(cap){cyl(root,.26*r,.32*r,.25*r,gold,0,r*1.06,0,9);ring(root,.17*r,.041*r,paleGold,0,1.33*r,0,10,5)}
 return root
}
export function cane(p,x,y,z,size=1){
 let g=group(p,x,y,z);g.scale.setScalar(size);
 const curve=new T.CurvePath();curve.add(new T.LineCurve3(V(0,-.18,0),V(0,.074,0)));
 const pts=[];for(let i=0;i<11;i++){const a=i*PI/10;pts.push(V(.048-.048*Math.cos(a),.074+Math.sin(a)*.053,0))}
 curve.add(new T.CatmullRomCurve3(pts));curve.add(new T.LineCurve3(V(.096,.074),V(.096,.046)));
 const geom=new T.TubeGeometry(curve,32,.015,6,false);
 const t=tex(256,128,(c,w,h)=>{c.fillStyle='#fff5e0';c.fillRect(0,0,w,h);c.strokeStyle='#b00e24';c.lineWidth=11;for(let i=-2;i<=12;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32-32,h);c.stroke()}});
 if(!cane.m)cane.m=mat(0xffffff,.32,.03,{map:t});
 mesh(g,geom,cane.m);ball(g,.015,.015,.015,candyWhite,0,-.18,0,10);ball(g,.015,.015,.015,berry,.096,.046,0,10);return g
}
export function twill(){
 return tex(128,128,(c,w,h)=>{c.fillStyle='#999';c.fillRect(0,0,w,h);for(let k=-35;k<67;k++){c.strokeStyle=k%2?'#adadad':'#6b6b6b';c.beginPath();c.moveTo(k*4,0);c.lineTo(k*4-128,h);c.lineWidth=1.3;c.stroke()}for(let i=0;i<1000;i++){c.fillStyle=pick(['#ddd6','#1113']);c.fillRect(rand(0,w),rand(0,h),1.4,2.2)}},false)
}
const weave=twill();
export function wool(color,repeatCount=6){
 const b=repeat(weave,repeatCount,repeatCount);
 return mat(color,.93,0,{bumpMap:b,bumpScale:.0055})
}
export function tartan(ground,wide,mid,thin,mode=0){
 return tex(512,512,(c,w,h)=>{
 c.fillStyle=ground;c.fillRect(0,0,w,h);
 if(mode===0){for(let rot=0;rot<2;rot++){
  c.save();if(rot){c.rotate(PI/2);c.translate(0,-h)}
  for(let j=0;j<3;j++){let u=j*256;c.globalAlpha=.58;c.fillStyle=wide;c.fillRect(u+30,0,81,h);c.fillRect(u+184,0,16,h);c.globalAlpha=.45;c.fillStyle=mid;c.fillRect(u+52,0,35,h);c.fillRect(u+216,0,13,h);c.globalAlpha=.85;c.fillStyle=thin;c.fillRect(u+65,0,3.5,h);c.fillRect(u+137,0,4.5,h);c.fillRect(u+146,0,2.5,h)}
  c.restore()}}
 else{
 for(let i=-1;i<6;i++)for(let j=-1;j<7;j++){
 const x=i*128+(j%2)*64,y=j*96;c.save();c.translate(x,y);c.strokeStyle=thin;c.lineWidth=3;c.globalAlpha=.85;
 if(mode===1){for(let a=0;a<6;a++){c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-22);c.moveTo(-7,-18);c.lineTo(0,-12);c.lineTo(7,-18);c.stroke()}}
 else{c.rotate(.25*PI);c.strokeRect(-17,-17,34,34);c.fillStyle=thin;c.fillRect(-6,-6,12,12);c.strokeStyle=mid;c.strokeRect(-33,-33,66,66)}
 c.restore()
 }}
 c.globalAlpha=.13;
 for(let i=0;i<7000;i++){c.fillStyle=pick(['#000','#feede0']);c.fillRect(rand(0,w),rand(0,h),1,4)}
 })
}
export function knit(ground='#a82030',thread='#fff0c4'){
 const map=tex(512,512,(c,w,h)=>{
 c.fillStyle=ground;c.fillRect(0,0,w,h);c.fillStyle=thread;
 for(let y of [10,19,84,106,404,423,488,501])c.fillRect(0,y,512,5);
 for(let i=0;i<16;i++){c.save();c.translate(i*32+9,54);c.rotate(PI/4);c.fillRect(-8,-8,16,16);c.restore();c.save();c.translate(i*32+9,456);c.rotate(PI/4);c.fillRect(-8,-8,16,16);c.restore()}
 function row(a,k){return a[k]?.split('')||[]}
 const flake=['100010001','010111010','001010100','010111010','111111111','010111010','001010100','010111010','100010001'];
 for(let i=0;i<3;i++){let off=12+i*170;for(let j=0;j<flake.length;j++)row(flake,j).forEach((n,q)=>{if(n==='1')c.fillRect(off+q*15,180+j*17,15,17)})}
 c.globalAlpha=.2;for(let i=0;i<512;i+=5)for(let j=0;j<512;j+=8){c.fillStyle=pick(['#ffebcc','#20171c']);c.fillRect(i,j,2,6)}
 });return mat(0xffffff,.94,0,{map,bumpMap:weave,bumpScale:.007})
}
// A strip keeps a true width while bending around the loop. Satin highlights follow the changing normal.
export function ribbon(p,points,width,m,axis=V(0,0,1),twist=0){
 const curve=new T.CatmullRomCurve3(points.map(q=>V(...q))),verts=[],uv=[],idx=[],N=32,steps=4;
 for(let i=0;i<=N;i++){
  const s=i/N,q=curve.getPoint(s),tan=curve.getTangent(s);
  const side=axis.clone().addScaledVector(tan,-axis.dot(tan)).normalize().applyAxisAngle(tan,Math.sin(s*PI)*twist);
  const norm=tan.clone().cross(side).normalize();
  for(let j=0;j<=steps;j++){
   const f=j/steps-.5;const v=q.clone().addScaledVector(side,f*width).addScaledVector(norm,(.25-f*f)*width*.3);
   verts.push(v.x,v.y,v.z);uv.push(s,j/steps);const k=i*(steps+1)+j;if(i<N&&j<steps)idx.push(k,k+1,k+steps+1,k+1,k+steps+2,k+steps+1)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();m.side=T.DoubleSide;return mesh(p,g,m)
}
export function bow(p,x,y,z,s,m){
 const b=group(p,x,y,z);b.scale.setScalar(s);
 for(let sign of [-1,1]){
 const side=group(b);side.rotation.y=sign===1?-.18:.08;
 ribbon(side,[[0,.05,0],[sign*.09,.19,.012],[sign*.24,.24,-.018],[sign*.31,.17,-.015],[sign*.24,.105,.02],[sign*.102,.077,.027],[0,.04,0]],.117,m,V(0,0,1),sign*.88);
 ribbon(side,[[0,.046,.01],[sign*.09,.045,.09],[sign*.15,.024,.22],[sign*.22,.052,.34],[sign*.28,.005,.425]],.104,m,V(1,0,0),sign*.48)
 }
 box(b,.135,.117,.17,m,0,.077,.014,.04,2).rotation.z=.12;return b
}
export function bell(p,x,y,z,s=1){
 const g=group(p,x,y,z);g.scale.setScalar(s);
 ring(g,.026,.006,gold,0,.14,0,12);
 ball(g,.06,.06,.06,paleGold,0,.075,0,14);cyl(g,.059,.094,.096,gold,0,.028,0,24);
 ring(g,.093,.01,paleGold,0,-.023,0,24).rotation.x=PI/2;ball(g,.024,.024,.024,brass,0,-.04,0,12);return g
}
export function stocking(p,x,y,z,size){
 const g=group(p,x,y,z);g.scale.setScalar(size);
 ring(g,.042,.009,paleGold,0,.033,0,14);
 const stripe=knit();
 box(g,.227,.363,.098,stripe,0,-.197,.009,.046,2);
 ball(g,.128,.134,.072,velvet,0,-.37,0);ball(g,.194,.094,.083,velvet,.119,-.397,.008).rotation.z=.24;
 ball(g,.083,.09,.079,cream,.238,-.359,.009);
 box(g,.276,.117,.135,cream,0,-.045,.009,.044,2);
 for(let i=0;i<11;i++)ball(g,.039,.043,.033,cream,-.11+i*.022,-.076+rand(-.009,.01),.067,9);
 const cc=cane(g,.013,.086,-.01,.89);cc.rotation.z=-.32;return g
}
export function garland(p,pts,r=.08,bulbs=24){
 const g=group(p);const curve=new T.CatmullRomCurve3(pts.map(v=>V(...v)));
 mesh(g,new T.TubeGeometry(curve,64,r*.43,7,false),fir);
 for(let i=0;i<bulbs*3;i++){
  const q=curve.getPoint(i/(bulbs*3)),d=curve.getTangent(i/(bulbs*3));const a=i*2.3999,dir=V(Math.cos(a),Math.sin(a),Math.cos(a*1.7));
  const b=q.clone().addScaledVector(dir,r*1.3).addScaledVector(d,-r*.82);
  rod(g,q,b,r*.37,pick([fir,evergreen,mat(0x244724)]),6,.001);
  if(i%3===0){
   const o=V(q.x,q.y,q.z+r*.7);ball(g,.017,.017,.017,lamp,o.x,o.y,o.z,8);
   glow(g,o.x,o.y,o.z+.018,.25,0xffab36,.57)
  }
  if(i%11===0)bauble(g,r*.51,i%2?0xce1c23:0xefab46,q.x,q.y-.06,q.z+.024,false)
 }
 return g
}
