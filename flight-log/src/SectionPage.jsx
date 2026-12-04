import profile from './content.json';
import {useLayoutEffect,useRef} from 'react';
import {sections} from './journey.js';
import {Icon,Socials} from './PortfolioUI.jsx';

export default function SectionPage({id,go}) {
  const title=useRef(null);
  useLayoutEffect(()=>{title.current?.focus({preventScroll:true})},[id]);
  const section=sections.find(s=>s.id===id);
  if(!section)return null;
  const records=id==='research'?profile.projects.filter(p=>['hdd-loc','liver-tumor-research'].includes(p.id)):profile.projects.filter(p=>!['hdd-loc','liver-tumor-research'].includes(p.id));
  return <article className="section-page"><button className="back" onClick={()=>go('universe')}><Icon name="back" size={15}/>Back to universe</button>
    <h1 ref={title} tabIndex="-1">{section.name}<span>.</span></h1>
    {id==='work-experience'&&profile.experience.map(e=><section className="entry" key={e.id}><small>{e.start} — {e.current?'Present':e.end}</small><h2>{e.company}</h2><h3>{e.title}</h3><ul>{[...e.achievements,...e.responsibilities].map(line=><li key={line}>{line}</li>)}</ul></section>)}
    {['research','projects'].includes(id)&&records.map(p=><section className="entry" key={p.id}><h2>{p.title}</h2><p>{p.description}</p>{p.contribution&&<p>{p.contribution}</p>}{p.outcome&&<p>{p.outcome}</p>}<ul className="tech">{p.technologies.map(t=><li key={t}>{t}</li>)}</ul>{[p.demo,p.repository].map((url,i)=>url&&<a key={i} href={url}>{i?'Repository':'Demo'}</a>)}{p.screenshots?.map(url=><img key={url} src={url} alt={p.title+' screenshot'} loading="lazy"/>)}</section>)}
    {id==='skills'&&<ul className="skill-list">{profile.skills.map(s=><li key={s}>{s}</li>)}</ul>}
    {id==='contact'&&<section className="entry"><h2>Get in touch</h2><a className="email" href={'mailto:'+profile.email}>{profile.email}</a><Socials/></section>}
  </article>;
}
