// École d’échecs — module Géographie : continents, océans et pays du monde (carte Natural Earth, js/data/geo-monde.js).
const GK={eu:'Europe',af:'Afrique',as:'Asie',an:'Amérique du Nord',sa:'Amérique du Sud',oc:'Océanie',aq:'Antarctique'};
const GKC={eu:'#c9a74b',as:'#c9714b',af:'#9bb54a',an:'#5a9bc9',sa:'#8a6bc9',oc:'#4bc9a7',aq:'#dcdcdc'};
const GDE={eu:'d’Europe',af:'d’Afrique',as:'d’Asie',an:'d’Amérique du Nord',sa:'d’Amérique du Sud',oc:'d’Océanie'};
const GQ=GEO.c.filter(c=>c.q),GBY=Object.fromEntries(GEO.c.map(c=>[c.i,c])),GOC=Object.fromEntries(GEO.o.map(o=>[o.i,o]));
const inK=(c,k)=>c.k.includes(k);
const topPop=(k,n)=>GQ.filter(c=>inK(c,k)).sort((a,b)=>b.pop-a.pop).slice(0,n).map(c=>c.i);
const allOf=k=>GQ.filter(c=>inK(c,k)).map(c=>c.i);
// les leçons, de la plus simple à la plus complète
const GSETS=[
 {id:'cont',t:'Les continents',d:'Les 7 continents du monde.',kind:'cont',items:Object.keys(GK)},
 {id:'oce',t:'Les océans',d:'Les 5 océans de la planète.',kind:'oce',items:GEO.o.map(o=>o.i)},
 ...['eu','af','as','an','sa','oc'].flatMap(k=>{const all=allOf(k),n={eu:15,af:15,as:15,an:8,sa:12,oc:4}[k];
  return all.length>n?[{id:k+'1',t:`${GK[k]} : les principaux pays`,d:`Les ${n} pays les plus peuplés ${GDE[k]}.`,kind:'pays',reg:k,items:topPop(k,n)},
   {id:k+'2',t:`${GK[k]} : tous les pays`,d:`Les ${all.length} pays ${GDE[k]}.`,kind:'pays',reg:k,items:all}]
   :[{id:k+'2',t:`${GK[k]} : tous les pays`,d:`Les ${all.length} pays ${GDE[k]}.`,kind:'pays',reg:k,items:all}]}),
 {id:'monde',t:'Le monde entier',d:`Les ${GQ.length} pays du monde, au hasard.`,kind:'pays',reg:null,items:GQ.map(c=>c.i)}];
const GP=()=>(P.geo=P.geo||{best:{},m:{}});
const CAP=s=>s.charAt(0).toUpperCase()+s.slice(1);
const geoN=(kind,i)=>kind==='cont'?GK[i]:kind==='oce'?GOC[i].n:GBY[i].n;
let GG=null;
// ---------- carte (SVG, zoom et déplacement au doigt) ----------
function mapSVG(mode){const land=GEO.c.map(c=>c.p.map(([k,d])=>`<path class="gl" data-c="${c.i}" data-k="${k}" d="${d}"${mode==='cont'?` style="fill:${GKC[k]}"`:''}/>`).join('')).join('');
 const oce=GEO.o.map(o=>`<path class="go" data-o="${o.i}" d="${o.d}"/>`).join('');
 const mk=mode==='pays'||mode==='explore'?GQ.filter(c=>c.m).map(c=>`<circle class="gm" data-c="${c.i}" cx="${c.m[0]*10}" cy="${c.m[1]*10}" r="40"/>`).join(''):'';
 return`<svg class="gmap" viewBox="0 0 ${GEO.W*10} ${GEO.H*10}" preserveAspectRatio="xMidYMid meet"><path class="gsea" d="${GEO.s}"/>${oce}<g class="gland">${land}</g>${mk}</svg>`}
function regionBox(set){if(!set||!set.reg)return[0,0,GEO.W*10,GEO.H*10];
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const i of set.items){const b=GBY[i].b;if(b[2]-b[0]>120)continue;x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3])}
 if(set.reg==='eu'){x0=Math.max(x0,440);x1=Math.min(x1,610);y0=Math.max(y0,40)}
 if(set.reg==='as')x1=Math.min(x1,940);if(set.reg==='an')y0=Math.max(y0,20);if(set.reg==='oc'){x0=Math.max(x0,780)}
 const p=12;return[(x0-p)*10,(y0-p)*10,(x1-x0+2*p)*10,(y1-y0+2*p)*10]}
function MapView(host,mode,box){host.innerHTML=mapSVG(mode);const svg=host.querySelector('svg');let vb=[0,0,1,1];const Wd=GEO.W*10,Hd=GEO.H*10;
 let lastBox=null,touched=false;const fit=b=>{lastBox=b;touched=false;const r=host.getBoundingClientRect(),ar=(r.width||1)/(r.height||1);let[x,y,w,h]=b;if(w/h>ar){const nh=w/ar;y-=(nh-h)/2;h=nh}else{const nw=h*ar;x-=(nw-w)/2;w=nw}vb=[x,y,w,h];apply()};
 const apply=()=>{const r=host.getBoundingClientRect(),ar=(r.width||1)/(r.height||1);vb[2]=Math.min(Math.max(vb[2],Wd/40),Wd*1.3);vb[3]=vb[2]/ar;
  vb[0]=Math.min(Math.max(vb[0],-vb[2]*.3),Wd-vb[2]*.7);vb[1]=Math.min(Math.max(vb[1],-vb[3]*.3),Hd-vb[3]*.7);svg.setAttribute('viewBox',vb.join(' '));
  const px=vb[2]/(r.width||1);svg.style.setProperty('--px',px);svg.querySelectorAll('.gm').forEach(c=>c.setAttribute('r',Math.max(7*px,6)))};
 const toData=(cx,cy)=>{const r=host.getBoundingClientRect();return[vb[0]+(cx-r.left)/r.width*vb[2],vb[1]+(cy-r.top)/r.height*vb[3]]};
 const zoomAt=(cx,cy,f)=>{touched=true;const[dx,dy]=toData(cx,cy),r=host.getBoundingClientRect(),nw=vb[2]/f;const ar=r.width/r.height;vb=[dx-(cx-r.left)/r.width*nw,dy-(cy-r.top)/r.height*nw/ar,nw,nw/ar];apply()};
 const pts=new Map();let moved=false,last=null,pinch=null,onTap=null;
 svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1){moved=false;last=[e.clientX,e.clientY]}
  if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])};moved=true}});
 svg.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);const r=host.getBoundingClientRect();
  if(pts.size===2&&pinch){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>10){zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pinch.d);pinch.d=d}return}
  if(pts.size===1&&last){const dx=e.clientX-last[0],dy=e.clientY-last[1];if(!moved&&Math.hypot(dx,dy)<7)return;moved=true;touched=true;vb[0]-=dx/r.width*vb[2];vb[1]-=dy/r.height*vb[3];last=[e.clientX,e.clientY];apply()}});
 const up=e=>{const was=pts.has(e.pointerId);pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(pts.size===1){last=[...pts.values()][0]}
  if(was&&!pts.size&&!moved&&e.type==='pointerup'&&onTap){const el=document.elementFromPoint(e.clientX,e.clientY);
   const t=el&&el.closest&&el.closest('[data-c],[data-o]');onTap(t?{c:t.dataset.c,k:t.dataset.k,o:t.dataset.o}:null,e)}};
 svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 svg.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY<0?1.25:.8)},{passive:false});
 const ro=new ResizeObserver(()=>{if(lastBox&&!touched)fit(lastBox);else apply()});ro.observe(host);
 const cls=(sel,c,on)=>svg.querySelectorAll(sel).forEach(x=>x.classList.toggle(c,on));
 return{fit,zoomIn:()=>{const r=host.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,1.5)},zoomOut:()=>{const r=host.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,1/1.5)},
  set onTap(f){onTap=f},clear:()=>svg.querySelectorAll('.hl,.ok,.ko,.dim').forEach(x=>x.classList.remove('hl','ok','ko','dim')),
  mark:(kind,i,c)=>cls(kind==='cont'?`[data-k="${i}"]`:kind==='oce'?`[data-o="${i}"]`:`[data-c="${i}"]`,c,true),
  dimOut:reg=>{if(!reg)return;svg.querySelectorAll('.gl').forEach(x=>{const c=GBY[x.dataset.c];x.classList.toggle('dim',!(c&&inK(c,reg)))})},
  boxOf:(kind,i)=>{if(kind!=='pays')return null;const b=GBY[i].b;return[b[0]*10,b[1]*10,(b[2]-b[0])*10,(b[3]-b[1])*10]}}}
// ---------- menu ----------
function renderGeo(){const G0=GP();if(GG&&GG.live)return;GG=null;
 $('#v-geo').innerHTML=`<h2>Géographie</h2><p class="mut gsub">Apprends où se trouvent les continents, les océans et les pays. Commence par explorer la carte, puis fais les leçons dans l’ordre.</p>
 <div class="glist"><button class="card gcard gex" data-gx="1"><b>Explorer la carte</b><small>Touche un pays ou un océan pour voir son nom. Pince pour zoomer.</small></button>
 ${GSETS.map((s,i)=>{const b=G0.best[s.id];const st=b==null?'':b>=90?'★★★':b>=70?'★★☆':b>=50?'★☆☆':'☆☆☆';
  return`<button class="card gcard" data-gs="${i}"><span class="gn">${i+1}</span><span class="gt"><b>${esc(s.t)}</b><small>${esc(s.d)}</small></span><span class="gst">${b==null?'':`<i>${st}</i><small>${b} %</small>`}</span></button>`}).join('')}</div>`;
 $$('#v-geo [data-gs]').forEach(b=>b.onclick=()=>startGeo(GSETS[+b.dataset.gs]));$('#v-geo [data-gx]').onclick=exploreGeo}
function geoShell(title){$('#v-geo').innerHTML=`<div class="gg"><div class="gtop"><button class="gx" id="gQuit" aria-label="Quitter">✕</button><div class="gq" id="gQ">${esc(title)}</div><div class="gpr" id="gPr"></div></div>
 <div class="gwrap"><div class="gmbox" id="gMap"></div><div class="gzoom"><button id="gZi" aria-label="Zoomer">+</button><button id="gZo" aria-label="Dézoomer">−</button><button id="gZr" aria-label="Vue entière">⤢</button></div></div><div class="gbot" id="gBot"></div></div>`;
 $('#gQuit').onclick=()=>{if(GG)GG.live=false;renderGeo()}}
function exploreGeo(){geoShell('Touche un pays ou un océan');GG={live:true,explore:true};const M=MapView($('#gMap'),'explore');const full=[0,0,GEO.W*10,GEO.H*10];
 requestAnimationFrame(()=>{M.fit(full);geoHint(true)});$('#gZi').onclick=M.zoomIn;$('#gZo').onclick=M.zoomOut;$('#gZr').onclick=()=>M.fit(full);
 $('#gBot').innerHTML='<p class="gfb mut">Pince avec deux doigts (ou utilise + et −) pour zoomer sur une région.</p>';
 M.onTap=t=>{M.clear();if(!t)return;if(t.o){M.mark('oce',t.o,'hl');$('#gQ').textContent=GOC[t.o].n;$('#gBot').innerHTML='<p class="gfb">C’est un océan.</p>';return}
  const c=GBY[t.c];if(!c)return;M.mark('pays',c.i,'hl');$('#gQ').textContent=c.n;
  $('#gBot').innerHTML=`<p class="gfb">${c.q?'Pays':'Territoire'} ${c.k[0]==='aq'?'de l’Antarctique':GDE[t.k]||GDE[c.k[0]]||''}${c.k.length>1?` (et ${GDE[c.k[1]]})`:''}.</p>`}}
// ---------- leçon ----------
function pickGeo(set,n){const m=GP().m,w=i=>{const s=m[set.kind+':'+i];if(!s)return 3;return Math.max(.4,1+2*s.ko-s.ok*.5)};
 const pool=set.items.slice(),out=[];
 while(out.length<n){const cand=pool.filter(i=>!out.slice(-Math.min(out.length,Math.floor(set.items.length/2))).includes(i));const src=cand.length?cand:pool;
  let r=Math.random()*src.reduce((a,i)=>a+w(i),0);for(const i of src){r-=w(i);if(r<=0){out.push(i);break}}if(r>0)out.push(src[src.length-1])}
 return out}
function startGeo(set){const n=set.kind==='oce'?8:10,qs=pickGeo(set,n).map((i,k)=>({i,mode:(set.kind==='oce'||set.kind==='cont')?(k%2?'name':'tap'):(Math.random()<.6?'tap':'name')}));
 GG={live:true,set,qs,k:0,ok:0,miss:[]};geoShell('');const mode=set.kind==='pays'?'pays':set.kind;GG.M=MapView($('#gMap'),mode);GG.box=set.kind==='pays'?regionBox(set):[0,0,GEO.W*10,GEO.H*10];
 const M=GG.M;$('#gZi').onclick=M.zoomIn;$('#gZo').onclick=M.zoomOut;$('#gZr').onclick=()=>M.fit(GG.box);
 requestAnimationFrame(()=>{M.fit(GG.box);M.dimOut(set.reg);geoAsk();geoHint(!set.reg)})}
function geoAsk(){const g=GG,q=g.qs[g.k],set=g.set,M=g.M;M.clear();M.dimOut(set.reg);g.tries=0;g.done=false;
 $('#gPr').textContent=`${g.k+1}/${g.qs.length}`;const nm=geoN(set.kind,q.i);
 if(q.mode==='tap'){$('#gQ').innerHTML=`Touche : <b>${esc(nm)}</b>`;$('#gBot').innerHTML=`<p class="gfb mut">${set.kind==='oce'?'Touche l’océan sur la carte.':set.kind==='cont'?'Touche le continent sur la carte.':'Zoome si besoin, puis touche le pays.'}</p>`}
 else{$('#gQ').innerHTML=set.kind==='cont'?'Quel est ce <b>continent</b> ?':set.kind==='oce'?'Quel est cet <b>océan</b> ?':'Quel est ce <b>pays</b> ?';M.mark(set.kind,q.i,'hl');
  if(set.kind==='pays'){const b=M.boxOf('pays',q.i),R=g.box;if(b[2]<R[2]*.04)M.fit([b[0]-R[2]*.15,b[1]-R[3]*.15,R[2]*.3+b[2],R[3]*.3+b[3]]);else M.fit(R)}
  const others=set.items.filter(i=>i!==q.i).sort(()=>Math.random()-.5).slice(0,3),ch=[q.i,...others].sort(()=>Math.random()-.5);
  $('#gBot').innerHTML=`<div class="gch">${ch.map(i=>`<button data-gc="${i}">${esc(geoN(set.kind,i))}</button>`).join('')}</div>`;
  $$('#gBot [data-gc]').forEach(b=>b.onclick=()=>geoAnswer(b.dataset.gc,b))}
 M.onTap=q.mode==='tap'?t=>geoTap(t):null}
function geoStat(i,ok){const m=GP().m,k=GG.set.kind+':'+i,s=m[k]||(m[k]={ok:0,ko:0});ok?s.ok++:s.ko++}
function geoTap(t){const g=GG,q=g.qs[g.k],set=g.set,M=g.M;if(g.done||!t)return;
 const hit=set.kind==='cont'?t.k:set.kind==='oce'?t.o:t.c;
 if(set.kind==='oce'&&!t.o){$('#gBot').innerHTML='<p class="gfb">Ça, c’est la terre : touche la mer !</p>';return}
 if(set.kind!=='oce'&&!t.c){$('#gBot').innerHTML=`<p class="gfb">Ça, c’est la mer : touche ${set.kind==='cont'?'un continent':'un pays'}.</p>`;return}
 if(hit===q.i){g.done=true;M.mark(set.kind,q.i,'ok');if(!g.tries){g.ok++;geoStat(q.i,true)}typeof snd==='function'&&snd('move');
  $('#gBot').innerHTML=`<p class="gfb good">${g.tries?'Voilà, c’est bien ici :':'Bravo !'} ${esc(CAP(geoN(set.kind,q.i)))}.</p><button class="pri" id="gNext">Suivant</button>`;$('#gNext').onclick=geoNext;if(!g.tries)setTimeout(()=>{if(GG===g&&g.done&&g.qs[g.k]===q)geoNext()},1100);return}
 g.tries++;vib(60);const wn=set.kind==='cont'?GK[hit]:set.kind==='oce'?GOC[hit].n:GBY[hit]?GBY[hit].n:'un territoire';
 M.clear();M.dimOut(set.reg);M.mark(set.kind,hit,'ko');
 if(g.tries===1){geoStat(q.i,false);g.miss.push(q.i)}
 if(g.tries>=2){M.mark(set.kind,q.i,'hl');const b=M.boxOf(set.kind,q.i);if(b){const R=g.box;if(b[2]<R[2]*.04)M.fit([b[0]-R[2]*.15,b[1]-R[3]*.15,R[2]*.3+b[2],R[3]*.3+b[3]])}
  $('#gBot').innerHTML=`<p class="gfb bad">Non, ${esc(art(wn,set.kind))}. ${esc(CAP(geoN(set.kind,q.i)))}, c’est la zone orange : touche-la pour continuer.</p>`}
 else $('#gBot').innerHTML=`<p class="gfb bad">Non, ${esc(art(wn,set.kind))}. Essaie encore !</p>`}
const art=(n,kind)=>kind==='pays'?'tu as touché : '+n:'ça c’est l’'+n;
function geoAnswer(i,btn){const g=GG,q=g.qs[g.k],set=g.set;if(g.done)return;g.done=true;const ok=i===q.i;if(ok)g.ok++;else g.miss.push(q.i);geoStat(q.i,ok);
 $$('#gBot [data-gc]').forEach(b=>{b.disabled=true;if(b.dataset.gc===q.i)b.classList.add('ok');else if(b===btn)b.classList.add('ko')});
 g.M.clear();g.M.dimOut(set.reg);g.M.mark(set.kind,q.i,'ok');if(!ok){g.M.mark(set.kind,i,'ko');vib(60)}else typeof snd==='function'&&snd('move');
 const fb=document.createElement('div');fb.className='gnx';fb.innerHTML=`<p class="gfb ${ok?'good':'bad'}">${ok?'Bravo !':`Non : c’était ${esc(geoN(set.kind,q.i))}.`}</p><button class="pri" id="gNext">Suivant</button>`;$('#gBot').appendChild(fb);$('#gNext').onclick=geoNext;
 if(ok)setTimeout(()=>{if(GG===g&&g.done&&g.qs[g.k]===q)geoNext()},1100)}
function geoNext(){const g=GG;if(!g||!g.live)return;g.k++;if(g.k>=g.qs.length)return geoEnd();if(g.set.kind==='pays'&&g.qs[g.k].mode==='tap')g.M.fit(g.box);geoAsk()}
function geoEnd(){const g=GG,set=g.set,pct=Math.round(g.ok/g.qs.length*100),G0=GP();const prev=G0.best[set.id];G0.best[set.id]=Math.max(prev||0,pct);save();g.live=false;
 typeof snd==='function'&&snd('end');const miss=[...new Set(g.miss)];const nx=GSETS[GSETS.indexOf(set)+1];
 $('#v-geo').innerHTML=`<div class="card gend"><h2>${pct>=90?'Excellent !':pct>=70?'Bien joué !':pct>=50?'Pas mal !':'Continue, ça va venir !'}</h2>
 <p class="gsc"><b>${g.ok}/${g.qs.length}</b> bonnes réponses · ${pct} %${prev!=null&&pct>prev?' · nouveau record !':''}</p>
 ${miss.length?`<p class="st">À revoir</p><div class="chips">${miss.map(i=>`<span class="chip" style="--c:#4a4743">${esc(geoN(set.kind,i))}</span>`).join('')}</div><p class="mut">Ces ${set.kind==='pays'?'pays':'réponses'} reviendront plus souvent dans tes prochaines leçons.</p>`:'<p class="okline">Aucune erreur, parfait !</p>'}
 <div class="gendb"><button class="pri" id="gAgain">Rejouer</button>${nx&&pct>=70?`<button id="gNx">Leçon suivante : ${esc(nx.t)}</button>`:''}<button id="gMenu">Toutes les leçons</button></div></div>`;
 $('#gAgain').onclick=()=>startGeo(set);$('#gMenu').onclick=renderGeo;const b=$('#gNx');if(b)b.onclick=()=>startGeo(nx)}
// carte du monde sur un téléphone en portrait : on propose de le tourner
function geoHint(world){const w=$('.gwrap');if(!w||!world||innerWidth>innerHeight||innerWidth>760)return;const d=document.createElement('div');d.className='ghint';d.textContent='Astuce : tourne ton téléphone pour une carte plus grande.';w.appendChild(d);setTimeout(()=>d.remove(),5000)}
