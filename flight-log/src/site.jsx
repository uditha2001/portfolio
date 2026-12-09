import {lazy,Suspense,useState,useRef,useReducer,useEffect,useLayoutEffect,useCallback} from 'react';
import {createRoot} from 'react-dom/client';
import {sections,readRoute,enter,journey} from './journey.js';
import {Header,HomeIntro,Dialog,Icon} from './PortfolioUI.jsx';
import {SpaceSky} from './SpaceSky.jsx';
import './site.css';

const loadSection=()=>import('./SectionPage.jsx');
const SectionPage=lazy(loadSection);

function readPreference(key,fallback) {
  try{return localStorage.getItem('terralis-'+key)||fallback}catch{return fallback}
}
function savePreference(key,value) {
  try{localStorage.setItem('terralis-'+key,value)}catch{/* Use the current session. */}
}

function Portfolio(){
  const [nav,dispatch]=useReducer(journey,null,()=>enter(readRoute(location.hash)));
  const [ready,setReady]=useState('pending'),[dialog,setDialog]=useState(null);
  const [mountStage,setMountStage]=useState(()=>nav.phase!=='section');
  const [systemReduce,setSystemReduce]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [pause,setPause]=useState(()=>readPreference('pause','false')==='true');
  const [musicEnabled,setMusicEnabled]=useState(()=>readPreference('music','true')==='true');
  const [quality,setQuality]=useState(()=>readPreference('quality','medium'));
  const host=useRef(null),canvas=useRef(null),labels=useRef([]),api=useRef(null),live=useRef(nav),lastPlanet=useRef(null);
  const greeting=useRef(null),music=useRef(null);
  const reduced=pause||systemReduce, opts=useRef(null);
  live.current=nav;opts.current={reduced,paused:!!dialog,quality};
  const go=useCallback(route=>{
    if(route===live.current.route)return;
    if(sections.some(s=>s.id===route))lastPlanet.current=route;
    history.pushState(null,'','#'+route);
    dispatch({type:'navigate',route});
  },[]);
  const complete=useCallback(generation=>dispatch({type:'complete',generation}),[]);
  useEffect(()=>{if(nav.phase!=='section')setMountStage(true)},[nav.phase]);
  useEffect(()=>{
    const query=matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setSystemReduce(query.matches);
    const back=()=>dispatch({type:'navigate',route:readRoute(location.hash)});
    query.addEventListener('change',change);
    window.addEventListener('popstate',back);window.addEventListener('hashchange',back);
    return ()=>{query.removeEventListener('change',change);window.removeEventListener('popstate',back);window.removeEventListener('hashchange',back)};
  },[]);
  useEffect(()=>{
    const player=music.current;
    if(!player)return;
    let active=(nav.phase==='home'||nav.phase==='closing')&&musicEnabled;
    function removeGestureListeners(){
      for(const type of ['pointerdown','touchend','click','keydown']){
        document.removeEventListener(type,attempt,true);
      }
    }
    function attempt(){
      if(!active)return;
      player.volume=.35;
      const playback=player.play();
      if(playback)void playback.then(removeGestureListeners,error=>{
        if(error.name!=='NotAllowedError'&&error.name!=='AbortError'){
          console.error('Background music could not be played.',error);
          removeGestureListeners();
        }
      });
    }
    if(active){
      attempt();
      for(const type of ['pointerdown','touchend','click','keydown']){
        document.addEventListener(type,attempt,true);
      }
    }else player.pause();
    return ()=>{active=false;removeGestureListeners()};
  },[nav.phase,musicEnabled]);
  useEffect(()=>{
    if(!mountStage)return;
    const controller=new AbortController();
    function fail(){setReady('fallback');controller.abort();api.current?.dispose();api.current=null}
    import('./universe/stage.js').then(({createStage})=>{
      if(controller.signal.aborted)return;
      api.current=createStage({canvas:canvas.current,host:host.current,labels:labels.current,greeting:greeting.current,
        signal:controller.signal,onReady:()=>setReady('live'),onFail:fail,onSelect:go,onComplete:complete});
      api.current.options(opts.current);api.current.state(live.current);
    }).catch(()=>{if(!controller.signal.aborted)fail()});
    return ()=>{controller.abort();api.current?.dispose();api.current=null};
  },[go,complete,mountStage]);
  useLayoutEffect(()=>{
    api.current?.options(opts.current);api.current?.state(nav);
    if(ready!=='live'&&['opening','closing','focusing'].includes(nav.phase))complete(nav.generation);
  },[nav,ready,reduced,quality,dialog,complete]);
  useLayoutEffect(()=>{
    const title=sections.find(s=>s.id===nav.route)?.name||(nav.route==='home'?'Terralis':'My Universe');
    document.title=title+' | Uditha Imesh';
    if(!nav.generation)return;
    if(nav.phase==='map'){
      document.getElementById('world-'+(lastPlanet.current||sections[0].id))?.focus({preventScroll:true});
    }else if(nav.phase==='home'||nav.phase==='section'){
      document.querySelector(nav.phase==='home'?'.intro h1':'.section-page h1')?.focus({preventScroll:true});
    }
    if(nav.phase!=='focusing')window.scrollTo({top:0,behavior:'instant'});
  },[nav]);
  const home=nav.phase==='home'||nav.phase==='closing';
  const section=nav.phase==='section', showMap=nav.phase==='map'||nav.phase==='focusing';
  useEffect(()=>{if(nav.phase==='focusing')void loadSection()},[nav.phase]);
  function keyControl(e){
    const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'in','=':'in','-':'out',Home:'reset'};
    if(nav.phase==='map'&&keys[e.key]){e.preventDefault();api.current?.control(keys[e.key])}
  }
  function toggleMusic(){
    const enabled=!musicEnabled;
    setMusicEnabled(enabled);savePreference('music',String(enabled));
  }
  return <div className={'app '+(home?'at-home':'away')+(reduced?' reduce':'')} data-phase={nav.phase} data-renderer={ready}>
    <a className="skip" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content').focus()}}>Skip to content</a>
    <audio ref={music} src="./asserts/musics/quiet_orbit.mp3" loop preload="auto" aria-hidden="true"/>
    <Header route={nav.route} go={go}/>
    <main id="main-content" tabIndex="-1" className={'bridge'+(section?' reading':'')}>
      <SpaceSky suspended={reduced||section||!!dialog}/>
      <div className={'hero-copy'+(home?'':' hidden-copy')} inert={!home} aria-hidden={!home}><HomeIntro go={go}/></div>
      <div className={'stage-wrap'+(section?' covered':'')} onKeyDown={keyControl} aria-hidden={section} inert={section}>
        <div className="field-marks" aria-hidden="true"><i/><i/><i/><i/></div>
        <div className="stage" ref={host}>
          <canvas ref={canvas} aria-hidden="true"/>
          <span className="wave-greeting" ref={greeting}>Hi! I'm Uditha.</span>
          {ready!=='live'&&home&&<div className={'orbit-still'+(ready==='fallback'||reduced?' seated':'')} role="img" aria-label="Astronaut with a holographic tablet on Earth"/>}
          <div className={'world-labels'+(ready==='live'?' spatial':' directory')} aria-label="Portfolio sections" aria-describedby={ready==='live'?'map-keys':undefined} role="navigation" hidden={!showMap} inert={nav.phase!=='map'}>
            <span id="map-keys" hidden>Tab between sections and press Enter to open one. Arrow keys rotate the view. Plus and minus zoom. Home resets the view.</span>
            {sections.map((s,i)=><button id={'world-'+s.id} key={s.id} ref={el=>{labels.current[i]=el}} data-world={i} onFocus={()=>api.current?.hover(i)} onBlur={()=>api.current?.hover(-1)} onClick={e=>{if(nav.phase==='map'&&(!e.detail||api.current?.allowClick()!==false))go(s.id)}}>{s.name}</button>)}
          </div>
        </div>
        {home&&<><div className="earth-key" aria-hidden="true"><i/><span>Earth<small>Home orbit</small></span></div>
        {ready==='live'&&!reduced&&<button className="wave-cue" onClick={()=>api.current?.wave()}><Icon name="hand" size={15}/><span className="mouse-hint">Hover to wave</span><span className="touch-hint">Tap to wave</span></button>}</>}
      </div>
      {!home&&!section&&<div className="map-heading"><button className="back" onClick={()=>go('home')}><Icon name="back" size={14}/>About me</button><h1 tabIndex="-1">My universe<span>.</span></h1><p>{ready==='live'?'Select a planet to explore my portfolio.':'Choose a portfolio section.'}</p></div>}
      {showMap&&ready==='live'&&<div className="map-tools" onKeyDown={keyControl}><span>Drag to rotate <b>·</b> Scroll or pinch to zoom</span><div>{[['out','minus','Zoom out'],['in','plus','Zoom in'],['reset','reset','Reset view']].map(([cmd,icon,label])=><button key={cmd} aria-label={label} title={label} onClick={()=>api.current?.control(cmd)}><Icon name={icon}/></button>)}</div></div>}
      {section&&<Suspense fallback={<article className="section-page"><h1 tabIndex="-1">{sections.find(s=>s.id===nav.route)?.name}</h1></article>}><SectionPage id={nav.route} go={go}/></Suspense>}
    </main>
    <footer className="footer"><span className="location"><Icon name="pin" size={15}/>Based in Sri Lanka</span><div>
      {!systemReduce&&<button aria-pressed={pause} onClick={()=>{setPause(!pause);savePreference('pause',String(!pause))}}><Icon name={pause?'play':'pause'} size={14}/>{pause?'Motion off':'Motion on'}</button>}
      <button aria-pressed={musicEnabled} onClick={toggleMusic}><Icon name={musicEnabled?'pause':'play'} size={14}/>{musicEnabled?'Music on':'Music off'}</button>
      <button onClick={()=>setDialog('about')}>About Terralis</button></div></footer>
    <Dialog kind={dialog} onClose={()=>setDialog(null)} quality={quality} setQuality={q=>{setQuality(q);savePreference('quality',q)}}/>
  </div>;
}
createRoot(document.getElementById('root')).render(<Portfolio/>);
