window.Stats=(()=>{
const SRC=document.currentScript&&document.currentScript.src||location.href;
const fr=d=>d?new Date(d+"T12:00:00").toLocaleDateString("fr-FR"):"";
let R=[],S={},T=0,span=0,ready=false,maj=null,lab={};
const seuil=()=>{const v=parseInt(localStorage.getItem("seuil"));return isNaN(v)?3:v};
const setSeuil=v=>{try{localStorage.setItem("seuil",v)}catch(e){}};
function load(base){return fetch((base||"")+"historique.json?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():{releves:[]}).catch(()=>({releves:[]})).then(h=>{
 R=h.releves||[];maj=R.length?R[R.length-1].date:null;ready=R.length>=2;S={};T=0;lab={};
 if(ready){span=Math.max(1,Math.round((new Date(maj)-new Date(R[0].date))/864e5));
  for(let i=1;i<R.length;i++){const a=R[i-1].q,b=R[i].q;
   for(const s in a)for(const n in a[s]){const d=a[s][n]-((b[s]||{})[n]||0);if(d>0){S[s+"|"+n]=(S[s+"|"+n]||0)+d;T+=d}}}
  const ks=Object.keys(S).sort((x,y)=>S[y]-S[x]),t=Math.ceil(ks.length/3);
  ks.forEach((k,i)=>lab[k]=i<t?"Part vite":i>=ks.length-t&&ks.length>=3?"Part lentement":"Normal")}
 return {ready,maj}})}
const f1=x=>x<10?(Math.round(x*10)/10).toString().replace(".",","):Math.round(x);
function of(s,n,cur){if(!ready)return null;const k=s+"|"+n,tot=S[k]||0;
 if(!tot)return cur>0?{tot:0,label:"Aucune sortie"}:null;
 return {tot,sem:f1(tot/span*7),mois:f1(tot/span*30.4),pct:Math.round(tot/T*100),label:lab[k]}}
const th=l=>l[5]?`<img class="th" loading="lazy" referrerpolicy="no-referrer" alt="" src="${/^https?:/.test(l[5])?l[5]:l[0]+'/'+l[5]}">`:`<span class="th ph">📖</span>`;
const qt=l=>l[3]==null?"?":l[3]+" "+(l[6]?l[6]+" en stock":"en stock");
const line=x=>x?(x.tot?`≈ ${x.sem}/sem · ${x.mois}/mois · ${x.label}`:x.label):"";
const isB=s=>String(s).indexOf("bagatelle-")===0;
const depot=()=>{try{return localStorage.getItem("depot")==="bagatelle"?"bagatelle":"colomiers"}catch(e){return"colomiers"}};
const setDepot=d=>{try{localStorage.setItem("depot",d)}catch(e){}};
const inDepot=s=>depot()==="bagatelle"?isB(s):!isB(s);
try{const qd=new URLSearchParams(location.search).get("d");if(qd==="bagatelle"||qd==="colomiers")localStorage.setItem("depot",qd)}catch(e){}
const here=(f,q)=>location.href.replace(/[^/]*$/,"")+f+"?"+(q||"");
const az=(x,y)=>{const n=t=>String(t==null?"":t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g," ").replace(/["“”«»]/g,"").replace(/[.,;:!?()\[\]–—\-]/g," ").replace(/\s+/g," ").trim();return n(x).localeCompare(n(y),"fr",{numeric:true})};
const pageUrl=(slug,x)=>{const b=new URL("./",SRC).href,h=slug==="al-hadith";let q=(h?"":"e="+encodeURIComponent(slug)+"&")+"v=1";for(const k in x||{})if(x[k])q+="&"+k+"="+x[k];return b+(h?"al-hadith/":"editeur.html")+"?"+q};
const share=async(title,text,btn,url)=>{if(url)text+="\n\n📲 Voir avec les photos :\n"+url;const old=btn&&btn.textContent;const fb=m=>{if(btn){btn.textContent=m;setTimeout(()=>btn.textContent=old,1800)}};
 try{if(navigator.share){await navigator.share({title,text});return}}catch(e){if(e&&e.name==="AbortError")return}
 try{await navigator.clipboard.writeText(text);fb("Copié ✓ (colle-le dans WhatsApp)")}catch(e){prompt("Copie la liste :",text)}};
return {here,az,pageUrl,share,isB,depot,setDepot,inDepot,load,of,line,th,qt,fr,seuil,setSeuil,get ready(){return ready},get maj(){return maj},get span(){return span},get total(){return T},get releves(){return R}}})();
