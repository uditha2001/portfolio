const palette = {
  'Porcelain spacesuit': [.886,.910,.941,1], 'Lavender seam': [.42,.54,.68,1],
  'Deep violet gasket': [.085,.14,.22,1], 'Plum visor': [.025,.078,.15,1],
  'Helmet pearl rim': [.84,.94,.98,1], 'Cyan indicator': [.13,.83,.93,1],
  'Indigo panel': [.11,.25,.45,1], 'Warm amber indicator': [.95,.63,.31,1],
  'Visor reflection': [.49,.77,.86,1], 'Visor soft reflection': [.16,.42,.60,1]
};
const dark = [0,0,0];
export function point(m,x,y,z) {
  return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];
}

// Each part is convex. Projecting its directional extremes gives a compact
// silhouette that follows the current joint, including both waving mittens.
function supports(positions) {
  const indices = new Set();
  for (let x=-1; x<=1; x++) for (let y=-1; y<=1; y++) for (let z=-1; z<=1; z++) {
    if (!x && !y && !z) continue;
    let best=-Infinity, index=0;
    for (let i=0; i<positions.length; i+=3) {
      const score=x*positions[i]+y*positions[i+1]+z*positions[i+2];
      if (score>best) { best=score; index=i; }
    }
    indices.add(index);
  }
  return [...indices].map(i=>positions.subarray(i,i+3));
}
function withinHull(points,x,y) {
  const angles=points.map(p=>Math.atan2(p[1]-y,p[0]-x)).sort((a,b)=>a-b);
  if (angles[0]+2*Math.PI-angles.at(-1)>Math.PI) return false;
  return angles.every((v,i)=>!i || v-angles[i-1]<=Math.PI);
}
export function buildSuit(rig,graphics) {
  let vertexCount=0,indexCount=0;
  for(const node of rig.nodes){
    if(node.mesh===undefined)continue;
    for(const p of rig.gltf.meshes[node.mesh].primitives){
      vertexCount+=rig.gltf.accessors[p.attributes.POSITION].count;
      indexCount+=rig.gltf.accessors[p.indices].count;
    }
  }
  if(vertexCount>65535)throw new Error('Suit exceeds mesh index limit');
  const joints=[], vertices=new Float32Array(vertexCount*3), normalsOut=new Float32Array(vertexCount*3);
  const indices=new Uint16Array(indexCount),paint=new Float32Array(vertexCount*7);
  let vertexOffset=0,indexOffset=0;
  const surfaces=[], pickParts=[], parents=[];
  rig.nodes.forEach((node,i)=>node.children?.forEach(child=>{ parents[child]=i; }));
  rig.nodes.forEach((node,i)=>{
    if (node.mesh===undefined) return;
    for (const primitive of rig.gltf.meshes[node.mesh].primitives) {
      const positions=rig.read(primitive.attributes.POSITION), normals=rig.read(primitive.attributes.NORMAL);
      const material=rig.gltf.materials[primitive.material], joint=rig.nodes[parents[i]];
      let slot=joints.indexOf(joint);
      if(slot<0){slot=joints.length;joints.push(joint);}
      const color=palette[material.name]||material.pbrMetallicRoughness.baseColorFactor;
      const emission=material.emissiveFactor||dark, offset=vertexOffset;
      normalsOut.set(normals,offset*3);
      for(let j=0;j<positions.length;j+=3){
        const v=vertexOffset*3,p=vertexOffset*7;
        for(let k=0;k<3;k++){
          vertices[v+k]=positions[j+k]+node.translation[k];
          paint[p+1+k]=color[k];paint[p+4+k]=emission[k];
        }
        paint[p]=slot;vertexOffset++;
      }
      for(const index of rig.read(primitive.indices))indices[indexOffset++]=index+offset;
      if (/boot sole|boot toe|lower torso| thigh| shin/.test(node.name)) surfaces.push({node,positions});
      if (/Helmet shell|Helmet visor gasket|Plum glass visor|Helmet comms| torso|Backpack shell| sleeve| mitten| boot| thigh| shin/.test(node.name)) {
        pickParts.push({node,points:supports(positions),rect:null});
      }
    }
  });
  if(joints.length>16)throw new Error('Suit exceeds joint palette limit');
  const suit=graphics.suitMesh(vertices,normalsOut,indices,paint);
  const matrices=new Float32Array(joints.length*16);
  return {
    groundCorrection(radius) {
      let correction=-Infinity;
      for (const {node:{world:m}, positions:p} of surfaces) {
        for (let i=0; i<p.length; i+=3) {
          const x=m[0]*p[i]+m[4]*p[i+1]+m[8]*p[i+2]+m[12];
          const y=m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13];
          const z=m[2]*p[i]+m[6]*p[i+1]+m[10]*p[i+2]+m[14];
          const surface=Math.sqrt(Math.max(0,radius*radius-x*x-z*z))-radius;
          correction=Math.max(correction,surface-y);
        }
      }
      return correction;
    },
    draw() {
      joints.forEach((joint,i)=>matrices.set(joint.world,i*16));
      graphics.drawSuit(suit,matrices);
      pickParts.forEach(p=>{ p.rect=null; });
    },
    hit(x,y) {
      for (const part of pickParts) {
        if (!part.rect) {
          part.projected=part.points.map(p=>graphics.project(point(part.node.world,...p)));
          const xs=part.projected.map(p=>p[0]), ys=part.projected.map(p=>p[1]);
          part.rect=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
        }
        const [left,top,right,bottom]=part.rect;
        if (x>=left && x<=right && y>=top && y<=bottom && withinHull(part.projected,x,y)) return true;
      }
      return false;
    }
  };
}
