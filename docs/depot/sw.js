// Réseau d'abord ; sans réseau, la dernière copie connue, pour que l'appli s'ouvre au dépôt sans connexion.
const COPIE="depot-v3";
const BASE=["./","colomiers.html","magasin.html","magasin.json","bagatelle.html","categorie.html","editeur.html","stock.html","commander.html","ventes.html","mes-quantites.html","app.css","stats.js","nav.js","live.js","firebase.js?v=13.5.1-2","catalogue.json","editeurs.json","historique.json","logo.png","icone-192.png","manifest.webmanifest"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(COPIE).then(c=>Promise.allSettled(BASE.map(u=>c.add(new Request(u,{cache:"no-cache"}))))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("depot-")&&x!==COPIE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||/\/covers\/|version\.txt$/.test(u.pathname))return;
 const cle=u.origin+u.pathname+(u.pathname.endsWith("/firebase.js")?u.search:"");
 // firebase.js porte sa version dans l'adresse : la copie suffit, inutile de le retélécharger à chaque page.
 if(u.pathname.endsWith("/firebase.js")){e.respondWith(caches.match(cle).then(c=>c||fetch(r).then(x=>garder(cle,x))));return}
 e.respondWith(fetch(r).then(x=>garder(cle,x)).catch(()=>caches.match(cle).then(c=>c||Response.error())))});
const garder=(cle,x)=>{if(x.ok&&!x.redirected){const y=x.clone();caches.open(COPIE).then(c=>c.put(cle,y))}return x};
