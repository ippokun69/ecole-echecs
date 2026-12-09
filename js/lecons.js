// École d’échecs — déroulement des leçons, démonstrations, exercices, ouvertures et missions
const LIST=src=>src==='s'?SALL:src==='t'?TLIST:ALL;
const openUpTo=()=>{let k=0;while(k<ALL.length&&P.done[ALL[k].id])k++;return k};

const CHOPEN={};
// couleurs inversées : une position vue des noirs devient la même vue des blancs, et inversement
const flipFen=f=>{const a=f.split(' '),sw=x=>x.replace(/[a-z]/gi,c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase());
 return[sw(a[0].split('/').reverse().join('/')),a[1]==='b'?'w':'b',a[2]&&a[2]!=='-'?sw(a[2]):'-',a[3]&&a[3]!=='-'?a[3][0]+(9-a[3][1]):'-',a[4]||0,a[5]||1].join(' ')};
const flipSq=q=>q[0]+(9-q[1]),flipSan=x=>x.replace(/[1-8]/g,d=>9-d),posKey=f=>f.split(' ').slice(0,2).join(' ');
// un exercice qui n'est que la démonstration en couleurs inversées fait doublon : on le retire,
// et les autres exercices de la leçon sont proposés au hasard avec les blancs ou avec les noirs
ALL.forEach(l=>{if(!l.pos||!l.exs)return;const k=posKey(flipFen(l.fen)),j=l.exs.find(x=>x&&posKey(l.pos[x].f)===k);
 if(j!=null){l.exs=l.exs.filter(x=>x!==j);l.mixCol=true}});
function exPos(L,i){const pos=L.pos[L.exs[i]];if(!L.mixCol||!L.exs[i]||!(LS.flipEx||[])[i])return pos;
 const ok=pos.ok||(L.type==='choice'?L.ok:null);return Object.assign({},pos,{f:flipFen(pos.f),stars:pos.stars&&pos.stars.map(flipSq),ok:ok&&ok.map(flipSan)})}// chapitres ouverts ou fermés à la main
const LTABS=o=>`<nav class="tabs" aria-label="Apprendre"><a href="#parcours" class="${o==='p'?'on':''}">Parcours</a><a href="#strategies" class="${o==='s'?'on':''}">Stratégies</a></nav>`;
function renderList(){const n=ALL.filter(l=>P.done[l.id]).length,up=openUpTo();
 $('#plist').innerHTML=LTABS('p')+`<div class="ptop"><div><h2>Ton parcours</h2><p class="mut" style="margin:0">Une leçon à la fois : chaque leçon réussie débloque la suivante.</p></div>
 <div style="flex:0 1 320px"><div class="row" style="justify-content:space-between;font-weight:700"><span>${n} / ${ALL.length} leçons</span><span class="mut">${Math.round(n/ALL.length*100)} %</span></div><div class="meter"><i style="width:${n/ALL.length*100}%"></i></div></div></div>`+
 CH.map((c,ci)=>{const ls=ALL.filter(l=>l.ci===ci),d=ls.filter(l=>P.done[l.id]).length,first2=ci===CH.findIndex(x=>x.lvl===2);
  return`${first2?`<div class="lvlh"><h2>Niveau 2 · Perfectionnement</h2><p class="mut">Tactiques avancées, mats classiques, finales et défense. ${ALL.findIndex(x=>x.ci===ci)>up?'Se débloque quand tu as fini le niveau 1.':'À toi de jouer !'}</p></div>`:''}<details class="chap" data-ci="${ci}"${(CHOPEN[ci]!=null?CHOPEN[ci]:ls.some(l=>ALL.indexOf(l)===up))?' open':''}><summary class="row"><h3>${ci+1}. ${c.t}</h3><span class="mut">${d===ls.length?'✓ ':ALL.indexOf(ls[0])>up?'Verrouillé · ':''}${d}/${ls.length}</span></summary><div class="lg">`+
  ls.map(l=>{const k=ALL.indexOf(l),done=P.done[l.id],lock=k>up;
   return`<button class="les${done?' done':''}${k===up?' cur':''}" data-k="${k}"${lock?' disabled':''}>${l.t}<small>${done?'✓ Réussie':lock?'Verrouillée':'À faire'}</small></button>`}).join('')+'</div></details>'}).join('');
 $$('#plist details.chap').forEach(x=>x.ontoggle=()=>{CHOPEN[x.dataset.ci]=x.open})}
$('#plist').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled)openLesson(+b.dataset.k,'p')});
function renderStrat(){const n=SALL.filter(l=>P.done[l.id]).length;
 $('#v-strat').innerHTML=LTABS('s')+`<div class="ptop"><div><h2>Stratégies</h2><p class="mut" style="margin:0">Trois façons d’apprendre à avoir un plan. Tout est ouvert : commence où tu veux.</p></div>
 <div style="flex:0 1 320px"><div class="row" style="justify-content:space-between;font-weight:700"><span>${n} / ${SALL.length} réussies</span></div><div class="meter"><i style="width:${n/SALL.length*100}%"></i></div></div></div>`+
 SCH.map((c,ci)=>{const ls=SALL.filter(l=>l.ci===ci),d=ls.filter(l=>P.done[l.id]).length;
  return`<div class="chap"><div class="row"><h3>${c.t}</h3><span class="mut">${d}/${ls.length}</span></div><p class="mut" style="margin:4px 0 0">${c.d}</p><div class="lg">`+
  ls.map(l=>{const k=SALL.indexOf(l),done=P.done[l.id];return`<button class="les${done?' done':''}" data-k="${k}">${l.t}<small>${done?'✓ Réussie':l.side==='b'?'Avec les noirs':'À découvrir'}</small></button>`}).join('')+'</div></div>'}).join('')}
$('#v-strat').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)openLesson(+b.dataset.k,'s')});

let LS=null;
const lpick=Picker(()=>LS&&LS.s,()=>LS&&!LS.lock&&!LS.won&&LS.s.t===LS.side,lessonMove,drawL);
const lb=makeBoard($('#lboard'),i=>lpick.click(i),lpick);
function fb(t,c){const f=$('#lfb');f.textContent=t;f.className='fb'+(c?' '+c:'')}
function openLesson(k,src,skip){src=src||'p';const L=LIST(src)[k];const s=E.parse(L.fen||E.START);
 LS={k,src,L,s,side:L.side||s.t,moves:0,won:false,lock:false,stars:new Set((L.stars||[]).map(E.sqIdx)),last:null,arrows:[],hl:-1,hls:[],i:0,err:0,log:[],castled:false,stage:0,tried:false,failed:false,hinted:false,pawns0:s.b.filter(p=>p==='p').length};
 LS.P={f:L.fen||E.START,ok:L.ok,stars:L.stars,par:L.par};LS.flipEx=(L.exs||[]).map(()=>Math.random()<.5);LS.exk=null;if(L.lastMv)LS.last=L.lastMv;stopAuto();
 if(L.type==='win')LS.ana=call('analyze',L.fen,3);
 lpick.reset();$$('main>section').forEach(x=>x.hidden=x.id!=='lesson');
 $('#lhint').hidden=$('#lreset').hidden=src==='t'&&TMODE==='rush';
 $('#lch').textContent=src==='t'?(TMODE==='rush'?`Course aux tactiques · exercice ${k+1}`:`${TNAME[TMODE]||'Entraînement'} · ${k+1} / ${TLIST.length}`):src==='s'?`Stratégies · ${SCH[L.ci].t}`:`Chapitre ${L.ci+1} · ${CH[L.ci].t}`;$('#lt').textContent=L.t;$('#lintro').innerHTML=L.intro;$('#lgoal').textContent=L.goal;
 $('#lnext').hidden=true;$('#llog').hidden=L.type!=='line';fb(src!=='t'&&P.done[L.id]?'Déjà réussi — tu peux le refaire.':'');
 $('#ldemo').hidden=true;$('#lplay').hidden=false;$('#ldemob').hidden=!((src==='s'||src==='p')&&demoSteps(L));
 window.scrollTo({top:0});
 if((src==='s'||src==='p')&&!skip&&demoSteps(L)){startDemo();return}
 if(src==='p'&&L.exs){loadEx(0);return}
 drawL();if(L.type==='line'&&LS.side==='b')lineBot()}
function exGoal(L,P,base){let g=base?L.goal:(GOALV[L.id]||L.goal.replace(/les \d+ étoiles/,'toutes les étoiles'));if(E.parse(P.f).t==='b'&&!/noirs/.test(g))g+=' Tu joues les noirs.';return g}
function loadEx(i){const L=LS.L,pos=exPos(L,i),s=E.parse(pos.f);stopAuto();LS.exk=i;
 const base=L.exs[i]===0;LS.P=Object.assign({},pos,base?{}:{yes:YESV[L.id],no:NOV[L.id]});
 Object.assign(LS,{s,side:s.t,moves:0,won:false,lock:false,stars:new Set((pos.stars||[]).map(E.sqIdx)),last:null,arrows:[],hl:-1,hls:[],stage:0,err:0,nextEx:false,failed:false,hinted:false,tried:false,demo:null,pawns0:s.b.filter(p=>p==='p').length});
 if(L.type==='win')LS.ana=call('analyze',pos.f,3);
 lpick.reset();$('#ldemo').hidden=true;$('#lplay').hidden=false;$('#lnext').hidden=true;$('#lgoal').textContent=exGoal(L,pos,base);
 fb(i===0&&P.done[L.id]?'Déjà réussi — tu peux le refaire.':'');drawL();window.scrollTo({top:0,behavior:'smooth'})}
function drawL(){if(!LS)return;const s=LS.s,L=LS.L;
 lb.draw({s,flip:LS.side==='b',sel:lpick.sel,hl:LS.hl,hls:LS.hls,targets:lpick.targets(s),last:LS.last,check:chk(s),stars:[...LS.stars],arrows:LS.arrows});
 let st='';if(L.type==='stars')st=`Coups : ${LS.moves} · Étoiles restantes : ${LS.stars.size} · Record : ${LS.P.par} coups`;
 else if(L.type==='collect')st=`Coups : ${LS.moves} · Pions restants : ${s.b.filter(p=>p&&E.colr(p)!==LS.side).length} · Record : ${LS.P.par} coups`;
 else if(L.type==='play')st=`Coups joués : ${LS.moves}`;
 else if(L.type==='line')st=`Progression : ${LS.i} / ${L.line.length} coups`;
 else if(L.type==='seq')st=`Coup ${Math.floor(LS.i/2)+1} / ${Math.ceil(L.sol.length/2)}`;
 else if(L.type==='mission')st=missionStat();
 if(LS.exk!=null&&L.exs)st=`Exercice ${LS.exk+1} / ${L.exs.length}`+(st?' · '+st:'');
 $('#lstat').textContent=st;if(LS.src==='t'&&TMODE==='rush'&&RUSH)rushStat();
 if(L.type==='line')$('#llog').innerHTML=LS.log.map(x=>`<li class="${x.me?'me':'op'}"><b>${esc(fr(x.san))}</b>${x.but?` <span class="lbut">${esc(x.but)}</span>`:''}<br>${esc(x.why)}</li>`).join('');const lg=$('#llog');lg.scrollTop=lg.scrollHeight}
function myMinorsOut(s,side){const w=side==='w',b=s.b;return[[w?57:1,w?'N':'n'],[w?62:6,w?'N':'n'],[w?58:2,w?'B':'b'],[w?61:5,w?'B':'b']].filter(([i,p])=>b[i]!==p).length}
function matDiff(s,side){let d=0;for(const p of s.b){if(!p||low(p)==='k')continue;d+=(E.colr(p)===side?1:-1)*E.VAL[low(p)]}return d}
function missionStat(){const L=LS.L,s=LS.s;
 if(L.goal2==='develop'){const k=myMinorsOut(s,LS.side);return`Pièces sorties : ${k}/4 ${k===4?'✓':''} · Roque : ${LS.castled?'✓':'pas encore'} · Coups : ${LS.moves}/${L.max}`}
 if(L.goal2==='pawns'){const p=s.b.filter(x=>x==='p').length;return`Pions gagnés : ${LS.pawns0-p}/${LS.pawns0-L.n} · Coups : ${LS.moves}/${L.max}`}
 return`Coups joués : ${LS.moves}`}
async function lineBot(){const L=LS.L,me=LS;LS.lock=true;drawL();await sleep(650);if(LS!==me)return;
 const ms=E.legal(LS.s),m=ms.find(x=>E.san(LS.s,x,ms).replace(/[+#]/g,'')===L.line[LS.i]);const sn=E.san(LS.s,m,ms);
 LS.s=E.make(LS.s,m);LS.last=[m.f,m.t];sndFor(m,LS.s);LS.arrows=tgArrows(m.t,L.tg[LS.i],false);const bt=L.but[LS.i];LS.log.push({san:sn,why:L.why[LS.i],but:bt,me:false});LS.i++;LS.lock=false;drawL();
 fb(LS.i>=L.line.length?'':`L’adversaire joue ${fr(sn)} — but : ${bt.toLowerCase()}. À toi !`)}
function nextLabel(){const last=LS.k>=LIST(LS.src).length-1;if(LS.src==='t'){$('#lnext').hidden=false;$('#lnext').textContent=last?'Terminer ✓':'Suivant →'}else{$('#lnext').hidden=last;$('#lnext').textContent=LS.src==='s'?'Exercice suivant →':'Leçon suivante →'}}
function lwin(msg){if(inRush()){rushWin();return}const L=LS.L;LS.won=true;if(LS.src==='p'&&L.exs&&LS.exk!=null&&LS.exk<L.exs.length-1){LS.nextEx=true;fb(msg,'ok');$('#lnext').hidden=false;$('#lnext').textContent=`Exercice suivant (${LS.exk+2}/${L.exs.length}) →`;return}if(LS.src==='p'&&L.exs)msg+=' Leçon réussie !';if(L.onResult){if(!LS.tried){LS.tried=true;const ok=!LS.hinted&&!LS.failed;L.onResult(ok);if(!ok)msg+=' (Réussi avec aide : il reviendra bientôt.)'}}else P.done[L.id]=true;save();fb(msg,'ok');nextLabel();renderHeader()}
function lfail(msg){if(inRush()){rushFail();return}LS.lock=true;LS.failed=true;fb(msg,'bad');vib(80);if(LS.src==='t'){nextLabel();if($('#lnext').textContent.startsWith('Suivant'))$('#lnext').textContent='Passer →'}const L=LS.L;setTimeout(()=>{if(!LS||LS.L!==L||LS.won)return;LS.s=E.parse(LS.P.f);LS.last=L.lastMv||null;LS.lock=false;drawL()},1600)}
async function seqMove(L,sn,s0){const exp=L.sol[LS.i],end=LS.i>=L.sol.length-1;
 if(stripS(sn)===stripS(exp)||(end&&E.status(E.fen(LS.s))==='mate')){LS.i++;
  if(LS.i>=L.sol.length){lwin(`${fr(sn)} ! Exercice réussi.`);return}
  LS.lock=true;fb(`${fr(sn)} : c’est ça ! Voyons la réponse…`,'ok');await sleep(650);if(!LS||LS.L!==L)return;
  const ms=E.legal(LS.s),m=ms.find(x=>stripS(E.san(LS.s,x,ms))===stripS(L.sol[LS.i])),rsn=E.san(LS.s,m,ms);LS.s=E.make(LS.s,m);LS.last=[m.f,m.t];sndFor(m,LS.s);LS.i++;LS.lock=false;drawL();
  if(LS.i>=L.sol.length){lwin('Exercice réussi.');return}fb(`L’adversaire répond ${fr(rsn)}. À toi, continue !`)}
 else{LS.lock=true;LS.failed=true;fb(`${fr(sn)} n’est pas le bon coup. Regarde d’abord les échecs, les prises et les menaces, puis réessaie.`,'bad');vib(80);if(LS.src==='t')nextLabel();
  setTimeout(()=>{if(!LS||LS.L!==L||LS.won)return;LS.s=s0;LS.last=LS.i===0?L.lastMv:null;LS.lock=false;drawL()},1300)}}
async function lessonMove(m){const L=LS.L,s0=LS.s,ms=E.legal(s0),sn=E.san(s0,m,ms);
 LS.s=E.make(s0,m);LS.last=[m.f,m.t];LS.moves++;LS.arrows=[];LS.hl=-1;LS.hls=[];sndFor(m,LS.s);
 if(L.type==='stars'||L.type==='collect'){LS.s.t=LS.side;LS.s.ep=-1;LS.stars.delete(m.t);drawL();
  const left=L.type==='stars'?LS.stars.size:LS.s.b.filter(p=>p&&E.colr(p)!==LS.side).length;
  if(!left)lwin(LS.moves<=LS.P.par?`Parfait : ${LS.moves} coups, le minimum possible !`:`Réussi en ${LS.moves} coups ! Le record est de ${LS.P.par} : réessaie pour l’égaler si tu veux.`);
  else fb('');return}
 drawL();
 if(L.type==='seq')await seqMove(L,sn,s0);
 else if(L.type==='mate1'){const st=E.status(E.fen(LS.s));
  if(st==='mate')lwin(`${fr(sn)} : échec et mat !`);
  else lfail(st==='stalemate'?'Pat ! Le roi noir n’a plus de coup mais n’est pas en échec : c’est nulle. Réessaie.':E.inCheck(LS.s)?`${fr(sn)} donne échec, mais le roi peut s’échapper.`:`${fr(sn)} n’est pas mat. Cherche un coup qui attaque le roi.`)}
 else if(L.type==='mate2'){const st=E.status(E.fen(LS.s));
  if(st==='mate'){lwin(`${fr(sn)} : échec et mat ! ${LS.stage?'Mat en 2 réussi.':''}`);return}
  if(LS.stage){lfail(`${fr(sn)} n’est pas mat. Recommence depuis le début.`);LS.stage=0;return}
  if(forces2(LS.s)){LS.stage=1;LS.lock=true;fb(`${fr(sn)} ! Bon début. Voyons la réponse…`,'ok');await sleep(700);if(!LS||LS.L!==L)return;
   const rs=E.legal(LS.s),r=rs[Math.floor(Math.random()*rs.length)],rsn=E.san(LS.s,r,rs);LS.s=E.make(LS.s,r);LS.last=[r.f,r.t];sndFor(r,LS.s);LS.lock=false;drawL();fb(`L’adversaire répond ${fr(rsn)}. À toi : fais mat !`)}
  else{LS.stage=0;lfail(st==='stalemate'?'Pat ! C’est nulle. Réessaie.':`${fr(sn)} laisse une défense à l’adversaire. Cherche un coup qui ne lui laisse aucune issue.`)}}
 else if(L.type==='choice'){if((LS.P.ok||L.ok).includes(sn.replace(/[+#]/g,'')))lwin(`${fr(sn)} — ${LS.P.yes||L.yes}`);else lfail(LS.P.no||L.no)}
 else if(L.type==='win'){LS.lock=true;fb('Le coach vérifie…');const a=await LS.ana;if(!LS||LS.L!==L)return;const e=a.find(x=>same(x.m,m));
  if(e&&e.score>=a[0].score-60){LS.lock=false;lwin(`${fr(sn)} ! ${LS.P.yes||L.yes}`)}else lfail((LS.P.no||L.no)?`${fr(sn)} : ${LS.P.no||L.no}`:`${fr(sn)} ne gagne rien${e&&e.score<-150?', et tu risques même de perdre du matériel':''}. Cherche encore.`)}
 else if(L.type==='line'){const exp=L.line[LS.i];
  if(sn.replace(/[+#]/g,'')===exp){const bt=L.but[LS.i];LS.arrows=tgArrows(m.t,L.tg[LS.i],true);LS.log.push({san:sn,why:L.why[LS.i],but:bt,me:true});LS.i++;LS.err=0;drawL();
   if(LS.i>=L.line.length)lwin(`Ouverture jouée en entier ! Rejoue-la plusieurs fois pour bien la retenir.`);else{fb(`${fr(sn)} : c’est ça ! But : ${bt.toLowerCase()}.`,'ok');await sleep(900);if(LS&&LS.L===L)lineBot()}}
  else{LS.err++;LS.s=s0;LS.last=null;
   const ms2=E.legal(s0),em=ms2.find(x=>E.san(s0,x,ms2).replace(/[+#]/g,'')===exp);
   if(LS.err>=2&&em)LS.arrows=[[em.f,em.t,'#0b7a83']];drawL();
   fb(LS.err>=2?`Dans cette ouverture, on joue ${fr(exp)} : regarde la flèche.`:`${fr(sn)} n’est pas le coup de l’ouverture. Indice : le but du prochain coup est « ${L.but[LS.i].toLowerCase()} ».`,'bad')}}
 else if(L.type==='mission'){if(m.fl==='c')LS.castled=true;const st=E.status(E.fen(LS.s));drawL();
  if(st==='mate'){lwin('Échec et mat ! Mission plus que réussie.');return}
  if(missionCheck(m))return;
  if(st){LS.lock=true;fb(st==='stalemate'?'Pat ! C’est nulle. Recommence.':'Partie nulle. Recommence !','bad');return}
  LS.lock=true;await sleep(350);const f=E.fen(LS.s);const r=L.goal2==='develop'?await call('botMove',f,2):await call('best',f,3);if(!LS||LS.L!==L)return;
  const sb=E.san(LS.s,r.m);LS.s=E.make(LS.s,r.m);LS.last=[r.m.f,r.m.t];LS.lock=false;drawL();
  if(missionCheck(null))return;
  if(E.status(E.fen(LS.s))){LS.lock=true;fb('La partie est finie sans que la mission soit remplie. Recommence !','bad');return}
  const h=hangingOf(LS.s,LS.side).filter(x=>x.v>=300);
  fb(`L’adversaire joue ${fr(sb)}.${E.inCheck(LS.s)?' Échec !':''}${h.length?` Attention, ${ton(h[0].p)} en ${SQ(h[0].i)} est menacé${fe(h[0].p)}.`:''}`)}
 else if(L.type==='play'){const st=E.status(E.fen(LS.s));
  if(st==='mate'){lwin(`Échec et mat en ${LS.moves} coups. Bravo !`);return}
  if(st){LS.lock=true;fb(st==='stalemate'?'Pat ! Le roi noir n’avait plus de coup : c’est nulle. Recommence, et laisse-lui toujours une case.':'Partie nulle. Recommence !','bad');return}
  LS.lock=true;await sleep(300);const r=await call('best',E.fen(LS.s),2);if(!LS||LS.L!==L)return;
  const sb=E.san(LS.s,r.m);LS.s=E.make(LS.s,r.m);LS.last=[r.m.f,r.m.t];LS.lock=false;drawL();
  {const st2=E.status(E.fen(LS.s));if(st2){fb(st2==='material'?'Partie nulle : le roi noir a pris ta pièce ! Recommence.':st2==='stalemate'?'Pat ! C’est nulle. Recommence.':'Partie nulle (règle des 50 coups) : il faut mater plus vite. Recommence.','bad');LS.lock=true;return}}
  fb(`Le roi noir joue ${fr(sb)}.`)}}
const forces2=s=>{const rs=E.legal(s);if(!rs.length)return false;return rs.every(r=>{const n=E.make(s,r);return E.legal(n).some(m=>E.status(E.fen(E.make(n,m)))==='mate')})};
function missionCheck(m){const L=LS.L,s=LS.s,side=LS.side;
 const end=(ok,t)=>{if(ok)lwin(t);else{LS.lock=true;fb(t,'bad')}return true};
 if(L.goal2==='develop'){const k=myMinorsOut(s,side),md=matDiff(s,side);
  if(md<=-250)return end(false,'Tu as perdu du matériel : une pièce est tombée. Recommence en vérifiant les menaces à chaque coup.');
  if(k===4&&LS.castled)return end(true,`Mission réussie en ${LS.moves} coups : pièces développées et roi à l’abri !`);
  if(m&&LS.moves>=L.max)return end(false,`10 coups joués : il manque ${4-k?(4-k)+' pièce(s) à sortir':''}${4-k&&!LS.castled?' et ':''}${LS.castled?'':'le roque'}. Recommence !`)}
 if(L.goal2==='promote'){if(m&&m.pr)return end(true,'Promotion ! Ton pion est devenu une dame. Tu maîtrises l’opposition.');
  if(!s.b.includes(side==='w'?'P':'p'))return end(false,'Ton pion a été pris. Garde ton roi devant lui pour le protéger, et recommence.')}
 if(L.goal2==='pawns'){const p=s.b.filter(x=>x==='p').length;
  if(!s.b.includes(side==='w'?'R':'r'))return end(false,'Ta tour a été prise ! Recommence.');
  if(p<=L.n)return end(true,`Mission réussie : ${LS.pawns0-p} pions gagnés en ${LS.moves} coups.`);
  if(m&&LS.moves>=L.max)return end(false,'Trop de coups. Recommence : vise la 7e rangée tout de suite.')}
 return false}
$('#lhint').onclick=async()=>{if(!LS||LS.won)return;LS.hinted=true;const L=LS.L,s=LS.s;let m=null;
 if(L.type==='stars'||L.type==='collect'){const ms=E.legal(s);m=ms.find(x=>LS.stars.has(x.t)||(x.x&&L.type==='collect'));
  if(!m){fb('Astuce : touche ta pièce, les points montrent où elle peut aller. Rapproche-toi d’une cible.');LS.hl=ms.length?ms[0].f:-1;drawL();return}}
 else if(L.type==='mate1'||(L.type==='mate2'&&LS.stage)){const ms=E.legal(s);m=ms.find(x=>E.status(E.fen(E.make(s,x)))==='mate')}
 else if(L.type==='mate2'){const ms=E.legal(s);m=ms.find(x=>E.status(E.fen(E.make(s,x)))==='mate')||ms.find(x=>forces2(E.make(s,x)))}
 else if(L.type==='win'){m=(await LS.ana)[0].m}
 else if(L.type==='choice'){const ms=E.legal(s);m=ms.find(x=>(LS.P.ok||L.ok).includes(E.san(s,x,ms).replace(/[+#]/g,'')))}
 else if(L.type==='play'||L.type==='mission'){fb('Le coach réfléchit…');const r=await call('best',E.fen(s),L.goal2==='develop'?3:4);m=r&&r.m}
 else if(L.type==='line'){const ms=E.legal(s);m=ms.find(x=>E.san(s,x,ms).replace(/[+#]/g,'')===L.line[LS.i])}
 else if(L.type==='seq'){const ms=E.legal(s);m=ms.find(x=>stripS(E.san(s,x,ms))===stripS(L.sol[LS.i]))}
 if(m&&LS){LS.arrows=[[m.f,m.t,'#0b7a83']];fb('Indice : regarde la flèche.');drawL()}};
$('#lreset').onclick=()=>{if(!LS)return;if(LS.exk!=null&&LS.L.exs)loadEx(LS.exk);else openLesson(LS.k,LS.src,true)};
$('#lnext').onclick=()=>{if(!LS)return;if(LS.rushEnd){startRush();return}if(LS.nextEx){loadEx(LS.exk+1);return}if(LS.src==='t'&&LS.k>=TLIST.length-1){if(LS.L.onResult&&!LS.tried){LS.tried=true;LS.L.onResult(false)}endQueue();return}if(LS.src==='t'&&LS.L.onResult&&!LS.tried){LS.tried=true;LS.L.onResult(false)}openLesson(LS.k+1,LS.src)};
$('#lback').onclick=()=>{stopAuto();const t=LS&&LS.src==='t',h=TMODE==='retry'?'jouer':'entrainement';if(RUSH&&!RUSH.done){RUSH.done=true;clearInterval(rushT)}LS=null;if(t&&location.hash!=='#'+h)location.hash=h;else route()};
const DEV='e4 e5 Nf3 Nc6 Bc4 Bc5 Nc3 Nf6 d3 d6 Be3 Bb6 O-O'.split(' '),DEVT=['Un pion au centre, comme toujours.','Les noirs répondent.','1re pièce développée : un cavalier, vers le centre.','Les noirs répondent.','2e pièce : le fou, qui vise f7.','Les noirs répondent.','3e pièce : l’autre cavalier.','Les noirs répondent.','Ce petit pas de pion libère le fou c1.','Les noirs répondent.','4e pièce : le dernier fou. Tout est développé !','Les noirs répondent.','Et le roque ! Mission accomplie en 7 coups, sans rien perdre.'];
const DEMO={
 's-colonne':[{t:'Regarde la colonne c : il n’y a plus aucun pion, ni blanc ni noir. On dit qu’elle est « ouverte ».',hl:['c1','c2','c3','c4','c5','c6','c7','c8']},{mv:'Rfc1',t:'La tour se place sur la colonne ouverte : elle la contrôle de bas en haut.',ar:[['c1','c7']]},{t:'Bientôt, elle pourra entrer en c7, dans le camp adverse. Une tour sur une colonne ouverte est une tour active.',ar:[['c1','c7']]}],
 's-avantposte':[{t:'La case d5 est protégée par ton pion e4.',hl:['d5'],ar:[['e4','d5']]},{t:'Et aucun pion noir ne pourra jamais l’attaquer : il n’y a plus de pion noir sur les colonnes c et e.',hl:['d5']},{mv:'Nd5',t:'Le cavalier s’installe en d5. Personne ne peut le chasser, et il attaque e7, c7 et f6 : c’est un avant-poste.',ar:[['d5','e7'],['d5','c7'],['d5','f6']]}],
 's-7e':[{t:'Tous les pions noirs sont sur la 7e rangée. De face, ils se protègent ; de côté, ils sont faibles.',hl:['a7','b7','f7','g7']},{mv:'Rd7',t:'La tour arrive en d7 et attaque deux pions à la fois : b7 et f7.',ar:[['d7','b7'],['d7','f7']]},{t:'Les noirs ne peuvent pas tout protéger : un pion va tomber.'}],
 's-roi':[{t:'Les dames ont disparu : le roi n’a plus peur du mat. Il peut sortir de sa cachette !'},{mv:'Kf3',t:'Le roi s’avance vers le centre.',ar:[['f3','f4'],['f3','e4']]},{t:'Ensuite il ira en f4 ou en e4 pour attaquer les pions noirs. En finale, un roi actif vaut presque une pièce.'}],
 's-echange':[{t:'Compte les pièces : tu as un cavalier de plus que les noirs.',hl:['c3']},{mv:'Qxd8',t:'Tu échanges les dames…'},{mv:'Rxd8',t:'…les noirs reprennent. Il reste une finale calme où ton cavalier en plus fera la différence, sans risque de contre-attaque.'}],
 's-passe':[{t:'Le pion a5 n’a plus aucun pion noir devant lui ni sur les colonnes voisines : c’est un pion passé.',hl:['a5'],ar:[['a5','a8']]},{mv:'a6',t:'On le pousse ! Le roi noir, en g7, est bien trop loin.'},{mv:'Kf6',t:'Le roi noir essaie de revenir…'},{mv:'a7',t:'…trop tard : au coup suivant, le pion devient une dame.',ar:[['a7','a8']]}],
 's-m-dev':DEV.map((mv,i)=>({mv,t:DEVT[i]})),
 's-m-promo':[{t:'Ton roi est DEVANT ton pion : c’est la clé de ces finales.',hl:['e6']},{mv:'Kd6',t:'Le roi garde la route libre pour le pion.'},{mv:'Kd8',t:'Le roi noir se place devant.'},{mv:'e6',t:'Le pion avance, protégé par le roi.'},{mv:'Ke8',t:'Les noirs bloquent.'},{mv:'e7',t:'Le pion arrive en e7, protégé par ton roi en d6.'},{mv:'Kf7',t:'Le roi noir doit s’écarter.'},{mv:'Kd7',t:'Ton roi contrôle maintenant la case e8.',ar:[['d7','e8']]},{mv:'Kf6',t:'Les noirs ne peuvent plus rien faire.'},{mv:'e8=Q',t:'Promotion ! Le pion devient une dame.'}],
 's-m-7e':[{mv:'Rd7',t:'D’abord, la tour monte en 7e rangée.',ar:[['d7','b7'],['d7','f7']]},{mv:'Kf8',t:'Les noirs protègent f7 avec leur roi.'},{mv:'Rxb7',t:'Alors on prend b7, qui n’est plus défendu.'},{mv:'a6',t:'Les noirs avancent leur pion pour le sauver…'},{mv:'Ra7',t:'…mais la tour reste en 7e et attaque déjà a6. Règle d’or : garde ta tour sur la 7e rangée !'}]};
const PLAYT=['Coupe le roi adverse : il a de moins en moins de cases.','Rapproche ton roi pour aider.','Resserre la boîte, sans laisser ta pièce sans protection.','Attention au pat : laisse toujours une case au roi adverse.'];
function demoSteps(L){if(L.type==='line')return L.line.map((mv,i)=>({mv,t:L.why[i],but:L.but[i],tg:L.tg[i]}));if(DEMO[L.id])return DEMO[L.id];
 const line=L.pos&&DEMOL[L.id];if(!line)return null;const st=[{t:`Exemple. ${L.goal} Regarde bien, puis ce sera à toi sur d’autres positions.`}];
 if(L.type==='stars'||L.type==='collect')line.forEach(mv=>st.push({mv,walk:1}));
 else if(L.type==='play')line.forEach((mv,i)=>st.push({mv,t:i===line.length-1?'Échec et mat !':i%2?'Le roi adverse cherche à s’échapper.':PLAYT[(i/2|0)%PLAYT.length]}));
 else if(L.type==='mate2')line.forEach((mv,i)=>st.push({mv,t:['Premier coup : il ne laisse aucune défense à l’adversaire.','L’adversaire n’a pas le choix.','Échec et mat !'][i]}));
 else if(L.type==='mate1')st.push({mv:line[0],t:'Échec et mat ! Le roi ne peut ni fuir, ni bloquer, ni prendre la pièce qui l’attaque.'});
 else if(L.type==='choice')st.push({mv:line[0],t:L.yes});
 else{const ln=(/x/.test(line[0])||!/x/.test(line[2]||''))?line.slice(0,1):line;ln.forEach((mv,i)=>st.push({mv,t:i===0?`C’est le bon coup ! ${L.yes}`:i===1?'L’adversaire fait de son mieux…':'…et tu récupères ton gain.'}))}
 return st}
let autoT=null;function stopAuto(){if(autoT){clearInterval(autoT);autoT=null}const b=$('#dauto');if(b)b.textContent='Lecture auto'}
function startDemo(){const L=LS.L;LS.demo={i:-1,steps:demoSteps(L)};LS.s=E.parse(L.fen||E.START);LS.last=null;LS.arrows=[];LS.hls=[];LS.log=[];LS.lock=true;lpick.reset();
 $('#ldemo').hidden=false;$('#lplay').hidden=true;demoNext()}
function demoNext(){const D=LS&&LS.demo;if(!D||D.i>=D.steps.length-1)return;D.i++;const st=D.steps[D.i],L=LS.L;
 LS.arrows=(st.ar||[]).map(([a,b])=>[E.sqIdx(a),E.sqIdx(b),'#81b64c']);LS.hls=(st.hl||[]).map(E.sqIdx);let pre='';
 if(st.mv){const ms=E.legal(LS.s),m=ms.find(x=>E.san(LS.s,x,ms).replace(/[+#]/g,'')===st.mv);
  if(m){const me=LS.s.t===LS.side,sn=E.san(LS.s,m,ms);const star=LS.stars.has(m.t);LS.s=E.make(LS.s,m);LS.last=[m.f,m.t];sndFor(m,LS.s);if(L.type==='stars'||L.type==='collect'){LS.s.t=LS.side;LS.s.ep=-1;LS.stars.delete(m.t);if(st.walk){const left=L.type==='stars'?LS.stars.size:LS.s.b.filter(p=>p&&E.colr(p)!==LS.side).length;st.t=`${cap(le(m.p))} va en ${SQ(m.t)}${star?' et ramasse une étoile':m.x?' et prend le pion':''}.${left?'':` Tout est ramassé en ${D.i} coups : c’est le minimum !`}`}}pre=(me?'Toi : ':'Adversaire : ')+fr(sn);if(st.tg)LS.arrows=tgArrows(m.t,st.tg,me);if(L.type==='line')LS.log.push({san:sn,why:st.t,but:st.but,me})}}
 const last=D.i===D.steps.length-1;
 $('#ldn').textContent=`${D.i+1} / ${D.steps.length}`;
 $('#ldt').innerHTML=`${pre?`<p class="bt"><b>${esc(pre)}</b></p>`:''}${st.but?`<p class="but">But : ${esc(st.but)}</p>`:''}<p>${esc(st.t)}</p>${last?'<p class="botl">Fin de la démonstration. À toi de le refaire maintenant !</p>':''}`;
 if(last)stopAuto();$('#dnext').hidden=last;$('#dauto').hidden=last;$('#dskip').className=last?'pri':'';$('#dskip').textContent=last?'À moi de jouer →':'Passer la démo';drawL()}
$('#dnext').onclick=()=>{stopAuto();demoNext()};
$('#dauto').onclick=()=>{if(autoT){stopAuto();return}demoNext();autoT=setInterval(()=>{if(!LS||!LS.demo){stopAuto();return}demoNext()},1500);$('#dauto').textContent='Pause'};
$('#dskip').onclick=()=>LS&&openLesson(LS.k,LS.src,true);
$('#ldemob').onclick=()=>LS&&openLesson(LS.k,LS.src,false);


