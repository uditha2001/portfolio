import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { name, title, bio, email, socials } from './content.json';
import SpaceMotion from './SpaceMotion.jsx';
import './site.css';
function webUrl(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; }
  catch { return ''; }
}
function External({ url, children }) {
  const href = webUrl(url);
  return href ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> : null;
}
function Socials() {
  return socials.some(s => webUrl(s.url)) && <nav className="socials" aria-label="Social profiles">
    {socials.map((s,i) => <External key={i} url={s.url}>{s.label}</External>)}</nav>;
}
function Contact({ dialog }) {
  return <dialog ref={dialog} aria-labelledby="contact-title" onClick={e=>{if(e.target===dialog.current)dialog.current.close();}}>
    <article><button className="close" aria-label="Close contact" onClick={()=>dialog.current.close()}>×</button><h2 id="contact-title">Contact me</h2>
    {email && <a href={'mailto:'+email}>{email}</a>}
    {socials.map((s,i)=><External key={i} url={s.url}>{s.label}</External>)}
    {!email && !socials.length && <p>Contact details will appear here once published.</p>}
    <small>Space artwork adapted from <External url="https://www.figma.com/community/file/1192903581929005722/space-themed-portfolio">Jayendra Awasthi’s Space themed portfolio</External> under <External url="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</External>.</small></article>
  </dialog>;
}
function Home() {
  const [bioOpen, setBioOpen] = useState(false);
  const contact = useRef(null);
  const pilot = useRef(null);
  const closeButton = useRef(null);
  const opener = useRef(null);
  const [paused,setPaused] = useState(false);
  const [allowMotion,setAllowMotion] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.hidden);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setAllowMotion(!preference.matches && !document.hidden);
    preference.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    return () => { preference.removeEventListener('change',sync); document.removeEventListener('visibilitychange',sync); };
  },[]);

  function toggleBio(event) {
    if (bioOpen) {
      setBioOpen(false);
      requestAnimationFrame(() => {
        const target = opener.current?.isConnected ? opener.current : pilot.current;
        target?.focus({ preventScroll: true });
      });
    } else {
      opener.current = event?.currentTarget || pilot.current;
      setBioOpen(true);
    }
  }

  useEffect(() => {
    if (bioOpen) closeButton.current?.focus({ preventScroll: true });
    function onKeyDown(event) {
      if (contact.current?.open || event.altKey || event.ctrlKey || event.metaKey) return;
      if ((event.key === 'Escape' && bioOpen) ||
          (event.key === 'Enter' && [document.body, document.documentElement, document.getElementById('intro')].includes(event.target))) {
        event.preventDefault();
        toggleBio();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bioOpen]);

  return <>
    <a className="skip" href="#intro">Skip to introduction</a>
    <header>
      <a className="brand" href="#intro" aria-label={name+' home'}><span className="brand-orbit" aria-hidden="true">✦</span>{name}</a>
      <div className="header-actions">
        <button className="motion-switch" aria-label={paused?'Resume sky and Earth animation':'Pause sky and Earth animation'} title={paused?'Resume animation':'Pause animation'} onClick={()=>setPaused(p=>!p)}>{paused?'▶':'Ⅱ'}</button>
        <button className="contact" onClick={()=>contact.current.showModal()}>Contact Me</button>
      </div>
    </header>
    <main id="intro" className="scene scene-intro active" tabIndex={-1}>
      <div className="landscape" aria-hidden="true"/>
      <SpaceMotion index={0} active running={allowMotion && !paused}/>
      <div className="heading">
        <div className="rule" aria-hidden="true"><i/><span>A message from Earth</span></div>
        <h1><img src="./art/greeting.png" alt="Hello fellow galaxy member"/></h1>
        <div className="rule reverse" aria-hidden="true"><i/><span>A message from Earth</span></div>
      </div>
      <Socials/>
      <div className="identity">
        <span className="smallcap">I am</span><p className="name">{name}</p>
        {title && <span className="profession">{title}</span>}
      </div>
      <button className="pilot" ref={pilot} onClick={toggleBio} aria-controls="biography" aria-expanded={bioOpen} aria-label={(bioOpen?'Close':'Open')+' biography for '+name}>
        <img src="./art/astronaut.webp" alt=""/>
      </button>
      <button className="open-control" hidden={bioOpen} onClick={toggleBio} aria-controls="biography" aria-expanded={bioOpen}>Click<br/>to Open</button>
      <section className="glass" id="biography" aria-labelledby="bio-heading" hidden={!bioOpen}>
        <button className="close" ref={closeButton} onClick={toggleBio} aria-label="Close biography">×</button>
        <h2 id="bio-heading">About {name}</h2><p>{bio}</p>
      </section>
      <div className="foot-control"><button aria-controls="biography" aria-expanded={bioOpen} onClick={toggleBio}><kbd>↵</kbd>{bioOpen?'Close':'Open'}</button></div>
    </main>
    <Contact dialog={contact}/>
  </>;
}

createRoot(document.getElementById('root')).render(<Home/>);