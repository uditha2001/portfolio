import { useEffect, useRef } from 'react';
import profile from './content.json';

function LinkIcon({ kind }) {
  if (kind === 'LinkedIn') return <span className="linkedin-mark" aria-hidden="true">in</span>;
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none">
    {kind === 'CV' ? <g stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round"><path d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6"/></g> :
      <path fill="currentColor" d="M12 .9a11.2 11.2 0 0 0-3.54 21.82c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.8-1.32-3.8-1.32-.51-1.3-1.25-1.65-1.25-1.65-1.03-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1.01 1.72 2.65 1.22 3.3.93.1-.73.4-1.22.72-1.5-2.5-.28-5.13-1.25-5.13-5.54 0-1.23.44-2.23 1.16-3.01-.12-.28-.5-1.43.11-2.97 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.13-1.45 3.07-1.15 3.07-1.15.62 1.54.23 2.69.12 2.97.72.78 1.15 1.78 1.15 3.01 0 4.31-2.63 5.25-5.14 5.53.4.35.76 1.04.76 2.09v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .9Z"/>}
  </svg>;
}

export function ProfessionalNav({ onInfo }) {
  return <header className="professional"><nav aria-label="Professional links">
    <button onClick={() => onInfo('cv')}><LinkIcon kind="CV"/>CV</button>
    {profile.socials.filter(s => /^https?:\/\//i.test(s.url)).map(s =>
      <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer"><LinkIcon kind={s.label}/>{s.label}</a>)}
  </nav></header>;
}

export function InfoDialog({ kind, onClose, quality, onQuality }) {
  const ref = useRef(null);
  useEffect(() => { if (kind && !ref.current.open) ref.current.showModal(); }, [kind]);
  return <dialog className="info-dialog" ref={ref} aria-labelledby="info-heading" onClose={onClose}
    onClick={e => { if (e.target === ref.current) ref.current.close(); }}>
    <article>
      <button className="dialog-close" aria-label="Close dialog" onClick={() => ref.current.close()}>×</button>
      <h2 id="info-heading">{kind === 'cv' ? 'Curriculum vitae' : 'About this universe'}</h2>
      {kind === 'cv' ? <><p>A public CV download is pending. You can request a copy directly from Uditha.</p>
        <a className="dialog-link" href={'mailto:'+profile.email+'?subject=CV%20request'}>Request CV by email</a></> :
        <><p>{profile.name} · {profile.title}</p><p className="bio">{profile.bio}</p>
          <a className="dialog-link" href={'mailto:'+profile.email}>Contact Uditha</a>
          <label className="quality-select">Animation quality
            <select value={quality} onChange={e => onQuality(e.target.value)}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <small>Space artwork adapted from <a href="https://www.figma.com/community/file/1192903581929005722/space-themed-portfolio" target="_blank" rel="noreferrer">Jayendra Awasthi’s Space themed portfolio</a> under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.</small></>}
    </article>
  </dialog>;
}
