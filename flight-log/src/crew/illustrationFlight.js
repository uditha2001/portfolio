import {surfaceHeight} from './landing.js';
import {ease,mix,pointBetween} from './math.js';

// Times are in seconds. The stand, board and exit intervals match the supplied GLB clip lengths.
export const durations={greeting:2.13,seated:Infinity,depart:6.75,return:6.32};
const fraction=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const through=(t,a,b)=>ease(fraction(t,a,b));
const lerp=pointBetween;

export function placement(stage,ground,css) {
  const {width:w,height:h}=stage, heroH=h*css.size;
  const home=[w*css.x,h*css.ground,1,0],small=w<700;
  const sw=Math.min(w*(small?.45:.36),h*.54,475),sh=sw*310/550;
  const center=small?Math.min(w-sw*.54,home[0]+sw*.70):Math.max(sw*.56,home[0]-sw*.68);
  const level=surfaceHeight(ground,0,0,1);
  const rim=x=>-level(stage.left+x,0)*.990-stage.top;
  const bank=Math.max(-22,Math.min(22,Math.atan2(rim(center+sw*.14)-rim(center-sw*.14),sw*.28)*180/Math.PI));
  const dock=[center-sw/2,rim(center)-sh+2,1,bank];
  function shipPoint(fx,fy) {
    const x=(fx-.5)*sw,y=(fy-1)*sh,a=bank*Math.PI/180;
    return [dock[0]+sw/2+x*Math.cos(a)-y*Math.sin(a),dock[1]+sh+x*Math.sin(a)+y*Math.cos(a)];
  }
  // The portrait in model-ship.webp uses 72 source pixels per model unit and the
  // same orthographic camera and PilotIdle pose as the live actor.
  const seat=[...shipPoint(313.67/550,183.36/310),sw/550*72*2.17/heroH,bank];
  const side=small?-1:1,doorX=center+side*.43*sw;
  const door=[doorX,rim(doorX)+4,.90,0];
  const lip=[...shipPoint(small?.45:.72,.40),seat[2]*1.06,bank*.45];
  return {home,heroH,sw,sh,dock,seat,door,lip,rim,
    approach:[-1.25*sw,dock[1]-sh*.62,1,4],departure:[w+.5*sw,dock[1]-sh*.92,1,-6]};
}

export function sceneFrame(action,t,g) {
  const frame={actor:g.home,alpha:1,crop:0,clip:'SitIdle',clipTime:t,reverse:false,angle:.42};
  if(action==='greeting'&&t>=.33) Object.assign(frame,{clip:'SitWave',clipTime:t-.33});
  if(action!=='depart' && action!=='return') return frame;
  const back=action==='return', lift=back?5.42:5.8,end=durations[action];
  frame.ship= t<1.2 ? lerp(g.approach,g.dock,through(t,0,1.2)) : lerp(g.dock,g.departure,Math.pow(fraction(t,lift,end),1.7));
  frame.gear=through(t,.48,1.18)*(1-through(t,lift,lift+.54));
  frame.flame=1-through(t,.89,1.28)+through(t,lift-.52,lift);
  frame.canopy=-37*through(t,1.21,1.67)*(1-through(t,back?3.12:4.93,back?3.71:5.52));
  frame.occupied=back?1-through(t,1.25,1.54):through(t,5.40,5.55);
  frame.cockpit=back?1-through(t,1.66,1.83):through(t,4.74,4.90);
  frame.alpha=1-frame.cockpit;
  const direction=g.door[0]>g.home[0]?1:-1;
  function clip(name,start,angle,reverse=false){Object.assign(frame,{clip:name,clipTime:t-start,angle,reverse});}
  function walk(amount) {
    const p=lerp(g.home,g.door,amount);
    p[1]=g.rim(p[0])+mix(g.home[1]-g.rim(g.home[0]),g.door[1]-g.rim(g.door[0]),amount);
    return p;
  }
  function climb(amount) {
    return amount<.56?lerp(g.door,g.lip,through(amount,0,.56)):lerp(g.lip,g.seat,through(amount,.56,1));
  }
  if(back){
    if(t<1.67){frame.actor=g.seat;clip('PilotIdle',0,.65);frame.crop=.34;}
    else if(t<2.87){const u=1-through(t,1.67,2.87);frame.actor=climb(u);frame.crop=.34*through(u,.74,1);clip('ExitShip',1.67,mix(-direction*1.14,.65,u));}
    else if(t<3.99){const u=1-through(t,2.87,3.99);frame.actor=walk(u);clip('Walk',2.87,mix(.42,-direction*1.14,Math.min(1,u*4)));}
    else if(t<4.89) clip('StandUp',3.99,.42,true);
    else clip('SitIdle',4.89,.42);
  } else {
    if(t<1.65) return frame;
    if(t<2.55) clip('StandUp',1.65,.42);
    else if(t<3.65){const u=through(t,2.55,3.65);frame.actor=walk(u);clip('Walk',2.55,mix(.42,direction*1.14,Math.min(1,4*u)));}
    else if(t<4.85){const u=through(t,3.65,4.85);frame.actor=climb(u);clip('BoardShip',3.65,mix(direction*1.14,.65,u));frame.crop=.34*through(u,.74,1);}
    else {frame.actor=g.seat;clip('PilotIdle',4.85,.65);frame.crop=.34;}
  }
  return frame;
}
