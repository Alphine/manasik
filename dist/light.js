import * as T from './three.module.min.js'
// A small studio sky reflected by the marble and metal, generated offline.
export function illuminate(scene,gpu,evening){
 const pixels=new Uint8Array(256*128*4)
 for(let i=0;i<128;i++)for(let j=0;j<256;j++){
  let y=i/128,shine=4*Math.exp(-((j-87)**2/100+(i-84)**2/34))
  let rgb=y<.5?[151,139,122]:[239-240*(y-.5),236-111*(y-.5),227+43*(y-.5)]
  pixels.set([...rgb.map(c=>Math.min(255,c+shine*105)),255],(i*256+j)*4)
 }
 const env=new T.DataTexture(pixels,256,128)
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true
 scene.environment=env
 scene.fog=new T.FogExp2(evening?0xeab396:0xffefdc,.009)
 gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(evening?0xffb16e:0xffead0,evening?2:2.35)
 sun.position.set(19,evening?12:32,16);sun.castShadow=true
 const S=sun.shadow;S.mapSize.set(2048,2048)
 Object.assign(S.camera,{left:-29,right:29,top:29,bottom:-29,near:.2,far:98})
 S.camera.updateProjectionMatrix();S.bias=-.00032;S.normalBias=.026;S.radius=3
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.72,envMapIntensity:.48})
 const target=new T.WebGLRenderTarget(320,180,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const reflected=new T.PerspectiveCamera()
 const inXR={value:false},surface={value:null},viewport={value:new T.Vector2()}
 mat.onBeforeCompile=shader=>{
  shader.uniforms.inVR=inXR;shader.uniforms.courtImage=surface;shader.uniforms.screenSize=viewport
  shader.vertexShader='varying vec3 vLoc;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLoc=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader='uniform bool inVR; uniform sampler2D courtImage; uniform vec2 screenSize; varying vec3 vLoc;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    vec3 tint=diffuseColor.rgb;
    float gild=smoothstep(.19,.49,tint.r-tint.b)*smoothstep(.18,.43,tint.g);
    float marble=${scene.userData.dry?'0.0':'1.-smoothstep(.001,.009,abs(vLoc.y))'};
    vec2 st=vLoc.xz;
    float vein=sin(4.*st.x+2.*st.y+1.25*sin(3.*st.y)+.6*sin(5.*st.x+st.y)+.14*sin(19.*st.x-12.*st.y));
    vec2 thread=vec2(vLoc.y*160.,120.*(vLoc.x+vLoc.z));
    float weave=sin(thread.x)*sin(thread.y)*(1.-smoothstep(.6,3.,length(fwidth(thread))));
    diffuseColor.rgb*=1.-marble*(.024+.024*vein+.07*pow(abs(vein),20.));
    if(tint.r<.03&&tint.g<.03)diffuseColor.rgb*=1.+.13*weave;
    roughnessFactor=mix(.73,.31,max(gild,marble));
   `).replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=.69*gild;').replace('#include <opaque_fragment>',`
    if(!inVR&&marble>.05){
      vec2 coord=gl_FragCoord.xy/screenSize;
      vec4 reflection=texture2D(courtImage,vec2(coord.x,1.-coord.y),1.2);
      outgoingLight=mix(outgoingLight,reflection.rgb,marble*reflection.a*mix(.14,.34,pow(1.-abs(normalize(cameraPosition-vLoc).y),2.)));
    }
    #include <opaque_fragment>`)
 }
 scene.traverse(o=>{
  if(!o.isMesh)return
  o.geometry.computeVertexNormals()
  o.material.dispose();o.material=mat;o.castShadow=true;o.receiveShadow=true
 })
 scene.add(sun,new T.HemisphereLight(evening?0xffdfdc:0xddecff,0xffdfba,1.13))
 const simple=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,clippingPlanes:[new T.Plane(new T.Vector3(0,1,0),-.08)]})
 gpu.localClippingEnabled=true
 return {
  xr(active){inXR.value=active},
  render(cam,w,h){
   viewport.value.set(w,h)
   target.setSize(Math.max(1,Math.round(w/4)),Math.max(1,Math.round(h/4)))
   reflected.copy(cam);reflected.position.y*=-1;reflected.rotation.x*=-1
   gpu.shadowMap.autoUpdate=false;scene.overrideMaterial=simple
   gpu.setRenderTarget(target);gpu.render(scene,reflected)
   scene.overrideMaterial=null;gpu.setRenderTarget(null);gpu.shadowMap.autoUpdate=true
   surface.value=target.texture;gpu.render(scene,cam)
  },
  dispose(){simple.dispose();target.dispose();env.dispose();sun.shadow.dispose()}
 }
}
