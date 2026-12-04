import {landingPose} from './landing.js';
import {ease, mix, pointBetween} from './math.js';

const home=[0,0,0], homeAngle=.42, shipAngle=1.03;
const beat=(duration,move)=>({duration,move});
const tween=(duration,fn)=>beat(duration,t=>fn(ease(t)));

export function createFlight(pilot,ship,action,worldWidth,onComplete,groundAt=()=>0) {
  // The ship is a separate moving group; the glTF root remains free for its clips.
  let dock, dockBank, rearExtension, rearGear;
  const approach=[-worldWidth-5,4,0], departure=[worldWidth+5,4,0];
  let attached=false;
  function seatPilot() {
    pilot.position=ship.anchor('Pilot_Anchor');
    pilot.angle=ship.angle;pilot.bank=ship.bank;
  }
  function moveShip(a,b,t) {
    const landed=b===dock?t:1-t;
    ship.bank=dockBank*landed;rearGear.scale[1]=1+landed*rearExtension/.645;
    ship.position=pointBetween(a,b,t);
    if(attached) seatPilot();
  }
  function prepareShip(flying) {
    ship.visible=true;ship.angle=shipAngle;ship.bank=0;
    ({position:dock,bank:dockBank,rearExtension}=landingPose(ship,worldWidth,groundAt));
    rearGear=ship.nodes.find(n=>n.name==='Right_GearPivot');rearGear.scale[1]=1;
    ship.play('CloseCockpit',{layer:'canopy',atEnd:true,fade:0});
    ship.play(flying?'RetractGear':'DeployGear',{layer:'gear',atEnd:true,fade:0});
    ship.play(flying?'Cruise':'EngineStop',{layer:'engine',loop:flying,atEnd:true,fade:0});
  }
  function* land() {
    yield tween(1.22,t=>{
      moveShip(approach,dock,t);
      ship.position[1]+=Math.sin(Math.PI*t)*.45;
      if(attached) seatPilot();
    });
    yield beat(ship.play('EngineStop',{layer:'engine'}));
    yield beat(ship.play('OpenCockpit',{layer:'canopy'}));
  }
  function* lift() {
    yield beat(ship.play('CloseCockpit',{layer:'canopy'}));
    yield beat(ship.play('EngineStart',{layer:'engine'}));
    ship.play('RetractGear',{layer:'gear'});ship.play('Boost',{layer:'engine'});
    yield beat(1.05,t=>moveShip(dock,departure,t*t));
  }
  function* steps() {
    pilot.visible=true;pilot.angle=homeAngle;pilot.bank=0;pilot.position=home;
    pilot.play('SitIdle',{loop:true,fade:0});
    if(action==='greeting') {
      yield beat(.33);
      yield beat(pilot.play('SitWave'));
      pilot.play('SitIdle',{loop:true});
    } else if(action==='depart'||action==='return') {
      const returning=action==='return';
      prepareShip(true);
      attached=returning;
      ship.position=approach;
      if(attached) {pilot.play('PilotIdle',{loop:true,fade:0});seatPilot();}
      ship.play('DeployGear',{layer:'gear'});
      yield* land();
      // Use the camera-facing port side of the symmetric hull for a rightward heading.
      const door=ship.anchor('Boarding_Anchor',-1), entry=ship.anchor('Cockpit_Entry',-1), seat=ship.anchor('Pilot_Anchor');
      function walkTo(from,to,t) {
        const p=pointBetween(from,to,t), clearance=1.6*Math.sin(Math.PI*t);
        p[2]+=clearance;p[1]+=clearance*.139/.990;
        return p;
      }
      // Both paths meet the same local anchors. At handoff the world position is identical.
      if(returning) {
        attached=false;
        const climbTime=pilot.play('ExitShip');
        yield tween(climbTime,t=>{
          pilot.position=t<.45?pointBetween(seat,entry,t/.45):pointBetween(entry,door,(t-.45)/.55);
          pilot.angle=mix(shipAngle,1.15,t);pilot.bank=mix(dockBank,0,t);
        });
        pilot.play('Walk',{loop:true});
        ship.play('CloseCockpit',{layer:'canopy'});
        yield tween(1.16,t=>{pilot.position=walkTo(door,home,t);pilot.angle=mix(1.15,homeAngle,Math.max(0,3*t-2));});
        const sitTime=pilot.play('StandUp',{reverse:true});
        ship.play('EngineStart',{layer:'engine'});
        yield beat(sitTime);
        pilot.play('SitIdle',{loop:true});
        ship.play('RetractGear',{layer:'gear'});ship.play('Boost',{layer:'engine'});
        yield beat(.92,t=>moveShip(dock,departure,t*t));
        ship.visible=false;
      } else {
        yield beat(pilot.play('StandUp'));
        pilot.play('Walk',{loop:true});
        yield tween(1.16,t=>{pilot.position=walkTo(home,door,t);pilot.angle=mix(homeAngle,-1.35,Math.min(1,3*t));});
        yield tween(pilot.play('BoardShip'),t=>{
          pilot.position=t<.6?pointBetween(door,entry,t/.6):pointBetween(entry,seat,(t-.6)/.4);
          pilot.angle=mix(-1.35,shipAngle,t);pilot.bank=mix(0,dockBank,t);
        });
        attached=true;seatPilot();pilot.play('PilotIdle',{loop:true,fade:.22});
        yield* lift();
      }
    }
  }
  const sequence=steps();
  let current=sequence.next(),elapsed=0,completed=false;
  return delta=>{
    if(completed) {pilot.update(delta);ship?.update(delta);return;}
    let remaining=delta;
    while(!current.done) {
      const {duration,move}=current.value;
      const consumed=Math.min(remaining,duration-elapsed);
      pilot.update(consumed);ship?.update(consumed);
      elapsed+=consumed;remaining-=consumed;
      move?.(Math.min(1,elapsed/duration));
      if(elapsed+1e-7<duration) return;
      elapsed=0;current=sequence.next();
    }
    completed=true;
    if(action!=='seated') onComplete();
  };
}
