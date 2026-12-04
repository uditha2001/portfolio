import {mix} from './math.js';

// Normalized cyan-rim heights sampled from the left hemisphere of terralis-ground.webp.
// The two sides are near-symmetric around the zenith. The image is cropped and
// stretched differently on phones; always project through its live CSS rectangle.
const rim=[.998,.783,.641,.529,.438,.364,.301,.248,.203,.165,.136,.116,.098,.092,.087];
export function surfaceHeight(ground,originX,originY,pixelsPerUnit) {
  return (x,z)=>{
    const u=(originX+x*pixelsPerUnit-ground.left)/ground.width;
    const sample=Math.max(0,Math.min(rim.length-1,(Math.min(u,1-u)-.15)/.025));
    const i=Math.floor(sample), y=ground.top+ground.height*mix(rim[i],rim[Math.min(i+1,rim.length-1)],sample-i);
    return ((originY-y)/pixelsPerUnit+.139*z)/.990;
  };
}

// Fit the forward and near rear foot pads to the horizon. The back pad naturally
// sits in perspective between them. The planet's bright rim is a few pixels deep.
export function landingPose(ship,worldWidth,groundAt) {
  const x=-Math.min(2.7,.18*worldWidth);
  const feet=['Nose_GearPivot','Left_GearPivot'].map(name=>{
    const [lx,ly,lz]=ship.nodes.find(n=>n.name===name).translation;
    return [Math.cos(ship.angle)*lx+Math.sin(ship.angle)*lz,ly-.645,-Math.sin(ship.angle)*lx+Math.cos(ship.angle)*lz];
  });
  let bank=0, height=0;
  for(let i=0;i<4;i++) {
    const contacts=feet.map(([px,py,pz])=>{
      const wx=x+Math.cos(bank)*px-Math.sin(bank)*py;
      return groundAt(wx,pz)-Math.cos(bank)*py;
    });
    bank=Math.asin(Math.max(-.7,Math.min(.7,(contacts[1]-contacts[0])/(feet[1][0]-feet[0][0]))));
    height=contacts[0]-Math.sin(bank)*feet[0][0];
  }
  height-=.045;
  const rear=ship.nodes.find(n=>n.name==='Right_GearPivot').translation;
  const rx=Math.cos(ship.angle)*rear[0]+Math.sin(ship.angle)*rear[2];
  const rz=-Math.sin(ship.angle)*rear[0]+Math.cos(ship.angle)*rear[2];
  const ry=rear[1]-.645;
  let rearExtension=0;
  // The far telescopic strut reaches the terrain behind the two supporting pads.
  for(let i=0;i<3;i++) {
    const wx=x+Math.cos(bank)*rx-Math.sin(bank)*(ry-rearExtension);
    rearExtension=Math.max(0,Math.min(.24,ry+(height+Math.sin(bank)*rx-groundAt(wx,rz)+.018)/Math.cos(bank)));
  }
  return {position:[x,height,0],bank,rearExtension};
}
