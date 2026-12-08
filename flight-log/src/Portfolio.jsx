import {memo,useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {sections,readRoute,sectionAtLine} from './journey.js';
import {Header,HomeIntro,Dialog,Icon} from './PortfolioUI.jsx';
import {SpaceSky} from './SpaceSky.jsx';
import SectionPage from './SectionPage.jsx';
import {createPortfolioAudio} from './portfolioAudio.js';

const Articles = memo(function Articles(){
  return <div className="portfolio-articles" id="universe">
    {sections.map(({id})=><SectionPage key={id} id={id}/>)}
  </div>;
});

function preference(key,fallback) {
  try{return localStorage.getItem('terralis-'+key) ?? fallback}catch{return fallback}
}
function save(key,value) {
  try{localStorage.setItem('terralis-'+key,String(value))}catch{/* Keep the session preference. */}
}

export default function Portfolio(){
  const [active,setActive]=useState('home');
  const [ready,setReady]=useState('pending');
  const [dialog,setDialog]=useState(null);
  const [systemReduce,setSystemReduce]=useState(false);
  const [pause,setPause]=useState(false);
  const [sound,setSound]=useState(false);
  const [quality,setQuality]=useState('medium');
  const host=useRef(null),canvas=useRef(null),labels=useRef([]),greeting=useRef(null);
  const stage=useRef(null),audio=useRef(null),current=useRef('home'),options=useRef(null);
  const home=active==='home', reduced=pause||systemReduce;
  useLayoutEffect(()=>{
    const query=matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setSystemReduce(query.matches);
    sync();
    setPause(preference('pause','false')==='true');
    setQuality(preference('quality','medium'));
    query.addEventListener('change',sync);
    return ()=>query.removeEventListener('change',sync);
  },[]);
  useEffect(()=>{
    const player=createPortfolioAudio();
    audio.current=player;
    const enabled=preference('sound','false')==='true';
    setSound(enabled);
    player.setEnabled(enabled);
    return ()=>{player.dispose();audio.current=null};
  },[]);
  useLayoutEffect(()=>{
    options.current={reduced,paused:!!dialog,quality};
    stage.current?.options(options.current);
    document.documentElement.classList.toggle('motion-off',reduced);
    return ()=>document.documentElement.classList.remove('motion-off');
  },[reduced,dialog,quality]);

  // A narrow observation band gives short and very tall articles the same
  // selection boundary. One geometry read per article only on crossings.
  useLayoutEffect(()=>{
    const articles=sections.map(({id})=>document.getElementById(id));
    const universe=document.getElementById('universe');
    const markers=[universe,...articles.slice(1)];
    let observer;
    function observe(){
      observer?.disconnect();
      const height=document.documentElement.clientHeight;
      const inset=parseFloat(getComputedStyle(articles[1]).scrollMarginTop)||0;
      const line=Math.round(Math.min(height-12,inset+(height-inset)*.24));
      function select(){
        const next=sectionAtLine(markers.map(el=>el.getBoundingClientRect().top),line,current.current);
        if(next===current.current)return;
        current.current=next;
        setActive(next);
        if(next!=='home')audio.current?.select();
      }
      observer=new IntersectionObserver(select,{
        rootMargin:('-'+(line-7)+'px 0px -'+Math.max(0,height-line-7)+'px 0px')
      });
      // The first article supplies the boundary event when leaving its bottom.
      for(const el of [universe,...articles])observer.observe(el);
      select();
    }
    function legacyAnchor(){
      if(/^#\/|^#galaxy$/i.test(location.hash)){
        document.getElementById(readRoute(location.hash))?.scrollIntoView({behavior:'instant'});
      }
    }
    legacyAnchor();
    observe();
    window.addEventListener('hashchange',legacyAnchor);
    window.addEventListener('resize',observe);
    return ()=>{
      observer.disconnect();
      window.removeEventListener('hashchange',legacyAnchor);
      window.removeEventListener('resize',observe);
    };
  },[]);

  const selectPlanet=useCallback(id=>{
    // Also supports hit testing on the canvas outside a planet's HTML link.
    document.getElementById('world-'+id)?.click();
  },[]);
  useEffect(()=>{
    const controller=new AbortController();
    const fail=()=>{
      controller.abort();stage.current?.dispose();stage.current=null;setReady('fallback');
    };
    import('./universe/stage.js').then(({createStage})=>{
      if(controller.signal.aborted)return;
      stage.current=createStage({canvas:canvas.current,host:host.current,labels:labels.current,
        greeting:greeting.current,signal:controller.signal,onReady:()=>setReady('live'),
        onSelect:selectPlanet,onFail:fail});
      stage.current.options(options.current);stage.current.state(current.current);
    }).catch(()=>{if(!controller.signal.aborted)fail()});
    return ()=>{controller.abort();stage.current?.dispose();stage.current=null};
  },[selectPlanet]);
  useLayoutEffect(()=>{
    stage.current?.state(active);
    document.title=(sections.find(s=>s.id===active)?.name||'Terralis')+' | Uditha Imesh';
  },[active]);
  function toggleSound(){
    const enabled=!sound;
    audio.current?.setEnabled(enabled);setSound(enabled);save('sound',enabled);
  }
  return <div className={'app '+(home?'at-home':'away')+(reduced?' reduce':'')} data-phase={home?'home':'portfolio'} data-active={active} data-renderer={ready}>
    <a className="skip" href="#work-experience">Skip to portfolio</a>
    <SpaceSky suspended={reduced||!!dialog}/>
    <Header route={active} onCV={()=>setDialog('cv')} sound={sound} onSound={toggleSound}/>
    <main className="portfolio-layout">
      <section className="bridge" id="home" aria-label="About me" tabIndex="-1">
        <div className="hero-copy"><HomeIntro/></div>
      </section>
      <div className="stage-wrap">
        <div className="stage" ref={host}>
          <canvas ref={canvas} aria-hidden="true"/>
          <span className="wave-greeting" ref={greeting}>Hi! I'm Uditha.</span>
          {home&&ready!=='live'&&<div className="orbit-still seated" role="img" aria-label="Astronaut seated on Earth"/>}
          <nav className={'world-labels '+(ready==='live'?'spatial':'directory')} aria-label="Holographic portfolio sections" hidden={home}>
            {sections.map(({id,name},i)=><a key={id} id={'world-'+id} href={'#'+id}
              ref={el=>{labels.current[i]=el}} aria-current={active===id?'location':undefined}><span>{name}</span></a>)}
          </nav>
        </div>
        {home&&<><div className="field-marks" aria-hidden="true"><i/><i/><i/><i/></div>
          <div className="earth-key" aria-hidden="true"><i/><span>Earth<small>Home orbit</small></span></div>
          {ready==='live'&&!reduced&&<button className="wave-cue" onClick={()=>stage.current?.wave()}><Icon name="hand" size={15}/><span className="mouse-hint">Hover to wave</span><span className="touch-hint">Tap to wave</span></button>}</>}
      </div>
      <Articles/>
    </main>
    <footer className="footer"><span className="location"><Icon name="pin" size={15}/>Based in Sri Lanka</span><div>
      {!systemReduce&&<button aria-pressed={pause} onClick={()=>{setPause(!pause);save('pause',!pause)}}><Icon name={pause?'play':'pause'} size={14}/>{pause?'Motion off':'Motion on'}</button>}
      <button onClick={()=>setDialog('about')}>About Terralis</button></div></footer>
    <Dialog kind={dialog} onClose={()=>setDialog(null)} quality={quality} setQuality={q=>{setQuality(q);save('quality',q)}}/>
  </div>;
}
