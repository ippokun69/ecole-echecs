// École d’échecs — parties contre les bots et à deux : coach, pendule, bilan
/* ---------- game ---------- */
const LEVELS=[{n:'Pépin',elo:250,c:'#6a9e3f',d:'Débutant'},{n:'Lulu',elo:500,c:'#2f8f9d',d:'Prend ce qu’on lui laisse'},{n:'Bastien',elo:800,c:'#3d6fb6',d:'Voit les menaces simples'},{n:'Margot',elo:1100,c:'#8a4fb0',d:'Solide, punit les erreurs'},{n:'Le Prof',elo:1400,c:'#b5473a',d:'Calcule sans se tromper'},{n:'Hibou',elo:1700,c:'#5a4636',d:'Le plus fort du club'},
 {n:'Pitchoun',elo:100,c:'#d18a2c',d:'Joue au hasard'},{n:'Rosa',elo:400,c:'#c2457a',d:'Sort sa dame trop tôt'},{n:'Toto',elo:650,c:'#d0582c',d:'Attaque tout ce qui bouge'},{n:'Pierrot',elo:950,c:'#4f8a5b',d:'Adore pousser ses pions'},{n:'Capitaine Roc',elo:1250,c:'#3f6f8f',d:'Roque et défend bien'},{n:'Mamie Gisèle',elo:1550,c:'#7a5c9e',d:'Rusée, ne lâche rien'}];
const BOTORD=LEVELS.map((b,i)=>i+1).sort((x,y)=>LEVELS[x-1].elo-LEVELS[y-1].elo);
const recoBot=()=>{let r=BOTORD[0];for(const i of BOTORD)if(LEVELS[i-1].elo<=P.rating+120)r=i;return r};
const nextBot=i=>{const k=BOTORD.indexOf(i);return k>=0&&k<BOTORD.length-1?BOTORD[k+1]:0};
const QUOTES=['Je viens d’apprendre comment bougent les pièces. Sois gentil !','J’adore prendre les pièces qu’on oublie de protéger.','Je regarde tes menaces… enfin, la plupart du temps.','Une pièce en prise ? Je ne pardonne pas.','Je calcule trois coups à l’avance. Concentre-toi.','Hou hou… Le plus fort du club t’attend.',
 'Ça bouge comment, un cheval ? Je joue un peu n’importe comment !','Ma dame, je la sors tout de suite ! Tu sauras la punir ?','À l’attaque ! Échecs, prises… je fonce, quitte à prendre des risques.','Mes pions avancent, avancent… Fais attention à mes pions passés !','D’abord je mets mon roi à l’abri, ensuite on discute.','Ne te fie pas à mon âge, mon petit. J’ai joué plus de parties que toi !'];
const CL={book:['Théorie','#a88865','T'],bri:['Brillant','#1baca6','!!'],gen:['Génial','#5c8bb0','!'],best:['Meilleur coup','#96bc4b','★'],exc:['Excellent','#7fae5a','✓'],bon:['Bon coup','#97af8b','○'],force:['Coup forcé','#8c8a88','→'],imp:['Imprécision','#f7c045','?!'],err:['Erreur','#e58f2a','?'],gaf:['Gaffe','#ca3431','??'],mm:['Mat manqué','#ff7769','✕']};
const CLX={book:'un coup de théorie',bri:'un coup brillant',gen:'un coup génial',best:'le meilleur coup',exc:'excellent',bon:'un bon coup',force:'forcé',imp:'une imprécision',err:'une erreur',gaf:'une gaffe',mm:'un mat manqué'};
const ORD=['book','bri','gen','best','exc','bon','force','imp','err','mm','gaf'],BAD=['imp','err','gaf','mm'];
const ICO=c=>`<span class="ci" style="background:${CL[c][1]}">${CL[c][2]}</span>`;
const LOCK='<svg viewBox="0 0 24 24" width="40%" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
const wp=cp=>{cp=Math.max(-1500,Math.min(1500,cp));return 50+50*(2/(1+Math.exp(-0.00368208*cp))-1)};
const toW=(sc,side)=>side==='w'?sc:-sc;
const aidsOn=()=>!G||(G.duo?P.set.aidDuo:P.set.aidBot);
const RED='#e0453a';
function minAtt(s,sq,by){let best=-1,bv=1e9;for(const j of E.attackersOf(s.b,sq,by)){const v=low(s.b[j])==='k'?5000:E.VAL[low(s.b[j])];if(v<bv){bv=v;best=j}}return best}
let selLvl=recoBot(),selCol='w',selMode='bot',selClock=0,G=null;
/* sounds */
let AC=null;
document.addEventListener('pointerdown',()=>{try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();else if(AC.state==='suspended')AC.resume()}catch(e){}},{capture:true});
function snd(k){if(!AC||P.mute)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();
 const fq={move:300,cap:520,chk:760,end:440}[k]||300;o.type=k==='end'?'sine':'triangle';o.frequency.setValueAtTime(fq,t);o.frequency.exponentialRampToValueAtTime(k==='end'?660:fq*.4,t+(k==='end'?.25:.07));
 f.type='lowpass';f.frequency.value=k==='cap'?2400:1600;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(k==='cap'?.55:.4,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+(k==='end'?.6:.13));
 o.connect(f).connect(g).connect(AC.destination);o.start(t);o.stop(t+.7)}catch(e){}}
const sndFor=(m,n)=>snd(E.inCheck(n)?'chk':m.x?'cap':'move');

function renderSetup(){const duo=selMode==='duo',B=LEVELS[selLvl-1];
 $$('#mseg button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.m===selMode));
 $$('#kseg button').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.k===selClock));
 const imp=selMode==='imp';$('#botzone').hidden=duo||imp;$('#duozone').hidden=!duo;$('#impzone').hidden=!imp;$('#kseg').hidden=$('#klbl').hidden=$('#gogo').hidden=imp;if(imp&&!$('#iLi'))renderImport();
 $('#botbig').innerHTML=`<span class="av xl" style="background:${B.c}">${B.n[0]}</span><div><b class="bn">${B.n} <span class="mut">≈${B.elo}</span></b><div class="bst">${B.d}${(P.beaten||{})[selLvl]?' · <b>déjà battu ✓</b>':''}</div><div class="say">${QUOTES[selLvl-1]}</div></div>`;
 const rb=recoBot();$('#levels').innerHTML=BOTORD.map(i=>{const l=LEVELS[i-1];return`<button class="bot" data-l="${i}" aria-pressed="${selLvl===i}" aria-label="${l.n}, environ ${l.elo}"><span class="av" style="background:${l.c}">${l.n[0]}${(P.beaten||{})[i]?'<i class="won">✓</i>':''}${i===rb?'<i class="rec">★</i>':''}</span><small>${l.n.split(' ').pop()}</small><small class="elo">${l.elo}</small></button>`}).join('');
 $('#lockmsg').innerHTML=`<b>★</b> Conseillé pour ton classement (≈${P.rating}) : <b>${LEVELS[rb-1].n}</b>. <b>✓</b> = déjà battu.`;
 $$('#cseg button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===selCol));renderGame()}
$('#levels').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b&&!b.disabled){selLvl=+b.dataset.l;renderSetup()}});
$('#cseg').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){selCol=b.dataset.c;renderSetup()}});
$('#mseg').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){selMode=b.dataset.m;renderSetup()}});
$('#kseg').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){selClock=+b.dataset.k;renderSetup()}});
$('#start').onclick=()=>newGame({level:selLvl,col:selCol,duo:selMode==='duo',clock:selClock});

const gpick=Picker(()=>G&&G.s,()=>G&&!G.over&&!G.busy&&(G.duo||G.s.t===G.pc),playerMove,renderGame);
const gb=makeBoard($('#gboard'),i=>{if(!G||G.over)return;G.hint=null;gpick.click(i)},gpick);
const keyOf=f=>f.split(' ').slice(0,4).join(' ');
const sideName=c=>c==='w'?'blancs':'noirs';
function feed(k,title,lines,c,cls){G.feed.push({k,title,lines,c,cls});renderFeed()}
function feedOf(h){return h.by==='p'?{k:'coach',title:`${G.duo?cap(sideName(h.side))+' : ':''}${fr(h.san)} — ${CL[h.cls]?CL[h.cls][0]:''}`,lines:h.T,c:CL[h.cls]?CL[h.cls][1]:'',cls:h.cls}:{k:'bot',title:`${oppB(G).n} joue ${fr(h.san)}`,lines:h.T}}
function blankG(o){return{level:o.level||1,pc:o.pc||'w',duo:!!o.duo,practice:!!o.practice,startFen:o.startFen||E.START,hist:o.hist||[],over:false,busy:false,feed:[],helps:o.helps||0,flip:!!o.flip,view:null,hint:null,prevEval:null,ev:0,
 clock:o.clock?{w:o.clock.w,b:o.clock.b,init:o.clock.init,run:null,t0:0}:null}}
function newGame(o){const pc=o.duo?'w':o.col==='r'?(Math.random()<.5?'w':'b'):(o.col||'w');
 G=blankG({level:o.level,pc,duo:o.duo,practice:o.practice,startFen:o.startFen,clock:o.clock?{w:o.clock*60000,b:o.clock*60000,init:o.clock}:null});
 G.s=E.parse(G.startFen);G.reps={[keyOf(G.startFen)]:1};gpick.reset();const B=LEVELS[G.level-1];
 if(G.duo)feed('sys','Partie à deux',['Posez le téléphone entre vous et asseyez-vous face à face : les pièces noires sont tournées vers le joueur d’en face. Je commente les coups des deux joueurs.']);
 else if(G.practice)feed('sys','On rejoue ce moment',[`Tu reprends juste avant ton erreur, contre ${B.n}. Cette fois, cherche le meilleur coup !`]);
 else feed('sys','C’est parti !',[`Tu joues les ${sideName(pc)} contre ${B.n}. Je commente chacun de tes coups, et tu auras un bilan complet à la fin.`,'Avant chaque coup, demande-toi : « qu’est-ce que l’adversaire menace ? »']);
 $('#report').hidden=true;if(location.hash!=='#jouer')location.hash='jouer';snd('end');
 renderGame();startTurn();saveLive()}
function startTurn(){if(!G||G.over)return;clockSwitch();
 if(G.duo){prepAna();renderGame()}
 else if(G.s.t===G.pc)prepAna();else botTurn()}
/* clock */
function clockSettle(){const c=G&&G.clock;if(!c||!c.run)return;const n=Date.now();c[c.run]-=n-c.t0;c.t0=n}
function clockSwitch(){const c=G&&G.clock;if(!c)return;clockSettle();c.run=G.over?null:G.s.t;c.t0=Date.now()}
function clockStop(){clockSettle();if(G&&G.clock)G.clock.run=null}
const clockLeft=col=>{const c=G.clock;return c[col]-(c.run===col?Date.now()-c.t0:0)};
const fmtT=ms=>{ms=Math.max(0,ms);if(ms<20000)return(ms/1000).toFixed(1).replace('.',',');const s=Math.ceil(ms/1000);return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
setInterval(()=>{if(!G||!G.clock||G.over||!G.clock.run)return;const col=G.clock.run,left=clockLeft(col),el=$('#clk-'+col);
 if(el){el.textContent=fmtT(left);el.classList.toggle('low',left<20000)}
 if(left<=0){clockSettle();G.clock[col]=0;finishGame(G.duo?(col==='w'?'b':'w'):(col===G.pc?'loss':'win'),'time')}},200);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveLive()});
function prepAna(){const g=G,f=E.fen(g.s);g.hint=null;g.anaFen=f;g.anaRes=null;
 g.ana=engAna(f,'live').then(a=>{if(G===g&&g.anaFen===f&&!g.over){g.anaRes=a;onAna(a)}return a})}
function onAna(a){const b=a[0],side=G.s.t,B=LEVELS[G.level-1].n;setEvalW(toW(b.score,side));
 const lh=G.hist[G.hist.length-1];if(lh&&lh.wev==null)lh.wev=toW(b.score,side);
 if(G.hist.length&&aidsOn()){if(b.score>=MATE-60)feed('coach','Occasion !',[`${G.duo?'Les '+sideName(side)+' ont':'Il y a'} un mat en ${Math.ceil((MATE-b.score)/2)} ! Regarde d’abord les échecs.`],'#96bc4b');
  else if(!G.duo&&G.prevEval!=null&&b.score-G.prevEval>=250&&b.m.x)feed('coach','Occasion !',[`${B} vient de faire une faute : il y a du matériel à gagner. À toi de trouver ! (Indice disponible)`],'#96bc4b')}
 renderGame()}
function setEvalW(w){if(G)G.ev=w;drawEval(w)}
const boardFlip=()=>G?(G.pc==='b')!==G.flip:selCol==='b';
function drawEval(w){const p=w==null?50:wp(w),wb=!boardFlip();
 const f=$('#evf');f.style.height=p+'%';f.style.top=wb?'auto':'0';f.style.bottom=wb?'0':'auto';
 const a=w==null?0:Math.abs(w),txt=a>=MATE-200?'M'+Math.ceil((MATE-a)/2):P.set.deb!==false?(a<80?'=':a<300?'+':'++'):(a/100).toFixed(1).replace('.',',');
 const t=$('#evt'),wa=p>=50;t.textContent=txt;t.className=wa?'wa':'ba';
 const atBottom=wa===wb;t.style.top=atBottom?'auto':'0';t.style.bottom=atBottom?'0':'auto'}
function hangingOf(s,color){const opp=color==='w'?'b':'w',out=[];
 for(let i=0;i<64;i++){const p=s.b[i];if(!p||E.colr(p)!==color||low(p)==='k')continue;
  const at=E.attackersOf(s.b,i,opp);if(!at.length)continue;
  const v=E.VAL[low(p)],minA=Math.min(...at.map(j=>low(s.b[j])==='k'?5000:E.VAL[low(s.b[j])]));
  if(!E.attackersOf(s.b,i,color).length||minA<v)out.push({i,p,v})}
 return out.sort((a,b)=>b.v-a.v)}
const BOOKL=BOOK.map(([n,l,les])=>({n,mv:l.split(' '),les}));
const stripS=x=>x.replace(/[+#]/g,'');
function bookInfo(sans){let inBook=BOOKL.some(b=>sans.length<=b.mv.length&&sans.every((x,i)=>b.mv[i]===x)),name=null,les=null,len=0;
 for(const b of BOOKL)if(b.mv.length<=sans.length&&b.mv.length>=len&&b.mv.every((x,i)=>sans[i]===x)){name=b.n;les=b.les;len=b.mv.length}
 return{inBook,name,les}}
const bookOK=g=>(g.startFen||E.START)===E.START;
const gameSans=g=>g.hist.map(h=>stripS(h.san));
function grade(e,b,n){const loss=Math.max(0,wp(b.score)-wp(e.score));let acc=Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*loss)-3.1669));
 let cls=n===1?'force':(e.score>=b.score||same(b.m,e.m))?'best':loss<2?'exc':loss<5?'bon':loss<10?'imp':loss<20?'err':'gaf';
 const cpl=b.score-e.score;if(cls!=='best'&&cls!=='force'&&Math.abs(b.score)<MATE-200){if(cpl<35){cls='exc';acc=Math.max(acc,92)}else if(cpl<70&&BAD.includes(cls)){cls='bon';acc=Math.max(acc,82)}}
 if(b.score>=MATE-60&&e.score<MATE-60&&cls!=='force'){cls='mm';acc=Math.min(acc,60)}
 return{cls,acc,loss}}
function judge(s0,m,e,b,ms,prev){const me=s0.t,opp=me==='w'?'b':'w',n=E.make(s0,m),p=low(m.p),mv=s0.f;
 let{cls,acc,loss}=grade(e,b,ms.length);
 // filtre débutant : on ne signale que les fautes concrètes (pièce laissée en prise, prise ou échec manqué, mat raté)
 if(P.set.deb!==false&&BAD.includes(cls)&&cls!=='mm'&&Math.abs(b.score)<MATE-200){const cpl=b.score-e.score,bn=E.make(s0,b.m);
  const concrete=hangingOf(n,me).some(h=>h.v>=300)||(b.m.x&&E.VAL[low(b.m.x)]>=300)||E.inCheck(bn)||b.m.pr;
  if(cpl<110||(!concrete&&cpl<300)){cls='bon';acc=Math.max(acc,82)}}
 if((cls==='best'||cls==='exc')&&ms.length>1&&!E.inCheck(s0)){const pv=E.VAL[p]||0,cv=m.x?E.VAL[low(m.x)]:0;
  if(p!=='k'&&p!=='p'&&pv>=300&&cv<pv-100&&hangingOf(n,me).some(h=>h.i===m.t)&&e.score>=-30&&e.score>=b.score-25)cls='bri';
  else if(cls==='best'&&b._gap>=200&&b.score>-300&&b.score<600&&!(prev&&prev.m&&prev.m.t===m.t&&/x/.test(prev.san)))cls='gen'}
 const T=[],tags=[],ar=[];if(m.fl==='c')tags.push('castle');
 if(E.status(E.fen(n))==='mate'){T.push('Échec et mat ! Superbe.');return{cls,acc,loss,T,tags,ar}}
 if(BAD.includes(cls)){
  if(cls==='mm'){T.push(`Il y avait un mat en ${Math.ceil((MATE-b.score)/2)} : ${fr(b.san)}.`);tags.push('mm')}
  const h0=hangingOf(s0,me).filter(h=>h.v>=300);
  if(h0.length&&hangingOf(n,me).some(h=>h.i===h0[0].i)){tags.push('hang');ar.push([minAtt(n,h0[0].i,opp),h0[0].i,RED]);T.push(`${cap(ton(h0[0].p))} en ${SQ(h0[0].i)} était attaqué${fe(h0[0].p)} : il fallait d’abord ${pro(h0[0].p)} mettre à l’abri.`)}
  const hn=hangingOf(n,me).filter(h=>h.v>=300);
  if(hn.length&&loss>=8&&!tags.includes('hang')){const h=hn[0];tags.push('hang');ar.push([minAtt(n,h.i,opp),h.i,RED]);
   T.push(h.i===m.t?`Tu as placé ${ton(h.p)} en ${SQ(h.i)} : ${il(h.p)} peut être pris${fe(h.p)} !`:`${cap(ton(h.p))} en ${SQ(h.i)} n’est pas assez protégé${fe(h.p)} : l’adversaire peut ${pro(h.p)} prendre.`)}
  if(b.m.x&&E.VAL[low(b.m.x)]>=300&&cls!=='mm'){tags.push('miss');T.push(`Tu pouvais prendre ${le(b.m.x)} en ${SQ(b.m.t)} avec ${fr(b.san)}.`)}
  else if(cls!=='mm')T.push(`Meilleur coup : ${fr(b.san)}.`)}
 else{const h0=hangingOf(s0,me).filter(h=>h.v>=300);
  if(m.fl==='c')T.push('Roque : ton roi est à l’abri et ta tour entre en jeu.');
  else if(m.x)T.push(`Tu prends ${le(m.x)}.`);
  else if(E.inCheck(n))T.push('Échec ! Le roi adverse doit réagir.');
  else if(h0.length&&!hangingOf(n,me).filter(h=>h.v>=300).length)T.push(`Tu as mis ${ton(h0[0].p)} à l’abri.`);
  else if(mv<=10&&(p==='n'||p==='b')&&(m.f>>3)===(me==='w'?7:0))T.push('Bon développement : ta pièce sort vers le centre.');
  else if(mv<=6&&p==='p'&&[27,28,35,36].includes(m.t))T.push('Tu occupes le centre, très bien.');
  if(cls==='best'&&ms.length>1&&b._gap>=150)T.push('C’était le seul bon coup, bien trouvé !')
  if(cls==='bri')T.unshift('Brillant !! Tu sacrifies ta pièce… et c’est le meilleur coup.');if(cls==='gen')T.unshift('Génial ! C’était le seul coup qui garde l’avantage.')}
 if(mv<=6&&p==='q'&&!m.x){tags.push('queen');T.push('Conseil : sortir la dame si tôt l’expose aux attaques. Développe d’abord cavaliers et fous.')}
 if(p==='k'&&m.fl!=='c'&&mv<=15&&(me==='w'?/[KQ]/:/[kq]/).test(s0.c)){tags.push('king');T.push('Évite de bouger ton roi au début : tu perds le droit de roquer.')}
 return{cls,acc,loss,T,tags,ar}}
async function playerMove(m){if(!G||G.busy||G.over)return;const g=G;g.busy=true;g.hint=null;
 const s0=g.s,me=s0.t,f0=E.fen(s0),ms=E.legal(s0),sn=E.san(s0,m,ms);g.s=E.make(s0,m);sndFor(m,g.s);
 if(g.clock){clockSettle();g.clock.run=g.s.t;g.clock.t0=Date.now()}
 renderGame();
 const a=await g.ana;if(G!==g||g.over)return;
 const e=await engPlayed(a,f0,m);if(G!==g||g.over)return;const b=Object.assign({},a[0],{_gap:a.length>1?a[0].score-a[1].score:0});
 const r=judge(s0,m,e,b,ms,g.hist[g.hist.length-1]);
 if(bookOK(g)){const bi=bookInfo(gameSans(g).concat(stripS(sn)));if(bi.inBook){r.cls='book';r.acc=100;r.tags=r.tags.filter(t=>!['hang','miss','mm'].includes(t));r.T=['Coup connu de la théorie.'].concat(r.T.filter(x=>/^(Roque|Bon développement|Tu occupes|Conseil|Évite)/.test(x)))}
  if(bi.name&&bi.name!==g.opening){g.opening=bi.name;g.openLes=bi.les;r.T.push(`Ouverture : ${bi.name}.`)}}
 if(aidsOn()&&BAD.includes(r.cls))vib(120);
 const h={fenB:f0,fen:E.fen(g.s),san:sn,by:'p',side:me,m:{f:m.f,t:m.t,pr:m.pr},cls:r.cls,acc:r.acc,loss:r.loss,best:b.san,bm:{f:b.m.f,t:b.m.t},T:r.T,tags:r.tags,ar:r.ar,wev:toW(e.score,me)};
 g.hist.push(h);g.prevEval=e.score;setEvalW(h.wev);addRep(g);
 G.feed.push(feedOf(h));renderFeed();
 g.busy=false;saveLive();renderGame();if(endCheck())return;
 if(g.duo){startTurn();return}
 await sleep(250);if(G===g&&!g.over)botTurn()}
// commentaire du coup adverse, vu par le joueur « me » : ce que fait le coup, ce qu'il attaque, ce qu'il menace
function oppCmt(s0,m,me,threat){const n=E.make(s0,m),op=s0.t,T=[],ar=[],p=low(m.p),mv=s0.f,sa=(PN[p][1]?'sa ':'son ')+PN[p][0];
 if(E.status(E.fen(n))==='mate')return{T:['Échec et mat…'],ar};
 if(P.set.oppc===false){if(E.inCheck(n)){T.push('Échec ! Tu dois protéger ton roi.');const k=n.b.indexOf(me==='w'?'K':'k'),a=E.attackersOf(n.b,k,op)[0];if(a!=null)ar.push([a,k,RED])}
  const h=hangingOf(n,me).filter(x=>x.v>=300);if(h.length){T.push(`Attention : ${ton(h[0].p)} en ${SQ(h[0].i)} est menacé${fe(h[0].p)}.`);const a=minAtt(n,h[0].i,op);if(a>=0)ar.push([a,h[0].i,RED])}return{T,ar}}
 const chkd=E.inCheck(n),k=n.b.indexOf(me==='w'?'K':'k'),kat=chkd?E.attackersOf(n.b,k,op):[];
 // pièces à moi que la pièce jouée attaque maintenant
 const tg=[];for(let i=0;i<64;i++){const q=n.b[i];if(!q||E.colr(q)!==me||low(q)==='k'||low(q)==='p')continue;
  if(E.attackersOf(n.b,i,op).includes(m.t)&&(E.VAL[low(q)]>E.VAL[p]||!E.attackersOf(n.b,i,me).length))tg.push(i)}
 if(m.fl==='c')T.push('Il roque : son roi se met à l’abri et sa tour entre en jeu.');
 else if(m.pr)T.push(`Son pion arrive au bout et devient ${m.pr.toLowerCase()==='q'?'une dame':le(m.pr)} !`);
 else if(m.x)T.push(`Il prend ${ton(m.x)} en ${SQ(m.t)}.${E.attackersOf(n.b,m.t,me).length&&!chkd?' Peux-tu reprendre ?':''}`);
 else if(mv<=10&&(p==='n'||p==='b')&&(m.f>>3)===(op==='w'?7:0))T.push(`Il développe ${sa} vers le centre.`);
 else if(mv<=6&&p==='p'&&[27,28,35,36].includes(m.t))T.push('Il avance un pion au centre.');
 else if(mv<=8&&p==='q')T.push('Il sort sa dame très tôt : attaque-la en développant tes pièces, tu gagneras du temps.');
 if(chkd&&tg.length){T.push(`Échec et fourchette : ${sa} attaque ton roi et ${ton(n.b[tg[0]])} en même temps !`);ar.push([m.t,k,RED],[m.t,tg[0],RED])}
 else if(tg.length>=2){T.push(`Fourchette : ${sa} attaque ${ton(n.b[tg[0]])} et ${ton(n.b[tg[1]])} en même temps !`);ar.push([m.t,tg[0],RED],[m.t,tg[1],RED])}
 else if(chkd){T.push(kat.length&&!kat.includes(m.t)?'Échec à la découverte ! En bougeant, il a ouvert la ligne vers ton roi.':'Échec ! Tu dois protéger ton roi.');if(kat.length)ar.push([kat[0],k,RED])}
 if(!ar.length){const h=hangingOf(n,me).filter(x=>x.v>=300);if(h.length){T.push(`Attention : ${ton(h[0].p)} en ${SQ(h[0].i)} est menacé${fe(h[0].p)}.`);const a=minAtt(n,h[0].i,op);if(a>=0)ar.push([a,h[0].i,RED])}}
 // menace de mat au coup suivant (on lui redonne le trait pour voir)
 if(threat&&!chkd){const z=Object.assign({},n,{t:op,ep:-1}),zm=E.legal(z).find(x=>E.status(E.fen(E.make(z,x)))==='mate');
  if(zm){T.push('Il menace de faire échec et mat au prochain coup ! Trouve comment l’en empêcher.');ar.push([zm.f,zm.t,RED])}}
 if(!T.length)T.push('Pas de menace directe : regarde quand même ce que ce coup prépare.');
 return{T:T.slice(0,3),ar}}
async function botTurn(){const g=G;g.busy=true;g.thinking=true;renderGame();const f=E.fen(g.s),t0=Date.now();
 const r=await call('botMove',f,g.level);await sleep(Math.max(0,650-(Date.now()-t0)));if(G!==g||g.over)return;
 const s0=g.s,ms=E.legal(s0),m=(r&&ms.find(x=>same(x,r.m)))||ms[0],sn=E.san(s0,m,ms);g.s=E.make(s0,m);sndFor(m,g.s);
 const bc=oppCmt(s0,m,g.pc,aidsOn()),T=bc.T;if(bookOK(g)){const bi=bookInfo(gameSans(g).concat(stripS(sn)));if(bi.name&&bi.name!==g.opening){g.opening=bi.name;g.openLes=bi.les;T.push(`Ouverture : ${bi.name}.`)}}if(E.inCheck(g.s))vib(40);g.hist.push({fenB:f,fen:E.fen(g.s),san:sn,by:'b',side:s0.t,m:{f:m.f,t:m.t,pr:m.pr},T,ar:bc.ar,wev:null});addRep(g);
 feed('bot',`${LEVELS[g.level-1].n} joue ${fr(sn)}`,T);
 g.thinking=false;g.busy=false;gpick.reset();clockSwitch();saveLive();renderGame();if(endCheck())return;prepAna()}
function addRep(g){const k=keyOf(E.fen(g.s));g.reps[k]=(g.reps[k]||0)+1}
function endCheck(){let st=E.status(E.fen(G.s));if(!st&&G.reps[keyOf(E.fen(G.s))]>=3)st='repetition';if(!st)return false;
 let res='draw';if(st==='mate'){const w=G.s.t==='w'?'b':'w';res=G.duo?w:(w===G.pc?'win':'loss')}finishGame(res,st);return true}
const packH=h=>({fenB:h.fenB,fen:h.fen,san:h.san,by:h.by,side:h.side,m:h.m,cls:h.cls,acc:h.acc,loss:h.loss,best:h.best,bm:h.bm,T:h.T,tags:h.tags,ar:h.ar,wev:h.wev});
function saveLive(){if(!G||G.over)return;clockSettle();
 P.live={level:G.level,pc:G.pc,duo:G.duo,practice:G.practice,startFen:G.startFen,hist:G.hist.map(packH),helps:G.helps,flip:G.flip,op:G.opening||'',ol:G.openLes||'',clock:G.clock?{w:G.clock.w,b:G.clock.b,init:G.clock.init}:null};save()}
function restoreLive(L){G=blankG(L);if(L.op){G.opening=L.op;G.openLes=L.ol}G.s=E.parse(G.hist.length?G.hist[G.hist.length-1].fen:G.startFen);
 G.reps={};[G.startFen,...G.hist.map(h=>h.fen)].forEach(f=>{const k=keyOf(f);G.reps[k]=(G.reps[k]||0)+1});
 G.hist.forEach(h=>G.feed.push(feedOf(h)));const lh=G.hist[G.hist.length-1];if(lh&&lh.wev!=null)G.ev=lh.wev;
 feed('sys','Partie reprise',['On reprend là où tu t’étais arrêté.']);gpick.reset();renderGame();startTurn()}
function finishGame(res,how){const g=G;clockStop();g.over=true;g.busy=false;g.thinking=false;g.res=res;g.how=how;g.view=g.hist.length;g.d=Date.now();
 let unl='',extra='';
 if(!g.duo&&!g.practice){const B=LEVELS[g.level-1],R=report(g);
  const sc=res==='win'?1:res==='draw'?.5:0,ex=1/(1+Math.pow(10,(B.elo-P.rating)/400));P.rating=Math.max(100,Math.round(P.rating+40*(sc-ex)));
  if(res==='win'){P.beaten=P.beaten||{};P.beaten[g.level]=1;const nx=nextBot(g.level);if(nx){g.nextLvl=nx;selLvl=nx;unl=LEVELS[nx-1].n}}
  P.games.unshift({d:g.d,lvl:g.level,pc:g.pc,res,how,acc:R.acc,helps:g.helps,sf:g.startFen,op:g.opening||'',ol:g.openLes||'',h:g.hist.map(packH)});P.games=P.games.slice(0,GMAX)}
 if(!g.duo){const n=addReviewCards(g);if(n)extra=`${n} erreur${n>1?'s':''} ajoutée${n>1?'s':''} à tes révisions (onglet Entraînement).`}
 g.unl=unl;P.live=null;save();renderHeader();snd('end');vib([60,40,60]);
 feed('sys','Partie terminée',[resultText(g),unl?`Prochain défi : ${unl} !`:'Ton bilan est prêt : regarde la précision et les moments clés.',extra].filter(Boolean));
 if(g.duo)g.botDone=true;showReport(g);renderGame();if(!g.duo)analyzeBot(g)}
async function analyzeBot(g){for(const h of g.hist){if(h.by!=='b'||h.cls||!h.fenB)continue;
  const a=await engAna(h.fenB,'opp',h.m);if(G!==g)return;if(!a||!a.length)continue;
  const side=E.parse(h.fenB).t,e=a.find(x=>same(x.m,h.m))||a[a.length-1],r=grade(e,a[0],E.legal(E.parse(h.fenB)).length);h.cls=r.cls;h.acc=r.acc;h.loss=r.loss;h.best=a[0].san;h.bm={f:a[0].m.f,t:a[0].m.t};
  const hi=g.hist.indexOf(h);if(bookOK(g)&&bookInfo(g.hist.slice(0,hi+1).map(x=>stripS(x.san))).inBook){h.cls='book';h.acc=100;h.loss=0}if(h.wev==null)h.wev=toW(e.score,side)}
 g.botDone=true;const sg=P.games.find(x=>x.d===g.d);if(sg){sg.h=g.hist.map(packH);save()}
 if(G===g){showReport(g);renderGame()}}
function resultText(g){const H={imp:g.imp?'(partie '+g.imp.src+')':'',mate:'par échec et mat',resign:'par abandon',stalemate:'par pat',repetition:'par répétition',fifty:'règle des 50 coups',material:'matériel insuffisant',time:'au temps'}[g.how]||'';
 const r=g.duo?(g.res==='w'?'Les blancs gagnent ':g.res==='b'?'Les noirs gagnent ':'Partie nulle '):(g.res==='win'?'Victoire ':g.res==='loss'?'Défaite ':'Partie nulle ');
 return r+H+` en ${Math.ceil(g.hist.length/2)} coups.`}
const sideOf=(g,h,i)=>h.side||(((i+(E.parse(g.startFen||E.START).t==='b'?1:0))%2)?'b':'w');
const colMoves=(g,c)=>g.hist.filter((h,i)=>g.duo?sideOf(g,h,i)===(c==='A'?'w':'b'):h.by===(c==='A'?'p':'b'));
function report(g){const A=colMoves(g,'A'),Bm=colMoves(g,'B'),judged=g.hist.filter(h=>h.by==='p');
 const sc=l=>l.filter(h=>h.cls&&h.cls!=='force'),mean=l=>l.length?Math.round(l.reduce((x,h)=>x+h.acc,0)/l.length):null;
 const cnt=l=>{const c={};l.forEach(h=>{if(h.cls)c[h.cls]=(c[h.cls]||0)+1});return c};
 const tag=t=>judged.filter(h=>(h.tags||[]).includes(t)).length;
 const key=g.hist.map((h,i)=>({h,i})).filter(o=>o.h.by==='p'&&['err','gaf','mm'].includes(o.h.cls)).sort((x,y)=>y.h.loss-x.h.loss).slice(0,4).sort((x,y)=>x.i-y.i);
 const tips=[];
 if(tag('hang'))tips.push(`${g.duo?'Des pièces ont été laissées':'Tu as laissé '+(tag('hang')>1?tag('hang')+' fois':'une fois')+' une pièce'} en prise. Avant de jouer, demande-toi : « après mon coup, quelle pièce peut être prise ? »`);
 if(tag('miss'))tips.push('Des prises gratuites ont été manquées. À chaque coup, passe en revue toutes les captures possibles, pour toi comme pour l’adversaire.');
 if(tag('mm'))tips.push('Un mat a été manqué. Cherche toujours d’abord les échecs : c’est là que se cachent les mats.');
 if(tag('queen'))tips.push('La dame est sortie trop tôt. Développe d’abord cavaliers et fous.');
 if(!g.duo&&!tag('castle')&&A.length>=15)tips.push('Tu n’as pas roqué : essaie de roquer dans tes 10 premiers coups pour protéger ton roi.');
 const acc=mean(sc(A))||0;
 if(!g.duo&&g.res==='win'&&acc>=75)tips.push('Très belle partie ! Tu es prêt pour le bot suivant.');
 if(!g.duo&&key.length)tips.push('Utilise « Rejouer d’ici » sur un moment clé pour corriger toi-même ton erreur.');
 if(!tips.length)tips.push('Prends ton temps : la plupart des parties se perdent sur une pièce oubliée, pas sur un manque de stratégie.');
 return{acc,cnt:cnt(A),bacc:g.botDone?mean(sc(Bm)):null,bcnt:cnt(Bm),key,tips:tips.slice(0,3)}}
function praise(acc,res){return res==='win'?(acc>=80?'Superbe victoire, presque sans faute !':'Victoire ! Regardons ensemble ce qui peut encore s’améliorer.'):res==='draw'?'Partie nulle. Voyons où tu aurais pu faire la différence.':acc>=70?'Défaite, mais tu as bien joué la plupart du temps. Quelques moments ont tout changé.':'Pas grave, c’est en analysant ses défaites qu’on progresse le plus.'}
function plyNum(i){const s=E.parse(G.startFen||E.START),o=s.t==='b'?1:0,j=i+o;return(s.f+Math.floor(j/2))+(j%2?'…':'.')}
function hW(h){return h.wev!=null?h.wev:h.ev!=null?(G.pc==='w'?h.ev:-h.ev):null}
function graphSVG(g){const pts=[50];let last=0;for(const h of g.hist){let v=hW(h);if(v==null)v=last;else last=v;pts.push(wp(v))}
 const n=pts.length-1||1,X=i=>(i/n*100).toFixed(2),Y=v=>(100-v).toFixed(2);
 const area=`M0,100 `+pts.map((v,i)=>`L${X(i)},${Y(v)}`).join(' ')+` L100,100 Z`;
 const cur=g.view!=null?`<line x1="${X(g.view)}" x2="${X(g.view)}" y1="0" y2="100" stroke="#81b64c" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`:'';
 const marks=g.hist.map((h,i)=>h.by==='p'&&['err','gaf','mm'].includes(h.cls)?`<circle cx="${X(i+1)}" cy="${Y(pts[i+1])}" r="2.2" fill="${CL[h.cls][1]}" stroke="#fff" stroke-width=".6" vector-effect="non-scaling-stroke"/>`:'').join('');
 return`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="100" fill="#403d39"/><path d="${area}" fill="#fff"/><line x1="0" x2="100" y1="50" y2="50" stroke="#8c8a88" stroke-width=".6" stroke-dasharray="2 2" vector-effect="non-scaling-stroke"/>${cur}${marks}</svg>`}
function avHTML(col){if(G&&G.duo)return`<span class="av ${col==='w'?'wh':'bk'}">${col==='w'?'B':'N'}</span>`;const B=G&&G.imp?oppB(G):LEVELS[(G?G.level:selLvl)-1],pc=G?G.pc:(selCol==='b'?'b':'w');
 return col===pc?'<span class="av you">M</span>':`<span class="av" style="background:${B.c}">${esc(B.n[0]||'?')}</span>`}
function nameOf(col){if(G&&G.duo)return cap(sideName(col));const pc=G?G.pc:(selCol==='b'?'b':'w');return col===pc?'Toi':G&&G.imp?oppB(G).n:LEVELS[(G?G.level:selLvl)-1].n}
function replayFrom(g,i){const h=g.hist[i];if(!h||!h.fenB)return;newGame({level:g.level,col:g.pc,startFen:h.fenB,practice:true})}
function showReport(g){const R=report(g),el=$('#report');el.hidden=false;
 const ca=g.duo?'w':g.pc,cb=ca==='w'?'b':'w',wait=g.botDone?'':'…';
 el.innerHTML=`<div class="rep"><div class="rh"><b>Bilan de la partie</b><span class="mut">${esc(resultText(g))}</span>${g.opening?`<span class="opn">Ouverture : <b>${esc(g.opening)}</b>${g.openLes?` · <a href="#strategies" data-les="${g.openLes}">l’apprendre</a>`:''}</span>`:''}</div>
 <div class="graph" id="graph" title="Touche le graphique pour aller à ce moment">${graphSVG(g)}</div>
 <div class="vs"><span></span><div class="h">${avHTML(ca)}${esc(nameOf(ca))}</div><div class="h">${avHTML(cb)}${esc(nameOf(cb))}</div>
 <span class="lb">Précision</span><span class="accb ${ca}">${R.acc}</span><span class="accb ${cb}">${R.bacc==null?'…':R.bacc}</span>
 ${ORD.map(c=>`<span class="lb">${ICO(c)} ${CL[c][0]}</span><span class="n" style="color:${CL[c][1]}">${R.cnt[c]||0}</span><span class="n" style="color:${CL[c][1]}">${g.botDone?(R.bcnt[c]||0):wait}</span>`).join('')}</div>
 ${R.key.length?`<p class="st">Moments clés</p>${g.duo?'':`<button class="pri tmall" data-tmall="1">Trouve mieux sur ${R.key.length>1?'les '+R.key.length+' moments clés':'le moment clé'}</button>`}<div class="km">${R.key.map(o=>`<div class="kmr"><button data-k="${o.i+1}">${ICO(o.h.cls)}<span><b>${plyNum(o.i)} ${esc(fr(o.h.san))}</b> — ${CL[o.h.cls][0]}<br><small>Meilleur : ${esc(fr(o.h.best))}</small></span></button>${g.duo?'':`<div class="kma"><button class="rpb" data-tm="${o.i}">Trouve mieux</button><button class="rpb alt" data-rp="${o.i}">Rejouer d’ici</button></div>`}</div>`).join('')}</div>`:'<p class="st">Aucune erreur grave. Bravo !</p>'}
 <p class="st">Conseils du coach</p><ul class="tips">${R.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
 <div class="rbtn"><button class="pri big" id="rRev">Revoir la partie</button><div class="row2">${g.duo?'<button id="rDuo">Nouvelle partie à deux</button>':`<button id="rAgain">Rejouer</button>${g.unl?`<button id="rNext">Affronter ${g.unl}</button>`:''}`}<button id="rNew">Menu</button></div></div></div>`;
 el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{g.view=+b.dataset.k;renderGame();$('#gboard').scrollIntoView({behavior:'smooth',block:'center'})});
 $('#graph').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();g.view=Math.max(0,Math.min(g.hist.length,Math.round((e.clientX-r.left)/r.width*g.hist.length)));renderGame()};
 $('#rRev').onclick=()=>{g.view=0;renderGame();$('#gboard').scrollIntoView({behavior:'smooth',block:'center'})};
 if(g.duo)$('#rDuo').onclick=()=>newGame({duo:true,clock:g.clock?g.clock.init:0});
 else{$('#rAgain').onclick=()=>newGame({level:g.level,col:g.pc,clock:g.clock?g.clock.init:0});if(g.unl)$('#rNext').onclick=()=>newGame({level:g.nextLvl,col:g.pc,clock:g.clock?g.clock.init:0})}
 $('#rNew').onclick=()=>{G=null;showSetup()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rp]');if(b&&G&&G.over)replayFrom(G,+b.dataset.rp)});
function retryLesson(h){const s=E.parse(h.fenB);return{id:'rt',t:'Trouve mieux',type:'win',fen:h.fenB,side:s.t,
 intro:`Dans ta partie, tu as joué <b>${esc(fr(h.san))}</b> ici : c’était ${CLX[h.cls]}. Prends ton temps : quel était le meilleur coup ?`,
 goal:`Trouve le meilleur coup. Tu joues les ${sideName(s.t)}.`,yes:`Oui ! ${fr(h.best)} était le meilleur coup.`,no:'Ce n’est pas encore le meilleur coup. Pense : échecs, prises, menaces.',onResult:()=>{}}}
function startRetry(list){if(!G||!list.length)return;startQueue(list.map(i=>retryLesson(G.hist[i])),'retry')}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tm],[data-tmall],[data-les]');if(!t)return;
 if(t.dataset.les){e.preventDefault();const k=SALL.findIndex(x=>x.id===t.dataset.les);if(k>=0)openLesson(k,'s');return}
 if(!G||!G.over)return;if(t.dataset.tmall)startRetry(report(G).key.map(o=>o.i));else startRetry([+t.dataset.tm])});
function renderFeed(){if(!G)return;$('#feed').innerHTML=G.feed.map(f=>`<div class="msg ${f.k}" style="${f.c?'--c:'+f.c:''}"><p><b>${f.cls?ICO(f.cls)+' ':''}${esc(f.title)}</b></p>${(f.lines||[]).map(l=>`<p>${esc(l)}</p>`).join('')}</div>`).join('');const fd=$('#feed');fd.scrollTop=fd.scrollHeight}
function bubble(){const b=$('#bub');if(!G){b.innerHTML='';return}
 const k=G.over?G.view:null;
 if(G.analyzing){b.innerHTML=`<p class="bt"><b>Analyse de ta partie…</b></p><p>Coup ${G.analyzing.i+1} / ${G.analyzing.n}. Le coach regarde chaque coup, ça prend quelques secondes.</p>`;return}
 if(G.over&&k>0){const h=G.hist[k-1],c=h.cls?CL[h.cls]:null;
  b.innerHTML=`<p class="bt">${c?ICO(h.cls):''}<b>${plyNum(k-1)} ${esc(fr(h.san))}${c?' est '+CLX[h.cls]:''}</b></p>${(h.by==='p'?h.T||[]:[]).map(l=>`<p>${esc(l)}</p>`).join('')}${h.by==='b'?`<p class="botl">Coup de ${esc(oppB(G).n)}.${h.T&&h.T.length?' '+esc(h.T.join(' ')):''}</p>${BAD.includes(h.cls)&&h.best&&P.set.oppc!==false?`<p class="botl">Il aurait dû jouer <b>${esc(fr(h.best))}</b> (flèche verte).</p>`:''}`:''}${h.by==='p'&&BAD.includes(h.cls)?`<p class="botl">La flèche verte montre le meilleur coup.</p>${G.duo||!h.fenB?'':`<p class="bubb"><button class="rpb" data-tm="${k-1}">Trouve mieux</button><button class="rpb alt" data-rp="${k-1}">Rejouer d’ici</button></p>`}`:''}`;return}
 if(G.over){b.innerHTML=`<p class="bt"><b>${esc(G.duo?resultText(G):praise(report(G).acc,G.res))}</b></p><p>${G.duo?'':esc(resultText(G))+' '}Utilise les flèches ou touche un coup pour revoir la partie.</p>`;return}
 if(!aidsOn()){const lh=G.hist[G.hist.length-1];b.innerHTML=lh?`<p class="bt"><b>${plyNum(G.hist.length-1)} ${esc(fr(lh.san))}</b></p><p class="botl">Au tour des <b>${sideName(G.s.t)}</b>.${G.duo?'':G.s.t===G.pc?' À toi de jouer.':' '+LEVELS[G.level-1].n+' réfléchit…'}</p>`:'<p class="bt"><b>La partie commence.</b></p><p class="botl">Aides désactivées : le bilan complet t’attend à la fin.</p>';return}
 let i=G.feed.length-1;while(i>0&&G.feed[i].k==='bot')i--;const it=G.feed[i],bots=G.feed.slice(i+1);
 b.innerHTML=`<p class="bt">${it.cls?ICO(it.cls):''}<b>${esc(it.title)}</b></p>${(it.lines||[]).map(l=>`<p>${esc(l)}</p>`).join('')}${bots.map(x=>`<p class="botl"><b>${esc(x.title)}.</b> ${esc((x.lines||[]).join(' '))}</p>`).join('')}${G.duo?`<p class="botl">Au tour des <b>${sideName(G.s.t)}</b>.</p>`:''}`}
function capInfo(s){const st={p:8,n:2,b:2,r:2,q:1},V={p:1,n:3,b:3,r:5,q:9},c={w:{},b:{}};
 for(const p of s.b){if(p){const k=E.colr(p),l=low(p);c[k][l]=(c[k][l]||0)+1}}
 const lost=k=>{const o=[];for(const l of'qrbnp')for(let i=0;i<Math.max(0,st[l]-(c[k][l]||0));i++)o.push(l);return o};
 const mat=k=>Object.entries(c[k]).reduce((x,[l,n])=>x+(V[l]||0)*n,0);return{w:lost('w'),b:lost('b'),d:mat('w')-mat('b')}}
function plHTML(col,s){const ci=capInfo(s),opp=col==='w'?'b':'w',caps=ci[opp],adv=col==='w'?ci.d:-ci.d;
 const isBot=G&&!G.duo&&col!==G.pc,elo=G&&G.duo?'':isBot||(!G&&col!==(selCol==='b'?'b':'w'))?(G&&G.imp?oppB(G).elo:LEVELS[(G?G.level:selLvl)-1].elo):(G&&G.imp&&G.imp.mye?G.imp.mye:P.rating);
 const th=isBot&&G.thinking?'<span class="think"><i></i><i></i><i></i></span>':'';
 const ck=G&&G.clock?`<span class="clk c${col}${G.clock.run===col&&!G.over?' on':''}${clockLeft(col)<20000?' low':''}" id="clk-${col}">${fmtT(clockLeft(col))}</span>`:'';
 return`${avHTML(col)}<div><div class="nm">${esc(nameOf(col))}${elo?` <span>(${esc(elo)})</span>`:''}</div><div class="caps">${caps.map(l=>`<span class="pc ${opp}">${GL[l]}︎</span>`).join('')}${adv>0?`<em>+${adv}</em>`:''}</div></div><span class="plr">${th}${ck}</span>`}
function renderGame(){const flip=boardFlip(),bot=flip?'b':'w',top=bot==='w'?'b':'w';$('#v-jouer').classList.toggle('setup',!G);
 if(!G){$('#plTop').classList.remove('face');const s=E.parse(E.START);gb.draw({s,flip});$('#plTop').innerHTML=plHTML(top,s);$('#plBot').innerHTML=plHTML(bot,s);drawEval(null);$('#ctlLive').hidden=true;$('#ctlRev').hidden=true;$('#setup').hidden=false;$('#game').hidden=true;return}
 $('#setup').hidden=true;$('#game').hidden=false;
 const rev=G.over,k=rev?G.view:G.hist.length,h=k>0?G.hist[k-1]:null;
 const s=rev?(k===0?E.parse(G.startFen||E.START):E.parse(h.fen)):G.s;
 const A=aidsOn(),arrows=[];let badge=null,hl=-1,thr=[];
 if(rev&&h&&BAD.includes(h.cls)&&h.bm&&(h.by==='p'||P.set.oppc!==false))arrows.push([h.bm.f,h.bm.t,'#81b64c']);
 if(h&&h.ar&&(rev||A))h.ar.forEach(x=>{if(x[0]>=0)arrows.push(x)});
 if(h&&h.cls&&(rev||(A&&h.by==='p')))badge={sq:h.m.t,col:CL[h.cls][1],txt:CL[h.cls][2]};
 if(!rev&&G.hint){if(G.hint.lvl===1)hl=G.hint.m.f;else arrows.push([G.hint.m.f,G.hint.m.t,'#81b64c'])}
 if(!rev&&A&&P.set.thr&&!G.busy&&(G.duo||G.s.t===G.pc))thr=hangingOf(s,s.t).filter(x=>x.v>=100).map(x=>x.i);
 gb.draw({s,flip,rot:G.duo?top:null,sel:rev?-1:gpick.sel,hl,targets:rev||!P.set.dots?[]:gpick.targets(s),last:h?[h.m.f,h.m.t]:null,check:chk(s),arrows,badge,thr});
 $('#plTop').innerHTML=plHTML(top,s);$('#plBot').innerHTML=plHTML(bot,s);$('#plTop').classList.toggle('face',!!G.duo);
 if(rev){const ev=h?hW(h):0;if(ev!=null)drawEval(ev)}else drawEval(G.ev);$('.evv').style.visibility=rev||A?'':'hidden';$('.hist').hidden=!rev&&!A;
 $('#ctlLive').hidden=rev;$('#ctlRev').hidden=!rev;
 $('#gundo').disabled=G.busy||!G.hist.some(x=>x.by==='p');$('#ghint').disabled=G.busy||(!G.duo&&G.s.t!==G.pc);$('#ghint').hidden=!A;
 $('#gres').lastChild.textContent=G.duo?'Abandon':'Abandonner';
 $('#sptitle').textContent=G.duo?(rev?'Analyse de la partie à deux':'Partie à deux'):`${rev?'Analyse':G.practice?'Entraînement':'Partie'} contre ${oppB(G).n}${G.imp?' ('+G.imp.src+')':''}`;
 const sf=E.parse(G.startFen||E.START),pad=sf.t==='b'?[null]:[],plies=pad.concat(G.hist.map((x,j)=>({x,j})));let sh='';
 for(let i=0;i<plies.length;i+=2){sh+=`<div class="mr"><span class="n">${sf.f+i/2}.</span>`+[plies[i],plies[i+1]].map(o=>{if(!o)return'<span></span>';const{x,j}=o;return`<button data-k="${j+1}" class="${(rev?k===j+1:j===G.hist.length-1)?'on':''}">${x.cls&&(rev||(A&&x.by==='p'))?ICO(x.cls):''}${esc(fr(x.san))}</button>`}).join('')+'</div>'}
 const ml=$('#sheet');ml.innerHTML=sh||'<p class="mut" style="padding:10px 16px;margin:0">La partie commence. À toi de jouer !</p>';
 const on=ml.querySelector('.on');if(on){const t=on.offsetTop,b=t+on.offsetHeight;if(b>ml.scrollTop+ml.clientHeight)ml.scrollTop=b-ml.clientHeight+6;else if(t<ml.scrollTop)ml.scrollTop=t-6}
 if(rev&&$('#graph'))$('#graph').innerHTML=graphSVG(G);
 bubble()}
(()=>{let sx=0,sy=0;const w=$('#gboard');w.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY},{passive:true});
 w.addEventListener('touchend',e=>{if(!G||!G.over)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){G.view=Math.max(0,Math.min(G.hist.length,G.view+(dx<0?1:-1)));renderGame()}},{passive:true})})();
$('#sheet').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&G&&G.over){G.view=+b.dataset.k;renderGame()}});
$('#ctlRev').addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(!b||!G)return;const n=+b.dataset.nav,L=G.hist.length;G.view=n===0?0:n===9?L:Math.max(0,Math.min(L,G.view+n));
 const h=G.hist[G.view-1];if(h&&n)sndFor({x:h.san.includes('x')},E.parse(h.fen));renderGame()});
document.addEventListener('keydown',e=>{if(!G||!G.over||$('#v-jouer').hidden||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowLeft'){G.view=Math.max(0,G.view-1);renderGame()}if(e.key==='ArrowRight'){G.view=Math.min(G.hist.length,G.view+1);renderGame()}});
$('#ghint').onclick=async()=>{if(!G||G.over||G.busy||(!G.duo&&G.s.t!==G.pc))return;const g=G;const a=await g.ana;if(G!==g||!a||!a.length)return;
 const lvl=g.hint&&same(g.hint.m,a[0].m)?2:1;g.hint={m:a[0].m,lvl};g.helps++;
 feed('coach','Indice',[lvl===1?'La pièce en surbrillance a un très bon coup à jouer. Appuie encore sur « Indice » pour voir lequel.':`Le meilleur coup est ${fr(a[0].san)}.`],'#5fb8c4');gpick.reset();renderGame()};
$('#gundo').onclick=()=>{if(!G||G.over||G.busy)return;let i=G.hist.length;
 if(G.duo){if(!i)return;i--}else{while(i>0&&G.hist[i-1].by!=='p')i--;if(!i)return;i--}
 const h=G.hist[i];G.hist.length=i;G.s=E.parse(h.fenB);G.helps++;G.prevEval=null;
 G.reps={};[G.startFen,...G.hist.map(x=>x.fen)].forEach(f=>{const k=keyOf(f);G.reps[k]=(G.reps[k]||0)+1});
 feed('sys','Coup repris',['On revient en arrière. Prends le temps de vérifier les menaces cette fois !']);gpick.reset();saveLive();startTurn();renderGame()};
$('#gflip').onclick=()=>{if(G){G.flip=!G.flip;renderGame()}};
$('#gres').onclick=async()=>{if(!G||G.over)return;const g=G,side=g.s.t;
 if(await confirmBox(g.duo?`Les ${sideName(side)} abandonnent ?`:'Abandonner la partie ? Tu auras quand même ton bilan.')&&G===g&&!g.over)finishGame(g.duo?(side==='w'?'b':'w'):'loss','resign')};
function showSetup(){renderSetup()}

