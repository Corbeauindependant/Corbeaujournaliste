{
const $=i=>document.getElementById(i),cv=$('globe'),x=cv.getContext('2d'),R=Math.PI/180,calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const vec=(o,a)=>[Math.cos(a*R)*Math.sin(o*R),Math.sin(a*R),Math.cos(a*R)*Math.cos(o*R)];
const lieux=INFOS.map((d,i)=>d.a==null?null:{i,v:vec(d.o,d.a)}).filter(Boolean);
let terre=[],W=0,H=0,cx=0,cy=0,r=0,lon=-40,lat=22,but=null,choix=0,vu=true,tire=null,trame=0;
const tour=(v,cl,sl,cp,sp)=>{const X=v[0]*cl-v[2]*sl,Z=v[0]*sl+v[2]*cl;return[X,v[1]*cp-Z*sp,v[1]*sp+Z*cp]};
const taille=()=>{const b=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=b.width;H=b.height;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);
  const large=innerWidth>680;r=Math.min(H*.45,large?W*.33:W*.43);cx=large?W*.655:W/2;cy=H/2;dessin(0)};
const place=(o,a,cl,sl,cp,sp)=>tour(vec(o,a),cl,sl,cp,sp);
function dessin(t){
  const L=lon+(calme||tire?0:Math.sin(t/4200)*5),cl=Math.cos(L*R),sl=Math.sin(L*R),cp=Math.cos(lat*R),sp=Math.sin(lat*R);
  x.clearRect(0,0,W,H);
  let g=x.createRadialGradient(cx,cy,r*.9,cx,cy,r*1.28);g.addColorStop(0,'rgba(190,80,255,.5)');g.addColorStop(.25,'rgba(140,70,255,.2)');g.addColorStop(1,'rgba(120,60,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createRadialGradient(cx-r*.45,cy-r*.5,r*.1,cx,cy,r);g.addColorStop(0,'#3a1c6e');g.addColorStop(.55,'#150a2e');g.addColorStop(1,'#090514');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
  x.strokeStyle='rgba(214,170,255,.75)';x.lineWidth=1.2;x.stroke();
  x.strokeStyle='rgba(180,150,255,.13)';x.lineWidth=1;x.beginPath();
  const trait=(f,n)=>{let on=false;for(let k=0;k<=n;k++){const p=place(...f(k/n),cl,sl,cp,sp);if(p[2]>0){const X=cx+p[0]*r,Y=cy-p[1]*r;on?x.lineTo(X,Y):x.moveTo(X,Y);on=true}else on=false}};
  for(let o=-180;o<180;o+=30)trait(k=>[o,-85+170*k],34);for(let a=-60;a<=60;a+=30)trait(k=>[-180+360*k,a],60);x.stroke();
  const s=Math.max(1.3,r/150);
  for(const v of terre){const p=tour(v,cl,sl,cp,sp);if(p[2]<.03)continue;x.fillStyle=`rgba(206,186,255,${(.22+.7*p[2]).toFixed(2)})`;x.fillRect(cx+p[0]*r-s/2,cy-p[1]*r-s/2,s,s)}
  for(const m of [...lieux].sort((a,b)=>(a.i===choix)-(b.i===choix))){
    const p=tour(m.v,cl,sl,cp,sp),on=m.i===choix;m.ok=p[2]>.05;if(!m.ok)continue;
    const X=cx+p[0]*r,Y=cy-p[1]*r,h=on?1.24:1.07,X2=cx+p[0]*r*h,Y2=cy-p[1]*r*h-(on?16:4);m.x=X;m.y=Y;
    const c=x.createRadialGradient(X,Y,0,X,Y,on?34:13);c.addColorStop(0,'rgba(255,90,235,.95)');c.addColorStop(1,'rgba(255,60,220,0)');x.fillStyle=c;x.beginPath();x.arc(X,Y,on?34:13,0,7);x.fill();
    x.fillStyle='#fff';x.beginPath();x.arc(X,Y,on?4.5:2.6,0,7);x.fill();
    if(on){x.strokeStyle='#ff8cf0';x.lineWidth=2;x.beginPath();x.moveTo(X,Y);x.lineTo(X2,Y2);x.stroke();
      const n=INFOS[m.i].l||'';x.font='600 14px Geist,Arial,sans-serif';const w=x.measureText(n).width+22,bx=Math.max(6,Math.min(W-w-6,X2-w/2)),by=Math.max(6,Y2-28);
      x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(bx,by,w,28,14):x.rect(bx,by,w,28);x.fill();x.fillStyle='#1a0a33';x.textBaseline='middle';x.fillText(n,bx+11,by+15)}
  }
}
const boucle=t=>{trame=0;if(but){const e=((but[0]-lon+540)%360+360)%360-180,f=but[1]-lat;lon+=e*.08;lat+=f*.08;if(Math.abs(e)+Math.abs(f)<.1)but=null}dessin(t);if(vu&&!calme)trame=requestAnimationFrame(boucle)};
const lance=()=>{if(!trame&&vu&&!calme)trame=requestAnimationFrame(boucle)};
function choisit(i){choix=(i+INFOS.length)%INFOS.length;const d=INFOS[choix],f=$('fiche');
  const l=f.querySelector('.ligne');l.textContent='';if(d.n){const b=document.createElement('b');b.textContent=d.n;l.append(b)}const s=document.createElement('span');s.className='sur';s.textContent=d.g+(d.l?', '+d.l:'');l.append(s);
  f.querySelector('h2').textContent=d.t;f.querySelector('p').textContent=d.r;f.querySelector('a').href=d.u;
  if(d.a!=null){but=[d.o,Math.max(-35,Math.min(35,d.a*.7))];if(calme){lon=but[0];lat=but[1];but=null;dessin(0)}}}
$('avant').onclick=()=>choisit(choix-1);$('apres').onclick=()=>choisit(choix+1);
cv.addEventListener('pointerdown',e=>{tire={x:e.clientX,y:e.clientY,o:lon,a:lat,d:0};but=null;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top;
  if(tire){const dx=e.clientX-tire.x,dy=e.clientY-tire.y;tire.d=Math.max(tire.d,Math.hypot(dx,dy));lon=tire.o-dx/r*57;lat=Math.max(-60,Math.min(60,tire.a+dy/r*57));if(calme)dessin(0)}
  else cv.style.cursor=lieux.some(m=>m.ok&&Math.hypot(m.x-X,m.y-Y)<20)?'pointer':'grab'});
cv.addEventListener('pointerup',e=>{if(tire&&tire.d<6){const b=cv.getBoundingClientRect(),X=e.clientX-b.left,Y=e.clientY-b.top,m=lieux.filter(m=>m.ok).sort((a,c)=>Math.hypot(a.x-X,a.y-Y)-Math.hypot(c.x-X,c.y-Y))[0];if(m&&Math.hypot(m.x-X,m.y-Y)<26)choisit(m.i)}tire=null});
cv.addEventListener('pointercancel',()=>tire=null);
const ro=new ResizeObserver(taille);ro.observe(cv);
const io=new IntersectionObserver(e=>{vu=e[0].isIntersecting;lance()});io.observe(cv);
fetch(TERRE).then(r=>r.json()).then(a=>{for(let i=0;i<a.length;i+=2)terre.push(vec(a[i],a[i+1]));dessin(0)}).catch(()=>{});
choisit(0);if(!calme&&but){lon=but[0]+50;lat=10}lance();
const compte=l=>[...l.reduce((m,k)=>m.set(k,(m.get(k)||0)+1),new Map())].sort((a,b)=>b[1]-a[1]),li=(...e)=>{const n=document.createElement('li');n.append(...e);return n},el=(t,s)=>{const n=document.createElement(t);n.textContent=s;return n};
const C=['#f03de6','#9a5cff','#5f8bff','#ffb3f3','#c9b6ff'],reg=compte(INFOS.map(d=>d.g));let pos=0;const P=2*Math.PI*46;
$('anneau').innerHTML=reg.map(([,n],i)=>{const l=n/INFOS.length*P,s=`<circle cx="60" cy="60" r="46" fill="none" stroke="${C[i%5]}" stroke-width="15" stroke-dasharray="${Math.max(1,l-3)} ${P}" stroke-dashoffset="${-pos}" transform="rotate(-90 60 60)"/>`;pos+=l;return s}).join('')+`<text x="60" y="59" text-anchor="middle" fill="#fff" font-size="28" font-weight="600">${INFOS.length}</text><text x="60" y="76" text-anchor="middle" fill="#c9bfe0" font-size="13">infos</text>`;
reg.forEach(([k,n],i)=>{const p=el('i','');p.style.background=C[i%5];$('regions').append(li(p,el('span',k),el('b',n)))});
const med=compte(INFOS.flatMap(d=>d.s.map(s=>s.split(',')[0]))).slice(0,5),max=med.length?med[0][1]:1;
med.forEach(([k,n])=>{const b=el('i','');b.style.width=n/max*100+'%';$('medias').append(li(el('span',k),el('b',n),b))});
}
