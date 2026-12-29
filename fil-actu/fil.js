{
const b=document.getElementById('fil'),max=+b.dataset.max,el=(t,c,s)=>{const n=document.createElement(t);if(c)n.className=c;if(s!=null)n.textContent=s;return n};
const age=d=>{const m=Math.round((Date.now()-new Date(d))/6e4);return m<2?"à l'instant":m<60?`il y a ${m} min`:m<1440?`il y a ${Math.round(m/60)} h`:new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})};
const lien=(u,c,s)=>{const a=el('a',c,s);if(/^https?:\/\//.test(u)){a.href=u;a.target='_blank';a.rel='noopener'}return a};
fetch(b.dataset.src,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(f=>{
  let choix='';const l=el('div','fils'),ch=el('div','choix');
  const dessine=()=>{l.textContent='';for(const i of f.infos.filter(i=>!choix||i.media===choix).slice(0,max)){const a=lien(i.lien,'info');a.append(el('span','sur',i.media+', '+age(i.date)),el('strong','',i.titre));l.append(a)}};
  if(max>10){['',...f.sources.map(s=>s.nom)].forEach(n=>{const x=el('button','',n||'Tout');x.type='button';x.setAttribute('aria-pressed',n===choix);x.onclick=()=>{choix=n;for(const y of ch.children)y.setAttribute('aria-pressed',y===x);dessine()};ch.append(x)})}
  dessine();const p=el('p','credit','Titres et liens fournis par ');f.sources.forEach((s,i)=>{if(i)p.append(i===f.sources.length-1?' et ':', ');p.append(lien(s.site,'',s.nom))});p.append('. Mis à jour '+age(f.maj)+'.');
  b.replaceChildren(ch,l,p)}).catch(()=>{b.textContent='Le fil est momentanément indisponible.'});
}
