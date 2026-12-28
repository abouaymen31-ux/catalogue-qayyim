/* Stock en direct (Firebase Firestore, projet depot-qayyim).
   Le dépôt GitHub garde la fiche et une quantité de départ (qte, avec d0 si besoin). Firestore garde,
   par éditeur (stock/<slug>), ce qu'Abou a changé depuis :
     q = {n: écart}      quantité affichée = qte + écart − d0
     x = {n: true}       fiche supprimée       (stock/_maisons : x = {slug: true}, maison supprimée)
     c = {n: "A"|"J"}    fiche déplacée d'onglet
   Un écart, et non un total : une quantité ajoutée par Claude dans qte s'additionne à la saisie d'Abou, rien ne s'écrase.
   Cette configuration est publique par nature : ce sont les règles Firestore qui protègent les écritures.
   Aucun compte : tout le monde regarde ; un appareil peut modifier s'il a ouvert une fois le lien d'Abou (#modifier=CLÉ). */
window.Live=(()=>{
const CONFIG={apiKey:"AIzaSyCn0qXt1LSaCSpbg94SfxFT56faZDUua7E",authDomain:"depot-qayyim.firebaseapp.com",projectId:"depot-qayyim",appId:"1:923148793867:web:cf0fba8b326235e9f5ef0e"};
const SDK="firebase.js?v=13.5.1-2",MAISONS="_maisons";
const RACINE=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,"");
const debut=Date.now();
let S={},base=null,auth=null,qui=null,panne="",cache=true,attente=false,recu=false;
const suivis=new Set();
/* le lien d'Abou : la clé est gardée sur l'appareil et retirée de l'adresse, pour qu'un partage de la page ne la donne à personne */
const memo=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}return null};
let cle=memo("modif");
function lireLien(){const m=/[#&]modifier=([\w-]{20,})/.exec(location.hash);if(!m)return false;cle=m[1];memo("modif",cle);memo("modif-ok",null);history.replaceState(null,"",location.pathname+location.search);return true}
lireLien();
const page=document.documentElement;page.classList.toggle("lecture",!cle);
addEventListener("hashchange",()=>{if(lireLien())location.reload()});
const lire=u=>fetch(RACINE+u+"?t="+Date.now(),{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error(u+" "+r.status);return r.json()});

/* ---------- lecture ---------- */
const doc=s=>S[s]||{};
const ecart=(s,n)=>(doc(s).q||{})[n];
/* quantité avant blocage à zéro ; null = « à confirmer », tant que personne n'a rien saisi */
const brute=(s,b)=>{const d=ecart(s,b.n);return d==null&&!b.d0?b.qte:(b.qte||0)+(d||0)-(b.d0||0)};
const qte=(s,b)=>{const v=brute(s,b);return v==null?v:Math.max(0,v)};
const supprime=(s,n)=>!!(doc(s).x||{})[n];
const onglet=(s,n)=>(doc(s).c||{})[n];
const maisons=()=>Object.keys(doc(MAISONS).x||{});
/* catalogue.json : [slug, n, titre, qte, jeunesse, couverture, unité, note, d0] */
const appliquer=c=>({...c,l:c.l.filter(l=>!supprime(l[0],l[1])).map(l=>{const r=l.slice(),o=onglet(l[0],l[1]);r[3]=qte(l[0],{n:l[1],qte:l[3],d0:l[8]});if(o)r[4]=o==="J"?1:0;return r})});

/* ---------- pages : redessiner à chaque changement ---------- */
let minuteur;
const prevenir=()=>{clearTimeout(minuteur);minuteur=setTimeout(()=>suivis.forEach(f=>f()),30)};
/* charge un fichier du dépôt, le relit quand Claude publie, et rappelle fn à chaque changement */
function fichier(u,fn,secours){let d=null;
 const maj=()=>{if(d)fn(d)};
 const charger=()=>lire(u).catch(e=>{if(d||!secours)throw e;return secours()}).then(x=>{d=x;maj()}).catch(e=>console.error(e));
 suivis.add(maj);relire.add(charger);return charger()}
const relire=new Set();
const catalogue=fn=>fichier("catalogue.json",c=>fn(appliquer(c)));
let version=null;
const verifier=retour=>{if(document.hidden)return;fetch(RACINE+"version.txt?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():null).then(v=>{if(v==null)return;v=v.trim();const neuf=version!=null&&v!==version;version=v;if(neuf)retour&&!attente?location.reload():relire.forEach(f=>f())}).catch(()=>{})};
setInterval(()=>verifier(false),60000);document.addEventListener("visibilitychange",()=>verifier(true));verifier(false);

/* ---------- écriture ---------- */
const echec=e=>{console.error(e);if(e&&e.code==="permission-denied"){memo("modif-ok",null);alert("Cet appareil n'a plus le droit de modifier le stock : rien n'a été enregistré. Rouvre ton lien personnel.")}else alert("La dernière modification n'a pas été enregistrée. Vérifie la connexion puis recommence.")};
const envoyer=(s,data)=>{const l=FB.writeBatch(base);l.set(FB.doc(base,"stock",s),data,{merge:true});return l.commit()};
const ecrire=(s,data)=>{envoyer(s,data).catch(echec)};
/* vrai si cet appareil peut écrire */
function autorise(){if(qui)return true;alert("Le stock en direct n'est pas encore prêt : réessaie dans un instant, avec du réseau. Rien n'a été enregistré.");return false}
/* − et + : chaque appui s'additionne, même si deux appareils tapent en même temps ou hors réseau */
function ajouter(s,b,pas){if(!autorise())return false;const v=brute(s,b)||0;
 if(pas<0&&v<=0)return true;
 ecrire(s,{q:{[b.n]:v<0?ecartPour(b,pas):FB.increment(pas)}});return true}
const ecartPour=(b,total)=>total-(b.qte||0)+(b.d0||0);
/* total tapé au clavier */
function fixer(s,b,total){if(!autorise())return false;ecrire(s,{q:{[b.n]:ecartPour(b,Math.max(0,Math.floor(+total)||0))}});return true}
const marquer=(champ,s,cles,val)=>{if(!autorise())return false;if(cles.length)ecrire(s,{[champ]:Object.fromEntries(cles.map(k=>[k,val==null?FB.deleteField():val]))});return true};
const supprimer=(s,n)=>marquer("x",s,[n],true),restaurer=(s,ns)=>marquer("x",s,ns,null);
const deplacer=(s,n,o)=>marquer("c",s,[n],o),replacer=(s,ns)=>marquer("c",s,ns,null);

/* ---------- anciennes saisies, gardées sur l'appareil avant le direct ---------- */
const LOCAL=/^(qte-|del-|cat-(?!last-)|ed-del$)/;
function anciennes(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!LOCAL.test(k))continue;let v;try{v=JSON.parse(localStorage.getItem(k))}catch(e){}if(v&&typeof v==="object"&&Object.keys(v).length)o[k]=v}}catch(e){}return o}

/* Reprise automatique, dès que l'appareil est connecté. Une saisie déjà reportée par Claude (quantites-reportees.json)
   ou égale au stock est seulement rangée. Si la fiche a déjà été changée en direct, c'est le direct, plus récent, qui reste.
   Rien n'est effacé avant l'accord du serveur, et tout reste dans « reprise-<date> », affiché par mes-quantites.html. */
let reprise=false,repris=0;
/* supprimés autrefois sur un appareil, mais Abou a demandé de les garder (27/12/2026) */
const GARDER=(s,n)=>s==="maarefah"||(s==="sana"&&+n===132),GARDER_MAISONS=["bayane","maarefah"];
async function reprendre(){
 if(reprise||!qui||!recu||cache||panne||!Object.keys(anciennes()).length)return;
 reprise=true;
 try{
  const [C,F]=await Promise.all([lire("catalogue.json"),lire("quantites-reportees.json")]);
  const O=anciennes(),fiche={},maison=new Set(C.e.map(e=>e.s)),envoi={},lignes=[];
  C.l.forEach(l=>fiche[l[0]+"|"+l[1]]=l);
  const met=(s,k,n,v)=>{const d=envoi[s]=envoi[s]||{};(d[k]=d[k]||{})[n]=v};
  for(const k in O){const v=O[k],s=k.slice(4);
   if(k==="ed-del"){[].concat(v).forEach(m=>{if(maison.has(m)&&!GARDER_MAISONS.includes(m))met(MAISONS,"x",m,true)});continue}
   if(k.startsWith("del-")){[].concat(v).forEach(n=>{if(fiche[s+"|"+n]&&!GARDER(s,n))met(s,"x",n,true)});continue}
   for(const n in v){const l=fiche[s+"|"+n];if(!l)continue;
    if(k.startsWith("cat-")){if(!onglet(s,n))met(s,"c",n,v[n]==="J"?"J":"A");continue}
    if(typeof v[n]!=="number"||(F[s]&&[].concat(F[s][n]).includes(v[n])))continue;
    const b={n:l[1],qte:l[3],d0:l[8]},avant=qte(s,b);if(avant===v[n])continue;
    const garde=ecart(s,n)!=null;if(!garde)met(s,"q",n,ecartPour(b,v[n]));
    lignes.push({s,n:l[1],t:l[2],tape:v[n],avant,garde})}}
  await Promise.all(Object.keys(envoi).map(s=>envoyer(s,envoi[s])));
  localStorage.setItem("reprise-"+Date.now(),JSON.stringify({lignes,copie:O}));
  /* une saisie faite entre-temps dans un vieil onglet reste en place pour la prochaine fois */
  Object.keys(O).forEach(k=>{if(localStorage.getItem(k)===JSON.stringify(O[k]))localStorage.removeItem(k)});
  repris=lignes.length;
 }catch(e){console.error(e);if(e&&e.code==="permission-denied")echec(e);return}  /* on réessaiera à la prochaine ouverture */
 reprise=false;etat()}

/* ---------- barre d'état ---------- */
const el=(t,p,...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const barre=el("div",{id:"live",className:"noprint"});
const css=el("style",{textContent:"#live{max-width:1100px;margin:10px auto 0;padding:0 16px;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;font-size:14px;color:var(--ink)}#live span{flex:1 1 220px}#live a{color:inherit;font-weight:700;flex-basis:100%}.lecture .ctl,.lecture .rm,.lecture #dl,.lecture #pl{display:none!important}@media print{#live{display:none}}"});
function etat(){
 const visite=new URLSearchParams(location.search).get("v")==="1";
 const t=panne||(!recu?"Connexion au stock en direct…":cache&&navigator.onLine&&Date.now()-debut<5000?"Connexion au stock en direct…":cache?"🟠 Hors connexion"+(qui?" : tes saisies partiront dès le retour du réseau":" : derniers chiffres connus"):attente?"🟡 Envoi en cours…":"🟢 Stock en direct");
 const k=[el("span",{textContent:t})];k[0].setAttribute("role","status");
 if(!visite&&base&&!panne){
  if(repris&&!/mes-quantites/.test(location.pathname))k.push(el("a",{href:RACINE+"mes-quantites.html",textContent:"✅ "+repris+(repris>1?" anciens chiffres repris":" ancien chiffre repris")+" de cet appareil : voir"}));
 }
 barre.replaceChildren(...k);reprendre()}
/* Identité anonyme et invisible, gardée par le navigateur ; la clé du lien lui donne le droit d'écrire. */
async function ouvrir(u){
 if(u&&!u.isAnonymous)return u;                       /* appareil connecté avec Google le 28/12 : il continue tel quel */
 if(!cle)return null;
 if(!u)u=(await FB.signInAnonymously(auth)).user;
 if(memo("modif-ok")!==u.uid){const l=FB.writeBatch(base);l.set(FB.doc(base,"acces",u.uid),{cle});await l.commit();memo("modif-ok",u.uid)}
 return u}
let essai;
function entrer(){clearTimeout(essai);
 ouvrir(auth.currentUser).then(u=>{qui=u;page.classList.toggle("lecture",!u);if(u&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});etat()},
 e=>{console.error(e);
  if(e.code==="permission-denied"){memo("modif",null);cle=null;page.classList.add("lecture");alert("Ce lien ne permet plus de modifier le stock. Demande le nouveau à Claude.");etat()}
  else essai=setTimeout(entrer,5000)})}

/* ---------- démarrage ---------- */
function poser(){document.head.append(css);const h=document.querySelector("header");h?h.after(barre):document.body.prepend(barre);etat()}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",poser):poser();
const script=el("script",{src:RACINE+SDK});
script.onerror=()=>{panne="🔴 Stock en direct non chargé : recharge la page. Les chiffres affichés peuvent être anciens.";etat()};
script.onload=()=>{try{
 const app=FB.initializeApp(CONFIG);
 base=FB.initializeFirestore(app,{localCache:FB.persistentLocalCache({tabManager:FB.persistentMultipleTabManager()})});
 auth=FB.getAuth(app);
 let vu=false;FB.onAuthStateChanged(auth,()=>{if(!vu){vu=true;entrer()}});addEventListener("online",()=>{if(vu&&!qui)entrer()});
 FB.onSnapshot(FB.collection(base,"stock"),{includeMetadataChanges:true},snap=>{
  const change=snap.docChanges();if(change.length||!recu){S={};snap.forEach(d=>S[d.id]=d.data());prevenir()}
  recu=true;cache=snap.metadata.fromCache;attente=snap.metadata.hasPendingWrites;etat()},
  e=>{console.error(e);panne="🔴 Stock en direct inaccessible. Les chiffres affichés peuvent être anciens.";etat()});
 }catch(e){console.error(e);script.onerror()}};
document.head.append(script);setTimeout(()=>etat(),5100);
return {lire,fichier,catalogue,suivre:f=>{suivis.add(f);f()},qte,ecart,ecartPour,supprime,onglet,maisons,MAISONS,ajouter,fixer,supprimer,restaurer,deplacer,replacer,autorise,envoyer,
 supprimerMaison:s=>marquer("x",MAISONS,[s],true),restaurerMaisons:l=>marquer("x",MAISONS,l,null),
 get pret(){return recu},get enLigne(){return recu&&!cache}}})();
