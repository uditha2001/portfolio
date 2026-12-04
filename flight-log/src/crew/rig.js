import {groundSeatKeys} from './groundSeat.js';
import {compose, interpolate, matrix, multiply, orientation} from './math.js';

const sizes={SCALAR:1,VEC3:3,VEC4:4};
const types={5123:Uint16Array,5126:Float32Array};

export function decodeRig(buffer) {
  const header=new DataView(buffer);
  if(header.getUint32(0,true)!==0x46546c67 || header.getUint32(4,true)!==2) throw new Error('Expected glTF 2 binary');
  const jsonSize=header.getUint32(12,true);
  const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,jsonSize)));
  const binaryOffset=28+jsonSize;
  function read(index) {
    const accessor=gltf.accessors[index], view=gltf.bufferViews[accessor.bufferView];
    const Type=types[accessor.componentType];
    if(!Type || view.byteStride || !sizes[accessor.type]) throw new Error('Unsupported rigid model accessor');
    return new Type(buffer,binaryOffset+(view.byteOffset||0)+(accessor.byteOffset||0),accessor.count*sizes[accessor.type]);
  }
  const nodes=gltf.nodes.map(node=>({
    ...node, translation:new Float32Array(node.translation||[0,0,0]),
    rotation:new Float32Array(node.rotation||[0,0,0,1]), scale:new Float32Array(node.scale||[1,1,1]),
    local:matrix(),world:matrix()
  }));
  const animatedNodes=new Set();
  const clips=new Map(gltf.animations.map(animation=>{
    const tracks=animation.channels.map(({sampler,target})=>{
      animatedNodes.add(target.node);
      const channel=animation.samplers[sampler], times=read(channel.input), values=read(channel.output);
      if(channel.interpolation && channel.interpolation!=='LINEAR') throw new Error('Unsupported interpolation');
      const destination=nodes[target.node][target.path], width=destination.length;
      const keys=Array.from(times,(_,i)=>values.subarray(i*width,(i+1)*width));
      return {times, destination, rotation:target.path==='rotation', value:new Float32Array(width),
        keys:groundSeatKeys(animation.name,nodes[target.node].name,target.path,keys)};
    });
    return [animation.name,{tracks,duration:Math.max(...tracks.map(track=>track.times.at(-1)))}];
  }));
  // Rigid mesh leaves in the supplied model only translate from their joint.
  const hierarchy=[];
  function visit(index,parent){
    const node=nodes[index], source=gltf.nodes[index];
    const translationOnly=node.mesh!==undefined && !node.children && !source.rotation && !source.scale && !animatedNodes.has(index);
    hierarchy.push({node,parent,translationOnly});
    node.children?.forEach(child=>visit(child,node));
  }
  gltf.scenes[gltf.scene].nodes.forEach(index=>visit(index,null));
  const layers=new Map();
  const rig={
    nodes, gltf, read, position:[0,0,0], angle:0, bank:0, visible:true, transform:matrix(),
    play(name,{layer='body',loop=false,reverse=false,fade=.12,atEnd=false}={}) {
      const clip=clips.get(name);
      if(!clip) throw new Error('Missing animation '+name);
      const previous=clip.tracks.map(track=>track.destination.slice());
      layers.set(layer,{clip,previous,loop,reverse,fade,elapsed:atEnd?clip.duration:0});
      rig.update(0);
      return clip.duration;
    },
    update(delta) {
      for(const state of layers.values()) {
        const {clip,loop,reverse,fade,previous}=state;
        state.elapsed+=delta;
        let time=loop ? state.elapsed%clip.duration : Math.min(state.elapsed,clip.duration);
        if(reverse) time=clip.duration-time;
        clip.tracks.forEach(({times,keys,value,rotation,destination},i)=>{
          let end=1;
          while(end<times.length-1 && times[end]<time) ++end;
          const start=end-1;
          const amount=Math.max(0,Math.min(1,(time-times[start])/(times[end]-times[start])));
          interpolate(value,keys[start],keys[end],amount,rotation);
          if(fade && state.elapsed<fade) interpolate(destination,previous[i],value,state.elapsed/fade,rotation);
          else destination.set(value);
        });
      }
    },
    pose() {
      compose(rig.transform,rig.position,orientation(rig.angle,rig.bank),[1,1,1]);
      for(const {node,parent,translationOnly} of hierarchy){
        const p=parent?parent.world:rig.transform;
        if(translationOnly){
          const t=node.translation,m=node.world;
          m.set(p);
          for(let i=0;i<3;i++)m[12+i]=p[i]*t[0]+p[4+i]*t[1]+p[8+i]*t[2]+p[12+i];
        }else{
          compose(node.local,node.translation,node.rotation,node.scale);
          multiply(node.world,p,node.local);
        }
      }
    }
  };
  return rig;
}
