// The supplied seated clips bend the knees 83 degrees for a chair. On the open
// Terralis horizon there is no chair, so show the boots out in front of the body.
// Adjust only ground sitting and the matching endpoint of StandUp. Cockpit,
// boarding, exit and walking keep the authored joint transforms.
export function groundSeatKeys(clip,node,path,keys) {
  if(!['SitIdle','SitWave','StandUp'].includes(clip)) return keys;
  const groundKey=(key,index)=>{
    if(clip==='StandUp' && index!==0) return key;
    if(node==='Astronaut_Root' && path==='translation') return [key[0],key[1]-.10,key[2]];
    if(path!=='rotation') return key;
    const side=node.startsWith('L_')?-1:1;
    const rotation=(pitch,turn=0)=>{
      const x=pitch*Math.PI/360, y=turn*Math.PI/360;
      return new Float32Array([Math.sin(x)*Math.cos(y), Math.sin(y)*Math.cos(x),
        -Math.sin(y)*Math.sin(x), Math.cos(x)*Math.cos(y)]);
    };
    if(node.endsWith('_Hip')) return rotation(-88,side*37);
    if(node.endsWith('_Knee')) return rotation(25);
    if(node.endsWith('_Ankle')) return rotation(-6);
    return key;
  };
  return keys.map(groundKey);
}
