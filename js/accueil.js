// École d’échecs — accueil, progrès, réglages, présentation et navigation (démarrage de l’appli)
/* ---------- progress ---------- */
/* ---------- forces et faiblesses ---------- */
let INSF='all';
function insights(){const gs=P.games.filter(g=>g.h&&g.h.length&&(INSF==='all'||(INSF==='imp')===!!g.imp));if(!gs.length)return null;
 const ph={o:[],m:[],e:[]},tags={hang:0,miss:0,mm:0,queen:0,king:0},col={w:[0,0],b:[0,0]},ops={};let moves=0,errs=0;
 for(const g of gs){const sf=g.sf||E.START;
  g.h.forEach(h=>{if(h.by!=='p'||!h.cls||h.cls==='force'||h.cls==='book')return;moves++;if(['err','gaf','mm'].includes(h.cls))errs++;
   const s=E.parse(h.fenB||sf);let npm=0;for(const p of s.b)if(p&&!'pPkK'.includes(p))npm+=E.VAL[low(p)];
   ph[npm<=1300?'e':s.f<=10?'o':'m'].push(h.acc);(h.tags||[]).forEach(t=>{if(t in tags)tags[t]++})});
  const sc=g.res==='win'?1:g.res==='draw'?.5:0;if(col[g.pc]){col[g.pc][0]+=sc;col[g.pc][1]++}
  if(g.op){ops[g.op]=ops[g.op]||[0,0,g.ol||''];ops[g.op][0]+=sc;ops[g.op][1]++}}
 const avg=l=>l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length):null;
 return{n:gs.length,ph:{o:avg(ph.o),m:avg(ph.m),e:avg(ph.e)},cnt:{o:ph.o.length,m:ph.m.length,e:ph.e.length},tags,col,ops,moves,errs}}
const TAGI={hang:['Pièces laissées en prise','Tu laisses souvent une pièce sans protection.','Leçon « Mettre une pièce à l’abri »','les:def-piece'],
 miss:['Prises gratuites ratées','Tu ne vois pas toujours les pièces que l’adversaire t’offre.','Tactiques « Pièces en prise »','th:prise'],
 mm:['Mats manqués','Des mats t’échappent : cherche d’abord les échecs.','Tactiques « Mat en 1 »','th:mat1'],
 queen:['Dame sortie trop tôt','Ta dame sort avant tes cavaliers et tes fous.','Leçon « Développe tes pièces »','les:develop'],
 king:['Roi bougé trop tôt','Tu bouges ton roi au lieu de roquer.','Leçon « Roi à l’abri »','les:abri']};
const PHI={o:['Ouverture','Revois les principes d’ouverture et apprends une ouverture.','Onglet Stratégies','hash:strategies'],
 m:['Milieu de partie','C’est là que se jouent les tactiques : entraîne-toi tous les jours.','Course aux tactiques','rush:1'],
 e:['Finale','Les finales s’apprennent : mat avec dame, tour, règle du carré…','Chapitre « Finales »','les:kq']};
function insightGo(v){const[k,x]=v.split(':');
 if(k==='hash')location.hash=x;else if(k==='rush')startRush();else if(k==='th')startQueue(pickPuzzles(x,10).map(pzLesson),'tac');
 else if(k==='les'){const i=ALL.findIndex(l=>l.id===x);if(i>=0)openLesson(i,'p')}}
function insightsHTML(){const I=insights(),nb=P.games.filter(g=>g.h&&g.h.length&&!g.imp).length,ni=P.games.filter(g=>g.h&&g.h.length&&g.imp).length;
 const F=nb&&ni?`<div class="insf">${[['all','Toutes'],['bot','Contre les bots'],['imp','lichess / chess.com']].map(([k,l])=>`<button data-insf="${k}" aria-pressed="${INSF===k}">${l}</button>`).join('')}</div>`:'';
 if(!I)return`<div class="card ins"><h3>Tes forces et faiblesses</h3>${F}<p class="mut">Joue quelques parties contre les bots, ou importe tes parties lichess et chess.com (Jouer → Mes parties) : le coach analysera ici tes points forts et ce qu’il faut travailler.</p></div>`;
 const src=INSF==='all'&&ni?` dont ${Math.min(ni,I.n)} de lichess / chess.com`:'';
 const phs=['o','m','e'].filter(k=>I.ph[k]!=null&&I.cnt[k]>=3);
 const weak=phs.length?phs.reduce((a,b)=>I.ph[a]<=I.ph[b]?a:b):null,strong=phs.length>1?phs.reduce((a,b)=>I.ph[a]>=I.ph[b]?a:b):null;
 const tk=Object.keys(I.tags).filter(t=>I.tags[t]).sort((a,b)=>I.tags[b]-I.tags[a]);
 const prio=[];if(tk[0])prio.push(TAGI[tk[0]]);if(weak&&I.ph[weak]<80)prio.push(PHI[weak]);
 const pct=c=>c[1]?Math.round(c[0]/c[1]*100):null;
 const ops=Object.entries(I.ops).sort((a,b)=>b[1][1]-a[1][1]).slice(0,4);
 return`<div class="card ins"><h3>Tes forces et faiblesses</h3>${F}<p class="mut">D’après ${I.n>1?`tes ${I.n} dernières parties`:'ta dernière partie'}${src} (${I.moves} coup${I.moves>1?'s':''} analysé${I.moves>1?'s':''}).</p>
 ${prio.length?`<div class="prio"><b>À travailler en priorité</b>${prio.map(p=>`<div class="pr"><div><b>${p[0]}</b><small>${p[1]}</small></div><button class="pri" data-go="${p[3]}">${p[2]}</button></div>`).join('')}</div>`:'<p class="okline">Rien d’inquiétant pour l’instant : continue comme ça !</p>'}
 <p class="st">Précision par phase de jeu</p><div class="bars">${['o','m','e'].map(k=>{const v=I.ph[k];return`<div class="bar"><span>${PHI[k][0]}</span><div class="meter"><i style="width:${v||0}%;background:${v==null?'transparent':v>=80?'#96bc4b':v>=60?'#f7c045':'#e58f2a'}"></i></div><b>${v==null?'—':v+' %'}</b></div>`}).join('')}</div>
 ${strong&&strong!==weak?`<p class="mut" style="margin:6px 0 0">Ton point fort : <b class="ink">${PHI[strong][0].toLowerCase()}</b>.</p>`:''}
 <p class="st">Erreurs les plus fréquentes</p>${tk.length?`<div class="chips">${tk.map(t=>`<span class="chip" style="--c:#4a4743">${TAGI[t][0]} · ${I.tags[t]}</span>`).join('')}</div>`:'<p class="mut">Aucune erreur typique repérée.</p>'}
 <p class="st">Résultats par couleur</p><div class="bars">${[['w','Avec les blancs'],['b','Avec les noirs']].map(([c,l])=>{const v=pct(I.col[c]);return`<div class="bar"><span>${l}</span><div class="meter"><i style="width:${v||0}%"></i></div><b>${v==null?'—':v+' %'}</b></div>`}).join('')}</div><p class="mut" style="font-size:13px;margin:4px 0 0">Pourcentage des points marqués (victoire = 1, nulle = ½).</p>
 ${ops.length?`<p class="st">Tes ouvertures</p><div class="opl">${ops.map(([n,v])=>`<div><span>${esc(n)}</span><span class="mut">${v[1]} partie${v[1]>1?'s':''} · ${pct(v)} %</span>${v[2]?`<a href="#strategies" data-les="${v[2]}">l’apprendre</a>`:''}</div>`).join('')}</div>`:''}</div>`}
function renderProgress(){const gs=P.games,w=gs.filter(g=>g.res==='win').length,d=gs.filter(g=>g.res==='draw').length,l=gs.length-w-d;
 const last=gs.slice(0,10),avg=last.length?Math.round(last.reduce((x,g)=>x+g.acc,0)/last.length):null,n=ALL.filter(x=>P.done[x.id]).length;
 $('#v-progres').innerHTML=`<h2>Tes progrès</h2>
 <div class="kpis"><div class="card kpi"><b>${P.rating}</b><small>classement estimé</small></div><div class="card kpi"><b>${P.prate}</b><small>classement tactique</small></div><div class="card kpi"><b>${streakNow()}</b><small>jours d’affilée</small></div><div class="card kpi"><b>${gs.length}</b><small>${w} victoire${w>1?'s':''} · ${d} nulle${d>1?'s':''} · ${l} défaite${l>1?'s':''}</small></div><div class="card kpi"><b>${avg==null?'—':avg+' %'}</b><small>précision moyenne (10 dernières)</small></div><div class="card kpi"><b>${n}/${ALL.length}</b><small>leçons réussies</small></div></div>
 ${insightsHTML()}
 <div class="two"><div><h3>Dernières parties</h3>${gs.length?`<div class="gl">${gs.map((g,i)=>`<div class="card gi"><span class="r" style="color:${g.res==='win'?'#159a6a':g.res==='loss'?'#d1352b':'var(--mut)'}">${g.res==='win'?'Victoire':g.res==='loss'?'Défaite':'Nulle'}</span><span style="flex:1 1 140px">${esc(gName(g))} · ${g.acc} % de précision<br><small class="mut">${new Date(g.d).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})} · ${Math.ceil(g.h.length/2)} coups</small></span><button data-g="${i}">Revoir</button></div>`).join('')}</div>`:'<p class="mut">Aucune partie pour l’instant. Va dans « Jouer » pour affronter Pépin !</p>'}</div>
 <div><h3>Précision par partie</h3>${last.length?`<div class="bars" style="margin-top:10px">${last.slice().reverse().map(g=>`<div class="bar"><span>${esc(gName(g))}</span><div class="meter"><i style="width:${g.acc}%;background:${g.acc>=80?'#159a6a':g.acc>=60?'#d39d0c':'#e07018'}"></i></div><b>${g.acc} %</b></div>`).join('')}</div>`:'<p class="mut">Tes précisions apparaîtront ici.</p>'}
 <h3 style="margin-top:22px">Parcours et stratégies</h3><div class="bars" style="margin-top:10px">${CH.map((c,ci)=>{const ls=ALL.filter(x=>x.ci===ci),dn=ls.filter(x=>P.done[x.id]).length;return`<div class="bar"><span>${c.t}</span><div class="meter"><i style="width:${dn/ls.length*100}%"></i></div><b>${dn}/${ls.length}</b></div>`}).join('')}${SCH.map((c,ci)=>{const ls=SALL.filter(x=>x.ci===ci),dn=ls.filter(x=>P.done[x.id]).length;return`<div class="bar"><span>${c.t}</span><div class="meter"><i style="width:${dn/ls.length*100}%"></i></div><b>${dn}/${ls.length}</b></div>`}).join('')}</div>
 <div style="margin-top:22px">${saveBox()}</div><p style="margin-top:18px" class="row"><button id="toSet">Réglages</button><button id="reset" class="danger">Effacer ma progression</button></p><p class="mut" style="font-size:13.5px">Ta progression est gardée dans ce navigateur, sur cet appareil.</p></div></div>`;
 $$('#v-progres [data-insf]').forEach(b=>b.onclick=()=>{INSF=b.dataset.insf;const y=scrollY;renderProgress();scrollTo(0,y)});
 $$('#v-progres [data-g]').forEach(b=>b.onclick=()=>loadGame(P.games[+b.dataset.g]));
 $$('#v-progres [data-go]').forEach(b=>b.onclick=()=>insightGo(b.dataset.go));bindSave();
 $('#toSet').onclick=()=>location.hash='reglages';
 $('#reset').onclick=async()=>{if(await confirmBox('Effacer toutes tes leçons, parties et ton classement ?')){P={done:{},rating:400,unlocked:1,games:[],cards:[],prate:600,psolved:{},streak:{n:0,last:''},daily:'',set:P.set,onb:1};G=null;selLvl=1;save();renderHeader();renderProgress()}}}
function loadGame(sg){G=blankG({level:sg.lvl||recoBot(),pc:sg.pc,hist:sg.h,helps:sg.helps,startFen:sg.sf});Object.assign(G,{over:true,res:sg.res,how:sg.how,view:0,d:sg.d,unl:'',gid:sg.gid,opening:sg.op,openLes:sg.ol});if(sg.imp)G.imp={src:sg.src,opp:sg.imp,oe:sg.oe,mye:sg.mye};
 G.s=E.parse(sg.h.length?sg.h[sg.h.length-1].fen:G.startFen);G.botDone=sg.h.every(h=>h.by!=='b'||h.cls||!h.fenB);
 G.hist.forEach(h=>G.feed.push(feedOf(h)));
 location.hash='jouer';showReport(G);renderGame();renderFeed();if(!G.botDone)analyzeBot(G)}
/* ---------- shell ---------- */
const fsOk=!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen)&&!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone;
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
$$('[data-fs]').forEach(b=>b.hidden=!fsOk);
function fsLabel(){$$('[data-fs]').forEach(b=>b.textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran')}
document.addEventListener('fullscreenchange',fsLabel);
document.addEventListener('click',e=>{if(!e.target.closest('[data-fs]'))return;try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}catch(x){}});
function renderHeader(){$('#rt').textContent=`Classement ≈ ${P.rating}`}
const GEAR='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>';
function renderHome(){const up=openUpTo(),next=ALL[up],due=dueCards().length,did=P.daily===today(),st=streakNow(),lv=recoBot(),nb=LEVELS[lv-1],n=ALL.filter(l=>P.done[l.id]).length,L=P.live;
 $('#v-home').innerHTML=`<div class="hhead"><div><h2>Bonjour !</h2><p class="mut" style="margin:0">${did?'Séance du jour faite, bravo. ':''}Que veux-tu faire aujourd’hui ?</p></div><a class="gear" href="#reglages" aria-label="Réglages">${GEAR}</a></div>
 <div class="hstats"><div><b>${P.rating}</b><small>classement</small></div><div><b>${P.prate}</b><small>tactique</small></div><div><b>${st}</b><small>jour${st>1?'s':''} d’affilée</small></div></div>
 <div class="hgrid">
 ${L?`<div class="card hc hl1"><p class="hk">Partie en cours</p><h3>${L.duo?'Partie à deux':'Contre '+LEVELS[L.level-1].n}</h3><p class="mut">${Math.ceil(L.hist.length/2)} coup${L.hist.length>2?'s':''} joué${L.hist.length>2?'s':''}</p><button class="pri big" id="hLive">Reprendre la partie</button></div>`:''}
 <div class="card hc${L?'':' hl1'}"><p class="hk">Continuer le parcours</p><h3>${next?esc(next.t):'Parcours terminé !'}</h3><p class="mut">${next?`Chapitre ${next.ci+1} · ${CH[next.ci].t} · ${n}/${ALL.length} leçons`:'Passe aux stratégies pour aller plus loin.'}</p><div class="meter"><i style="width:${n/ALL.length*100}%"></i></div><button class="${L?'':'pri big'}" id="hNext">${next?(n?'Continuer':'Commencer'):'Voir les stratégies'}</button></div>
 <div class="card hc"><p class="hk">Séance du jour</p><h3>${did?'Faite aujourd’hui ✓':'10 minutes pour progresser'}</h3><p class="mut">${due?`${due} erreur${due>1?'s':''} à revoir, des tactiques`:'Des tactiques'} et une ouverture de mémoire.</p><button id="hDaily">${did?'Refaire une séance':'Commencer la séance'}</button></div>
 <div class="card hc"><p class="hk">Jouer</p><h3>Conseillé : ${nb.n}</h3><p class="mut">≈${nb.elo} · ${nb.d}. ${LEVELS.length} bots disponibles, du débutant au plus fort.</p><button id="hPlay">${L?'Voir la partie en cours':'Jouer contre '+nb.n}</button></div>
 </div>`;
 if(L)$('#hLive').onclick=()=>location.hash='jouer';
 $('#hNext').onclick=()=>next?openLesson(up,'p'):(location.hash='strategies');
 $('#hDaily').onclick=()=>startQueue(dailyList(),'daily');
 $('#hPlay').onclick=()=>{if(P.live||G&&!G.over){location.hash='jouer';return}selLvl=lv;selMode='bot';newGame({level:lv,col:selCol,clock:selClock})}}
function renderSettings(){const S=P.set,on=k=>k==='snd'?!P.mute:!!S[k];
 const sw=(k,t,d)=>`<div class="srow"><div><b>${t}</b>${d?`<small>${d}</small>`:''}</div><button class="sw" role="switch" aria-checked="${on(k)}" data-k="${k}" aria-label="${t}"><i></i></button></div>`;
 $('#v-set').innerHTML=`<h2>Réglages</h2>
 <div class="card sgroup"><h3>Aides pendant les parties</h3><p class="mut">Le bilan complet reste toujours disponible à la fin de la partie.</p>
 ${sw('aidBot','Aides contre les bots','Commentaires du coach, note de chaque coup, flèches, barre d’évaluation et bouton Indice.')}
 ${sw('aidDuo','Aides en partie à deux','Conseillé : désactivé, pour que personne ne voie la note des coups pendant la partie.')}
 ${sw('thr','Montrer mes pièces menacées','Contour rouge autour de tes pièces en danger, quand les aides sont actives.')}
 ${sw('dots','Montrer les coups possibles','Des points sur les cases où la pièce choisie peut aller.')}
 ${sw('oppc','Commenter les coups de l’adversaire','Ce que fait son coup : prise, roque, fourchette, menace de mat… et son meilleur coup dans le bilan. Coupé : seulement les échecs et tes pièces menacées.')}</div>
 <div class="card sgroup"><h3>Analyse</h3>${sw('sf','Analyse avec Stockfish','Le célèbre moteur d’échecs : notes des coups et bilans bien plus justes. Coupe-le seulement si ton téléphone rame.')}
 ${sw('deb','Filtre débutant','Ne signale que les vraies fautes : pièce perdue, prise ou mat raté. Cache les petites nuances et la barre affiche = (égal), + (avantage) ou ++ (gagnant). À couper quand tu progresses.')}</div>
 <div class="card sgroup"><h3>Échiquier</h3><div class="themes">${Object.entries(THEMES).map(([k,t])=>`<button class="th${S.theme===k?' on':''}" data-t="${k}"><span class="mb" style="--a:${t[0]};--b:${t[1]}"></span>${t[2]}</button>`).join('')}</div>
 ${sw('fig','Pièces dessinées dans les coups','Affiche ♞︎f3 au lieu de Cf3.')}</div>
 <div class="card sgroup"><h3>Son et vibration</h3>${sw('snd','Son des coups','')}${sw('vib','Vibration','Quand tu fais une erreur ou que tu es en échec (Android).')}</div>
 <div class="card sgroup"><h3>Aide</h3><button id="sOnb">Revoir la présentation de l’appli</button></div>`;
 $$('#v-set [data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='snd')P.mute=!P.mute;else S[k]=!S[k];save();renderSettings();if(k==='snd')snd('move');if(k==='vib')vib(60)});
 $$('#v-set [data-t]').forEach(b=>b.onclick=()=>{S.theme=b.dataset.t;applyTheme();save();renderSettings()});
 $('#sOnb').onclick=()=>showOnb()}
const ONB=[['♞','Bienvenue dans ton école d’échecs','Dans « Apprendre », le parcours t’explique tout pas à pas : chaque leçon débloque la suivante, avec démonstrations et exercices.'],
 ['◎','Un peu chaque jour','Dans « Entraîner », la séance du jour mélange tes anciennes erreurs, des tactiques et une ouverture. Dix minutes suffisent pour progresser.'],
 ['♚','Joue, le coach t’explique','Affronte des bots de plus en plus forts. Le coach commente tes coups et te fait un bilan à la fin. Tu peux couper les aides dans Réglages.']];
let onbI=0;
function showOnb(){onbI=0;$('#onb').hidden=false;drawOnb()}
function drawOnb(){const s=ONB[onbI];$('#onbs').innerHTML=`<div class="onbi">${s[0]}︎</div><h2>${s[1]}</h2><p>${s[2]}</p>`;$('#onbd').innerHTML=ONB.map((x,i)=>`<i class="${i===onbI?'on':''}"></i>`).join('');$('#onbNext').textContent=onbI===ONB.length-1?'C’est parti !':'Suivant';$('#onbSkip').hidden=onbI===ONB.length-1}
function endOnb(){$('#onb').hidden=true;if(!P.onb){P.onb=1;save()}}
$('#onbNext').onclick=()=>{if(onbI<ONB.length-1){onbI++;drawOnb()}else endOnb()};$('#onbSkip').onclick=endOnb;
const VID={accueil:'v-home',parcours:'v-parcours',strategies:'v-strat',entrainement:'v-train',jouer:'v-jouer',progres:'v-progres',reglages:'v-set',geo:'v-geo'};
function route(){const V=Object.keys(VID),v=(location.hash||'#accueil').slice(1);const ok=V.includes(v)?v:'accueil';LS=null;$('#lesson').hidden=true;
 if(ok!=='geo'&&typeof GG!=='undefined'&&GG)GG.live=false;V.forEach(x=>$('#'+VID[x]).hidden=x!==ok);const grp={parcours:'apprendre',strategies:'apprendre'}[ok]||ok;$$('.rail a[data-v]').forEach(a=>a.dataset.v===grp?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));window.scrollTo(0,0);
 if(ok==='accueil')renderHome();if(ok==='reglages')renderSettings();if(ok==='parcours')renderList();if(ok==='strategies')renderStrat();if(ok==='entrainement')renderTrain();if(ok==='jouer'){if(G)renderGame();else if(P.live){try{restoreLive(P.live)}catch(e){P.live=null;save();showSetup()}}else showSetup()}if(ok==='progres')renderProgress();if(ok==='geo')renderGeo()}
window.addEventListener('hashchange',route);
renderHeader();route();if(!P.onb)showOnb();
