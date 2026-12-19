import {T,PI,imgs} from './kit.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
// A small oblique render gives the lacquered boards live, softened reflections without a network environment map.
export function addReflection(ctx){
 if(!ctx.finish)return;
 const shader={...Reflector.ReflectorShader,uniforms:{...Reflector.ReflectorShader.uniforms,grain:{value:null}},fragmentShader:`
 uniform vec3 color;uniform sampler2D tDiffuse,grain;varying vec4 vUv;
 varying vec3 eye;varying vec2 st;
 void main(){
   vec2 uv=vUv.xy/vUv.w;vec2 grainUV=vec2(st.x*1.78,st.y*3.6);
   float n=texture2D(grain,grainUV).r;float n2=texture2D(grain,grainUV*2.1).b;
   uv+=vec2(n2-.11,n-.20)*vec2(.018,.023);
   float f=1.-abs(normalize(eye).y);
   float level=1.45+f*1.18+clamp(.29-n,0.,.35)*2.2;
   vec2 offset=vec2(.00082,.0065);
   vec3 c=textureLod(tDiffuse,uv,level).rgb*.49;
   c+=.255*(textureLod(tDiffuse,uv+offset,level+.29).rgb+textureLod(tDiffuse,uv-offset,level+.29).rgb);
   float seams=1.-smoothstep(.473,.5,abs(fract((4.05-8.1*st.y+3.82)/.583+.5)-.5));
   float mask=clamp(.61+n*1.58+n2*.21,.49,1.12);
   float amount=(.066+.39*f*f)*mask;
   gl_FragColor=vec4(c*vec3(.82,.77,.71),amount*seams);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`,vertexShader:`
 uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 eye;varying vec2 st;
 void main(){vUv=textureMatrix*vec4(position,1.);eye=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `};
 const floor=new Reflector(new T.PlaneGeometry(6.32,8.1),{textureWidth:576,textureHeight:324,clipBias:.00032,multisample:0,shader});
 floor.material.uniforms.grain.value=imgs['dark_wood-Diffuse'];
 floor.rotation.x=-PI/2;floor.position.y=.003;floor.material.transparent=true;floor.material.depthWrite=false;floor.renderOrder=-2;
 const rt=floor.getRenderTarget();rt.texture.generateMipmaps=true;rt.texture.minFilter=T.LinearMipMapLinearFilter;
 const pre=floor.onBeforeRender;let prior=-1;const lastPosition=new T.Vector3(),lastQuaternion=new T.Quaternion();
 floor.onBeforeRender=(r,s,c,...args)=>{
  if(c!==ctx.camera)return;
  if(ctx.time()-prior<.045||ctx.time()-prior<.17&&lastPosition.distanceToSquared(c.position)<.000006&&lastQuaternion.angleTo(c.quaternion)<.002)return;
  prior=ctx.time();lastPosition.copy(c.position);lastQuaternion.copy(c.quaternion);
  const active=ctx.spark?.visible;if(ctx.spark)ctx.spark.visible=false;
  try{pre.call(floor,r,s,c,...args)}finally{if(ctx.spark)ctx.spark.visible=active}
 };
 ctx.cabin.add(floor);ctx.floor=floor;
 ctx.steps.push(()=>{floor.visible=ctx.ultra&&!ctx.mobile&&ctx.camera.rotation.x<.63});
}
