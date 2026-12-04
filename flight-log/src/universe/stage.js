import {createGraphics} from './graphics.js';
import {createActor} from './actor.js';
import {mix,ease,pointBetween} from '../crew/math.js';
import {sections} from '../journey.js';

const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const smooth=v=>ease(clamp(v,0,1));
const earthRadius=1.9;
const earthCenter=[0,-earthRadius,0];
// Fixed worlds in orbital coordinates. Increasing radius also increases depth.
const worlds=[
  {radius:1.58,angle:2.95,tilt:.14,size:.155},
  {radius:1.15,angle:1.92,tilt:-.18,size:.145},
  {radius:1.38,angle:.30,tilt:.17,size:.20},
  {radius:.77,angle:-1.02,tilt:.25,size:.115},
  {radius:1.66,angle:-1.69,tilt:-.08,size:.13}
];
const angularHome=1.28;
const add=(a,b)=>a.map((v,i)=>v+b[i]);

export function createStage({canvas,host,labels,greeting,signal,onReady,onFail,onSelect,onComplete}) {
  let g;
  let actor,frame=0,lastTime=0,dead=false,paused=false,reduced=false,quality='medium',leftHome=false;
  let width=1,height=1,dpr=1;
  let nav={phase:'home',generation:0}, amount=0, focus=0, elapsed=0, startingAmount=0;
  let yaw=0,pitch=0,zoom=1,hot=-1,overActor=false,dragged=false,pinchDistance=0;
  let screen=[],eye,aim;
  let slowFrames=0,deviceLimit=.85,pendingLimit=.85,resizeTimer=0;
  let previousActivation=-1,previousReduction;
  const pointers=new Map();
  const compact=matchMedia('(max-width:700px)');
  function invalidate(){
    clearTimeout(resizeTimer);
    if(!dead && !paused && !document.hidden && !frame && nav.phase!=='section')frame=requestAnimationFrame(render);
  }
  function resize(){
    if(nav.phase==='section')return;
    const box=host.getBoundingClientRect();
    width=Math.max(1,box.width);height=Math.max(1,box.height);
    const max=quality==='low'?.8:quality==='high'?1.5:1.15;
    const pixelBudgetRatio=Math.sqrt(2_000_000/(width*height));
    dpr=Math.min(devicePixelRatio||1,max,width<520?1.15:1.5,deviceLimit,pixelBudgetRatio);
    if(g){g.resize(width,height,dpr);invalidate();}
    else {canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
  }
  function state(next) {
    if(nav===next)return;
    nav=next;startingAmount=amount;elapsed=0;focus=0;lastTime=0;
    if(next.phase==='section')clearTimeout(resizeTimer);
    if(next.route!=='home'||next.phase==='closing'||next.generation>0)leftHome=true;
    if(next.phase==='map'||next.phase==='section')amount=1;
    if(next.phase==='home')amount=0;
    if(next.phase==='opening'){yaw=0;pitch=0;zoom=1}
    if(next.phase!=='map'){hot=-1;pointers.clear();overActor=false;host.style.cursor=''}
    invalidate();
  }
  function options(next) {
    const wasPaused=paused;
    paused=next.paused;reduced=next.reduced;
    if(paused||reduced)clearTimeout(resizeTimer);
    if(quality!==next.quality){
      quality=next.quality;
      deviceLimit=pendingLimit=quality==='high'?1.15:quality==='low'?.72:.85;
      slowFrames=0;resize();
    }
    if(paused){cancelAnimationFrame(frame);frame=0}
    if(wasPaused||paused)lastTime=0;
    invalidate();
  }
  function worldAt(w,center,growth){
    const angle=w.angle,x=Math.cos(angle)*w.radius,z=Math.sin(angle)*w.radius,t=w.tilt+pitch;
    const xTilt=x*Math.cos(t);
    const rotation=angularHome+yaw;
    return add(center,[xTilt*Math.cos(rotation)+z*Math.sin(rotation),x*Math.sin(t),-xTilt*Math.sin(rotation)+z*Math.cos(rotation)].map(v=>v*growth));
  }
  function updateLabels(points) {
    // Keep labels upright. Reserve room for each other while rotating edge-on.
    const boxes=[];
    const sizes=labels.map(el=>el?[el.offsetWidth||94,el.offsetHeight||32]:[]);
    for(let i=0;i<points.length;i++){
      const el=labels[i];if(!el)continue;
      const [x,y,r]=points[i],[w,h]=sizes[i];
      const left=clamp(x-w/2,4,Math.max(4,width-w-4));
      let top=clamp(y+r+5,4,height-h-4);
      for(let tries=0;tries<5;tries++){
        const collision=boxes.find(b=>left<b[0]+b[2]+3&&left+w+3>b[0]&&top<b[1]+b[3]+2&&top+h+2>b[1]);
        if(!collision)break;
        top=collision[1]+collision[3]+3;
        if(top+h>height){top=clamp(y-r-h-5,0,height-h);break}
      }
      el.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';
      el.classList.toggle('highlight',hot===i);
      boxes.push([left,top,w,h]);
    }
  }
  function render(now){
    frame=0;
    if(dead||paused||document.hidden||nav.phase==='section'||!actor)return;
    const dt=lastTime?Math.max(0,(now-lastTime)/1000):0;lastTime=now;
    if(dt>0) {
      slowFrames=dt>.031&&dt<.12?slowFrames+1:Math.max(0,slowFrames-1);
      if(slowFrames>=16){pendingLimit=Math.max(.68,dpr-.12);slowFrames=0;}
    }
    elapsed+=dt;
    let done=false;
    if(nav.phase==='opening'||nav.phase==='closing'){
      const end=nav.phase==='opening'?1:0;
      const duration=(end?2.5:1.7)*Math.abs(end-startingAmount);
      const t=reduced||duration===0?1:Math.min(1,elapsed/duration);
      amount=mix(startingAmount,end,smooth(t));done=t===1;
    }else if(nav.phase==='focusing'){
      focus=reduced?1:smooth(elapsed/.32);done=focus===1;
    }
    const activation=smooth(amount/.46), travel=smooth((amount-.08)/.90), growth=smooth((amount-.28)/.72);
    if(actor&&(actor.animating||activation!==previousActivation||reduced!==previousReduction)){
      actor.update(dt,activation,reduced);
      previousActivation=activation;previousReduction=reduced;
    }
    const origin=actor?.origin||[0,.82,.65];
    const center=add(origin,[0,2.05,1.62].map(v=>v*growth));
    const aspect=width/height;
    const mobile=compact.matches;
    const homeHeight=mobile?clamp(innerWidth*.92,340,500):height;
    const homeFov=2*Math.atan(Math.tan(37*Math.PI/360)*height/homeHeight)*180/Math.PI;
    const homeDistance=mobile?11.4:Math.max(11.8,5.6/(aspect*.54));
    const mapDistance=Math.max(4.65,4.6/aspect)/zoom;
    const homeAim=[0,-.54,0],homeEye=add(homeAim,[.105,.14,.985].map(v=>v*homeDistance));
    const mapEye=add(center,[.79,.55,.26].map(v=>v*mapDistance));
    aim=pointBetween(homeAim,center,travel);eye=pointBetween(homeEye,mapEye,travel);
    const selected=sections.findIndex(s=>s.id===nav.route);
    if(focus&&selected>=0){
      const destination=worldAt(worlds[selected],center,growth);
      aim=pointBetween(aim,destination,focus*.35);eye=pointBetween(eye,destination,focus*.065);
    }
    const shiftX=(mobile?0:.415)*(1-travel);
    const shiftY=(mobile?-1+homeHeight/height+.052:.055)*(1-travel);
    g.camera(eye,aim,mix(homeFov,45,travel),shiftX,shiftY);g.begin();
    g.earth(earthCenter,earthRadius);
    // The home globe's thin orbital rails share its depth buffer with the astronaut.
    const railOpacity=1-smooth(amount/.58);
    if(railOpacity>.01){
      g.ring(earthCenter,earthRadius*1.25,.2,.30,[.30,.82,.88,.35*railOpacity]);
      g.ring(earthCenter,earthRadius*1.40,.15,.31,[.33,.75,.83,.18*railOpacity]);
      const station=1.92;
      g.planet(add(earthCenter,[Math.cos(station)*earthRadius*1.36,Math.cos(station)*earthRadius*.43,Math.sin(station)*earthRadius*1.4]),.044,1,0);
    }
    actor?.draw();
    if(growth>.001){
      g.beam(origin,center,.18*growth,growth);
      worlds.forEach(w=>g.ring(center,w.radius*growth,angularHome+yaw,w.tilt+pitch,[.21,.78,.88,.40*growth]));
      g.planet(center,.14*growth,-1,.4);
      screen=worlds.map((w,i)=>{
        const p=worldAt(w,center,growth), radius=w.size*growth*(1+(hot===i?.10:0));
        g.planet(p,radius,i,hot===i||i===selected?1:0);
        const projected=g.project(p);
        const distance=Math.hypot(...p.map((v,j)=>v-eye[j]));
        return [projected[0],projected[1],radius*height/(2*Math.tan(45*Math.PI/360)*distance)];
      });
      if(nav.phase==='map'||nav.phase==='focusing')updateLabels(screen);
    }
    if(nav.phase==='home'&&(actor.phase==='GREETING'||actor.phase==='HOVER_WAVE')){
      const [x,y]=g.project(actor.greetingAnchor);
      const anchor=Math.round(x+8)+'px '+Math.round(y)+'px';
      if(greeting.style.translate!==anchor)greeting.style.translate=anchor;
    }
    if(canvas.dataset.actor!==actor.phase)canvas.dataset.actor=actor.phase;
    if(done){onComplete(nav.generation);lastTime=0;return}
    if(nav.phase==='opening'||nav.phase==='closing'||nav.phase==='focusing'||(nav.phase==='home'&&actor?.animating&&!reduced)) invalidate();
    else {
      lastTime=0;
      if(pendingLimit<deviceLimit)resizeTimer=setTimeout(()=>{
        if(!paused&&!document.hidden&&!dead&&nav.phase!=='section'){deviceLimit=pendingLimit;resize();}
      },350);
    }
  }
  const local=e=>{const b=host.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
  function nearest(x,y){
    let winner=-1,best=Infinity;
    screen.forEach(([px,py,r],i)=>{const d=Math.hypot(x-px,y-py);if(d<Math.max(15,r+5)&&d<best){winner=i;best=d}});
    return winner;
  }
  function hover(index){if(index!==hot){hot=index;invalidate()}}
  function wave(){if(nav.phase==='home'&&!reduced){actor?.wave();invalidate()}}
  function move(e){
    const [x,y]=local(e), point=pointers.get(e.pointerId);
    if(nav.phase==='home'){
      const hit=!!actor?.hit(x,y);
      if(hit&&!overActor&&e.pointerType!=='touch')wave();
      overActor=hit;host.style.cursor=hit?'pointer':'';return;
    }
    if(nav.phase!=='map')return;
    if(point){
      const dx=x-point.x,dy=y-point.y;point.x=x;point.y=y;
      if(Math.hypot(x-point.sx,y-point.sy)>5)dragged=true;
      if(pointers.size===2){
        const [a,b]=[...pointers.values()],length=Math.hypot(a.x-b.x,a.y-b.y);
        if(pinchDistance>0)zoom=clamp(zoom*length/pinchDistance,.75,1.35);
        pinchDistance=length;dragged=true;
      }else if(dragged){yaw+=dx*.009;pitch=clamp(pitch+dy*.005,-.65,.65)}
      if(dragged){hover(-1);host.style.cursor='grabbing';invalidate()}
    }else{
      const label=e.target.closest('[data-world]');
      hover(label?Number(label.dataset.world):nearest(x,y));
      host.style.cursor=hot>=0?'pointer':'grab';
    }
  }
  function down(e){
    if(nav.phase!=='map'||e.button!==0)return;
    const [x,y]=local(e);
    if(!pointers.size){dragged=false;pinchDistance=0}
    pointers.set(e.pointerId,{x,y,sx:x,sy:y});
    if(pointers.size===2){
      const [a,b]=[...pointers.values()];pinchDistance=Math.hypot(a.x-b.x,a.y-b.y);dragged=true;
    }
    e.target.setPointerCapture(e.pointerId);
  }
  function up(e){
    const [x,y]=local(e);
    if(nav.phase==='home'&&e.pointerType!=='mouse'&&actor?.hit(x,y)){wave();return}
    if(!pointers.has(e.pointerId))return;
    pointers.delete(e.pointerId);pinchDistance=0;
    if(!dragged&&nav.phase==='map'&&!e.target.closest('[data-world]')){
      const i=nearest(x,y);if(i>=0)onSelect(sections[i].id);
    }
    host.style.cursor='grab';
  }
  function wheel(e){if(nav.phase!=='map')return;e.preventDefault();zoom=clamp(zoom*Math.exp(-clamp(e.deltaY,-200,200)*.0016),.75,1.35);invalidate()}
  function control(action){
    if(action==='reset'){yaw=0;pitch=0;zoom=1}
    if(action==='in'||action==='out')zoom=clamp(zoom*(action==='in'?1.12:1/1.12),.75,1.35);
    if(action==='left'||action==='right')yaw+=action==='right'?.20:-.20;
    if(action==='up'||action==='down')pitch=clamp(pitch+(action==='up'?-.12:.12),-.65,.65);
    invalidate();
  }
  function visible(){
    lastTime=0;
    if(document.hidden){clearTimeout(resizeTimer);cancelAnimationFrame(frame);frame=0}else invalidate();
  }
  const events={pointermove:move,pointerdown:down,pointerup:up,pointerleave:()=>{overActor=false;hover(-1)},pointercancel:e=>{pointers.delete(e.pointerId);dragged=true}};
  for(const [name,fn] of Object.entries(events))host.addEventListener(name,fn,{signal});
  host.addEventListener('wheel',wheel,{passive:false,signal});
  document.addEventListener('visibilitychange',visible,{signal});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!dead)onFail()},{signal});
  resize();g=createGraphics(canvas);g.resize(width,height,dpr);
  const observer=new ResizeObserver(resize);observer.observe(host);
  Promise.all([createActor(g,signal),g.ready(signal)]).then(([model])=>{
    if(dead||signal.aborted)return;
    actor=model;actor.setGroundRadius?.(earthRadius);
    if(leftHome)actor.update(0,amount>0?1:0,true);
    onReady();invalidate();
  }).catch(()=>{if(!dead&&!signal.aborted)onFail()});
  function dispose(){dead=true;clearTimeout(resizeTimer);observer.disconnect();cancelAnimationFrame(frame);g.dispose()}
  return {state,options,control,hover,wave,dispose,allowClick:()=>!dragged};
}
