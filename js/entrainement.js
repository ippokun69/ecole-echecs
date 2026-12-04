// École d’échecs — entraînement : erreurs à réviser, tactiques, séance du jour, sauvegarde
/* ---------- entraînement ---------- */
const TH={mat1:{n:'Mat en 1',intro:'Trouve le coup qui fait échec et mat tout de suite.',goal:'Mat en 1 coup.'},
 mat2:{n:'Mat en 2',intro:'Un mat en deux coups : ton premier coup ne laisse aucune défense, le second fait mat. Commence par regarder les échecs !',goal:'Mat en 2 coups.'},
 prise:{n:'Pièces en prise',intro:'Une pièce adverse n’est pas assez protégée. À toi de la gagner.',goal:'Gagne du matériel.'},
 fourchette:{n:'Fourchettes',intro:'Une seule de tes pièces peut attaquer deux cibles en même temps.',goal:'Trouve la fourchette.'}};
P.cards=P.cards||[];P.prate=P.prate||600;P.psolved=P.psolved||{};P.streak=P.streak||{n:0,last:''};P.daily=P.daily||'';
const DAY=864e5,INT=[0,1,3,7,14,30];
const dstr=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>dstr(new Date());
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dstr(d)};
const streakNow=()=>P.streak.last===today()||P.streak.last===yesterday()?P.streak.n:0;
function addReviewCards(g){const B=LEVELS[g.level-1];let n=0;
 g.hist.forEach(h=>{if(h.by!=='p'||!['err','gaf','mm'].includes(h.cls)||!h.fenB||P.cards.some(c=>c.fen===h.fenB))return;
  P.cards.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),fen:h.fenB,best:h.best,played:h.san,cls:h.cls,bot:B.n,d:Date.now(),box:0,due:Date.now(),ok:0});n++});
 P.cards=P.cards.slice(-200);return n}
const activeCards=()=>P.cards.filter(c=>c.box<INT.length);
const dueCards=()=>activeCards().filter(c=>c.due<=Date.now()).sort((a,b)=>a.due-b.due);
function reviewResult(c,ok){const k=P.cards.find(x=>x.id===c.id);if(!k)return;
 if(ok){k.box++;k.ok++;k.due=Date.now()+(INT[k.box]||60)*DAY-36e5}else{k.box=0;k.due=Date.now()+DAY-36e5}save()}
function cardLesson(c){const s=E.parse(c.fen);
 return{id:'rv-'+c.id,t:'Erreur à revoir',type:'win',fen:c.fen,side:s.t,
  intro:`Dans ta partie contre ${esc(c.bot)} (${new Date(c.d).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}), tu avais joué <b>${esc(fr(c.played))}</b> dans cette position : c’était ${CLX[c.cls]}. Cette fois, trouve mieux !`,
  goal:`Trouve le meilleur coup. Tu joues les ${sideName(s.t)}.`,yes:`C’était bien ${fr(c.best)}.`,no:'Ce n’est pas le meilleur coup. Réfléchis : échecs, prises, menaces.',onResult:ok=>reviewResult(c,ok)}}
function pzLesson(i){const p=PZ[i],s=E.parse(p.f),t=TH[p.th];
 return{id:'pz-'+i,t:t.n,type:p.th==='mat1'?'mate1':p.th==='mat2'?'mate2':'win',fen:p.f,side:s.t,intro:`${t.intro} <span class="mut">Difficulté ≈ ${p.r}.</span>`,
  goal:`${t.goal} Tu joues les ${sideName(s.t)}.`,yes:`Bien joué ! Solution : ${fr(p.s)}.`,no:'Ce n’est pas ça. Regarde d’abord les échecs, puis les prises.',onResult:ok=>pzResult(i,ok)}}
function pzResult(i,ok){const p=PZ[i],ex=1/(1+Math.pow(10,(p.r-P.prate)/400));P.prate=Math.max(100,Math.round(P.prate+32*((ok?1:0)-ex)));P.psolved[i]=ok?1:0;save()}
function pickPuzzles(th,n){const idx=PZ.map((p,i)=>i).filter(i=>!th||PZ[i].th===th);const fresh=idx.filter(i=>P.psolved[i]!==1),pool=fresh.length>=n?fresh:idx;
 const sc=pool.map(i=>[i,Math.abs(PZ[i].r-P.prate)+Math.random()*220]);sc.sort((a,b)=>a[1]-b[1]);return sc.slice(0,n).map(x=>x[0])}
let TLIST=[],TMODE='';
const TNAME={daily:'Séance du jour',rev:'Erreurs à réviser',tac:'Tactiques',ouv:'Ouverture de mémoire',retry:'Trouve mieux',rush:'Course aux tactiques'};
function startQueue(list,mode){if(!list.length)return;TLIST=list;TMODE=mode;openLesson(0,'t')}
function dailyList(){const l=dueCards().slice(0,3).map(cardLesson);pickPuzzles(null,l.length<2?3:2).forEach(i=>l.push(pzLesson(i)));
 const ops=SCH[0].L,done=ops.filter(o=>P.done[o.id]),pool=done.length?done:ops;l.push(pool[Math.floor(Math.random()*pool.length)]);return l}
function endQueue(){if(TMODE==='daily'&&P.daily!==today()){P.streak={n:P.streak.last===yesterday()?P.streak.n+1:1,last:today()};P.daily=today();save()}
 LS=null;const h=TMODE==='retry'?'jouer':'entrainement';if(location.hash==='#'+h)route();else location.hash=h}
function renderTrain(){const due=dueCards().length,act=activeCards().length,mast=P.cards.length-act,did=P.daily===today(),st=streakNow();
 const solved=Object.values(P.psolved).filter(v=>v===1).length;
 $('#v-train').innerHTML=`<div class="ptop"><div><h2>Entraînement</h2><p class="mut" style="margin:0">Un peu chaque jour : c’est la répétition qui fait progresser.</p></div>
 <div class="streak${did?' on':''}"><b>${st}</b><span>jour${st>1?'s':''} d’affilée${did?' · séance faite aujourd’hui':''}</span></div></div>
 <div class="tgrid">
  <div class="card tcard hero"><h3>Séance du jour</h3><p class="mut">${due?`${Math.min(3,due)} erreur${Math.min(3,due)>1?'s':''} de tes parties à revoir, des`:'Des'} tactiques à ton niveau et une ouverture à rejouer de mémoire. Environ 10 minutes.</p>
   <button class="pri big" id="tDaily">${did?'Refaire une séance':'Commencer la séance'}</button></div>
  <div class="card tcard"><h3>Course aux tactiques</h3><p class="mut">Un maximum d’exercices en 3 minutes. Trois erreurs et c’est fini ! Les exercices deviennent de plus en plus difficiles.</p>
   <div class="tstat"><span><b>${P.rushBest||0}</b>record</span></div><button class="pri" id="tRush">Lancer la course</button></div>
  <div class="card tcard"><h3>Erreurs à réviser</h3><p class="mut">Tes erreurs de parties reviennent ici, de plus en plus espacées (1, 3, 7, 14, 30 jours) jusqu’à ce que tu les maîtrises.</p>
   <div class="tstat"><span><b>${due}</b>à revoir</span><span><b>${act}</b>en cours</span><span><b>${mast}</b>maîtrisées</span></div>
   <button id="tRev"${due?'':' disabled'}>${due?`Réviser maintenant (${due})`:act?'Rien à revoir aujourd’hui':'Joue des parties pour en créer'}</button></div>
  <div class="card tcard"><h3>Tactiques</h3><p class="mut">Ton classement tactique : <b class="ink">${P.prate}</b> · ${solved} exercice${solved>1?'s':''} réussi${solved>1?'s':''} sur ${PZ.length}. Il monte quand tu trouves du premier coup, sans indice.</p>
   <div class="thgrid">${Object.keys(TH).map(k=>`<button data-th="${k}">${TH[k].n}<small>${PZ.filter(p=>p.th===k).length} exercices</small></button>`).join('')}<button data-th="mix">Mélange<small>10 au hasard</small></button></div></div>
  <div class="card tcard"><h3>Ouvertures de mémoire</h3><p class="mut">Rejoue tes ouvertures sans démonstration. Le coach ne t’aide que si tu te trompes.</p>
   <div class="thgrid">${SCH[0].L.map((o,i)=>`<button data-op="${i}">${o.t}<small>${P.done[o.id]?'✓ déjà jouée':'pas encore apprise'}</small></button>`).join('')}</div></div>
 </div>`;
 $('#tDaily').onclick=()=>startQueue(dailyList(),'daily');
 $('#tRush').onclick=startRush;
 $('#tRev').onclick=()=>startQueue(dueCards().slice(0,10).map(cardLesson),'rev');
 $$('#v-train [data-th]').forEach(b=>b.onclick=()=>startQueue(pickPuzzles(b.dataset.th==='mix'?null:b.dataset.th,10).map(pzLesson),'tac'));
 $$('#v-train [data-op]').forEach(b=>b.onclick=()=>startQueue([SCH[0].L[+b.dataset.op]],'ouv'))}
/* ---------- course aux tactiques ---------- */
let RUSH=null,rushT=null;
const inRush=()=>LS&&LS.src==='t'&&TMODE==='rush'&&RUSH&&!RUSH.done;
function rushList(){const idx=PZ.map((p,i)=>i).filter(i=>PZ[i].th!=='mat2');idx.sort((a,b)=>PZ[a].r-PZ[b].r+(Math.random()-.5)*160);return idx.map(i=>Object.assign(pzLesson(i),{onResult:()=>{}}))}
function startRush(){RUSH={end:Date.now()+180000,score:0,miss:0,done:false};startQueue(rushList(),'rush');clearInterval(rushT);
 rushT=setInterval(()=>{if(!RUSH||RUSH.done){clearInterval(rushT);return}if(!LS||LS.src!=='t'||TMODE!=='rush'){clearInterval(rushT);RUSH=null;return}if(RUSH.end-Date.now()<=0)rushEnd('Temps écoulé !');else rushStat()},250)}
function rushStat(){if(!RUSH)return;const s=Math.ceil(Math.max(0,RUSH.end-Date.now())/1000);
 $('#lstat').innerHTML=`<span class="rushb${s<=20&&!RUSH.done?' low':''}">${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</span> Score <b>${RUSH.score}</b> <span class="lives">${'<i class="x">✕</i>'.repeat(RUSH.miss)}${'<i>○</i>'.repeat(Math.max(0,3-RUSH.miss))}</span>`}
function rushAdvance(){if(!RUSH||RUSH.done||!LS)return;if(LS.k+1>=TLIST.length){rushEnd('Tu as fait tous les exercices !');return}openLesson(LS.k+1,'t')}
function rushWin(){LS.won=true;LS.lock=true;RUSH.score++;snd('cap');fb('Bien joué !','ok');rushStat();setTimeout(rushAdvance,450)}
function rushFail(){LS.won=true;LS.lock=true;RUSH.miss++;vib(80);const pi=+String(LS.L.id).slice(3);fb(`Raté ! La solution était ${fr(PZ[pi]?PZ[pi].s:'?')}.`,'bad');rushStat();setTimeout(()=>{if(RUSH&&!RUSH.done)RUSH.miss>=3?rushEnd('Trois erreurs…'):rushAdvance()},1200)}
function rushEnd(msg){if(!RUSH||RUSH.done)return;RUSH.done=true;clearInterval(rushT);const best=P.rushBest||0,rec=RUSH.score>best;if(rec){P.rushBest=RUSH.score;save()}
 if(LS){LS.lock=true;LS.won=true;LS.rushEnd=true}fb(`${msg} Score : ${RUSH.score}${rec?' — nouveau record !':` (record : ${best})`}`,'ok');rushStat();$('#lnext').hidden=false;$('#lnext').textContent='Relancer une course';if(rec)snd('end')}
/* ---------- sauvegarde ---------- */
const exportCode=()=>btoa(unescape(encodeURIComponent(JSON.stringify(P))));
function importData(txt){txt=(txt||'').trim();if(!txt)return null;let o=null;
 try{o=JSON.parse(txt)}catch(e){try{o=JSON.parse(decodeURIComponent(escape(atob(txt))))}catch(x){o=null}}
 return o&&typeof o==='object'&&'rating' in o&&'done' in o?o:null}
function saveBox(){return`<div class="card"><h3>Sauvegarde</h3><p class="mut">Ta progression est gardée sur cet appareil. Exporte-la pour la garder en sécurité ou la passer sur un autre téléphone.</p>
 <div class="row"><button id="exB">Exporter</button><button id="imB">Importer</button></div>
 <div id="exZ" hidden><p class="mut" style="margin:10px 0 6px">Ton code de sauvegarde (copie-le et garde-le, par exemple dans tes notes) :</p><textarea id="exT" readonly rows="4"></textarea><div class="row"><button id="exC" class="pri">Copier le code</button>${window.top===window?'<button id="exF">Télécharger un fichier</button>':''}<span class="mut" id="exM"></span></div></div>
 <div id="imZ" hidden><p class="mut" style="margin:10px 0 6px">Colle ton code, ou choisis ton fichier de sauvegarde :</p><textarea id="imT" rows="4" placeholder="Colle ton code ici"></textarea><div class="row"><input type="file" id="imF" accept=".json,application/json,text/plain"><button id="imG" class="pri">Importer</button><span class="mut" id="imM"></span></div></div></div>`}
function bindSave(){$('#exB').onclick=()=>{$('#exZ').hidden=false;$('#imZ').hidden=true;$('#exT').value=exportCode()};
 $('#imB').onclick=()=>{$('#imZ').hidden=false;$('#exZ').hidden=true};
 $('#exC').onclick=async()=>{const t=$('#exT');try{await navigator.clipboard.writeText(t.value);$('#exM').textContent='Copié !'}catch(e){t.select();$('#exM').textContent='Sélectionné : fais « Copier ».'}};
 if($('#exF'))$('#exF').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(P)],{type:'application/json'}));a.download=`ecole-echecs-${today()}.json`;document.body.appendChild(a);a.click();a.remove();$('#exM').textContent='Fichier téléchargé.'}catch(e){$('#exM').textContent='Téléchargement impossible ici : copie le code.'}};
 $('#imF').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#imT').value=r.result};r.readAsText(f)};
 $('#imG').onclick=async()=>{const o=importData($('#imT').value);if(!o){$('#imM').textContent='Code ou fichier non reconnu.';return}
  if(await confirmBox('Remplacer ta progression actuelle par celle de la sauvegarde ?')){P=Object.assign({done:{},rating:400,unlocked:1,games:[]},o);save();location.reload()}}}
