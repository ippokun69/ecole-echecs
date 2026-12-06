// École d’échecs — Stockfish 10 (WebAssembly, licence GPL v3, voir js/sf/) pour analyser les coups.
// engAna() renvoie le même format que le moteur maison : [{m,san,score}] trié du meilleur au moins bon,
// avec au moins les meilleurs coups et le coup joué. Sans Stockfish (réglage coupé ou appareil trop ancien), on retombe sur le moteur maison.
const SF={w:null,ready:null,cur:null,q:Promise.resolve(),dead:false};
function uciMove(s,u){if(!u||u.length<4)return null;const f=E.sqIdx(u.slice(0,2)),t=E.sqIdx(u.slice(2,4)),pr=(u[4]||'').toLowerCase();
 return E.legal(s).find(x=>x.f===f&&x.t===t&&(x.pr||'').toLowerCase()===pr)}
const sfOn=()=>P.set.sf!==false&&!SF.dead&&typeof WebAssembly==='object';
function sfStart(){if(SF.ready)return SF.ready;
 SF.ready=new Promise(res=>{let done=false;const fin=ok=>{if(done)return;done=true;if(!ok){SF.dead=true;try{SF.w&&SF.w.terminate()}catch(e){}SF.w=null}res(ok)};
  try{SF.w=new Worker('js/sf/stockfish.js')}catch(e){fin(false);return}
  SF.w.onerror=()=>{fin(false);if(SF.cur){const c=SF.cur;SF.cur=null;c.res(null)}};
  SF.w.onmessage=e=>{const l=String(e.data);if(l==='readyok')fin(true);else sfLine(l)};
  SF.w.postMessage('uci');SF.w.postMessage('setoption name Hash value 16');SF.w.postMessage('isready');setTimeout(()=>fin(false),12000)});
 return SF.ready}
function sfLine(l){const c=SF.cur;if(!c)return;
 if(l.startsWith('info ')&&l.includes(' pv ')&&l.includes(' score ')){const k=+(l.match(/ multipv (\d+)/)||[0,1])[1],d=+(l.match(/ depth (\d+)/)||[0,0])[1],
   sc=l.match(/ score (cp|mate) (-?\d+)/),u=l.match(/ pv (\S+)/)[1];if(!sc)return;let v=+sc[2];
   if(sc[1]==='mate')v=v>0?MATE-(2*v-1):-(MATE+2*v);if(/ (lower|upper)bound/.test(l)&&c.lines[k]&&c.lines[k].d>=d)return;c.lines[k]={d,u,v}}
 else if(l.startsWith('bestmove')){SF.cur=null;clearTimeout(c.to);c.res({lines:c.lines.filter(Boolean),best:l.split(' ')[1]})}}
function sfGo(fen,mpv,ms){return SF.q=SF.q.then(()=>new Promise(res=>{if(!SF.w){res(null);return}
 SF.cur={lines:[],res};SF.cur.to=setTimeout(()=>{SF.w&&SF.w.postMessage('stop');setTimeout(()=>{if(SF.cur&&SF.cur.res===res){SF.cur=null;SF.dead=true;try{SF.w.terminate()}catch(e){}SF.w=null;res(null)}},3000)},ms+4000);
 SF.w.postMessage('setoption name MultiPV value '+mpv);SF.w.postMessage('position fen '+fen);SF.w.postMessage(`go depth 22 movetime ${ms}`)}))}
async function sfScoreAfter(s,m){const f=E.fen(E.make(s,m)),st=E.status(f);if(st==='mate')return MATE-1;if(st)return 0;
 const r=await sfGo(f,1,250);return r&&r.lines.length?-r.lines[0].v:null}
const ENG={live:[3,700,3],player:[2,450,4],opp:[2,200,2]};
async function engAna(fen,mode,played){const s=E.parse(fen),ms=E.legal(s),[mpv,tm,dep]=ENG[mode]||ENG.player;if(!ms.length)return[];
 if(sfOn()&&await sfStart()){const r=await sfGo(fen,mpv,tm);
  if(r&&r.lines.length){const a=[];for(const L of r.lines){const m=uciMove(s,L.u);if(m&&!a.some(x=>same(x.m,m)))a.push({m,san:E.san(s,m,ms),score:L.v})}
   if(a.length){if(played&&!a.some(x=>same(x.m,played))){const pm=ms.find(x=>same(x,played));if(pm){const v=await sfScoreAfter(s,pm);if(v!=null)a.push({m:pm,san:E.san(s,pm,ms),score:Math.min(v,a[0].score)})}}
    a.sort((x,y)=>y.score-x.score);a.sf=true;return a}}}
 const r=await call('analyze',fen,dep);return r&&r.length?r:(runSync('analyze',[fen,1])||[])}
// coup joué absent de la liste (analyse en direct faite avant le coup) : on l’évalue à part
async function engPlayed(a,fen,m){const e=a.find(x=>same(x.m,m));if(e||!a.sf)return e||a[a.length-1];
 const s=E.parse(fen),ms=E.legal(s),pm=ms.find(x=>same(x,m)),v=await sfScoreAfter(s,pm);return{m:pm,san:E.san(s,pm,ms),score:v==null?a[a.length-1].score:Math.min(v,a[0].score)}}
