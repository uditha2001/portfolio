import {useEffect, useRef} from 'react';
import profile from './content.json';

export function Icon({name,size=18}) {
  const paths = {
    orbit: <><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-36 12 12)"/><circle cx="12" cy="12" r="5.5"/><circle cx="19" cy="5.9" r="1.6" fill="currentColor"/></>,
    file: <><path d="M6 2.8h8l4.5 4.5v13.9H6zM14 3v5h4M9 12h6M9 16h6"/></>,
    github: <path fill="currentColor" stroke="none" d="M12 1a11 11 0 0 0-3.5 21.4c.55.1.75-.24.75-.53v-2c-3 .66-3.7-1.3-3.7-1.3-.5-1.24-1.23-1.55-1.23-1.55-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.69 2.59 1.2 3.22.91.1-.71.39-1.19.7-1.46-2.42-.28-4.97-1.22-4.97-5.43 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.9 0 0 .92-.29 3.02 1.13a10.4 10.4 0 0 1 5.48 0c2.1-1.42 3.02-1.13 3.02-1.13.6 1.5.22 2.62.1 2.9.71.77 1.14 1.76 1.14 2.95 0 4.22-2.55 5.14-5 5.42.4.34.74 1.02.74 2.06v2.9c0 .29.2.64.76.53A11 11 0 0 0 12 1z"/>,
    linkedin:<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.5 10v7M7.5 7v.4M11.5 17v-7m0 2c1.4-3 5-2.7 5 1v4"/></>,
    pin:<><path d="M19 9.5c0 5-7 11.5-7 11.5S5 14.5 5 9.5a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9.5" r="2"/></>,
    pause:<><path d="M8.5 5v14m7-14v14"/></>, play:<path d="m8 5 10 7-10 7z"/>,
    hand:<><path d="M6 13V8a1.4 1.4 0 0 1 2.8 0v4-7a1.4 1.4 0 0 1 2.8 0v7-8a1.4 1.4 0 0 1 2.8 0v8-5a1.4 1.4 0 0 1 2.8 0v8l1-1.5c1.4-2 3.4-.7 2.3 1.3L18 19c-.9 1.8-2.3 2.4-4.5 2.4h-1.6c-2.2 0-3.7-1.2-4.8-3L4 13.6c-.7-1.5 1-2.6 2-1.2z"/></>,
    back:<path d="m13.5 5-7 7 7 7"/>, minus:<path d="M5 12h14"/>, plus:<path d="M5 12h14M12 5v14"/>,
    reset:<><path d="M5 9a7.5 7.5 0 1 1-.1 6M5 4v5h5"/></>, close:<path d="m6 6 12 12M18 6 6 18"/>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function Brand({go}) {
  return <a href="#home" className="brand" onClick={e=>{e.preventDefault();go('home')}}><svg viewBox="0 0 48 42" width="45" height="40" aria-hidden="true"><circle cx="24" cy="21" r="11.7" fill="#66e6ed"/><path d="M11 26q11-2 25-15" stroke="#082032" strokeWidth="3" fill="none"/><ellipse cx="24" cy="21" rx="22" ry="6.2" transform="rotate(-32 24 21)" fill="none" stroke="#71eff2" strokeWidth="2"/></svg><span>TERRALIS</span><span className="brand-description">| Personal Portfolio</span></a>;
}

export function Header({route,go}) {
  return <header className="topbar"><Brand go={go}/><nav aria-label="Main navigation">
    {[['home','About'],['universe','Universe'],['contact','Contact']].map(([id,label])=><a href={'#'+id} key={id} aria-current={route===id?'page':undefined} onClick={e=>{e.preventDefault();go(id)}}>{label}</a>)}
    <a className="cv" href="asserts/cv/Uditha_Imesh_Software_Engineer_CV.pdf" target="_blank" rel="noopener noreferrer"><Icon name="file" size={16}/><span>View CV</span></a>
  </nav></header>;
}
export function Socials() {
  return <div className="socials">{profile.socials.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer"><Icon name={s.label.toLowerCase()} size={17}/>{s.label}</a>)}</div>;
}

export function HomeIntro({go}) {
  return <div className="intro">
    <div className="eyebrow"><i/>About me</div>
    <h1 tabIndex="-1">Uditha<br/><em>Imesh<span>.</span></em></h1>
    <h2>Software Engineer</h2>
    <p className="summary">{profile.bio.split(/(?<=Sri Lanka\.)\s/).at(-1).split('. ')[0]}.</p>
    <ul className="tech" aria-label="Technology highlights">{profile.skills.slice(0,4).map(s=><li key={s}>{s}</li>)}</ul>
    {go?<button className="explore" onClick={()=>go('universe')}><Icon name="orbit" size={22}/>Explore My Universe</button>:
      <a className="explore" href="#universe"><Icon name="orbit" size={22}/>Explore My Universe</a>}
    <Socials/>
  </div>;
}

export function Dialog({kind,onClose,quality,setQuality}) {
  const ref=useRef(null);
  useEffect(()=>{if(kind&&!ref.current.open)ref.current.showModal()},[kind]);
  return <dialog ref={ref} aria-labelledby="dialog-title" onClose={onClose} onClick={e=>{if(e.target===ref.current)ref.current.close()}}><article>
    <button className="close" aria-label="Close dialog" onClick={()=>ref.current.close()}><Icon name="close"/></button>
    <h2 id="dialog-title">About Terralis</h2>
    <p>Terralis is an interactive, space-themed developer portfolio that transforms the traditional portfolio experience into a journey of exploration. It showcases my professional experience, technical skills, projects, and research through an immersive digital universe.</p>
    <p>Inspired by curiosity, technology, and the limitless possibilities of space, Terralis reflects my passion for software engineering, innovation, and continuous learning.</p>
    <p>Portfolio site version 1</p><label>Rendering quality <select value={quality} onChange={e=>setQuality(e.target.value)}>{['low','medium','high'].map(q=><option key={q}>{q}</option>)}</select></label>
  </article></dialog>;
}
