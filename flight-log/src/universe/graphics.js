import { matrix } from '../crew/math.js';
import { makeEarthAtlas } from './atlas.js';
import { cameraTransform, cross, scaledAt, sphereGeometry, unit } from './geometry.js';
import { actorFragment, suitFragment, suitVertex, plainFragment, plainVertex, vertex, worldFragment } from './shaders.js';

const WHITE=[1,1,1,1], BLACK=[0,0,0];
const RING_STEPS=112;

// One context owns all buffers, programs and the compact geographic atlas.
export function createGraphics(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:false,
    premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
  if(!gl) throw new Error('WebGL unavailable');
  const compiler=gl.getExtension('KHR_parallel_shader_compile');
  const buffers=[], programs=[], textures=[];
  let current=null, width=1, height=1, revision=0;
  let eye=[0,1,6], target=[0,0,0], fov=40;
  let basis=cameraTransform(eye,target,fov,1);

  function program(vert,frag) {
    const id=gl.createProgram();

    for(const [type,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(id,shader);
      gl.deleteShader(shader);
    }
    // Shared attribute bindings also allow rigid actor meshes to reuse buffers.
    gl.bindAttribLocation(id,0,'aPosition');
    gl.bindAttribLocation(id,1,'aNormal');
    gl.bindAttribLocation(id,2,'aJoint');
    gl.bindAttribLocation(id,3,'aColor');
    gl.bindAttribLocation(id,4,'aEmission');
    gl.linkProgram(id);
    const p={id,inputs:{},revision:-1};
    programs.push(p);
    return p;
  }
  async function ready(signal) {
    while(compiler&&programs.some(p=>!gl.getProgramParameter(p.id,compiler.COMPLETION_STATUS_KHR))){
      signal.throwIfAborted();
      if(gl.isContextLost())throw new Error('WebGL context lost');
      await new Promise(resolve=>setTimeout(resolve,16));
    }
    signal.throwIfAborted();
    for(const {id,inputs} of programs){
      if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(id)||'Scene shader unavailable');
      const count=gl.getProgramParameter(id,gl.ACTIVE_UNIFORMS);
      for(let i=0;i<count;i++){
        const {name}=gl.getActiveUniform(id,i);
        inputs[name]=gl.getUniformLocation(id,name);
      }
    }
  }
  function buffer(type,data) {
    const b=gl.createBuffer();
    buffers.push(b);
    gl.bindBuffer(type,b);
    gl.bufferData(type,data,gl.STATIC_DRAW);
    return b;
  }
  function mesh(positions,normals,indices) {
    const position=buffer(gl.ARRAY_BUFFER,positions);
    return {position,normal:normals && (normals===positions ? position : buffer(gl.ARRAY_BUFFER,normals)),
      index:indices && buffer(gl.ELEMENT_ARRAY_BUFFER,indices),count:indices ? indices.length : positions.length/3};
  }
  function bind(p) {
    if(current!==p){gl.useProgram(p.id);current=p;}
    if(p.revision!==revision) {
      if(p.inputs.uVP)gl.uniformMatrix4fv(p.inputs.uVP,false,basis.viewProjection);
      if(p.inputs.uEye) gl.uniform3fv(p.inputs.uEye,eye);
      p.revision=revision;
    }
  }
  function submit(handle,mode,normal) {
    gl.bindBuffer(gl.ARRAY_BUFFER,handle.position);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
    if(normal) {
      gl.enableVertexAttribArray(1);
      gl.bindBuffer(gl.ARRAY_BUFFER,handle.normal);
      gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);
    } else gl.disableVertexAttribArray(1);
    if(handle.index) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,handle.index);
      gl.drawElements(mode,handle.count,gl.UNSIGNED_SHORT,0);
    } else gl.drawArrays(mode,0,handle.count);
  }

  function dispose() {
    buffers.forEach(b=>gl.deleteBuffer(b));
    programs.forEach(p=>gl.deleteProgram(p.id));
    textures.forEach(t=>gl.deleteTexture(t));
    buffers.length=programs.length=textures.length=0;
  }
  let actor, suit, sphere, plain, globe, smallSphere, circle, glow, cone;
  try {
    actor=program(vertex,actorFragment);
    suit=program(suitVertex,suitFragment);
    const derivatives=!!gl.getExtension('OES_standard_derivatives');
    const aa=derivatives ? 'clamp(fwidth(coord)*frequency,.006,.12)' : '.019';
    sphere=program(vertex,(derivatives?'#extension GL_OES_standard_derivatives : enable\n':'')+worldFragment.replace('AA_LINE',aa));
    plain=program(plainVertex,plainFragment);
    const uploadSphere=(cols,rows)=>{
      const g=sphereGeometry(cols,rows);
      return mesh(g.positions,g.positions,g.indices);
    };
    globe=uploadSphere(64,32);
    smallSphere=uploadSphere(24,14);
    const points=[];
    for(let i=0;i<RING_STEPS;i++){
      const theta=i*Math.PI*2/RING_STEPS;
      points.push(Math.cos(theta),0,Math.sin(theta));
    }
    circle=mesh(new Float32Array(points));
    glow=mesh(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]));
    const wall=[], faces=[];
    for(let i=0;i<=24;i++){
      const a=i*Math.PI/12,x=Math.cos(a),z=Math.sin(a);
      wall.push(x*.035,0,z*.035,x,1,z);
      if(i<24){const k=i*2;faces.push(k,k+1,k+2,k+1,k+3,k+2);}
    }
    cone=mesh(new Float32Array(wall),null,new Uint16Array(faces));
    const atlas=gl.createTexture();textures.push(atlas);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,makeEarthAtlas());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  } catch(error) { dispose(); throw error; }

  gl.enableVertexAttribArray(0);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const begin=()=>{
    gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  };
  function camera(nextEye,nextTarget,nextFov=40,shiftX=0,shiftY=0) {
    eye=nextEye;target=nextTarget;fov=nextFov;
    basis=cameraTransform(eye,target,fov,width/height,shiftX,shiftY);revision++;
  }
  function resize(w,h,dpr=1) {
    width=Math.max(1,w);height=Math.max(1,h);
    const ratio=Math.min(1.5,dpr);
    const pw=Math.max(1,Math.round(width*ratio)),ph=Math.max(1,Math.round(height*ratio));
    if(canvas.width!==pw)canvas.width=pw;
    if(canvas.height!==ph)canvas.height=ph;
    gl.viewport(0,0,pw,ph);
    camera(eye,target,fov);
  }
  function project([x,y,z]) {
    const m=basis.viewProjection, w=m[3]*x+m[7]*y+m[11]*z+m[15];
    if(w<=0) return [-10000,-10000,2];
    const clip=(k)=>(m[k]*x+m[k+4]*y+m[k+8]*z+m[k+12])/w;
    return [(clip(0)+1)*width/2,(1-clip(1))*height/2,clip(2)];
  }
  function draw(handle,model,color=WHITE,emission=BLACK) {
    bind(actor);
    gl.uniformMatrix4fv(actor.inputs.uModel,false,model);
    gl.uniform4fv(actor.inputs.uColor,color);
    gl.uniform3fv(actor.inputs.uEmission,emission);
    gl.disable(gl.CULL_FACE);gl.depthMask(color[3]>=.998);
    submit(handle,gl.TRIANGLES,true);
  }
  function flat(handle,model,mode,color,style=0) {
    bind(plain);
    gl.uniformMatrix4fv(plain.inputs.uModel,false,model);
    gl.uniform4fv(plain.inputs.uColor,color);gl.uniform1f(plain.inputs.uMode,style);
    gl.disable(gl.CULL_FACE);gl.depthMask(false);
    submit(handle,mode,false);
  }
  function halo(p,r,color) {
    const distance=Math.hypot(eye[0]-p[0],eye[1]-p[1],eye[2]-p[2]);
    if(distance<=r*1.05) return;
    const s=1.30*r*distance/Math.sqrt(distance*distance-r*r);
    const {right,up}=basis;
    const model=new Float32Array([...right.map(x=>x*s),0, ...up.map(x=>x*s),0, 0,0,1,0, ...p,1]);
    flat(glow,model,gl.TRIANGLE_STRIP,color,1);
  }
  function surface(p,r,style,highlight=0) {
    if(r<=0) return;
    halo(p,r,[.12,.81,1,style===-1?.70:style===-2?.37:.23+.23*highlight]);
    bind(sphere);
    gl.uniformMatrix4fv(sphere.inputs.uModel,false,scaledAt(p,r));
    gl.uniform1f(sphere.inputs.uStyle,style);
    gl.uniform1f(sphere.inputs.uHighlight,highlight);
    gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.depthMask(true);
    submit(style===-2?globe:smallSphere,gl.TRIANGLES,true);
  }
  function ring(p,r,yaw,tilt,color) {
    const c=Math.cos(yaw),s=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
    const model=new Float32Array([r*c*ct,r*st,-r*s*ct,0, 0,1,0,0, r*s,0,r*c,0, ...p,1]);
    flat(circle,model,gl.LINE_LOOP,color);
  }
  function planet(p,r,style,highlight=0) {
    surface(p,r,style,highlight);
    if(style===2){
      ring(p,r*1.52,.17,.36,[.95,.72,.51,.85]);
      ring(p,r*1.66,.17,.36,[.92,.73,.59,.48]);
    } else if(style===-1) ring(p,r*1.37,.17,-.23,[.5,.95,1,.70]);
  }
  function beam(from,to,width,strength=1) {
    if(strength<=.001) return;
    const axis=to.map((v,i)=>v-from[i]);
    const y=unit(axis), x=unit(cross(y,Math.abs(y[1])>.9 ? [1,0,0]:[0,1,0])), z=cross(x,y);
    const model=matrix();
    model.set([...x.map(v=>v*width),0,...axis,0,...z.map(v=>v*width),0,...from,1]);
    flat(cone,model,gl.TRIANGLES,[.13,.84,1,.075*strength],2);
    halo(from,Math.max(.036,width*.16),[.2,.94,1,.7*strength]);
  }
  function suitMesh(positions,normals,indices,attributes){
    return {...mesh(positions,normals,indices),paint:buffer(gl.ARRAY_BUFFER,attributes)};
  }
  function drawSuit(handle,joints){
    bind(suit);
    gl.uniformMatrix4fv(suit.inputs['uJoints[0]'],false,joints);
    gl.bindBuffer(gl.ARRAY_BUFFER,handle.paint);
    gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,1,gl.FLOAT,false,28,0);
    gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,3,gl.FLOAT,false,28,4);
    gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.FLOAT,false,28,16);
    gl.disable(gl.CULL_FACE);gl.depthMask(true);
    submit(handle,gl.TRIANGLES,true);
    for(let i=2;i<=4;i++)gl.disableVertexAttribArray(i);
  }
  return {ready,resize,camera,project,begin,mesh,draw,suitMesh,drawSuit,earth:(p,r)=>surface(p,r,-2),planet,ring,beam,dispose};
}

