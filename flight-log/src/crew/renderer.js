import {crewBufferSize} from './quality.js';
import {decodeRig} from './rig.js';

const vertex=`
attribute vec3 aPosition, aNormal;
uniform mat4 uWorld;
uniform vec4 uProjection;
varying vec3 vNormal;
void main() {
  vec3 p=(uWorld*vec4(aPosition,1.)).xyz;
  // A shallow elevated view shows both the feet on the surface and the seat.
  gl_Position=vec4(p.x*uProjection.x+uProjection.z,(p.y*.990-p.z*.139)*uProjection.y+uProjection.w,-(p.z*.990+p.y*.139)*.025,1.);
  vNormal=mat3(uWorld)*aNormal;
}`;
const fragment=`
precision mediump float;
uniform vec4 uColor;
uniform vec3 uEmission;
varying vec3 vNormal;
void main() {
  vec3 n=normalize(vNormal);
  float diffuse=max(0.,dot(n,normalize(vec3(-.45,.8,.9))));
  float rim=pow(1.-abs(n.z),3.);
  vec3 base=pow(uColor.rgb,vec3(.70));
  vec3 lit=base*(vec3(.57,.52,.69)+vec3(.52,.51,.48)*diffuse);
  gl_FragColor=vec4(min(lit+rim*vec3(.04,.09,.13)+uEmission*.35,vec3(1.)),uColor.a);
}`;

export function createRenderer(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,
    depth:true,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
  if(!gl) throw new Error('WebGL unavailable');
  const program=gl.createProgram(), buffers=[], rigs=[];
  function shader(type,source) {
    const s=gl.createShader(type);
    gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,vertex);shader(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw new Error('Crew shader unavailable');
  }
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const uniforms=Object.fromEntries(['World','Color','Emission','Projection'].map(n=>[n,gl.getUniformLocation(program,'u'+n)]));
  const pos=gl.getAttribLocation(program,'aPosition'), normal=gl.getAttribLocation(program,'aNormal');
  gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(normal);
  function upload(type,data) {
    const buffer=gl.createBuffer();buffers.push(buffer);gl.bindBuffer(type,buffer);gl.bufferData(type,data,gl.STATIC_DRAW);return buffer;
  }
  function load(buffer) {
    const rig=decodeRig(buffer), primitives=[];
    rig.nodes.forEach(node=>{
      if(node.mesh===undefined) return;
      rig.gltf.meshes[node.mesh].primitives.forEach(primitive=>{
        const indices=rig.read(primitive.indices), material=rig.gltf.materials[primitive.material];
        primitives.push({node,color:material.pbrMetallicRoughness.baseColorFactor,emissive:material.emissiveFactor||[0,0,0],
          transparent:material.alphaMode==='BLEND',doubleSided:!!material.doubleSide||!!material.doubleSided,
          position:upload(gl.ARRAY_BUFFER,rig.read(primitive.attributes.POSITION)),normal:upload(gl.ARRAY_BUFFER,rig.read(primitive.attributes.NORMAL)),
          index:upload(gl.ELEMENT_ARRAY_BUFFER,indices),count:indices.length});
      });
    });
    rigs.push({rig,primitives});
    return rig;
  }
  function draw() {
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    for(const {rig} of rigs) if(rig.visible) rig.pose();
    for(const transparent of [false,true]) {
      gl.depthMask(!transparent);
      for(const {rig,primitives} of rigs) {
        if(!rig.visible) continue;
        for(const mesh of primitives) {
          if(mesh.transparent!==transparent) continue;
          if(mesh.doubleSided) gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);
          gl.uniformMatrix4fv(uniforms.World,false,mesh.node.world);
          gl.uniform4fv(uniforms.Color,mesh.color);gl.uniform3fv(uniforms.Emission,mesh.emissive);
          gl.bindBuffer(gl.ARRAY_BUFFER,mesh.position);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
          gl.bindBuffer(gl.ARRAY_BUFFER,mesh.normal);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,0,0);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.index);gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
        }
      }
    }
    gl.depthMask(true);
  }
  return {load,draw,
    resize(tier) {
      const rect=canvas.getBoundingClientRect();
      if(rect.width===0||rect.height===0) return;
      const [w,h]=crewBufferSize(rect.width,rect.height,window.devicePixelRatio,tier);
      const cap=({low:240,medium:360,high:480})[tier]||360, scale=Math.min(1,cap/Math.max(w,h));
      const pixelWidth=Math.max(1,Math.round(w*scale)),pixelHeight=Math.max(1,Math.round(h*scale));
      if(canvas.width!==pixelWidth) canvas.width=pixelWidth;
      if(canvas.height!==pixelHeight) canvas.height=pixelHeight;
      gl.viewport(0,0,canvas.width,canvas.height);
      // This transparent canvas follows the actor. Its projection matches the
      // CPU-rendered first frame and the cockpit portrait pixel for pixel.
      const heroHeight=rect.width/1.10;
      gl.uniform4f(uniforms.Projection,2*heroHeight/(2.17*rect.width),2*heroHeight/(2.17*rect.height),
        0,1-2*1.16*heroHeight/rect.height);
    },
    dispose() {
      buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
