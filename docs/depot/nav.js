(()=>{const base=document.currentScript.src.replace(/[^/]*$/,"");
const path=location.pathname.replace(/\/index\.html$/,"/");
const T=[["","🏠","Accueil",p=>/\/depot\/$/.test(p)||/categorie|editeur|al-hadith|colomiers|bagatelle/.test(p)],["stock.html","📚","En stock",p=>/stock\.html/.test(p)],["commander.html","🛒","À commander",p=>/commander/.test(p)],["ventes.html","📈","Ventes",p=>/ventes/.test(p)]];
const st=document.createElement("style");st.textContent=`
body{padding-bottom:92px}
header{background:linear-gradient(180deg,rgba(176,141,87,.18),transparent)}
.back{display:inline-flex!important;align-items:center;gap:6px;min-height:48px;padding:0 20px;margin-bottom:12px!important;border-radius:999px;background:var(--card);border:1px solid var(--line);box-shadow:0 2px 6px rgba(0,0,0,.08);font-size:16px!important;color:var(--ink)!important}
.stat{color:var(--ink)!important;border-radius:16px!important;box-shadow:0 1px 5px rgba(0,0,0,.07)}
a.stat,.stat[data-f]{cursor:pointer;text-decoration:none;color:inherit;display:block;transition:transform .1s}
a.stat:active,.stat[data-f]:active{transform:scale(.96)}
.stat.on{outline:2px solid var(--gold)}
a.c,a.ed,.card,.list,table{border-radius:18px!important;box-shadow:0 2px 8px rgba(0,0,0,.06)}
a.c:active,a.ed:active{transform:scale(.97)}
input,select,button,.btn{min-height:48px;font-size:16px}
.btn,button{box-shadow:0 1px 4px rgba(0,0,0,.08)}
.it{min-height:52px;align-items:center}
.lb{z-index:40!important}
nav#tabs{position:fixed;left:0;right:0;bottom:0;display:flex;gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line);box-shadow:0 -4px 16px rgba(0,0,0,.08);z-index:30}
nav#tabs a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 2px;border-radius:14px;text-decoration:none;color:var(--muted);font-size:12px;font-weight:600;min-height:58px}
nav#tabs a b{font-size:23px;line-height:1}
nav#tabs a.on{background:var(--gold);color:#fff}
@media(min-width:700px){nav#tabs{max-width:560px;left:50%;right:auto;transform:translateX(-50%);border-radius:20px 20px 0 0;border:1px solid var(--line)}}

:root{color-scheme:light;--paper:#fbf6ea;--card:#fff;--ink:#1d1a15;--muted:#6f675a;--line:#e8dcc2;--gold:#b08d57;--warn:#9b3a2a;--warn-soft:#fbeae5;--ok:#2f5d50;--ok-soft:#e3efe9;--g1:#24483e;--g2:#356456}
body{background:var(--paper)!important;color:var(--ink)!important}
header{background:linear-gradient(135deg,var(--g1),var(--g2))!important;color:#fbf5e6!important;border-bottom:4px solid var(--gold)!important;padding-bottom:18px!important}
header .w{position:relative;padding-right:92px!important}
header h1{color:#fff!important}header .sub{color:rgba(251,245,230,.78)!important}header .eyebrow{color:#e6cf9e!important}
header .logo{position:absolute;right:16px;top:50%;transform:translateY(-50%);width:66px;height:66px;border-radius:50%;box-shadow:0 2px 10px rgba(0,0,0,.3);background:#fff}
.back{min-height:56px!important;padding:0 26px!important;font-size:18px!important;font-weight:700!important;color:var(--g1)!important;background:#fff!important;border:2px solid var(--gold)!important}
.btn.p{background:var(--g2)!important;border-color:var(--g2)!important}
nav#tabs a.on{background:var(--g2)!important}
.stat.on{outline-color:var(--g2)!important}
.card,.list,table{background:#fff}
.th{width:56px;height:76px;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:8px;flex:none}.th.ph{display:flex;align-items:center;justify-content:center;font-size:24px;background:var(--line)}
.it{gap:14px!important;padding:10px 14px!important;min-height:96px}.it>div{flex:1;min-width:0}.it>div:not(small){font-weight:600}
@media print{nav#tabs{display:none}body{padding-bottom:0}}`;
document.head.appendChild(st);
const n=document.createElement("nav");n.id="tabs";
n.innerHTML=T.map(([h,i,l,t])=>`<a href="${base}${h||"./"}" class="${t(path)?"on":""}"><b>${i}</b>${l}</a>`).join("");
document.body.appendChild(n);if(/(commander|stock|ventes)\.html/.test(location.pathname)){const eb=document.querySelector("header .eyebrow");if(eb)eb.textContent="Dépôt de "+(Stats.depot()==="bagatelle"?"Bagatelle":"Colomiers")}/*depotName*/if("serviceWorker" in navigator)navigator.serviceWorker.register(base+"sw.js").catch(()=>{});const hw=document.querySelector("header .w");if(hw){const i=document.createElement("img");i.className="logo";i.src=base+"logo.png";i.alt="Qayyim";hw.appendChild(i)}})();
