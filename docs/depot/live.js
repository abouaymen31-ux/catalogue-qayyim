/* Stock en direct (Firebase Firestore, projet depot-qayyim).
   Le dépôt GitHub garde la fiche et une quantité de départ (qte, avec d0 si besoin). Firestore garde,
   par éditeur (stock/<slug>), ce qu'Abou a changé depuis :
     q = {n: écart}      quantité affichée = qte + écart − d0
     x = {n: true}       fiche supprimée       (stock/_maisons : x = {slug: true}, maison supprimée)
     c = {n: "A"|"J"}    fiche déplacée d'onglet
   Un écart, et non un total : une quantité ajoutée par Claude dans qte s'additionne à la saisie d'Abou, rien ne s'écrase.
   Cette configuration est publique par nature : ce sont les règles Firestore qui protègent les écritures. */
window.Live=(()=>{
const CONFIG={apiKey:"AIzaSyCn0qXt1LSaCSpbg94SfxFT56faZDUua7E",authDomain:"depot-qayyim.firebaseapp.com",projectId:"depot-qayyim",appId:"1:923148793867:web:cf0fba8b326235e9f5ef0e"};
const SDK="firebase.js?v=13.5.1",MAISONS="_maisons";
const RACINE=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,"");
const debut=Date.now();
let S={},base=null,auth=null,qui,panne="",cache=true,attente=false,recu=false;
const suivis=new Set();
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
const verifier=()=>{if(document.hidden)return;fetch(RACINE+"version.txt?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():null).then(v=>{if(v==null)return;v=v.trim();if(version!=null&&v!==version)relire.forEach(f=>f());version=v}).catch(()=>{})};
setInterval(verifier,60000);document.addEventListener("visibilitychange",verifier);verifier();

/* ---------- écriture ---------- */
const echec=e=>{console.error(e);alert(e&&e.code==="permission-denied"?"Ce compte Google n'a pas le droit de modifier le stock. Rien n'a été enregistré. Touche « Changer de compte » en haut de la page.":"La dernière modification n'a pas été enregistrée. Vérifie la connexion puis recommence.")};
const envoyer=(s,data)=>{const l=FB.writeBatch(base);l.set(FB.doc(base,"stock",s),data,{merge:true});return l.commit()};
const ecrire=(s,data)=>{envoyer(s,data).catch(echec)};
let pretOk;const authPrete=new Promise(ok=>pretOk=ok);
/* vrai si on peut écrire ; sinon propose la connexion et rend faux */
function autorise(){
 if(qui)return true;
 if(!base||panne)alert("Le stock en direct n'est pas chargé : recharge la page avec du réseau. Rien n'a été enregistré.");
 else if(qui===undefined)alert("Connexion en cours, réessaie dans une seconde. Rien n'a été enregistré.");
 else if(confirm("Pour modifier le stock, connecte-toi une fois avec ton compte Google sur cet appareil. Se connecter ?"))connecter();
 return false}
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

/* ---------- barre d'état ---------- */
const el=(t,p,...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const barre=el("div",{id:"live",className:"noprint"});
const css=el("style",{textContent:"#live{max-width:1100px;margin:10px auto 0;padding:0 16px;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;font-size:14px;color:var(--ink)}#live span{flex:1 1 220px}#live button{font:inherit;font-weight:600;min-height:40px;padding:4px 16px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:inherit;cursor:pointer}#live button.p{background:#356456;border-color:#356456;color:#fff}#live a{color:inherit;font-weight:700;flex-basis:100%}@media print{#live{display:none}}"});
function etat(){
 const lecture=new URLSearchParams(location.search).get("v")==="1";
 const t=panne||(!recu?"Connexion au stock en direct…":cache&&navigator.onLine&&Date.now()-debut<5000?"Connexion au stock en direct…":cache?"🟠 Hors connexion"+(qui?" : tes saisies partiront dès le retour du réseau":" : derniers chiffres connus"):attente?"🟡 Envoi en cours…":"🟢 Stock en direct");
 const k=[el("span",{textContent:t})];k[0].setAttribute("role","status");
 if(!lecture&&base&&!panne){
  if(qui===null)k.push(el("button",{type:"button",className:"p",textContent:"Se connecter pour modifier",onclick:connecter}));
  else if(qui)k.push(el("button",{type:"button",textContent:"Changer de compte",onclick:()=>{if(attente&&!confirm("Des saisies ne sont pas encore parties. Changer de compte quand même ?"))return;FB.signOut(auth).then(connecter,echec)}}));
  if(!/mes-quantites/.test(location.pathname)&&Object.keys(anciennes()).length)k.push(el("a",{href:RACINE+"mes-quantites.html",textContent:"⚠️ Des saisies d'avant sont encore seulement sur cet appareil : les vérifier"}));
 }
 barre.replaceChildren(...k)}
function connecter(){
 const f=new FB.GoogleAuthProvider();f.setCustomParameters({prompt:"select_account"});
 return FB.signInWithPopup(auth,f).catch(e=>{console.error(e);
  if(e.code==="auth/popup-closed-by-user"||e.code==="auth/cancelled-popup-request")return;
  alert(e.code==="auth/popup-blocked"?"Le navigateur a bloqué la fenêtre Google. Touche encore « Se connecter pour modifier ».":e.code==="auth/network-request-failed"?"Pas de réseau : la connexion Google a besoin d'internet la première fois.":"La connexion Google n'a pas marché ici. Ouvre l'appli dans Chrome, puis réessaie.")})}

/* ---------- démarrage ---------- */
function poser(){document.head.append(css);const h=document.querySelector("header");h?h.after(barre):document.body.prepend(barre);etat()}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",poser):poser();
const script=el("script",{src:RACINE+SDK});
script.onerror=()=>{panne="🔴 Stock en direct non chargé : recharge la page. Les chiffres affichés peuvent être anciens.";etat()};
script.onload=()=>{try{
 const app=FB.initializeApp(CONFIG);
 base=FB.initializeFirestore(app,{localCache:FB.persistentLocalCache({tabManager:FB.persistentMultipleTabManager()})});
 auth=FB.getAuth(app);
 FB.onAuthStateChanged(auth,u=>{qui=u||null;pretOk();etat()});
 FB.onSnapshot(FB.collection(base,"stock"),{includeMetadataChanges:true},snap=>{
  const change=snap.docChanges();if(change.length||!recu){S={};snap.forEach(d=>S[d.id]=d.data());prevenir()}
  recu=true;cache=snap.metadata.fromCache;attente=snap.metadata.hasPendingWrites;etat()},
  e=>{console.error(e);panne="🔴 Stock en direct inaccessible. Les chiffres affichés peuvent être anciens.";etat()});
 }catch(e){console.error(e);script.onerror()}};
document.head.append(script);setTimeout(()=>etat(),5100);
return {lire,fichier,catalogue,suivre:f=>{suivis.add(f);f()},qte,ecart,ecartPour,supprime,onglet,maisons,MAISONS,ajouter,fixer,supprimer,restaurer,deplacer,replacer,autorise,envoyer,anciennes,authPrete,
 supprimerMaison:s=>marquer("x",MAISONS,[s],true),restaurerMaisons:l=>marquer("x",MAISONS,l,null),
 get pret(){return recu},get enLigne(){return recu&&!cache}}})();
