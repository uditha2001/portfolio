import { decodeRig } from '../crew/rig.js';
import { ease, interpolate, mix } from '../crew/math.js';
import { buildSuit, point } from './actorParts.js';
import { createTablet } from './tablet.js';

function rotation(pitch,turn,roll) {
  const k=Math.PI/360;
  const x=Math.sin(pitch*k), X=Math.cos(pitch*k);
  const y=Math.sin(turn*k), Y=Math.cos(turn*k);
  const z=Math.sin(roll*k), Z=Math.cos(roll*k);
  return [x*Y*Z-X*y*z,X*y*Z+x*Y*z,X*Y*z-x*y*Z,X*Y*Z+x*y*z];
}

export async function createActor(graphics, signal) {
  const response=await fetch('./models/astronaut.glb',{signal});
  if (!response.ok) throw new Error('Astronaut model unavailable');
  const data=await response.arrayBuffer();
  signal?.throwIfAborted();
  const rig=decodeRig(data), suit=buildSuit(rig,graphics), tablet=createTablet(graphics);
  const joints=Object.fromEntries(rig.nodes.filter(node=>node.children).map(node=>[node.name,node]));
  let phase='JUMPING', elapsed=0, duration=0, rate=1, groundRadius=1.62;
  let pendingWave=false, projecting=false, settling=0, interruptedLift=0;
  let lift=0, lastActivation=0, reduced=false;
  rig.angle=-.18;

  function start(next,clip,options={},speed=1) {
    phase=next; elapsed=0; rate=speed;
    duration=rig.play(clip,options)/speed;
  }
  function idle(fade=.14) {
    start('SEATED_IDLE','SitIdle',{loop:true,fade});
    // One small breathing cycle settles the body; the renderer can then sleep.
    settling=duration;
    if (pendingWave && !reduced) {
      pendingWave=false;
      start('HOVER_WAVE','SitWave',{fade:.13});
    }
  }
  function advance(dt) {
    let left=dt;
    while (left>0) {
      if (phase==='SEATED_IDLE' || projecting) {
        const step=Math.min(settling,left);
        rig.update(step);
        settling=Math.max(0,settling-step);
        if (projecting) elapsed+=left;
        break;
      }
      const step=Math.min(left,Math.max(0,duration-elapsed));
      rig.update(step*rate); elapsed+=step; left-=step;
      if (phase==='JUMPING' && elapsed*rate>=.78) phase='LANDING';
      if (elapsed+1e-7<duration) break;
      if (phase==='LANDING' || phase==='JUMPING') start('GREETING','Wave',{fade:.10},1.17);
      else if (phase==='GREETING') start('SITTING','StandUp',{reverse:true,fade:.12});
      else idle();
    }
  }
  function pose(activation) {
    const progress=ease(Math.min(1,activation*2.4));
    const approach=projecting ? ease(Math.min(1,elapsed/.42)) : 1;
    const hold=(name,pitch,turn,roll,weight=1)=>{
      const r=joints[name].rotation;
      interpolate(r,r,rotation(pitch,turn,roll),weight,true);
    };
    // The right glove carries the tablet even during the entrance. The authored
    // left arm remains free for the jump, greeting and seated wave.
    hold('R_Shoulder',mix(-17,-45,progress),-7,7);
    hold('R_Elbow',mix(-67,-81,progress),-7,-5);
    if (projecting) {
      hold('L_Shoulder',-42,7,-7,progress*approach);
      hold('L_Elbow',-80,7,5,progress*approach);
      hold('Head',14,-3,-2,progress*approach);
    }
    rig.position[1]=0;
    rig.pose();
    if (phase==='JUMPING' || phase==='LANDING') {
      const arc=Math.max(0,Math.min(1,(elapsed*rate-.25)/.78));
      lift=.52*4*arc*(1-arc);
    } else lift=projecting ? interruptedLift*(1-approach) : 0;
    // Fit the contact surface of both boots and the seated body to the globe.
    // Matrices already contain their joint poses, so a vertical shift suffices.
    const offset=suit.groundCorrection(groundRadius)+lift;
    for (const node of rig.nodes) node.world[13]+=offset;
    tablet.pose(joints.R_Wrist.world,joints.Torso.world,progress);
  }
  start('JUMPING','Jump',{fade:0});
  pose(0);
  return {
    get phase() { return phase; },
    // Clear the right earpiece, on the opposite side from the waving hand.
    get greetingAnchor() { return point(joints.Head.world,.75,.70,.02); },
    get origin() { return tablet.origin; },
    get animating() {
      return !reduced && (settling>0 || (!projecting && phase!=='SEATED_IDLE'));
    },
    setGroundRadius(radius) { if (radius>0) groundRadius=radius; },
    wave() {
      if (projecting || reduced) return false;
      if (phase==='SEATED_IDLE') start('HOVER_WAVE','SitWave',{fade:.13});
      else pendingWave=true;
      return true;
    },
    update(dt,activation=0,reducedMotion=false) {
      reduced=reducedMotion;
      if (activation>0 && !projecting) {
        pendingWave=false; projecting=true;
        interruptedLift=reduced ? 0 : lift;
        start('TABLET_ACTIVATION','SitIdle',{fade:reduced?0:.40});
        settling=reduced?0:.45;
      } else if (!activation && projecting) {
        projecting=false; interruptedLift=0; idle(reduced?0:.12);
      }
      if (reduced) {
        pendingWave=false; lift=0;
        if (!projecting && phase!=='SEATED_IDLE') idle(0);
        if (projecting) elapsed=1;
        settling=0;
      }
      if (!reduced && dt>0) advance(dt);
      else rig.update(0);
      if (projecting) phase=activation>=1 ? 'TABLET_ACTIVE' : 'TABLET_ACTIVATION';
      if (projecting && activation<lastActivation) phase='RETURNING_HOME';
      lastActivation=activation;
      pose(activation);
    },
    draw() { suit.draw(); tablet.draw(); },
    hit(x,y) { return suit.hit(x,y); }
  };
}
