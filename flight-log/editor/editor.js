'use strict';
const $ = id => document.getElementById(id);
const groups = {profile:'Profile and skills',projects:'Projects',experience:'Industry experience'};
const definitions = {
  profile:[['name','Name','text',true],['title','Professional title','text'],['bio','Biography','area'],['skills','Skills · one per line','lines'],['email','Contact email','email'],['socials','Social links · label | URL, one per line','social']],
  projects:[['title','Project title','text',true],['description','Short description','area',true],['contribution','My role and contribution','area'],['technologies','Technologies · one per line','lines'],['outcome','Outcome','area'],['screenshots','Screenshot URLs · one per line','images'],['demo','Demo URL','url'],['repository','Repository URL','url'],['featured','Featured project','check']],
  experience:[['company','Company','text',true],['title','Job title','text',true],['start','Start date','month',true],['current','Current role','check'],['end','End date','month'],['responsibilities','Responsibilities · one per line','lines'],['achievements','Key achievements · one per line','lines']]
};
let content, handle, original, group='profile', selected='', dirty=false;
const notice = message => { $('status').textContent=message; };
const lines = text => text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
function validUrl(s) {try {return ['https:','http:'].includes(new URL(s).protocol);}catch{return false;}}
function element(tag,text) {const node=document.createElement(tag); if(text)node.textContent=text;return node;}
function canLeave(){return !dirty || confirm('Discard the unsaved changes in this form?');}
async function load(file, fileHandle) {
  const raw=await file.text(), parsed=JSON.parse(raw);
  if(typeof parsed.name!=='string' || !['skills','projects','experience','socials'].every(k=>Array.isArray(parsed[k]))) throw Error('Choose the portfolio’s src/content.json file.');
  content=parsed;original=raw;handle=fileHandle;dirty=false;group='profile';selected='';$('workspace').hidden=false;render();notice('Loaded '+file.name+'.');
}
$('open').onclick=async()=>{
  if(!canLeave())return;
  if(!window.showOpenFilePicker){$('fallback').click();return;}
  try{const [f]=await showOpenFilePicker({types:[{description:'Portfolio content',accept:{'application/json':['.json']}}]});await load(await f.getFile(),f);}
  catch(e){if(e.name==='SecurityError')$('fallback').click();else if(e.name!=='AbortError')notice(e.message);}
};
$('fallback').onchange=async e=>{try{if(e.target.files[0])await load(e.target.files[0],null);}catch(err){notice(err.message);}e.target.value='';};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue='';}};
function render() {
  const missing=[['bio',content.bio],['skills',content.skills.length],['contact details',content.email||content.socials.length],['industry experience',content.experience.length]].filter(([,value])=>!value).map(([label])=>label);
  $('missing').textContent=missing.length?'Missing from your portfolio: '+missing.join(', ')+'.':'';
  const nav=document.querySelector('nav');nav.replaceChildren();
  for(const [key,text] of Object.entries(groups)){
    const b=element('button',text);b.type='button';b.setAttribute('aria-pressed',group===key);
    b.onclick=()=>{if(!canLeave())return;dirty=false;group=key;selected='';render();};nav.append(b);
  }
  const form=$('fields');form.replaceChildren();form.oninput=()=>{dirty=true;};
  let record=content;
  if(group!=='profile'){
    const label=element('label','Choose an entry');const select=element('select');
    select.add(new Option(group==='projects'?'Add a project':'Add a role',''));
    content[group].forEach(r=>select.add(new Option(group==='projects'?r.title:r.company+' · '+r.title,r.id)));
    select.value=selected;select.onchange=()=>{if(!canLeave()){select.value=selected;return;}dirty=false;selected=select.value;render();};select.oninput=e=>e.stopPropagation();
    label.append(select);form.append(label);record=content[group].find(r=>r.id===selected)||{};
  }
  const fieldset=element('fieldset');fieldset.append(element('legend',groups[group]));form.append(fieldset);
  for(const [key,labelText,type,required] of definitions[group]){
    const label=element('label',labelText+(required?' *':''));const multi=['area','social','lines','images'].includes(type);
    const input=element(multi?'textarea':'input');input.name=key;input.required=Boolean(required);
    if(!multi)input.type=type==='check'?'checkbox':type;
    if(type==='check'){label.className='check';input.checked=Boolean(record[key]);}
    else if(type==='social')input.value=(record[key]||[]).map(s=>s.label+' | '+s.url).join('\n');
    else if(type==='images')input.value=(record[key]||[]).filter(validUrl).join('\n');
    else input.value=Array.isArray(record[key])?record[key].join('\n'):(record[key]||'');
    input.oninput=()=>input.setCustomValidity('');label.append(input);fieldset.append(label);
    if(type==='images'){
      for(const [i,src] of (record[key]||[]).filter(s=>s.startsWith('data:image/')).entries()){
        const row=element('label','Keep attached screenshot '+(i+1));row.className='check';
        const keep=element('input');keep.type='checkbox';keep.checked=true;keep.name='retained';keep.value=src;row.append(keep);fieldset.append(row);
      }
      const row=element('label','Attach screenshots · PNG, JPG or WebP');const upload=element('input');upload.type='file';upload.accept='image/png,image/jpeg,image/webp';upload.multiple=true;upload.name='uploads';row.append(upload);fieldset.append(row);
    }
  }
  if(group==='experience'){
    const current=form.elements.current,end=form.elements.end;
    const sync=()=>{end.disabled=current.checked;end.required=!current.checked;end.min=form.elements.start.value;};
    current.onchange=sync;form.elements.start.onchange=sync;sync();
  }
  const save=element('button',handle?'Save to content file':'Download updated content.json');save.type='submit';save.className='primary';form.append(save);
}
$('fields').onsubmit=async e=>{
  e.preventDefault();const form=e.target;const record={};
  for(const [key,,type,required] of definitions[group]){
    const field=form.elements[key],value=field.value.trim();
    if(required && !value){field.setCustomValidity('Enter a value.');field.reportValidity();return;}
    if(type==='check')record[key]=field.checked;
    else if(type==='social'){
      record[key]=lines(value).map(line=>{const cut=line.indexOf('|');return {label:cut<0?'':line.slice(0,cut).trim(),url:cut<0?'':line.slice(cut+1).trim()};});
      if(record[key].some(s=>!s.label || !validUrl(s.url))){field.setCustomValidity('Use Label | https://example.com on each line.');field.reportValidity();return;}
    }else if(['lines','images'].includes(type))record[key]=lines(value);
    else record[key]=value;
    if((type==='url'&&value&&!validUrl(value))||(type==='images'&&record[key].some(s=>!validUrl(s)))){
      field.setCustomValidity('Use complete HTTP or HTTPS URLs.');field.reportValidity();return;
    }
  }
  const next=structuredClone(content);
  if(group==='profile') Object.assign(next,record);
  else {
    if(group==='experience' && record.current)record.end='';
    record.id=selected||crypto.randomUUID();const idx=next[group].findIndex(r=>r.id===record.id);
    if(idx<0)next[group].push(record);else next[group][idx]=record;
  }
  const submit=form.querySelector('[type=submit]');submit.disabled=true;
  try{
    if(group==='projects'){
      const attachments=Array.from(form.querySelectorAll('[name=retained]:checked'),f=>f.value);
      for(const file of form.elements.uploads.files){
        if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Choose a PNG, JPG or WebP screenshot.');
        const src=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not read '+file.name));reader.readAsDataURL(file);});
        attachments.push(src);
      }
      record.screenshots.push(...attachments);
    }
    const json=JSON.stringify(next,null,2)+'\n';
    if(handle){
      if(await (await handle.getFile()).text()!==original)throw Error('The content file changed elsewhere. Reopen the latest version before saving.');
      const writer=await handle.createWritable();await writer.write(json);await writer.close();original=json;
    }else{
      const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));const a=element('a');a.href=url;a.download='content.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    }
    content=next;if(group!=='profile')selected=record.id;dirty=false;render();notice(handle?'Saved. Rebuild and deploy the portfolio to publish this change.':'Downloaded. Replace src/content.json with this file, then rebuild and deploy.');
  }catch(err){notice(err.message);}finally{submit.disabled=false;}
};