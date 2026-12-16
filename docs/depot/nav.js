(()=>{const base=document.currentScript.src.replace(/[^/]*$/,"");
const path=location.pathname.replace(/\/index\.html$/,"/");
const T=[["","🏠","Accueil",p=>/\/depot\/$/.test(p)||/categorie|editeur|al-hadith/.test(p)],["stock.html","📚","En stock",p=>/stock\.html/.test(p)],["commander.html","🛒","À commander",p=>/commander/.test(p)],["ventes.html","📈","Ventes",p=>/ventes/.test(p)]];
const st=document.createElement("style");st.textContent=`
body{padding-bottom:92px}
header{background:linear-gradient(180deg,rgba(176,141,87,.18),transparent)}
.back{display:inline-flex!important;align-items:center;gap:6px;min-height:48px;padding:0 20px;margin-bottom:12px!important;border-radius:999px;background:var(--card);border:1px solid var(--line);box-shadow:0 2px 6px rgba(0,0,0,.08);font-size:16px!important;color:var(--ink)!important}
.stat{border-radius:16px!important;box-shadow:0 1px 5px rgba(0,0,0,.07)}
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
@media print{nav#tabs{display:none}body{padding-bottom:0}}`;
document.head.appendChild(st);
const n=document.createElement("nav");n.id="tabs";
n.innerHTML=T.map(([h,i,l,t])=>`<a href="${base}${h||"./"}" class="${t(path)?"on":""}"><b>${i}</b>${l}</a>`).join("");
document.body.appendChild(n)})();
