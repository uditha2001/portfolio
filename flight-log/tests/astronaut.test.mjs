import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {packAstronaut} from '../tools/astronaut.mjs';
import {decodeRig} from '../src/crew/rig.js';
import {createActor} from '../src/universe/actor.js';

const original=await readFile(new URL('../public/models/astronaut.glb',import.meta.url));
const packed=packAstronaut(original);
const asBuffer=bytes=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);

test('shipping GLB keeps the original geometry and active clip data',()=>{
  const source=decodeRig(asBuffer(original)),runtime=decodeRig(asBuffer(packed));
  assert.ok(packed.length<original.length);
  assert.deepEqual(runtime.gltf.nodes,source.gltf.nodes);
  for(let i=0;i<source.gltf.meshes.length;i++){
    const before=source.gltf.meshes[i].primitives[0],after=runtime.gltf.meshes[i].primitives[0];
    assert.deepEqual(runtime.read(after.indices),source.read(before.indices));
    for(const name of Object.keys(before.attributes)){
      assert.deepEqual(runtime.read(after.attributes[name]),source.read(before.attributes[name]));
    }
  }
  assert.equal(runtime.gltf.animations.length,5);
  for(const a of runtime.gltf.animations){
    const reference=source.gltf.animations.find(clip=>clip.name===a.name);
    a.samplers.forEach((sampler,i)=>{
      assert.deepEqual(runtime.read(sampler.input),source.read(reference.samplers[i].input));
      assert.deepEqual(runtime.read(sampler.output),source.read(reference.samplers[i].output));
    });
  }
});

test('entrance, re-armed wave and interrupted activation use the shipping rig',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response(packed));
  let suitDraws=0;
  const graphics={mesh:()=>({}),draw:()=>{},suitMesh:(vertices,normals,indices,paint)=>{
    assert.equal(normals.length,vertices.length);
    assert.equal(paint.length,vertices.length/3*7);
    assert.ok(indices.every(i=>i<vertices.length/3));
    return {};
  },drawSuit:(_,joints)=>{assert.ok(joints.length<=256);suitDraws++;},project:([x,y])=>[x,y,0]};
  const actor=await createActor(graphics,new AbortController().signal);
  actor.draw();assert.equal(suitDraws,1);
  const phases=new Set();
  for(let i=0;i<235;i++){
    actor.update(1/60,0,false);phases.add(actor.phase);
  }
  assert.deepEqual([...phases],['JUMPING','LANDING','GREETING','SITTING','SEATED_IDLE']);
  for(let repeat=0;repeat<2;repeat++){
    assert.ok(actor.wave());
    assert.equal(actor.phase,'HOVER_WAVE');
    for(let i=0;i<115;i++)actor.update(1/60,0,false);
    assert.equal(actor.phase,'SEATED_IDLE');
  }
  const rest=actor.origin.slice();
  actor.wave();
  for(let i=1;i<=60;i++)actor.update(1/60,i/60,false);
  assert.equal(actor.phase,'TABLET_ACTIVE');
  assert.ok(actor.origin[1]>rest[1]);
  actor.update(1/60,0,true);
  assert.equal(actor.phase,'SEATED_IDLE');
  assert.equal(actor.animating,false);
});
