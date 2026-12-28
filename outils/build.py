#!/usr/bin/env python3
"""Régénère docs/depot/catalogue.json (index global) et ajoute un relevé de quantités
dans docs/depot/historique.json quand les quantités ont changé.
À lancer après CHAQUE modification de quantités :  python3 outils/build.py [--no-snap] [AAAA-MM-JJ]"""
import json,os,sys,time
from datetime import datetime
from zoneinfo import ZoneInfo
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","docs","depot")
args=[a for a in sys.argv[1:] if not a.startswith("--")]
today=args[0] if args else datetime.now(ZoneInfo("Europe/Paris")).strftime("%Y-%m-%d")
E=json.load(open(f"{D}/editeurs.json"))
rows=[];q={}
for e in E:
    f=f"{D}/{e['slug']}/livres.json"
    if not os.path.exists(f): continue
    for b in json.load(open(f)):
        rows.append([e["slug"],b["n"],b["titre"],b.get("qte"),1 if b.get("pub")=="J" else 0,(b.get("cover") or ""),b.get("unite",""),b.get("note","")]+([b["d0"]] if b.get("d0") else []))
        if (b.get("qte") or 0)>0: q.setdefault(e["slug"],{})[str(b["n"])]=b["qte"]
H=json.load(open(f"{D}/historique.json")) if os.path.exists(f"{D}/historique.json") else {"releves":[]}
R=H["releves"]
if "--no-snap" not in sys.argv and (not R or R[-1]["q"]!=q):
    if R and R[-1]["date"]==today: R[-1]["q"]=q
    else: R.append({"date":today,"q":q})
    json.dump(H,open(f"{D}/historique.json","w"),ensure_ascii=False,separators=(",",":"))
    print("relevé enregistré",today)
else: print("quantités inchangées, pas de nouveau relevé")
maj=R[-1]["date"] if R else None
json.dump({"maj":maj,"e":[{"s":e["slug"],"nom":e["nom"],"cat":e.get("cat","Livres")} for e in E],"l":rows},open(f"{D}/catalogue.json","w"),ensure_ascii=False,separators=(",",":"))
open(f"{D}/version.txt","w").write(str(int(time.time())))  # les appareils ouverts relisent les fiches quand ce fichier change
print(len(rows),"livres indexés, dernier relevé",maj)
