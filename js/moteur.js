// École d’échecs — moteur d’échecs : règles, évaluation, recherche, bot. Fonctionne aussi dans un Web Worker.
var E=(function(){
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const BD=[[-1,-1],[-1,1],[1,-1],[1,1]],RD=[[-1,0],[1,0],[0,-1],[0,1]];
const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
const MATE=100000;
const isW=p=>p>='A'&&p<='Z';
const colr=p=>p?(isW(p)?'w':'b'):null;
const sqName=i=>'abcdefgh'[i&7]+(8-(i>>3));
const sqIdx=n=>(8-(+n[1]))*8+'abcdefgh'.indexOf(n[0]);
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function parse(f){const a=f.trim().split(/\s+/);const b=new Array(64).fill('');let i=0;for(const ch of a[0]){if(ch==='/')continue;if(ch>='1'&&ch<='8')i+=+ch;else b[i++]=ch}
 return{b,t:a[1]||'w',c:a[2]&&a[2]!=='-'?a[2]:'',ep:a[3]&&a[3]!=='-'?sqIdx(a[3]):-1,h:+a[4]||0,f:+a[5]||1}}
function fen(s){let o='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const p=s.b[r*8+c];if(!p)e++;else{if(e){o+=e;e=0}o+=p}}if(e)o+=e;if(r<7)o+='/'}
 return o+' '+s.t+' '+(s.c||'-')+' '+(s.ep>=0?sqName(s.ep):'-')+' '+s.h+' '+s.f}
function attackersOf(b,sq,by,first){const r=sq>>3,c=sq&7,out=[];const w=by==='w';
 const P=w?'P':'p',N=w?'N':'n',K=w?'K':'k',B=w?'B':'b',R=w?'R':'r',Q=w?'Q':'q';
 const pr=w?r+1:r-1;
 if(pr>=0&&pr<8){if(c>0&&b[pr*8+c-1]===P){out.push(pr*8+c-1);if(first)return out}if(c<7&&b[pr*8+c+1]===P){out.push(pr*8+c+1);if(first)return out}}
 for(const[dr,dc]of KN){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===N){out.push(rr*8+cc);if(first)return out}}
 for(const[dr,dc]of BD){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(p===B||p===Q){out.push(rr*8+cc);if(first)return out}break}rr+=dr;cc+=dc}}
 for(const[dr,dc]of RD){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(p===R||p===Q){out.push(rr*8+cc);if(first)return out}break}rr+=dr;cc+=dc}}
 for(const[dr,dc]of KG){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===K){out.push(rr*8+cc);if(first)return out}}
 return out}
const attacked=(b,sq,by)=>attackersOf(b,sq,by,true).length>0;
function kingAttacked(s,c){const k=s.b.indexOf(c==='w'?'K':'k');if(k<0)return false;return attacked(s.b,k,c==='w'?'b':'w')}
const inCheck=s=>kingAttacked(s,s.t);
function pseudo(s){const b=s.b,t=s.t,ms=[];const w=t==='w';
 const add=(f,to,fl)=>{const p=b[f];const x=b[to];if((p==='P'&&to<8)||(p==='p'&&to>=56)){for(const q of(w?'QRBN':'qrbn'))ms.push({f,t:to,p,x,pr:q,fl})}else ms.push({f,t:to,p,x,pr:'',fl})};
 for(let i=0;i<64;i++){const p=b[i];if(!p||colr(p)!==t)continue;const r=i>>3,c=i&7,lp=p.toLowerCase();
  if(lp==='p'){const d=w?-1:1,st=w?6:1,f1=(r+d)*8+c;
   if(r+d>=0&&r+d<8&&!b[f1]){add(i,f1,'');if(r===st&&!b[(r+2*d)*8+c])add(i,(r+2*d)*8+c,'d')}
   for(const dc of[-1,1]){const cc=c+dc,rr=r+d;if(cc<0||cc>7||rr<0||rr>7)continue;const to=rr*8+cc;
    if(b[to]&&colr(b[to])!==t)add(i,to,'');else if(to===s.ep)ms.push({f:i,t:to,p,x:w?'p':'P',pr:'',fl:'e'})}}
  else if(lp==='n'||lp==='k'){for(const[dr,dc]of(lp==='n'?KN:KG)){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const to=rr*8+cc;if(!b[to]||colr(b[to])!==t)add(i,to,'')}}
  else{const dirs=lp==='b'?BD:lp==='r'?RD:BD.concat(RD);
   for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const to=rr*8+cc;if(b[to]){if(colr(b[to])!==t)add(i,to,'');break}add(i,to,'');rr+=dr;cc+=dc}}}}
 const o=w?'b':'w';
 if(w&&b[60]==='K'){if(s.c.includes('K')&&b[63]==='R'&&!b[61]&&!b[62]&&!attacked(b,60,o)&&!attacked(b,61,o)&&!attacked(b,62,o))ms.push({f:60,t:62,p:'K',x:'',pr:'',fl:'c'});
  if(s.c.includes('Q')&&b[56]==='R'&&!b[59]&&!b[58]&&!b[57]&&!attacked(b,60,o)&&!attacked(b,59,o)&&!attacked(b,58,o))ms.push({f:60,t:58,p:'K',x:'',pr:'',fl:'c'})}
 if(!w&&b[4]==='k'){if(s.c.includes('k')&&b[7]==='r'&&!b[5]&&!b[6]&&!attacked(b,4,o)&&!attacked(b,5,o)&&!attacked(b,6,o))ms.push({f:4,t:6,p:'k',x:'',pr:'',fl:'c'});
  if(s.c.includes('q')&&b[0]==='r'&&!b[3]&&!b[2]&&!b[1]&&!attacked(b,4,o)&&!attacked(b,3,o)&&!attacked(b,2,o))ms.push({f:4,t:2,p:'k',x:'',pr:'',fl:'c'})}
 return ms}
function make(s,m){const b=s.b.slice();b[m.t]=m.pr||m.p;b[m.f]='';const w=s.t==='w';
 if(m.fl==='e')b[m.t+(w?8:-8)]='';
 if(m.fl==='c'){if(m.t===62){b[61]=b[63];b[63]=''}else if(m.t===58){b[59]=b[56];b[56]=''}else if(m.t===6){b[5]=b[7];b[7]=''}else if(m.t===2){b[3]=b[0];b[0]=''}}
 let c=s.c;if(c){if(m.p==='K')c=c.replace('K','').replace('Q','');if(m.p==='k')c=c.replace('k','').replace('q','');
  const rm=sq=>{if(sq===63)c=c.replace('K','');if(sq===56)c=c.replace('Q','');if(sq===7)c=c.replace('k','');if(sq===0)c=c.replace('q','')};rm(m.f);rm(m.t)}
 const pawn=m.p==='P'||m.p==='p';
 return{b,t:w?'b':'w',c,ep:m.fl==='d'?(m.f+m.t)/2:-1,h:(pawn||m.x)?0:s.h+1,f:w?s.f:s.f+1}}
function legal(s){return pseudo(s).filter(m=>!kingAttacked(make(s,m),s.t))}
const FR={K:'R',Q:'D',R:'T',B:'F',N:'C'};
function san(s,m,ms){ms=ms||legal(s);let o;
 if(m.fl==='c')o=m.t>m.f?'O-O':'O-O-O';
 else{const P=m.p.toUpperCase();
  if(P==='P'){o=(m.x?sqName(m.f)[0]+'x':'')+sqName(m.t)+(m.pr?'='+m.pr.toUpperCase():'')}
  else{o=P;const amb=ms.filter(x=>x.p===m.p&&x.t===m.t&&x.f!==m.f);
   if(amb.length){const sf=amb.some(x=>(x.f&7)===(m.f&7)),sr=amb.some(x=>(x.f>>3)===(m.f>>3));o+=!sf?sqName(m.f)[0]:!sr?sqName(m.f)[1]:sqName(m.f)}
   o+=(m.x?'x':'')+sqName(m.t)}}
 const n=make(s,m);if(inCheck(n))o+=legal(n).length?'+':'#';return o}
const fr=x=>x.replace(/[KQRBN]/g,ch=>FR[ch]);
// piece-square tables (white view, a8=0)
const T={
p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
ke:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
function evaluate(s){const b=s.b;let mat=0,ps=0,npm=0,wm=0,bm=0,wk=-1,bk=-1;
 for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const w=isW(p),lp=p.toLowerCase(),idx=w?i:((7-(i>>3))*8+(i&7));
  if(lp==='k'){if(w)wk=i;else bk=i;continue}
  const v=VAL[lp];if(w){mat+=v;wm+=v}else{mat-=v;bm+=v}if(lp!=='p')npm+=v;ps+=(w?1:-1)*T[lp][idx]}
 const eg=npm<=1300;
 const kidx=(i,w)=>w?i:((7-(i>>3))*8+(i&7));
 if(wk>=0)ps+=(eg?T.ke:T.k)[kidx(wk,true)];if(bk>=0)ps-=(eg?T.ke:T.k)[kidx(bk,false)];
 if(eg&&wk>=0&&bk>=0&&Math.abs(wm-bm)>=400){const lw=wm>bm,lk=lw?bk:wk,wkk=lw?wk:bk;
  const lr=lk>>3,lc=lk&7,cd=Math.max(3-lr,lr-4)+Math.max(3-lc,lc-4);const kd=Math.abs((wk>>3)-(bk>>3))+Math.abs((wk&7)-(bk&7));
  const bonus=cd*30+(14-kd)*12;ps+=lw?bonus:-bonus}
 const sc=mat+ps;return s.t==='w'?sc:-sc}
function ordScore(m){return(m.x?VAL[m.x.toLowerCase()]*10-VAL[m.p.toLowerCase()]/10+1000:0)+(m.pr?VAL[m.pr.toLowerCase()]:0)}
function order(ms){return ms.sort((a,b)=>ordScore(b)-ordScore(a))}
let nodes=0;
function qs(s,a,bt,d){nodes++;const st=evaluate(s);if(st>=bt)return bt;if(st>a)a=st;if(d>5)return a;
 const ms=order(pseudo(s).filter(m=>m.x||m.pr==='Q'||m.pr==='q'));
 for(const m of ms){const n=make(s,m);if(kingAttacked(n,s.t))continue;const v=-qs(n,-bt,-a,d+1);if(v>=bt)return bt;if(v>a)a=v}
 return a}
function nega(s,d,a,bt,ply){if(s.h>=100)return 0;if(d<=0){if(kingAttacked(s,s.t)&&!legal(s).length)return -(MATE-ply);return qs(s,a,bt,0)}nodes++;
 const ms=order(pseudo(s));let any=false;
 for(const m of ms){const n=make(s,m);if(kingAttacked(n,s.t))continue;any=true;const v=-nega(n,d-1,-bt,-a,ply+1);if(v>=bt)return bt;if(v>a)a=v}
 if(!any)return kingAttacked(s,s.t)?-(MATE-ply):0;
 return a}
// all legal moves scored (side-to-move view), sorted best first
function analyze(f,depth){const s=parse(f);const ms=order(legal(s));nodes=0;
 const out=ms.map(m=>{const n=make(s,m);let sc;const nm=legal(n);
  if(!nm.length)sc=kingAttacked(n,n.t)?MATE-1:0;else sc=-nega(n,depth-1,-MATE*2,MATE*2,1);
  return{m,san:san(s,m,ms),score:sc}});
 out.sort((a,b)=>b.score-a.score);return out}
function best(f,depth){const s=parse(f);const ms=order(legal(s));let a=-MATE*2,bm=null;
 for(const m of ms){const n=make(s,m);const v=-nega(n,depth-1,-MATE*2,-a,1);if(v>a||!bm){a=v;bm=m}}
 return bm?{m:bm,san:san(s,bm,ms),score:a}:null}
const LV=[null,{d:1,n:260,r:.35},{d:1,n:120,r:.12},{d:2,n:60,r:.04},{d:3,n:25,r:0},{d:3,n:0,r:0},{d:4,n:0,r:0},
 {d:1,n:320,r:.6},{d:1,n:150,r:.15,st:'dame'},{d:2,n:90,r:.06,st:'att'},{d:2,n:35,r:.02,st:'pion'},{d:3,n:12,r:0,st:'roi'},{d:4,n:0,r:0,mix:.25}];
function styleBias(L,e){const p=e.m.p.toLowerCase();let b=0;
 if(L.st==='att'){if(/[+#]/.test(e.san))b+=60;if(e.m.x)b+=35}
 if(L.st==='dame'&&p==='q')b+=70;
 if(L.st==='pion'&&p==='p')b+=45;
 if(L.st==='roi'&&e.m.fl==='c')b+=80;
 return b}
function botMove(f,level){const L=LV[level]||LV[3];const s=parse(f);const ms=legal(s);if(!ms.length)return null;
 if(L.n===0&&!(L.mix&&Math.random()<L.mix)){const r=best(f,L.d);return r}
 if(L.n===0){const an=analyze(f,2);let bE=null,bv=-Infinity;for(const e of an){const v=Math.max(-3000,Math.min(3000,e.score))+Math.random()*40;if(v>bv){bv=v;bE=e}}return bE}
 if(Math.random()<L.r){const m=ms[Math.floor(Math.random()*ms.length)];const n=make(s,m);return{m,san:san(s,m,ms),score:-evaluate(n)}}
 const an=analyze(f,L.d);let bestE=null,bv=-Infinity;
 for(const e of an){const v=Math.max(-3000,Math.min(3000,e.score))+Math.random()*L.n+styleBias(L,e);if(v>bv){bv=v;bestE=e}}
 return bestE}
function status(f){const s=parse(f);const ms=legal(s);
 if(!ms.length)return inCheck(s)?'mate':'stalemate';
 if(s.h>=100)return 'fifty';
 const pc=s.b.filter(p=>p&&p.toLowerCase()!=='k');
 if(!pc.length||(pc.length===1&&'nbNB'.includes(pc[0])))return 'material';
 return ''}
return{START,parse,fen,legal,make,san,fr,inCheck,kingAttacked,attackersOf,analyze,best,botMove,status,evaluate,sqName,sqIdx,VAL,MATE,colr,nodes:()=>nodes};
})();
if(typeof module!=='undefined')module.exports=E;

