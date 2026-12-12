// École d'échecs : fonctionne hors ligne
const V='ecole-echecs-v22';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png',
 'css/style.css','js/moteur.js','js/moteur-worker.js','js/data/exercices.js','js/data/ouvertures.js','js/data/lecons.js','js/data/strategies.js',
 'js/base.js','js/stockfish.js','js/sf/stockfish.js','js/sf/stockfish.wasm','js/lecons.js','js/jeu.js','js/import.js','js/entrainement.js','js/data/geo-monde.js','js/geo.js','js/exos.js','js/accueil.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin===location.origin){ // fichiers de l'appli : réseau d'abord (mises à jour), cache si hors ligne
  e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ // polices : cache d'abord
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})))}
});
