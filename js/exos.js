// École d’échecs — ouvrir un exercice lichess (lien ou code) ou l’exercice du jour lichess / chess.com.
// Rien n’est stocké : l’exercice est chargé à la demande.
const THFR={fork:'fourchette',pin:'clouage',skewer:'enfilade',mate:'mat',mateIn1:'mat en 1',mateIn2:'mat en 2',mateIn3:'mat en 3',mateIn4:'mat en 4',mateIn5:'mat en 5+',
 hangingPiece:'pièce en prise',discoveredAttack:'attaque à la découverte',sacrifice:'sacrifice',endgame:'finale',middlegame:'milieu de partie',opening:'ouverture',
 backRankMate:'mat du couloir',trappedPiece:'pièce piégée',deflection:'déviation',attraction:'attraction',doubleCheck:'échec double',promotion:'promotion',
 kingsideAttack:'attaque sur le roque',queensideAttack:'attaque à l’aile dame',defensiveMove:'coup défensif',quietMove:'coup calme',zugzwang:'zugzwang',xRayAttack:'rayons X',
 intermezzo:'coup intermédiaire',exposedKing:'roi exposé',capturingDefender:'élimination du défenseur',clearance:'dégagement',interference:'interférence',
 smotheredMate:'mat à l’étouffée',advancedPawn:'pion avancé',rookEndgame:'finale de tours',pawnEndgame:'finale de pions',queenEndgame:'finale de dames',
 bishopEndgame:'finale de fous',knightEndgame:'finale de cavaliers',castling:'roque',enPassant:'prise en passant',underPromotion:'sous-promotion',
 anastasiaMate:'mat d’Anastasia',arabianMate:'mat arabe',bodenMate:'mat de Boden',hookMate:'mat du crochet',dovetailMate:'mat de la queue d’aronde',doubleBishopMate:'mat des deux fous'};
const lichessId=t=>{t=(t||'').trim();const m=t.match(/lichess\.org\/training\/(?:[a-zA-Z]+\/)*([a-zA-Z0-9]{5})(?![a-zA-Z0-9])/);if(m)return m[1];return/^[a-zA-Z0-9]{5}$/.test(t)?t:null};
function uciMove(s,u){const f=E.sqIdx(u.slice(0,2)),t=E.sqIdx(u.slice(2,4)),pr=(u[4]||'').toLowerCase();
 return E.legal(s).find(x=>x.f===f&&x.t===t&&(x.pr||'').toLowerCase()===pr)}
function playSans(s,moves,n){for(let i=0;i<moves.length&&i<n;i++){const ms=E.legal(s),m=ms.find(x=>stripS(E.san(s,x,ms))===stripS(moves[i]));if(!m)return null;s=E.make(s,m);s.lm=[m.f,m.t]}return s}
function exoLesson(o){const s=E.parse(o.fen),n=Math.ceil(o.sol.length/2);
 const th=(o.themes||[]).map(t=>THFR[t]).filter(Boolean);
 return{id:'ext-'+o.id,t:o.title,type:'seq',fen:o.fen,side:s.t,sol:o.sol,lastMv:o.last||null,
  intro:`${o.src==='lichess'?'Exercice lichess':'Exercice chess.com'}${o.r?` · difficulté ≈ ${o.r}`:''}${th.length?` · ${esc(th.join(', '))}`:''}. <a href="${esc(o.url)}" target="_blank" rel="noopener">Voir sur ${o.src}</a>`,
  goal:`${o.last?'L’adversaire vient de jouer (cases surlignées). ':''}Tu joues les ${sideName(s.t)} : trouve la suite gagnante${n>1?` (${n} coups)`:''}.`,
  onResult:ok=>{if(o.r){const ex=1/(1+Math.pow(10,(o.r-P.prate)/400));P.prate=Math.max(100,Math.round(P.prate+32*((ok?1:0)-ex)));save()}}}}
async function getJSON(url,who){let r;try{r=await fetch(url)}catch(e){throw new Error(`Impossible de joindre ${who} (pas de connexion ?).`)}
 if(r.status===404)throw new Error('Exercice introuvable : vérifie le lien.');if(!r.ok)throw new Error(`${who} ne répond pas (erreur ${r.status}).`);return r.json()}
async function fetchLichessPuzzle(id){const j=await getJSON(id==='daily'?'https://lichess.org/api/puzzle/daily':`https://lichess.org/api/puzzle/${id}`,'lichess'),pz=j.puzzle,pgn=parsePGN(j.game.pgn||'').moves;
 // position du problème : après le dernier coup de la partie fournie (sinon après initialPly+1 demi-coups)
 let s=null;for(const n of[pgn.length,pz.initialPly+1,pz.initialPly]){const t=playSans(E.parse(E.START),pgn,n);if(t&&uciMove(t,pz.solution[0])){s=t;break}}
 if(!s)throw new Error('Je n’arrive pas à lire cet exercice.');
 const fen=E.fen(s),sol=[];let c=E.parse(fen);for(const u of pz.solution){const m=uciMove(c,u);if(!m)throw new Error('Je n’arrive pas à lire la solution.');const ms=E.legal(c);sol.push(E.san(c,m,ms));c=E.make(c,m)}
 return{src:'lichess',id:pz.id,title:id==='daily'?'Exercice du jour (lichess)':'Exercice lichess',url:`https://lichess.org/training/${pz.id}`,fen,last:s.lm||null,sol,r:pz.rating,themes:pz.themes}}
async function fetchChesscomPuzzle(random){const j=await getJSON(`https://api.chess.com/pub/puzzle${random?'/random':''}`,'chess.com'),p=parsePGN(j.pgn||''),fen=p.fen||j.fen;
 const sol=[];let c=E.parse(fen);for(const t of p.moves){const ms=E.legal(c),m=ms.find(x=>stripS(E.san(c,x,ms))===stripS(t));if(!m)break;sol.push(E.san(c,m,ms));c=E.make(c,m)}
 if(!sol.length)throw new Error('Je n’arrive pas à lire cet exercice.');
 return{src:'chess.com',id:'cc'+j.publish_time,title:j.title?`${j.title} (chess.com)`:'Exercice chess.com',url:j.url,fen,sol}}
async function openExo(get,msgEl){const msg=t=>{if(msgEl)msgEl.textContent=t};msg('Chargement de l’exercice…');
 try{const o=await get();msg('');TNAME.ext=o.title;startQueue([exoLesson(o)],'ext')}catch(e){msg(e.message);if(!msgEl)alert(e.message)}}
function addExoCard(){const g=$('#v-train .tgrid');if(!g||$('#xUrl'))return;const d=document.createElement('div');d.className='card tcard xcard';
 d.innerHTML=`<h3>Exercices lichess et chess.com</h3><p class="mut">Colle le lien d’un exercice lichess (bouton « Partager » de l’exercice) ou son code à 5 caractères.</p>
 <div class="xrow"><input id="xUrl" placeholder="lichess.org/training/…" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="pri" id="xGo">Ouvrir</button></div>
 <div class="xb"><button id="xLiD">Exercice du jour lichess</button><button id="xCcD">Exercice du jour chess.com</button><button id="xCcR">Chess.com au hasard</button></div><p class="imsg" id="xMsg" aria-live="polite"></p>`;
 g.insertBefore(d,g.children[1]||null);const M=$('#xMsg');
 const go=()=>{const v=$('#xUrl').value;if(/chess\.com/i.test(v)){M.textContent='Chess.com ne permet pas d’ouvrir un exercice par son lien : utilise « Exercice du jour » ou « au hasard ».';return}
  const id=lichessId(v);if(!id){M.textContent='Je ne reconnais pas ce lien. Exemple : https://lichess.org/training/AbC12';return}openExo(()=>fetchLichessPuzzle(id),M)};
 $('#xGo').onclick=go;$('#xUrl').onkeydown=e=>{if(e.key==='Enter')go()};
 $('#xLiD').onclick=()=>openExo(()=>fetchLichessPuzzle('daily'),M);$('#xCcD').onclick=()=>openExo(()=>fetchChesscomPuzzle(false),M);$('#xCcR').onclick=()=>openExo(()=>fetchChesscomPuzzle(true),M)}
{const rt=renderTrain;renderTrain=function(){rt();addExoCard()}}
// « Partager » depuis l’appli lichess vers l’appli installée (Android) : ?url=… ou ?text=…
window.addEventListener('load',()=>{const q=new URLSearchParams(location.search),txt=[q.get('url'),q.get('text'),q.get('title'),q.get('exo')].filter(Boolean).join(' ');if(!txt)return;
 history.replaceState(null,'',location.pathname+location.hash);const id=lichessId(txt)||(txt.match(/lichess\.org\/training\/([a-zA-Z0-9]{5})/)||[])[1];if(id)openExo(()=>fetchLichessPuzzle(id),null)});
