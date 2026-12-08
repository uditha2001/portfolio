import profile from './content.json';
import skillMap from '../../asserts/skills/skill-map.json';
import {useLayoutEffect,useRef} from 'react';
import {sections} from './journey.js';
import {Icon,Socials} from './PortfolioUI.jsx';

const skillCategories=skillMap.reduce((groups,item)=>{
  let group=groups.find(category=>category.name===item.category);
  if(!group){group={name:item.category,skills:[]};groups.push(group)}
  group.skills.push(item);
  return groups;
},[]);

export default function SectionPage({id,go}) {
  const title=useRef(null);
  useLayoutEffect(()=>{title.current?.focus({preventScroll:true})},[id]);
  const section=sections.find(s=>s.id===id);
  if(!section)return null;
  const records=id==='research'?profile.projects.filter(p=>['hdd-loc','liver-tumor-research'].includes(p.id)):profile.projects.filter(p=>!['hdd-loc','liver-tumor-research'].includes(p.id));
  return <article className="section-page"><nav className="section-nav" aria-label="Portfolio sections">
      {sections.map(item=><a key={item.id} href={'#'+item.id} aria-current={item.id===id?'page':undefined}
        onClick={event=>{event.preventDefault();go(item.id)}}>{item.name}</a>)}
    </nav><button className="back" onClick={()=>go('universe')}><Icon name="back" size={15}/>Back to universe</button>
    <h1 ref={title} tabIndex="-1">{section.name}<span>.</span></h1>
    {id==='work-experience'&&profile.experience.map(e=><section className="entry" key={e.id}><small>{e.start} — {e.current?'Present':e.end}</small><h2>{e.company}</h2><h3>{e.title}</h3><ul>{[...e.achievements,...e.responsibilities].map(line=><li key={line}>{line}</li>)}</ul>{e.technologies?.length>0&&<ul className="tech">{e.technologies.map(t=><li key={t}>{t}</li>)}</ul>}</section>)}
    {['research','projects'].includes(id)&&records.map(p=><section className="entry" key={p.id}><h2>{p.title}</h2><p>{p.description}</p>{p.contribution&&<p>{p.contribution}</p>}{p.outcome&&<p>{p.outcome}</p>}<ul className="tech">{p.technologies.map(t=><li key={t}>{t}</li>)}</ul>{p.manuscript&&<a href={p.manuscript} target="_blank" rel="noopener noreferrer">View Submitted manuscript</a>}{[p.demo,p.repository].map((url,i)=>url&&<a key={i} href={url}>{i?'Repository':'Demo'}</a>)}{p.screenshots?.map(url=><img className="project-screenshot" key={url} src={url} alt={p.title+' screenshot'} loading="lazy"/>)}</section>)}
    {id==='skills'&&<div className="skill-categories">{skillCategories.map(category=><section className="entry" key={category.name}><h2>{category.name}</h2><ul className="skill-list">{category.skills.map(({skill,file})=><li key={skill}><img src={'assets/skills/'+file} alt="" width="32" height="32" loading="lazy"/><span>{skill}</span></li>)}</ul></section>)}</div>}
    {id==='contact'&&<section className="entry"><h2>Get in touch</h2><a className="email" href={'mailto:'+profile.email}>{profile.email}</a><Socials/></section>}
  </article>;
}
