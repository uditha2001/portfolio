import {createHash} from 'node:crypto';

// Keep authoring files intact. Drop unused clip samplers and share identical
// index/normal/animation data when packing the shipping copy of the rigid GLB.
export function packAstronaut(source) {
  const length=source.readUInt32LE(12), json=JSON.parse(source.subarray(20,20+length));
  const bin=source.subarray(28+length);
  const required=new Set(['SitIdle','SitWave','StandUp','Wave','Jump']);
  json.animations=json.animations.filter(a=>required.has(a.name));
  const oldAccessors=json.accessors,oldViews=json.bufferViews;
  const accessors=[],views=[],parts=[],accessorMap=new Map(),identical=new Map();
  let offset=0;
  function accessor(index){
    if(accessorMap.has(index))return accessorMap.get(index);
    const data=oldAccessors[index],view=oldViews[data.bufferView];
    const bytes=bin.subarray(view.byteOffset||0,(view.byteOffset||0)+view.byteLength);
    const key=(view.target||0)+'-'+createHash('sha256').update(bytes).digest('hex');
    let packed=identical.get(key);
    if(packed===undefined){
      packed=views.length;identical.set(key,packed);
      views.push({...view,byteOffset:offset});parts.push(bytes);offset+=bytes.length;
      const pad=(4-offset%4)%4;parts.push(Buffer.alloc(pad));offset+=pad;
    }
    const id=accessors.length;accessorMap.set(index,id);accessors.push({...data,bufferView:packed});return id;
  }
  for(const mesh of json.meshes)for(const p of mesh.primitives){
    p.indices=accessor(p.indices);
    for(const key of Object.keys(p.attributes))p.attributes[key]=accessor(p.attributes[key]);
  }
  for(const a of json.animations)for(const sampler of a.samplers){
    sampler.input=accessor(sampler.input);sampler.output=accessor(sampler.output);
  }
  json.accessors=accessors;json.bufferViews=views;json.buffers=[{byteLength:offset}];
  const description=Buffer.from(JSON.stringify(json));
  const size=Math.ceil(description.length/4)*4, header=Buffer.alloc(20);
  header.writeUInt32LE(0x46546c67);header.writeUInt32LE(2,4);header.writeUInt32LE(28+size+offset,8);
  header.writeUInt32LE(size,12);header.write('JSON',16);
  const chunk=Buffer.alloc(8);chunk.writeUInt32LE(offset);chunk.write('BIN\0',4);
  return Buffer.concat([header,description,Buffer.alloc(size-description.length,32),chunk,...parts]);
}
