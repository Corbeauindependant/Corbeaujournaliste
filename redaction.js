{
'use strict';
const $=i=>document.getElementById(i),B=document.body.dataset,API='https://api.github.com',RUB=['Monde','Europe','France'];
const el=(t,c,s)=>{const n=document.createElement(t);if(c)n.className=c;if(s!=null)n.textContent=s;return n};
const boite=(()=>{let s=null;const d=$('boite');const fin=v=>{d.close();if(s)s(v);s=null};$('b-non').onclick=()=>fin(false);$('b-oui').onclick=()=>fin(true);d.addEventListener('cancel',e=>{e.preventDefault();fin(false)});
  return(t,p,o)=>new Promise(r=>{s=r;$('b-titre').textContent=t;$('b-texte').textContent=p;$('b-oui').textContent=o;d.showModal();$('b-non').focus()})})();
const lire=(s,k)=>{try{return s.getItem(k)}catch{return null}},ecrire=(s,k,v)=>{try{v==null?s.removeItem(k):s.setItem(k,v);return true}catch{return false}};

// ---------- GitHub
let cle=lire(sessionStorage,'corbeau-cle')||lire(localStorage,'corbeau-cle')||'';
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const enc=t=>b64(new TextEncoder().encode(t)),dec=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function gh(ch,opt={}){let r;try{r=await fetch(API+ch,{...opt,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+cle,'X-GitHub-Api-Version':'2022-11-28'}})}catch{throw Error("GitHub ne répond pas. Vérifie ta connexion, puis réessaie.")}
  if(r.ok)return r.status===204?null:r.json();
  const m={401:"Cette clé n'est pas valable ou a expiré.",403:"Cette clé n'a pas le droit d'écrire. Vérifie que Contents est sur « Read and write ».",404:"Dépôt ou fichier introuvable. Vérifie que la clé donne accès à "+B.depot+".",409:"Le fichier a changé entre-temps. Recharge la page, ton brouillon est gardé.",422:"GitHub a refusé le fichier : il existe peut-être déjà. Change le titre."};
  const e=Error(m[r.status]||'GitHub a répondu par une erreur ('+r.status+').');e.code=r.status;throw e}
const chemin=p=>`/repos/${B.depot}/contents/${p.split('/').map(encodeURIComponent).join('/')}`;
const mettre=(p,c,m,sha)=>gh(chemin(p),{method:'PUT',body:JSON.stringify({message:m,content:c,branch:'main',...(sha?{sha}:{})})});
const lireF=async p=>{const f=await gh(chemin(p)+'?ref=main');return{sha:f.sha,texte:dec(f.content)}};

// ---------- Articles <-> fichiers
const val=v=>{v=v.trim();if(v[0]==='"'){try{return JSON.parse(v)}catch{return v.slice(1,-1)}}if(v[0]==="'")return v.slice(1,-1).replace(/''/g,"'");return v};
function ouvrirMd(t){const m=t.replace(/\r/g,'').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);const a={sources:[],autres:[]};if(!m){a.corps=t;return a}
  let s=false;for(const l of m[1].split('\n')){let k;if(s&&(k=l.match(/^\s+-\s*nom:\s*(.*)$/))){a.sources.push({nom:val(k[1]),url:''});continue}
    if(s&&(k=l.match(/^\s+url:\s*(.*)$/))&&a.sources.length){a.sources[a.sources.length-1].url=val(k[1]);continue}
    s=false;k=l.match(/^([a-z_]+):\s*(.*)$/);if(!k)continue;if(k[1]==='sources'){s=true;continue}
    const n={title:'titre',rubrique:'rubrique',resume:'resume',lieu:'lieu',lat:'lat',lon:'lon',image:'image',image_description:'alt',legende:'legende',date:'date'}[k[1]];if(n)a[n]=val(k[2]);else a.autres.push(l)}
  for(const c of['lat','lon'])a[c]=a[c]===undefined||a[c]===''?null:+a[c];a.corps=m[2].trim().replace(/&#123;/g,'{');return a}
const q=s=>JSON.stringify(String(s).replace(/\s+/g,' ').trim());
function fermerMd(a){const l=['---','title: '+q(a.titre),'rubrique: '+a.rubrique,'date: '+a.date,'resume: '+q(a.resume),...(a.autres||[])];
  if(a.lieu)l.push('lieu: '+q(a.lieu));if(a.lat!=null)l.push('lat: '+a.lat,'lon: '+a.lon);
  if(a.image)l.push('image: '+q(a.image),'image_description: '+q(a.alt||''),'legende: '+q(a.legende||''));
  const s=a.sources.filter(s=>s.nom.trim()&&/^https?:\/\//.test(s.url.trim()));if(s.length){l.push('sources:');for(const x of s)l.push('  - nom: '+q(x.nom),'    url: '+q(x.url))}
  return l.join('\n')+'\n---\n'+a.corps.trim().replace(/\{(?=[{%])/g,'&#123;')+'\n'}
const slug=t=>t.toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'')||'article';
const deux=n=>String(n).padStart(2,'0'),quand=()=>{const d=new Date(Date.now()-12e4),z=-d.getTimezoneOffset(),j=`${d.getFullYear()}-${deux(d.getMonth()+1)}-${deux(d.getDate())}`;return[j,`${j} ${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())} ${z<0?'-':'+'}${deux(Math.floor(Math.abs(z)/60))}${deux(Math.abs(z)%60)}`]};
const nbMots=t=>(t.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;

// ---------- Aperçu
function ligne(n,t){const re=/\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;let i=0,m;while(m=re.exec(t)){n.append(t.slice(i,m.index));let x;if(m[1])x=el('strong','',m[1]);else if(m[2])x=el('em','',m[2]);else{x=el('a','',m[3]);x.href=m[4];x.target='_blank';x.rel='noopener'}n.append(x);i=re.lastIndex}n.append(t.slice(i));return n}
function apercu(){const o=$('apercu');o.textContent='';o.append(el('p','sur',[A.rubrique,A.lieu].filter(Boolean).join(', ')),el('h1','',A.titre||'Ton titre'),el('p','chapo',A.resume||'Ton résumé'));
  for(const b of A.corps.split(/\n\s*\n/)){const t=b.trim();if(!t)continue;if(/^###? /.test(t)){const[h,...r]=t.split('\n');o.append(ligne(el('h2'),h.replace(/^#+ /,'')));if(r.length)o.append(ligne(el('p'),r.join(' ')))}
    else if(/^> /.test(t))o.append(ligne(el('blockquote'),t.replace(/^> ?/gm,'').replace(/\n/g,' ')));else if(/^- /.test(t)){const u=el('ul');for(const l of t.split('\n'))u.append(ligne(el('li'),l.replace(/^- /,'')));o.append(u)}else o.append(ligne(el('p'),t.replace(/\n/g,' ')))}}

// ---------- Brouillons (dans ce navigateur)
let brou={};try{brou=JSON.parse(lire(localStorage,'corbeau-brouillons')||'{}')}catch{}
const garde=()=>ecrire(localStorage,'corbeau-brouillons',JSON.stringify(brou));
const vide=()=>({id:'n'+Date.now(),titre:'',resume:'',rubrique:'Monde',corps:'',lieu:'',lat:null,lon:null,sources:[{nom:'',url:''},{nom:'',url:''}],image:'',alt:'',legende:'',autres:[]});
let A=vide(),photo=null,minuteur=0,occupe=false;
const rempli=()=>!!(A.titre.trim()||A.corps.trim()||A.resume.trim());
function touche(){$('sauve').textContent='…';clearTimeout(minuteur);minuteur=setTimeout(sauver,500);juge();apercu()}
function sauver(){clearTimeout(minuteur);if(!rempli())return;brou[A.id]={...A,modif:Date.now()};$('sauve').textContent=garde()?'Brouillon gardé dans ce navigateur':'Ce navigateur ne peut pas garder le brouillon'}
addEventListener('pagehide',()=>{if(!$('v-editeur').hidden)sauver()});

// ---------- Jauge
function juge(){const m=nbMots(A.corps),s=A.sources.filter(s=>s.nom.trim()&&/^https?:\/\/\S+\.\S+/.test(s.url.trim())).length;$('mots').textContent=`${m} mot${m>1?'s':''}, ${Math.max(1,Math.round(m/220))} min de lecture`;
  const p=[['Un titre clair',A.titre.trim().length>=15],['Un résumé',A.resume.trim().length>=50],['150 mots ou plus',m>=150],['Un intertitre',/^## /m.test(A.corps)],['Deux sources avec lien',s>=2],['Placé sur le globe',A.lat!=null&&!!A.lieu.trim()]];
  const n=p.filter(x=>x[1]).length,c=2*Math.PI*48,u=$('points');u.textContent='';for(const[t,ok]of p){const l=el('li',ok?'ok':'',t);l.append(el('span','cache',ok?' (fait)':''));l.lastChild.hidden=true;u.append(l)}
  $('niveau').textContent=n===6?'Prêt pour la une':n>=4?'Ça prend forme':n>=2?'Bon début':'Page blanche';
  $('jauge').innerHTML=`<defs><linearGradient id="gj" x2="1" y2="1"><stop stop-color="#ff6df0"/><stop offset="1" stop-color="#8f4dff"/></linearGradient></defs><circle cx="60" cy="60" r="48" fill="none" stroke="rgba(190,150,255,.18)" stroke-width="13"/><circle cx="60" cy="60" r="48" fill="none" stroke="url(#gj)" stroke-width="13" stroke-linecap="round" stroke-dasharray="${n?n/6*c:0} ${c}" transform="rotate(-90 60 60)" ${n?'':'opacity="0"'}/><text x="60" y="68" text-anchor="middle" fill="#fff" font-size="26" font-weight="600">${n}/6</text>`}

// ---------- Globe
const VILLES='Paris,48.86,2.35|Marseille,43.3,5.37|Lyon,45.76,4.84|Toulouse,43.6,1.44|Bordeaux,44.84,-0.58|Lille,50.63,3.06|Nantes,47.22,-1.55|Strasbourg,48.57,7.75|Rennes,48.11,-1.68|Nice,43.7,7.27|Ajaccio,41.93,8.74|Nouméa,-22.27,166.45|Saint-Denis de La Réunion,-20.88,55.45|Fort-de-France,14.6,-61.07|Cayenne,4.93,-52.33|Mamoudzou,-12.78,45.23|Bruxelles,50.85,4.35|Londres,51.5,-0.13|Dublin,53.35,-6.26|Madrid,40.42,-3.7|Lisbonne,38.72,-9.14|Rome,41.9,12.5|Berlin,52.52,13.4|Genève,46.2,6.14|Vienne,48.21,16.37|Varsovie,52.23,21.01|Budapest,47.5,19.04|Athènes,37.98,23.73|Stockholm,59.33,18.07|Oslo,59.91,10.75|Helsinki,60.17,24.94|Belgrade,44.8,20.46|Kyiv,50.45,30.52|Moscou,55.76,37.62|Istanbul,41.01,28.98|Ankara,39.93,32.86|Tbilissi,41.72,44.79|Jérusalem,31.77,35.21|Gaza,31.5,34.47|Beyrouth,33.89,35.5|Damas,33.51,36.28|Bagdad,33.31,44.37|Téhéran,35.69,51.39|Riyad,24.71,46.68|Dubaï,25.2,55.27|Sanaa,15.37,44.19|Le Caire,30.04,31.24|Tunis,36.81,10.18|Alger,36.75,3.06|Rabat,34.02,-6.84|Tripoli,32.89,13.19|Dakar,14.72,-17.47|Bamako,12.64,-8|Abidjan,5.36,-4.01|Lagos,6.52,3.38|Yaoundé,3.85,11.5|Kinshasa,-4.44,15.27|Khartoum,15.5,32.56|Addis-Abeba,9.03,38.74|Nairobi,-1.29,36.82|Johannesburg,-26.2,28.05|Antananarivo,-18.88,47.51|Kaboul,34.56,69.21|Islamabad,33.68,73.05|New Delhi,28.61,77.21|Dacca,23.81,90.41|Pékin,39.9,116.41|Shanghai,31.23,121.47|Hong Kong,22.32,114.17|Taipei,25.03,121.57|Séoul,37.57,126.98|Tokyo,35.68,139.69|Bangkok,13.76,100.5|Hanoï,21.03,105.85|Manille,14.6,120.98|Jakarta,-6.21,106.85|Sydney,-33.87,151.21|Washington,38.9,-77.04|New York,40.71,-74.01|Los Angeles,34.05,-118.24|Montréal,45.5,-73.57|Ottawa,45.42,-75.7|Mexico,19.43,-99.13|La Havane,23.11,-82.37|Port-au-Prince,18.59,-72.31|Caracas,10.48,-66.9|Bogota,4.71,-74.07|Quito,-0.18,-78.47|Lima,-12.05,-77.04|Brasilia,-15.79,-47.88|Rio de Janeiro,-22.91,-43.17|Buenos Aires,-34.6,-58.38|Santiago,-33.45,-70.67'.split('|').map(v=>{const[n,a,o]=v.split(',');return{n,a:+a,o:+o}});
for(const v of VILLES){const o=el('option');o.value=v.n;$('villes').append(o)}
const globe=(()=>{const cv=$('carte'),x=cv.getContext('2d'),R=Math.PI/180;let P=[],lo=2,la=30,W=0,H=0,r=0,t=null;
  const vec=(o,a)=>[Math.cos(a*R)*Math.sin(o*R),Math.sin(a*R),Math.cos(a*R)*Math.cos(o*R)],rot=v=>{const cl=Math.cos(lo*R),sl=Math.sin(lo*R),cp=Math.cos(la*R),sp=Math.sin(la*R),X=v[0]*cl-v[2]*sl,Z=v[0]*sl+v[2]*cl;return[X,v[1]*cp-Z*sp,v[1]*sp+Z*cp]};
  const inv=(X,Y)=>{const d=X*X+Y*Y;if(d>1)return null;const Z=Math.sqrt(1-d),cl=Math.cos(lo*R),sl=Math.sin(lo*R),cp=Math.cos(la*R),sp=Math.sin(la*R),b=Y*cp+Z*sp,z=-Y*sp+Z*cp;return[Math.atan2(X*cl+z*sl,-X*sl+z*cl)/R,Math.asin(b)/R]};
  const dess=()=>{if(!W)return;x.clearRect(0,0,W,H);const cx=W/2,cy=H/2;let g=x.createRadialGradient(cx,cy,r*.9,cx,cy,r*1.2);g.addColorStop(0,'rgba(190,80,255,.5)');g.addColorStop(1,'rgba(120,60,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);g=x.createRadialGradient(cx-r*.4,cy-r*.5,r*.1,cx,cy,r);g.addColorStop(0,'#3a1c6e');g.addColorStop(1,'#0b0618');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle='rgba(214,170,255,.7)';x.stroke();
    for(const v of P){const p=rot(v);if(p[2]<.03)continue;x.fillStyle=`rgba(206,186,255,${(.25+.7*p[2]).toFixed(2)})`;x.fillRect(cx+p[0]*r-.8,cy-p[1]*r-.8,1.7,1.7)}
    if(A.lat!=null){const p=rot(vec(A.lon,A.lat));if(p[2]>0){const X=cx+p[0]*r,Y=cy-p[1]*r,c=x.createRadialGradient(X,Y,0,X,Y,24);c.addColorStop(0,'rgba(255,90,235,1)');c.addColorStop(1,'rgba(255,60,220,0)');x.fillStyle=c;x.beginPath();x.arc(X,Y,24,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X,Y,4.5,0,7);x.fill()}}};
  const ro=new ResizeObserver(()=>{const b=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=b.width;H=b.height;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);r=Math.min(W,H)*.45;dess()});ro.observe(cv);
  cv.addEventListener('pointerdown',e=>{t={x:e.clientX,y:e.clientY,lo,la,d:0};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!t)return;const dx=e.clientX-t.x,dy=e.clientY-t.y;t.d=Math.max(t.d,Math.hypot(dx,dy));if(t.d>5){lo=t.lo-dx/r*57;la=Math.max(-80,Math.min(80,t.la+dy/r*57));dess()}});
  cv.addEventListener('pointerup',e=>{if(t&&t.d<=5){const b=cv.getBoundingClientRect(),p=inv((e.clientX-b.left-W/2)/r,-(e.clientY-b.top-H/2)/r);if(p){A.lon=+p[0].toFixed(2);A.lat=+p[1].toFixed(2);coord();dess();touche()}}t=null});cv.addEventListener('pointercancel',()=>t=null);
  fetch(B.base+'terre.json').then(r=>r.json()).then(a=>{for(let i=0;i<a.length;i+=2)P.push(vec(a[i],a[i+1]));dess()}).catch(()=>{});
  return{va(){if(A.lat!=null){lo=A.lon;la=Math.max(-60,Math.min(60,A.lat))}dess()}}})();
const coord=()=>$('coord').textContent=A.lat==null?'Écris une ville ou clique sur le globe. Glisse pour le faire tourner.':`Point placé : ${Math.abs(A.lat)}° ${A.lat<0?'sud':'nord'}, ${Math.abs(A.lon)}° ${A.lon<0?'ouest':'est'}`;

// ---------- Éditeur
function sources(){const o=$('sources');o.textContent='';A.sources.forEach((s,i)=>{const d=el('div','source'),n=el('input'),u=el('input'),x=el('button','second','Retirer');n.placeholder='Nom du média';n.setAttribute('aria-label','Nom de la source '+(i+1));u.placeholder='https://';u.type='url';u.setAttribute('aria-label','Lien de la source '+(i+1));x.type='button';n.value=s.nom;u.value=s.url;n.oninput=()=>{s.nom=n.value;touche()};u.oninput=()=>{s.url=u.value;touche()};x.onclick=()=>{A.sources.splice(i,1);sources();touche()};d.append(n,u,x);o.append(d)})}
const puces=()=>{for(const b of $('rubrique').children)b.setAttribute('aria-pressed',b.textContent===A.rubrique)};
function vignette(){const v=$('vignette'),s=photo?photo.url:A.image?(/^https?:/.test(A.image)?A.image:B.base+A.image.replace(/^\//,'')):'';v.hidden=!s;$('sansphoto').hidden=!s;if(s)v.src=s;else v.removeAttribute('src')}
function edite(a){A={...vide(),...a};if(!RUB.includes(A.rubrique))A.rubrique='Monde';if(!A.sources.length)A.sources=[{nom:'',url:''}];photo=null;$('photo').value='';for(const c of['titre','resume','corps','lieu','alt','legende'])$(c).value=A[c]||'';
  $('e-titre').textContent=A.fichier?"Modifier l'article":'Nouvel article';$('publier').textContent=A.fichier?'Mettre à jour':'Publier';$('e-editeur').textContent='';$('sauve').textContent='';puces();sources();vignette();coord();juge();apercu();vue('editeur');globe.va()}
for(const c of['titre','resume','corps','alt','legende'])$(c).oninput=()=>{A[c]=$(c).value;touche()};
$('lieu').oninput=()=>{A.lieu=$('lieu').value;const n=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim(),v=VILLES.find(v=>n(v.n)===n(A.lieu));if(v){A.lat=v.a;A.lon=v.o;coord();globe.va()}touche()};
for(const b of $('rubrique').children)b.onclick=()=>{A.rubrique=b.textContent;puces();touche()};
$('plus').onclick=()=>{A.sources.push({nom:'',url:''});sources();$('sources').lastChild.querySelector('input').focus()};
$('outils').onclick=e=>{const o=e.target.dataset.o;if(!o)return;const t=$('corps'),a=t.selectionStart,z=t.selectionEnd,s=t.value.slice(a,z);let r,d,f;if(o==='b')r=`**${s||'texte'}**`,d=2,f=2;else if(o==='i')r=`*${s||'texte'}*`,d=1,f=1;else if(o==='l')r=`[${s||'texte'}](https://)`,d=1,f=11;else{const p=a&&!/\n\n$/.test(t.value.slice(0,a))?(/\n$/.test(t.value.slice(0,a))?'\n':'\n\n'):'',k=o==='h2'?'## ':'> ';r=p+k+(s||(o==='h2'?'Intertitre':'Citation'))+'\n\n';d=p.length+k.length;f=2}
  t.focus();t.setRangeText(r,a,z,'end');t.setSelectionRange(a+d,a+r.length-f);A.corps=t.value;touche()};
$('photo').onchange=async()=>{const f=$('photo').files[0];if(!f)return;try{const i=await createImageBitmap(f),k=Math.min(1,1600/Math.max(i.width,i.height)),c=el('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.84));photo={b,url:URL.createObjectURL(b)};vignette();$('e-editeur').textContent=''}catch{$('e-editeur').textContent="Cette image ne s'ouvre pas. Essaie un fichier JPEG ou PNG."}};
$('sansphoto').onclick=()=>{photo=null;$('photo').value='';A.image='';vignette();touche()};
$('jeter').onclick=async()=>{if(rempli()&&!await boite('Supprimer ce brouillon ?',A.fichier?"Tes changements seront perdus. L'article en ligne ne bouge pas.":'Le texte sera perdu.','Supprimer'))return;clearTimeout(minuteur);delete brou[A.id];garde();A=vide();vue('bureau')};

$('publier').onclick=async()=>{const e=$('e-editeur');e.textContent='';if(occupe)return;
  if(!A.titre.trim()||!A.resume.trim()||!A.corps.trim()){e.textContent='Il manque un titre, un résumé ou le texte.';return}
  const mal=A.sources.find(s=>(s.nom.trim()||s.url.trim())&&!(s.nom.trim()&&/^https?:\/\/\S+$/.test(s.url.trim())));if(mal){e.textContent='Une source est incomplète : il faut un nom et un lien qui commence par https://';return}
  if((photo||A.image)&&!($('alt').value.trim()&&$('legende').value.trim())){e.textContent="Décris l'image et indique son crédit avant de publier.";return}
  const neuf=!A.fichier,ns=A.sources.filter(s=>s.nom.trim()).length;if(!await boite(neuf?'Publier cet article ?':"Mettre à jour l'article ?",(ns?'':"Il n'a aucune source. ")+"Il sera visible par tout le monde d'ici une à deux minutes.",neuf?'Publier':'Mettre à jour'))return;
  occupe=true;const bt=$('publier');bt.disabled=true;bt.textContent='Envoi…';sauver();
  try{const[j,d]=quand();if(!A.date)A.date=d;const f=A.fichier||`_posts/${j}-${slug(A.titre)}.md`;
    if(photo){const p=`images/${j}-${slug(A.titre)}-${Date.now()%1e5}.jpg`;await mettre(p,b64(new Uint8Array(await photo.b.arrayBuffer())),'Image : '+A.titre.trim());A.image='/'+p;photo=null}
    await mettre(f,enc(fermerMd(A)),(neuf?'Article : ':'Mise à jour : ')+A.titre.trim(),A.sha);
    delete brou[A.id];garde();const url=B.base+f.replace(/^_posts\/\d+-\d+-\d+-|\.md$/g,'')+'/';A=vide();const v=$('envol');v.classList.remove('go');void v.offsetWidth;v.classList.add('go');await bureau();vue('bureau');suivre(url,neuf)}
  catch(x){e.textContent=x.message+' Ton brouillon est gardé.'}finally{occupe=false;bt.disabled=false;bt.textContent=A.fichier?'Mettre à jour':'Publier'}};
function suivre(url,neuf){const s=$('stats');if(!neuf){s.textContent='Envoyé. Les changements seront en ligne dans une à deux minutes.';return}
  s.textContent='Envoyé. GitHub met le site à jour…';let n=0;const t=setInterval(async()=>{n++;let ok=false;try{ok=(await fetch(url+'?v='+Date.now(),{cache:'no-store'})).ok}catch{}if(ok){clearInterval(t);s.textContent="C'est en ligne. ";const a=el('a','',"Voir l'article");a.href=url;a.style.textDecoration='underline';s.append(a)}else if(n>30){clearInterval(t);s.textContent="C'est plus long que d'habitude. Regarde l'onglet Actions sur GitHub."}},8000)}

// ---------- Bureau
async function bureau(){const o=$('liste');mesBrouillons();try{const l=(await gh(chemin('_posts')+'?ref=main')).filter(f=>/\.md$/.test(f.name)).sort((a,b)=>b.name.localeCompare(a.name)).slice(0,40);
  const arts=await Promise.all(l.map(async f=>{const r=await lireF(f.path);return{...ouvrirMd(r.texte),fichier:f.path,sha:r.sha,id:f.path}}));arts.sort((a,b)=>(b.date||b.fichier.slice(7,17)).localeCompare(a.date||a.fichier.slice(7,17)));
  const vis=arts.filter(a=>!a.autres.some(x=>/^published:\s*false/.test(x)));$('stats').textContent=`${vis.length} article${vis.length>1?'s':''} en ligne, ${vis.reduce((s,a)=>s+nbMots(a.corps),0).toLocaleString('fr-FR')} mots`;
  o.textContent='';for(const a of arts){const c=el('div','carte'),k=el('div','actions'),m=el('button','','Modifier'),v=el('a','bouton','Voir'),s=el('button','','Supprimer'),ok=vis.includes(a);c.append(el('span','sur',ok?[a.rubrique,a.lieu].filter(Boolean).join(', '):'Masqué'),el('strong','',a.titre||a.fichier),el('span','res',a.resume||''));m.onclick=()=>edite(brou[a.id]?{...brou[a.id],sha:a.sha}:a);v.href=B.base+a.fichier.replace(/^_posts\/\d+-\d+-\d+-|\.md$/g,'')+'/';
    s.onclick=async()=>{if(!await boite('Supprimer cet article ?',`« ${a.titre||a.fichier} » disparaîtra du site. Une copie reste dans l'historique public de GitHub.`,'Supprimer'))return;s.disabled=true;try{await gh(chemin(a.fichier),{method:'DELETE',body:JSON.stringify({message:'Suppression : '+(a.titre||a.fichier),sha:a.sha,branch:'main'})});delete brou[a.id];garde();await bureau()}catch(x){s.disabled=false;$('stats').textContent=x.message}};
    if(ok)k.append(v,m);k.append(s);c.append(k);o.append(c)}if(!arts.length)o.append(el('p','',"Aucun article pour l'instant."))}catch(x){o.textContent=x.message;if(x.code===401)sortir(x.message)}}
function mesBrouillons(){const o=$('brouillons'),l=Object.values(brou).sort((a,b)=>b.modif-a.modif);o.textContent='';if(!l.length)return;o.append(el('h2','titre','Brouillons'));const g=el('div','cartes');for(const a of l){const c=el('div','carte'),b=el('button','','Continuer'),k=el('div','actions');c.append(el('span','sur',a.fichier?'Modification en cours':'Pas encore publié'),el('strong','',a.titre||'Sans titre'));b.onclick=()=>edite(a);k.append(b);c.append(k);g.append(c)}o.append(g)}

// ---------- Réglages
let conf=null;const CH=['title','bandeau','auteur','email'];
async function reglages(){$('e-reglages').textContent='';try{conf=await lireF('_config.yml');for(const c of CH){const m=conf.texte.match(new RegExp('^'+c+':[ \\t]*("(?:[^"\\\\]|\\\\.)*")','m'));$('r-'+c).value=m?val(m[1]):''}}catch(x){$('e-reglages').textContent=x.message}}
$('enregistrer').onclick=async()=>{if(!conf)return;const b=$('enregistrer');if(!$('r-title').value.trim()){$('e-reglages').textContent='Le site a besoin d’un nom.';return}b.disabled=true;let t=conf.texte;for(const c of CH){const v=q($('r-'+c).value),re=new RegExp('^'+c+':[ \\t]*"(?:[^"\\\\]|\\\\.)*"','m');t=re.test(t)?t.replace(re,()=>c+': '+v):c+': '+v+'\n'+t}
  try{const r=await mettre('_config.yml',enc(t),'Réglages du site',conf.sha);conf={sha:r.content.sha,texte:t};$('e-reglages').textContent='Enregistré. En ligne dans une à deux minutes.'}catch(x){$('e-reglages').textContent=x.message}b.disabled=false};

// ---------- Navigation et connexion
function vue(n){for(const v of['entree','bureau','editeur','reglages'])$('v-'+v).hidden=v!==n;for(const b of $('menu').querySelectorAll('[data-vue]'))b.dataset.vue===n?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');$('menu').hidden=n==='entree';if(n==='bureau')mesBrouillons();scrollTo(0,0)}
for(const b of $('menu').querySelectorAll('[data-vue]'))b.onclick=()=>{if(occupe)return;if(!$('v-editeur').hidden&&b.dataset.vue!=='editeur')sauver();if(b.dataset.vue==='editeur'){if($('v-editeur').hidden)edite(rempli()?A:vide())}else{vue(b.dataset.vue);if(b.dataset.vue==='reglages')reglages()}};
$('nouveau').onclick=()=>edite(vide());
function sortir(m){if(!$('v-editeur').hidden)sauver();cle='';ecrire(sessionStorage,'corbeau-cle',null);ecrire(localStorage,'corbeau-cle',null);A=vide();$('liste').textContent='';$('cle').value='';$('e-entree').textContent=m||'';vue('entree')}
$('sortir').onclick=()=>sortir();
async function entrer(garder){const b=$('entrer');b.disabled=true;$('e-entree').textContent='';try{const u=await gh('/user'),d=await gh('/repos/'+B.depot);if(!d.permissions||!d.permissions.push)throw Error("Ce compte n'a pas le droit de modifier "+B.depot+'.');if(garder!=null){ecrire(sessionStorage,'corbeau-cle',cle);ecrire(localStorage,'corbeau-cle',garder?cle:null)}$('cle').value='';$('bonjour').textContent='Salut '+(u.name||u.login);vue('bureau');await bureau()}catch(x){if(garder!=null||x.code===401)sortir(x.message);else{$('e-entree').textContent=x.message;vue('entree')}}b.disabled=false}
$('entrer').onclick=()=>{cle=$('cle').value.trim();if(!cle){$('e-entree').textContent='Colle ta clé d’abord.';return}entrer($('rester').checked)};$('cle').onkeydown=e=>{if(e.key==='Enter')$('entrer').click()};
if(cle)entrer(null);else vue('entree');
}
