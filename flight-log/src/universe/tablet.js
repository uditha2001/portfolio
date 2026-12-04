import { compose, matrix, multiply } from '../crew/math.js';
import { point } from './actorParts.js';

// A low-poly rounded extrusion shared by the casing, display and etched UI.
function roundedPanel(graphics) {
  const positions=[], normals=[], indices=[], outline=[];
  const width=.68, depth=.38, r=.046, h=.015;
  for (let corner=0; corner<4; corner++) {
    const angle=corner*Math.PI/2;
    const cx=Math.sign(Math.cos(angle+Math.PI/4))*(width/2-r);
    const cz=Math.sign(Math.sin(angle+Math.PI/4))*(depth/2-r);
    for (let i=0; i<=4; i++) {
      const a=angle+i*Math.PI/8;
      outline.push([cx+r*Math.cos(a),cz+r*Math.sin(a)]);
    }
  }
  for (const y of [h,-h]) {
    const base=positions.length/3;
    positions.push(0,y,0); normals.push(0,Math.sign(y),0);
    for (const [x,z] of outline) { positions.push(x,y,z); normals.push(0,Math.sign(y),0); }
    outline.forEach((_,i)=>{
      const a=base+i+1, b=base+(i+1)%outline.length+1;
      indices.push(base,y>0?b:a,y>0?a:b);
    });
  }
  outline.forEach(([x,z],i)=>{
    const [nx,nz]=outline[(i+1)%outline.length], base=positions.length/3;
    const dx=nx-x, dz=nz-z, length=Math.hypot(dx,dz);
    positions.push(x,-h,z,x,h,z,nx,h,nz,nx,-h,nz);
    for (let j=0; j<4; j++) normals.push(dz/length,0,-dx/length);
    indices.push(base,base+1,base+2,base,base+2,base+3);
  });
  return graphics.mesh(new Float32Array(positions),new Float32Array(normals),new Uint16Array(indices));
}
export function createTablet(graphics) {
  const panel=roundedPanel(graphics), world=matrix(), local=matrix(), part=matrix();
  const casing=[.14,.23,.31,1], screen=[.025,.28,.39,1], trace=[.23,.85,.91,1];
  const dark=[0,0,0], light=[.025,.09,.13], ink=[.05,.32,.38];
  let origin=[0,0,0];
  function layer(position,scale,color,emission) {
    compose(local,position,[0,0,0,1],scale);
    graphics.draw(panel,multiply(part,world,local),color,emission);
  }
  return {
    get origin() { return origin; },
    pose(grip,torso,activation) {
      const tilt=.19+activation*.14;
      const q=[Math.sin(tilt/2),0,0,Math.cos(tilt/2)];
      const p=point(grip,0,-.08,.018);
      compose(local,[0,0,0],q,[1,1,1]);
      multiply(world,torso,local);
      // Use the wrist's world position for the right grip. The torso supplies
      // orientation so the screen stays level while the other hand waves.
      world[12]=p[0]-world[0]*.335+world[8]*.055;
      world[13]=p[1]-world[1]*.335+world[9]*.055+.022;
      world[14]=p[2]-world[2]*.335+world[10]*.055;
      origin=point(world,0,.027,.035);
      light[1]=.09+activation*.32;
      light[2]=.13+activation*.40;
    },
    draw() {
      graphics.draw(panel,world,casing,dark);
      layer([0,.017,0],[.91,.18,.85],screen,light);
      layer([-.135,.021,-.073],[.27,.05,.027],trace,ink);
      layer([-.167,.021,-.039],[.18,.05,.016],trace,ink);
      layer([.15,.021,.061],[.23,.05,.018],trace,ink);
    }
  };
}
