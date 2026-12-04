import {useEffect,useLayoutEffect,useRef} from 'react';
import {durations,placement,sceneFrame} from './illustrationFlight.js';
import {createQualityController} from './quality.js';
import './crew.css';

const art=name=>'./art/universe/'+name+'.webp';
const pose=([x,y,s,r])=>'translate3d('+x+'px,'+y+'px,0) rotate('+r+'deg) scale('+s+')';
function Spacecraft(){
  return <div data-part="ship">
    <div data-part="thrust"><i/><i/></div><div data-part="gear"><i/><i/></div>
    <div data-part="parts">
      <img src={art('crew-hull')} alt=""/><img data-part="cockpit" src={art('model-cockpit')} alt=""/>
      <img data-part="canopy" src={art('crew-canopy')} alt=""/>
    </div>
    <img data-part="occupied" src={art('model-ship')} alt=""/>
  </div>;
}

export default function CrewStage({action='seated',onComplete,reducedMotion=false,active=true,quality='medium'}) {
  const root=useRef(null),canvas=useRef(null),model=useRef(null),run=useRef(null),latest=useRef(null);
  latest.current={action,onComplete,active,quality};
  const qualityControl=useRef(null);
  if(!qualityControl.current)qualityControl.current=createQualityController();
  const travel=action==='depart'||action==='return';

  useEffect(()=>{
    if(reducedMotion)return;
    const abort=new AbortController();
    let released=false;
    function unload(){
      if(released)return;
      model.current?.dispose();model.current=null;
      root.current?.removeAttribute('data-model');
    }
    const timeout=setTimeout(()=>abort.abort(),4000);
    import('./stage.js').then(({loadActor})=>loadActor(canvas.current,abort.signal,unload)).then(actor=>{
      if(released||abort.signal.aborted){actor.dispose();return;}
      model.current=actor;run.current?.resize();
    }).catch(unload).finally(()=>clearTimeout(timeout));
    return ()=>{unload();released=true;abort.abort();clearTimeout(timeout);};
  },[reducedMotion]);

  useLayoutEffect(()=>{
    const stage=root.current,quality=qualityControl.current;
    const parts=Object.fromEntries(Array.from(stage.querySelectorAll('[data-part]'),n=>[n.dataset.part,n]));
    let geometry,raf=0,timer=0,started=null,elapsed=0,done=false,disposed=false,lastPaint=0,still='';
    const cap=durations[action]*1000;
    const foreground=()=>latest.current.active&&!document.hidden;
    function finish(){
      if(disposed||done||action==='seated'||!foreground())return;
      done=true;cancelAnimationFrame(raf);clearTimeout(timer);
      latest.current.onComplete?.(action);
    }
    function resize(){
      if(disposed||!stage.isConnected)return;
      const rect=stage.getBoundingClientRect(),terrain=stage.closest('.terralis-home')?.querySelector('.home-ground');
      if(!rect.width||!rect.height||!terrain)return;
      const css=getComputedStyle(stage),value=(name,fallback)=>parseFloat(css.getPropertyValue(name))||fallback;
      geometry=placement(rect,terrain.getBoundingClientRect(),{x:value('--crew-x',.49),ground:value('--crew-ground',.619),size:value('--crew-size',.174)});
      stage.style.setProperty('--hero-size',geometry.heroH+'px');
      stage.style.setProperty('--ship-width',geometry.sw+'px');stage.style.setProperty('--ship-height',geometry.sh+'px');
      quality.reset();model.current?.resize(quality.effective);
      paint(time()/1000);
    }
    function time(){return Math.min(cap,elapsed+(started===null?0:performance.now()-started));}
    function paint(t){
      if(!geometry||disposed)return;
      const f=sceneFrame(action,t,geometry);
      parts.actor.style.transform=pose(f.actor);parts.actor.style.opacity=f.alpha;
      parts.figure.style.clipPath=f.crop?'inset(0 0 '+((f.crop+.10)*100)+'% 0)':'none';
      if(parts.ship){
        parts.ship.style.transform=pose(f.ship);parts.gear.style.transform='scaleY('+f.gear+')';
        parts.thrust.style.opacity=f.flame;parts.canopy.style.transform='rotate('+f.canopy+'deg)';
        parts.occupied.style.opacity=f.occupied;parts.parts.style.opacity=1-f.occupied;parts.cockpit.style.opacity=f.cockpit;
      }
      const fallback=f.clip==='SitWave' && f.clipTime>.28 && f.clipTime<1.48?'model-wave':
        ['Walk','StandUp','BoardShip','ExitShip'].includes(f.clip)?'model-stand':'model-pilot';
      if(fallback!==still){still=fallback;parts.fallback.src=art(still);}
      if(model.current && !reducedMotion && f.alpha>.001){
        try{model.current.paint(f);stage.dataset.model='ready';}
        catch{model.current.dispose();model.current=null;delete stage.dataset.model;}
      }
    }
    function tick(now){
      if(disposed||done||started===null)return;
      const ms=time(),interval=lastPaint?now-lastPaint:0;
      if(!lastPaint||interval>=32){
        const before=performance.now();paint(ms/1000);
        if(model.current&&quality.sample(interval,performance.now()-before)){
          stage.dataset.quality=quality.effective;model.current.resize(quality.effective);
        }
        lastPaint=now;
      }
      if(ms>=cap){finish();return;}
      // A static fallback needs no frame loop while seated.
      if(action!=='seated'||model.current)raf=requestAnimationFrame(tick);
    }
    function sync(){
      if(disposed||done)return;
      if(started!==null){elapsed=time();started=null;}
      cancelAnimationFrame(raf);clearTimeout(timer);lastPaint=0;quality.reset();
      if(!foreground())return;
      if(reducedMotion){if(action!=='seated')finish();return;}
      started=performance.now();
      if(Number.isFinite(cap)){
        // Route completion is independent of GPU uploads, asset decoding, WAAPI and rAF delivery.
        timer=setTimeout(finish,Math.max(0,cap-elapsed));
      }
      raf=requestAnimationFrame(tick);
    }
    run.current={resize(){resize();sync();},sync};
    const observer=new ResizeObserver(resize);observer.observe(stage);
    document.addEventListener('visibilitychange',sync);
    resize();sync();
    return ()=>{disposed=true;run.current=null;cancelAnimationFrame(raf);clearTimeout(timer);
      observer.disconnect();document.removeEventListener('visibilitychange',sync);};
  },[action,reducedMotion]);
  useEffect(()=>{run.current?.sync();},[active]);
  useEffect(()=>{
    qualityControl.current.select(quality);
    root.current.dataset.quality=qualityControl.current.effective;root.current.dataset.qualityCeiling=qualityControl.current.ceiling;
    run.current?.resize();
  },[quality]);

  return <div ref={root} className="crew-stage" data-action={action} aria-hidden="true">
    {travel&&!reducedMotion&&<Spacecraft/>}
    <div data-part="actor"><div data-part="figure">
      <img data-part="fallback" src={art('model-pilot')} alt="" draggable="false"/>
      {!reducedMotion&&<canvas ref={canvas} className="crew-canvas"/>}
    </div></div>
  </div>;
}
