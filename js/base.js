// École d’échecs — outils communs : stockage, réglages, moteur en arrière-plan, échiquier, sélection des pièces, fenêtres
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MATE=E.MATE,SQ=E.sqName;
const fr=x=>P.set.fig?String(x).replace(/[KQRBN]/g,c=>FIG[c]+'\uFE0E'):E.fr(x);
const GL={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const PN={p:['pion',0],n:['cavalier',0],b:['fou',0],r:['tour',1],q:['dame',1],k:['roi',0]};
const low=p=>p.toLowerCase();
const ton=p=>(PN[low(p)][1]?'ta ':'ton ')+PN[low(p)][0];
const le=p=>(PN[low(p)][1]?'la ':'le ')+PN[low(p)][0];
const fe=p=>PN[low(p)][1]?'e':'';
const il=p=>PN[low(p)][1]?'elle':'il';
const pro=p=>PN[low(p)][1]?'la':'le';
const cap=s=>s[0].toUpperCase()+s.slice(1);
const same=(a,b)=>a&&b&&a.f===b.f&&a.t===b.t&&(a.pr||'')===(b.pr||'');

/* ---------- storage ---------- */
const KEY='ecole-echecs-v1';
let P={done:{},rating:400,unlocked:1,games:[]};
try{const r=localStorage.getItem(KEY);if(r)P=Object.assign(P,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};

/* ---------- réglages ---------- */
P.set=Object.assign({theme:'vert',fig:true,vib:true,aidBot:true,aidDuo:false,thr:true,dots:true,sf:true,deb:true,oppc:true},P.set||{});
const THEMES={vert:['#ebecd0','#739552','Vert'],bois:['#f0d9b5','#b58863','Bois'],bleu:['#dee3e6','#8ca2ad','Bleu'],gris:['#dcdcdc','#8f8f8f','Gris']};
function applyTheme(){const t=THEMES[P.set.theme]||THEMES.vert;document.documentElement.style.setProperty('--lt',t[0]);document.documentElement.style.setProperty('--dk',t[1])}
applyTheme();
const FIG={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞'};
const vib=ms=>{if(P.set.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}};
/* ---------- engine worker ---------- */
let W=null,seq=0;const pend=new Map();
const runSync=(cmd,args)=>{try{return E[cmd](...args)}catch(e){return null}};
function fallback(){W=null;for(const[id,p]of pend){pend.delete(id);setTimeout(()=>p.res(runSync(p.cmd,p.args)),0)}}
try{W=new Worker('js/moteur-worker.js');
 W.onmessage=e=>{const p=pend.get(e.data.id);if(p){pend.delete(e.data.id);p.res(e.data.r!=null?e.data.r:runSync(p.cmd,p.args))}};
 W.onerror=fallback}catch(e){W=null}
const call=(cmd,...args)=>new Promise(res=>{if(W){const id=++seq;pend.set(id,{res,cmd,args});W.postMessage({id,cmd,args})}else setTimeout(()=>res(runSync(cmd,args)),30)});
if(W){let ok=false;call('status',E.START).then(()=>ok=true);setTimeout(()=>{if(!ok)fallback()},2500)}

/* ---------- board ---------- */
const STAR='<svg class="star" viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z"/></svg>';
function arrow(f,t,col,flip){const P=i=>{let r=i>>3,c=i&7;if(flip){r=7-r;c=7-c}return[c+.5,r+.5]};const[x1,y1]=P(f),[x2,y2]=P(t);const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
 const ex=x2-ux*.36,ey=y2-uy*.36,hx=x2-ux*.06,hy=y2-uy*.06,px=-uy*.24,py=ux*.24;
 return`<g opacity=".88"><line x1="${x1+ux*.15}" y1="${y1+uy*.15}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width=".17" stroke-linecap="round"/><polygon points="${hx},${hy} ${ex+px},${ey+py} ${ex-px},${ey-py}" fill="${col}"/></g>`}
function makeBoard(el,onSq,pk){el.className='board';el.innerHTML='';const sqs=[];let drag=null,noClick=false;
 for(let d=0;d<64;d++){const q=document.createElement('div');q.addEventListener('click',()=>{if(!noClick)onSq(q._i)});el.appendChild(q);sqs.push(q)}
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 8 8');svg.setAttribute('class','arr');el.appendChild(svg);
 el.addEventListener('pointerdown',e=>{const q=e.target.closest('.sq');if(!q||!pk||!pk.canDrag(q._i))return;drag={from:q._i,x:e.clientX,y:e.clientY,g:null,q}});
 addEventListener('pointermove',e=>{if(!drag)return;
  if(!drag.g){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;const pc=drag.q.querySelector('.pc');if(!pc){drag=null;return}
   const g=pc.cloneNode(true);g.classList.add('ghost');g.style.fontSize=(el.clientWidth/8*.86)+'px';document.body.appendChild(g);drag.g=g;pk.dragStart(drag.from)}
  drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px'});
 addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(!d.g)return;d.g.remove();noClick=true;setTimeout(()=>noClick=false,60);
  const t=document.elementFromPoint(e.clientX,e.clientY),q=t&&t.closest?t.closest('.sq'):null;pk.drop(d.from,q&&el.contains(q)?q._i:-1)});
 addEventListener('pointercancel',()=>{if(drag&&drag.g){drag.g.remove();pk.drop(drag.from,-1)}drag=null});
 return{draw(o){const s=o.s,flip=!!o.flip,tg=new Map(),stars=new Set(o.stars||[]);(o.targets||[]).forEach(m=>tg.set(m.t,!!(m.x||m.fl==='e')));
  for(let d=0;d<64;d++){const i=flip?63-d:d,q=sqs[d],r=i>>3,c=i&7;q._i=i;
   let cl='sq '+((r+c)%2?'d':'l');
   if(o.last&&(o.last[0]===i||o.last[1]===i))cl+=' last';
   if(o.sel===i)cl+=' sel';if(o.hl===i||(o.hls&&o.hls.includes(i)))cl+=' hl';if(o.check===i)cl+=' chk';
   if(tg.has(i))cl+=tg.get(i)?' cap':' dot';
   if(o.thr&&o.thr.includes(i))cl+=' thr';
   if(drag&&drag.g&&drag.from===i)cl+=' drag';
   q.className=cl;
   const p=s.b[i],pcol=p&&(p===p.toUpperCase()?'w':'b');let h=p?`<span class="pc ${pcol}${o.rot===pcol?' rot':''}">${GL[low(p)]}︎</span>`:'';
   if(stars.has(i))h+=STAR;
   if(o.badge&&o.badge.sq===i)h+=`<i class="bd" style="background:${o.badge.col}">${o.badge.txt}</i>`;
   if(d%8===0)h+=`<span class="co cr">${8-r}</span>`;
   if(d>=56)h+=`<span class="co cf">${'abcdefgh'[c]}</span>`;
   q.innerHTML=h}
  svg.innerHTML=(o.arrows||[]).map(([f,t,col])=>arrow(f,t,col,flip)).join('')}}}
const chk=s=>E.inCheck(s)?s.b.indexOf(s.t==='w'?'K':'k'):-1;
function Picker(getS,can,onMove,redraw){let sel=-1;
 return{get sel(){return sel},reset(){sel=-1},
  targets(s){return sel<0||!s?[]:E.legal(s).filter(m=>m.f===sel)},
  canDrag(i){const s=getS();return!!(s&&can()&&s.b[i]&&E.colr(s.b[i])===s.t)},
  dragStart(i){sel=i;redraw()},
  drop(f,t){const s=getS();if(!s||!can()||t<0||t===f){redraw();return}sel=f;this.click(t)},
  click(i){const s=getS();if(!s||!can())return;const ms=E.legal(s);
   if(sel>=0){const c=ms.filter(m=>m.f===sel&&m.t===i);
    if(c.length){sel=-1;if(c.length>1){redraw();pickPromo(s.t).then(q=>{const m=q&&c.find(x=>low(x.pr)===q);if(m&&getS()===s&&can())onMove(m);else redraw()})}else onMove(c[0]);return}}
   const p=s.b[i];sel=(p&&E.colr(p)===s.t&&sel!==i&&ms.some(m=>m.f===i))?i:-1;redraw()}}}
let promoRes=null;
function pickPromo(t){return new Promise(res=>{promoRes=res;$('#promo .pp').innerHTML='qrbn'.split('').map(q=>`<button class="pcb" data-q="${q}" aria-label="${PN[q][0]}"><span class="pc ${t}">${GL[q]}︎</span></button>`).join('');$('#promo').hidden=false;$('#promo button').focus()})}
function promoDone(q){$('#promo').hidden=true;const r=promoRes;promoRes=null;r&&r(q)}
// toucher à côté des pièces ou Échap : on annule la promotion et on garde la main
$('#promo').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)promoDone(b.dataset.q);else if(e.target.id==='promoNo'||!e.target.closest('.ppw'))promoDone(null)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#promo').hidden)promoDone(null)});
function confirmBox(txt){return new Promise(res=>{$('#dlgt').textContent=txt;$('#dlg').hidden=false;$('#dlgyes').focus();
 const done=v=>{$('#dlg').hidden=true;$('#dlgyes').onclick=$('#dlgno').onclick=null;res(v)};$('#dlgyes').onclick=()=>done(true);$('#dlgno').onclick=()=>done(false)})}

