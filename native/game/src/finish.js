import {T,V,lerp} from './kit.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
// Tone map the scene after soft contact shadows and a separable bloom pyramid.
// All screen-space coordinates are reconstructed in camera space, including wide/portrait views.
const vertexShader=`varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const cameraFns=`
uniform sampler2D depthTex;
uniform vec4 projection;
uniform vec2 pixel;
float cameraZ(vec2 a){
 float d=textureLod(depthTex,a,0.).r;
 return projection.z*projection.w/(projection.w-d*(projection.w-projection.z));
}
vec3 viewPoint(vec2 a){return vec3((a*2.-1.)*projection.xy,-1.)*cameraZ(a);}
float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
`;
const occlude=`varying vec2 uv0;
`+cameraFns+`
void main(){
 vec2 uv=uv0;
 vec3 p=viewPoint(uv);float z=-p.z;
 if(z>30.||z<.07){gl_FragColor=vec4(1.,z,0.,1.);return;}
 vec3 dxR=viewPoint(uv+vec2(pixel.x,0.))-p,dxL=p-viewPoint(uv-vec2(pixel.x,0.));
 vec3 dyU=viewPoint(uv+vec2(0.,pixel.y))-p,dyD=p-viewPoint(uv-vec2(0.,pixel.y));
 vec3 n=normalize(cross(abs(dxR.z)<abs(dxL.z)?dxR:dxL,abs(dyU.z)<abs(dyD.z)?dyU:dyD));
 if(dot(n,p)>0.)n=-n;
 float rotation=6.2831853*rand(gl_FragCoord.xy);
 vec2 v=vec2(cos(rotation),sin(rotation));
 mat2 stepR=mat2(-.737369,.67549,-.67549,-.737369);
 float radius=min(.452,z*.33);
 vec2 range=.5*radius/(projection.xy*z);
 float vOcclusion=0.;
 for(int i=0;i<9;i++){
  float f=(float(i)+.67)/9.;
  vec2 a=uv+v*max(range*f*f,pixel*2.);
  vec3 r=viewPoint(a)-p;
  float dist=length(r);
  float cosine=dot(n,r)/max(.0001,dist);
  float d=dist/radius;
  float lim=1.-smoothstep(.22,1.,d);
  vOcclusion+=max(0.,cosine-.092)*lim*smoothstep(.002,.015,dist);
  v=stepR*v;
 }
 float ao=clamp(1.-(vOcclusion/9.)*2.24,.33,1.);
 gl_FragColor=vec4(ao,z,0.,1.);
}
`;
const down=`uniform sampler2D image;uniform vec2 delta;uniform float threshold;
varying vec2 uv0;
void main(){
 vec2 d=delta;
 vec3 col=texture2D(image,uv0).rgb*4.;
 col+=texture2D(image,uv0+d).rgb+texture2D(image,uv0-d).rgb;
 col+=texture2D(image,uv0+vec2(d.x,-d.y)).rgb+texture2D(image,uv0+vec2(-d.x,d.y)).rgb;
 col=clamp(col*.125,vec3(0.),vec3(6.5));
 float l=max(col.r,max(col.b,col.g));
 col*=smoothstep(threshold*.35,threshold+.37,l);
 gl_FragColor=vec4(col,1.);
}`;
const composite=`varying vec2 uv0;uniform sampler2D original,aoTex,bloom1,bloom2,bloom3;
uniform float inside;uniform float occlusionScale;uniform float bloomScale;
uniform mat4 cameraWorld;
uniform vec3 eyePos;
`+cameraFns+`
float tapAO(vec2 uv,float z,inout float weight){
 vec2 sampleAO=texture2D(aoTex,uv).rg;
 float w=1./(1.+abs(z-sampleAO.g)*37.);
 weight+=w;
 return sampleAO.r*w;
}
vec3 lens(sampler2D s,vec2 d){
 return (texture2D(s,uv0+vec2(d.x,d.y)).rgb+texture2D(s,uv0-d).rgb+
 texture2D(s,uv0+vec2(d.x,-d.y)).rgb+texture2D(s,uv0+vec2(-d.x,d.y)).rgb)*.25;
}
void main(){
 vec3 p=viewPoint(uv0);float z=-p.z;
 vec3 base=texture2D(original,uv0).rgb;
 // A small, contrast-aware edge filter prevents shimmer without a multisample HDR buffer.
 vec3 top=texture2D(original,uv0+vec2(0.,pixel.y)).rgb,bot=texture2D(original,uv0-vec2(0.,pixel.y)).rgb;
 vec3 left=texture2D(original,uv0-vec2(pixel.x,0.)).rgb,right=texture2D(original,uv0+vec2(pixel.x,0.)).rgb;
 vec3 w0=vec3(.222,.702,.076);
 float dx=abs(dot(left-right,w0)),dy=abs(dot(top-bot,w0)),delta=min(dx,dy);
 float f=smoothstep(.027,.25,delta)*.36;
 base=mix(base,clamp((left+right+top+bot)*.25,base*.48,base*1.6+.12),f);
 vec3 halation=lens(bloom1,pixel*3.4)*.12+lens(bloom2,pixel*7.2)*.31+lens(bloom3,pixel*14.7)*.53;
 if(z<30.){
  float weight=0.;
  vec2 d=pixel*1.695;
  float ao=tapAO(uv0,z,weight);
  ao+=tapAO(uv0+d,z,weight);ao+=tapAO(uv0-d,z,weight);
  ao+=tapAO(uv0+vec2(d.x,-d.y),z,weight);ao+=tapAO(uv0+vec2(-d.x,d.y),z,weight);
  ao=ao/max(.0001,weight);
  float bright=smoothstep(.66,2.9,max(base.r,max(base.g,base.b)));
  base*=mix(1.,ao,occlusionScale*(1.-bright));
 }
 vec3 col=max(base,vec3(.0))+halation*bloomScale;
 col*=1.-.134*dot(uv0-.5,uv0-.5)*2.;
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 vec3 graded=gl_FragColor.rgb;
 float l=dot(vec3(.2126,.7152,.0722),graded);
 graded=mix(vec3(l),graded,.955);
 graded=pow(max(vec3(0.),graded),vec3(1.042,1.049,1.062));
 graded+=vec3(.00145,.00193,.00375)*inside;
 gl_FragColor=vec4(graded,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=vec3((rand(gl_FragCoord.xy)-.5)*.010);
}`;
export function finish(ctx){
 const r=ctx.renderer,gl=r.getContext();
 if(!gl.getExtension('EXT_color_buffer_float'))return null;
 const common={type:T.HalfFloatType,depthBuffer:false,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
 const depthTex=new T.DepthTexture(4,4,T.UnsignedIntType);
 const sceneTex=new T.WebGLRenderTarget(4,4,{...common,depthBuffer:true,depthTexture:depthTex,samples:0});
 const sm=new T.WebGLRenderTarget(2,2,common),pyramid=[2,4,8,16,32].map(()=>new T.WebGLRenderTarget(1,1,common));
 const un=value=>({value});
 const uniforms={pixel:un(new T.Vector2()),depthTex:un(depthTex),projection:un(new T.Vector4()),cameraWorld:un(ctx.camera.matrixWorld),eyePos:un(ctx.camera.position),
 original:un(sceneTex.texture),aoTex:un(sm.texture),bloom1:un(pyramid[1].texture),bloom2:un(pyramid[2].texture),bloom3:un(pyramid[4].texture),
 inside:un(1),occlusionScale:un(1.05),bloomScale:un(.267)};
 const shader=(fragmentShader,uni=uniforms,toneMapped=false)=>new T.ShaderMaterial({uniforms:uni,vertexShader,fragmentShader,depthWrite:false,depthTest:false,blending:T.NoBlending,toneMapped});
 const ao=shader(occlude),blur=shader(down,{image:un(null),delta:un(new T.Vector2()),threshold:un(1)}),end=shader(composite,uniforms,true);
 const quad=new FullScreenQuad(end);
 let w=0,h=0,samples=-1;
 function resize(){
  const count=ctx.ultra&&!ctx.mobile?Math.min(4,r.capabilities.maxSamples):0;
  if(w===ctx.width()&&h===ctx.height()&&samples===count)return;
  if(samples!==count){sceneTex.dispose();sceneTex.samples=samples=count}
  w=ctx.width();h=ctx.height();sceneTex.setSize(w,h);sm.setSize(Math.ceil(w*.4),Math.ceil(h*.4));
  for(let i=0;i<pyramid.length;i++){const k=2**(i+1);pyramid[i].setSize(Math.ceil(w/k),Math.ceil(h/k))}
  uniforms.pixel.value.set(1/w,1/h)
 }
 function draw(){
  resize();const cam=ctx.camera,projection=cam.projectionMatrix.elements;
  uniforms.projection.value.set(1/projection[0],1/projection[5],cam.near,cam.far);uniforms.inside.value=ctx.isOutside()?0:1;
  r.setRenderTarget(sceneTex);r.render(ctx.scene,cam);
  r.setRenderTarget(sm);quad.material=ao;quad.render(r);
  quad.material=blur;
  for(let i=0;i<pyramid.length;i++){
    const src=i?pyramid[i-1]:sceneTex;blur.uniforms.image.value=src.texture;
    blur.uniforms.delta.value.set((i?1.59:.61)/src.width,(i?1.59:.61)/src.height);
    blur.uniforms.threshold.value=i===0?.81:.0;r.setRenderTarget(pyramid[i]);quad.render(r)
  }
  r.setRenderTarget(null);quad.material=end;quad.render(r)
 }
 return {draw,uniforms,sceneTex}
}
