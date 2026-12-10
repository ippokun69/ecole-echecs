// École d’échecs — importer et analyser ses parties de lichess ou chess.com (ou un PGN collé)
const oppB=g=>g&&g.imp?{n:g.imp.opp,elo:g.imp.oe||'',c:'#4a6fa5'}:LEVELS[((g?g.level:selLvl)||1)-1];
const GMAX=60;
const gName=sg=>sg.imp?sg.imp+' ('+sg.src+')':LEVELS[(sg.lvl||1)-1].n;
let IMP=[],impCol='w';
function parsePGN(t){const h={};t.replace(/\[(\w+)\s+"([^"]*)"\]/g,(m,k,v)=>{h[k]=v;return''});
 let body=t.replace(/\[[^\]]*\]/g,' ').replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' '),prev;
 do{prev=body;body=body.replace(/\([^()]*\)/g,' ')}while(body!==prev);
 const moves=body.replace(/\$\d+/g,' ').replace(/\d+\.(\.\.)?/g,' ').split(/\s+/).map(x=>x.replace(/[!?]+$/,'').replace(/^0-0-0/,'O-O-O').replace(/^0-0/,'O-O')).filter(x=>x&&!/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
 return{h,moves,fen:h.FEN||null}}
function buildHist(moves,fen,pc){let s=E.parse(fen||E.START);const out=[];
 for(const tok of moves){const ms=E.legal(s),m=ms.find(x=>stripS(E.san(s,x,ms))===stripS(tok));if(!m)break;
  const n=E.make(s,m);out.push({fenB:E.fen(s),fen:E.fen(n),san:E.san(s,m,ms),by:s.t===pc?'p':'b',side:s.t,m:{f:m.f,t:m.t,pr:m.pr}});s=n}
 return out}
async function fetchLichess(u){let r;try{r=await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(u)}?max=20&moves=true&clocks=false&evals=false&opening=false`,{headers:{Accept:'application/x-ndjson'}})}catch(e){throw new Error('Impossible de joindre lichess (connexion ou accès refusé).')}
 if(!r.ok)throw new Error(r.status===404?'Pseudo lichess introuvable.':`Lichess ne répond pas (erreur ${r.status}).`);
 const t=await r.text();return t.split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l)}catch(e){return null}}).filter(g=>g&&g.variant==='standard'&&g.moves&&!['aborted','noStart','created','started'].includes(g.status)).map(g=>{
  const w=((g.players.white||{}).user||{}).name||'Anonyme',b=((g.players.black||{}).user||{}).name||'Anonyme',pc=w.toLowerCase()===u.toLowerCase()?'w':'b';
  return{src:'lichess',id:'li:'+g.id,d:g.createdAt,w,b,we:(g.players.white||{}).rating,be:(g.players.black||{}).rating,pc,res:g.winner?(g.winner===(pc==='w'?'white':'black')?'win':'loss'):'draw',speed:g.speed,moves:g.moves.split(' '),fen:g.initialFen||null}})}
async function fetchChesscom(u){let r;try{r=await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(u.toLowerCase())}/games/archives`)}catch(e){throw new Error('Impossible de joindre chess.com (connexion ou accès refusé).')}
 if(!r.ok)throw new Error(r.status===404?'Pseudo chess.com introuvable.':`Chess.com ne répond pas (erreur ${r.status}).`);
 const ar=(await r.json()).archives||[];let games=[];
 for(let i=ar.length-1;i>=0&&i>=ar.length-3&&games.length<20;i--){let rr;try{rr=await fetch(ar[i])}catch(e){break}if(!rr.ok)break;games=games.concat(((await rr.json()).games||[]).reverse())}
 const LOSS=['checkmated','resigned','timeout','abandoned','lose'];
 return games.filter(g=>g.rules==='chess'&&g.pgn).slice(0,20).map(g=>{const pc=g.white.username.toLowerCase()===u.toLowerCase()?'w':'b',me=pc==='w'?g.white:g.black,p=parsePGN(g.pgn);
  return{src:'chess.com',id:'cc:'+(g.url||g.end_time),d:g.end_time*1000,w:g.white.username,b:g.black.username,we:g.white.rating,be:g.black.rating,pc,res:me.result==='win'?'win':LOSS.includes(me.result)?'loss':'draw',speed:g.time_class,moves:p.moves,fen:p.fen}})}
const SPEED={bullet:'Bullet',blitz:'Blitz',rapid:'Rapide',classical:'Classique',daily:'Par correspondance',correspondence:'Par correspondance',ultraBullet:'Bullet'};
function renderImport(){const S=P.set;$('#impzone').innerHTML=`<div class="imp">
 <p class="mut">Analyse tes parties jouées sur lichess ou chess.com : le coach note chaque coup, et tes erreurs rejoignent tes révisions et tes forces et faiblesses.</p>
 <label>Pseudo lichess<input id="iLi" value="${esc(S.li||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ton pseudo lichess"></label>
 <label>Pseudo chess.com<input id="iCc" value="${esc(S.cc||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ton pseudo chess.com"></label>
 <button class="pri" id="iLoad">Charger mes dernières parties</button>
 <p class="imsg" id="iMsg" aria-live="polite"></p><div id="iBatch" class="ibatch"></div><div id="iList" class="ilist"></div>
 <details class="ipgn"><summary>Ou colle le texte d’une partie (PGN)</summary>
  <p class="mut">Sur lichess ou chess.com : bouton « Partager » ou « Télécharger » de la partie, puis copie le PGN.</p>
  <textarea id="iPgn" rows="5" placeholder="1. e4 e5 2. Nf3 Nc6 …"></textarea>
  <div class="seg" id="iCol"><button data-ic="w" aria-pressed="${impCol==='w'}">J’avais les blancs</button><button data-ic="b" aria-pressed="${impCol==='b'}">J’avais les noirs</button></div>
  <button id="iGo">Analyser cette partie</button></details></div>`;
 drawImpList();
 $('#iLoad').onclick=loadImports;
 $('#iCol').onclick=e=>{const b=e.target.closest('[data-ic]');if(!b)return;impCol=b.dataset.ic;$$('#iCol button').forEach(x=>x.setAttribute('aria-pressed',x===b))};
 $('#iGo').onclick=()=>{const p=parsePGN($('#iPgn').value||'');if(p.moves.length<2){$('#iMsg').textContent='Je ne trouve pas de coups dans ce texte.';return}
  const me=[P.set.li,P.set.cc].filter(Boolean).map(x=>x.toLowerCase());const w=p.h.White||'Blancs',b=p.h.Black||'Noirs';
  const pc=me.includes(w.toLowerCase())?'w':me.includes(b.toLowerCase())?'b':impCol,R=p.h.Result;
  analyzeImport({src:p.h.Site&&/chess\.com/i.test(p.h.Site)?'chess.com':p.h.Site&&/lichess/i.test(p.h.Site)?'lichess':'PGN',id:'pgn:'+[...p.moves.join(' ')].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7).toString(36),d:Date.now(),w,b,we:+p.h.WhiteElo||'',be:+p.h.BlackElo||'',pc,
   res:R==='1-0'?(pc==='w'?'win':'loss'):R==='0-1'?(pc==='b'?'win':'loss'):'draw',moves:p.moves,fen:p.fen})}}
function drawImpList(){const done=new Set(P.games.map(g=>g.gid).filter(Boolean));
 $('#iList').innerHTML=IMP.map((g,i)=>{const opp=g.pc==='w'?g.b:g.w,oe=g.pc==='w'?g.be:g.we;
  return`<button class="ig" data-ig="${i}"><span class="r ${g.res}">${g.res==='win'?'Victoire':g.res==='loss'?'Défaite':'Nulle'}</span><span class="ign"><b>${esc(opp)}${oe?` (${esc(oe)})`:''}</b><small>${esc(g.src)} · ${esc(SPEED[g.speed]||g.speed||'')} · ${g.pc==='w'?'blancs':'noirs'} · ${new Date(g.d).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})} · ${Math.ceil(g.moves.length/2)} coups</small></span>${done.has(g.id)?'<i class="ok">✓</i>':''}</button>`}).join('');
 batchMsg();
 $$('#iList [data-ig]').forEach(b=>b.onclick=()=>{const gi=IMP[+b.dataset.ig],sg=P.games.find(x=>x.gid===gi.id);if(sg&&sg.h&&sg.h.length)loadGame(sg);else analyzeImport(gi)})}
async function loadImports(){const li=$('#iLi').value.trim(),cc=$('#iCc').value.trim();P.set.li=li;P.set.cc=cc;save();
 if(!li&&!cc){$('#iMsg').textContent='Indique au moins un pseudo.';return}
 $('#iMsg').textContent='Chargement…';$('#iLoad').disabled=true;IMP=[];const err=[];
 for(const[u,f]of[[li,fetchLichess],[cc,fetchChesscom]]){if(!u)continue;try{IMP=IMP.concat(await f(u))}catch(e){err.push(e.message)}}
 IMP.sort((a,b)=>b.d-a.d);$('#iLoad').disabled=false;
 $('#iMsg').textContent=(IMP.length?`${IMP.length} partie${IMP.length>1?'s':''} trouvée${IMP.length>1?'s':''}. Touche une partie pour l’analyser.`:'Aucune partie trouvée.')+(err.length?' '+err.join(' ')+' Tu peux aussi coller le PGN ci-dessous.':'');
 drawImpList()}
// analyse complète d'une partie importée ; ui=true : on la montre coup par coup (G=g), sinon en arrière-plan
async function analyzeCore(gi,ui){const hist=buildHist(gi.moves,gi.fen,gi.pc);if(hist.length<2)return null;
 const fin=E.parse(hist[hist.length-1].fen),st=E.status(hist[hist.length-1].fen);let res=gi.res,how='imp';
 if(st==='mate'){how='mate';res=fin.t===gi.pc?'loss':'win'}else if(st==='stalemate'){how='stalemate';res='draw'}
 const g=blankG({level:recoBot(),pc:gi.pc,startFen:gi.fen||E.START});if(ui)G=g;
 Object.assign(g,{imp:{src:gi.src,opp:gi.pc==='w'?gi.b:gi.w,oe:gi.pc==='w'?gi.be:gi.we,mye:gi.pc==='w'?gi.we:gi.be},gid:gi.id,over:true,res,how,view:0,d:gi.d||Date.now(),analyzing:{i:0,n:hist.length}});
 g.s=E.parse(hist[hist.length-1].fen);const gone=()=>ui?G!==g:BATCH.stop;
 if(ui){$('#report').hidden=true;if(location.hash!=='#jouer')location.hash='jouer';renderGame()}
 for(let i=0;i<hist.length;i++){const h=hist[i];if(gone())return null;g.analyzing.i=i;
  if(ui)bubble();else{BATCH.ply=[i+1,hist.length];batchMsg();while(G&&!G.over&&!BATCH.stop)await sleep(1500)}
  const s0=E.parse(h.fenB),ms=E.legal(s0),m=ms.find(x=>same(x,h.m));const a=await engAna(h.fenB,h.by==='p'?'player':'opp',h.m);if(gone())return null;
  const e=a.find(x=>same(x.m,h.m))||a[a.length-1],b=Object.assign({},a[0],{_gap:a.length>1?a[0].score-a[1].score:0});
  if(h.by==='p'){const r=judge(s0,m,e,b,ms,g.hist[i-1]);Object.assign(h,{cls:r.cls,acc:r.acc,loss:r.loss,best:b.san,bm:{f:b.m.f,t:b.m.t},T:r.T,tags:r.tags,ar:r.ar})}
  else{const r=grade(e,a[0],ms.length),oc=oppCmt(s0,m,gi.pc,true);Object.assign(h,{cls:r.cls,acc:r.acc,loss:r.loss,T:oc.T,ar:oc.ar,best:a[0].san,bm:{f:a[0].m.f,t:a[0].m.t}})}
  h.wev=toW(e.score,h.side);g.hist.push(h);if(ui){g.view=g.hist.length;renderGame()}
  if(bookOK(g)){const bi=bookInfo(gameSans(g));if(bi.inBook){h.cls='book';h.acc=100;h.loss=0;if(h.by==='p'){h.T=['Coup connu de la théorie.'];h.tags=(h.tags||[]).filter(t=>!['hang','miss','mm'].includes(t))}}if(bi.name&&bi.name!==g.opening){g.opening=bi.name;g.openLes=bi.les;if(h.T)h.T.push(`Ouverture : ${bi.name}.`)}}}
 g.analyzing=null;g.botDone=true;g.view=0;
 const R=report(g),entry={d:g.d,lvl:0,imp:g.imp.opp,src:g.imp.src,oe:g.imp.oe,mye:g.imp.mye,gid:g.gid,pc:g.pc,res:g.res,how,acc:R.acc,helps:0,sf:g.startFen,op:g.opening||'',ol:g.openLes||'',h:g.hist.map(packH)};
 P.games=P.games.filter(x=>x.gid!==g.gid);P.games.unshift(entry);P.games=P.games.slice(0,GMAX);
 g.nCards=addReviewCards(g);save();return g}
async function analyzeImport(gi){const sg=P.games.find(x=>x.gid===gi.id);if(sg&&sg.h&&sg.h.length){loadGame(sg);return}
 if(BATCH.on){BATCH.stop=true;await sleep(50)}
 const g=await analyzeCore(gi,true);if(!g){if(G===null||!G.imp)$('#iMsg')&&($('#iMsg').textContent='Impossible de lire les coups de cette partie.');return}if(G!==g)return;
 const n=g.nCards;g.feed=g.hist.map(feedOf);
 g.feed.push({k:'sys',title:'Analyse terminée',lines:[resultText(g),n?`${n} erreur${n>1?'s':''} ajoutée${n>1?'s':''} à tes révisions.`:'Aucune erreur grave à réviser.']});
 showReport(g);renderGame();renderFeed()}
// tout analyser d'un coup, en arrière-plan (pause automatique pendant une partie en cours)
const BATCH={on:false,stop:false,i:0,n:0,ply:[0,0],done:0,cards:0};
const todo=()=>{const done=new Set(P.games.map(g=>g.gid).filter(Boolean));return IMP.filter(g=>!done.has(g.id))};
function batchMsg(){const el=$('#iBatch');if(!el)return;const t=todo();
 if(BATCH.on)el.innerHTML=`<div class="bprog"><b>Analyse de la partie ${BATCH.i}/${BATCH.n}</b><small>coup ${BATCH.ply[0]}/${BATCH.ply[1]}${G&&!G.over?' · en pause pendant ta partie':''} · tu peux utiliser l’appli pendant ce temps</small><div class="meter"><i style="width:${Math.round(((BATCH.i-1)+BATCH.ply[0]/Math.max(1,BATCH.ply[1]))/BATCH.n*100)}%"></i></div><button id="iStop">Arrêter</button></div>`;
 else el.innerHTML=t.length?`<button class="pri" id="iAll">Analyser les ${t.length} nouvelle${t.length>1?'s':''} partie${t.length>1?'s':''}</button><small class="mut">Environ ${Math.max(1,Math.round(t.reduce((s,g)=>s+g.moves.length,0)*0.45/60))} min. Tes erreurs iront dans tes révisions et dans « Forces et faiblesses ».</small>`:(IMP.length?'<small class="mut">Toutes ces parties sont analysées ✓</small>':'');
 const s=$('#iStop');if(s)s.onclick=()=>{BATCH.stop=true};const go=$('#iAll');if(go)go.onclick=runBatch}
async function runBatch(){if(BATCH.on)return;const list=todo();if(!list.length)return;Object.assign(BATCH,{on:true,stop:false,i:0,n:list.length,done:0,cards:0});
 for(const gi of list){if(BATCH.stop)break;BATCH.i++;BATCH.ply=[0,gi.moves.length];batchMsg();const g=await analyzeCore(gi,false);if(g){BATCH.done++;BATCH.cards+=g.nCards||0}if($('#iList'))drawImpList()}
 BATCH.on=false;const m=$('#iMsg');if(m)m.textContent=`${BATCH.done} partie${BATCH.done>1?'s':''} analysée${BATCH.done>1?'s':''}${BATCH.cards?`, ${BATCH.cards} erreur${BATCH.cards>1?'s':''} ajoutée${BATCH.cards>1?'s':''} à tes révisions`:''}. Regarde « Forces et faiblesses » dans Progrès.`;batchMsg()}
