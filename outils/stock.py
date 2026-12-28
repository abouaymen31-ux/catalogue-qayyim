#!/usr/bin/env python3
"""Lire et consolider le stock en direct (Firestore, lecture publique ; aucun mot de passe).

  python3 outils/stock.py lire SLUG N            quantité réelle d'une fiche (dépôt + saisies d'Abou)
  python3 outils/stock.py ajouter SLUG N NB      ajoute NB exemplaires
  python3 outils/stock.py total SLUG N TOTAL     « au total » : la quantité affichée devient TOTAL
  python3 outils/stock.py libre SLUG             premier numéro libre pour une nouvelle fiche
  python3 outils/stock.py fusionner              reporte toutes les quantités en direct dans livres.json

Quantité affichée = qte + écart en direct − d0. d0 = part de l'écart déjà comptée dans qte.
Après une commande qui écrit : python3 outils/build.py, puis commit et push."""
import json,os,sys,urllib.request
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","docs","depot")
URL="https://firestore.googleapis.com/v1/projects/depot-qayyim/databases/(default)/documents/stock"
def val(v):
    if "mapValue" in v: return {k:val(x) for k,x in v["mapValue"].get("fields",{}).items()}
    if "integerValue" in v: return int(v["integerValue"])
    if "doubleValue" in v: return int(v["doubleValue"])
    return next(iter(v.values()))
def direct():
    S,page={}, ""
    while True:
        r=json.load(urllib.request.urlopen(os.environ.get("STOCK_URL",URL)+"?pageSize=300"+(f"&pageToken={page}" if page else ""),timeout=30))
        for d in r.get("documents",[]): S[d["name"].rsplit("/",1)[1]]={k:val(v) for k,v in d.get("fields",{}).items()}
        page=r.get("nextPageToken","")
        if not page: return S
def fiches(s): return json.load(open(f"{D}/{s}/livres.json",encoding="utf-8"))
def ecrire(s,L):
    with open(f"{D}/{s}/livres.json","w",encoding="utf-8") as f: json.dump(L,f,ensure_ascii=False,indent=1)
def ecart(S,s,n): return S.get(s,{}).get("q",{}).get(str(n))
def reel(S,s,b):
    d=ecart(S,s,b["n"])
    if d is None and not b.get("d0"): return b.get("qte")
    return max(0,(b.get("qte") or 0)+(d or 0)-b.get("d0",0))
def poser(S,s,b,total):
    b["qte"]=total; d=ecart(S,s,b["n"]) or 0
    if d: b["d0"]=d
    else: b.pop("d0",None)
def main(a):
    if not a or a[0] not in ("lire","ajouter","total","libre","fusionner"): sys.exit(__doc__)
    S=direct(); cmd=a[0]
    if cmd=="fusionner":
        n=0
        for s in sorted(S):
            if s.startswith("_") or not os.path.exists(f"{D}/{s}/livres.json"): continue
            L=fiches(s); avant=json.dumps(L)
            for b in L:
                r=reel(S,s,b)
                if ecart(S,s,b["n"]) is not None and (r!=b.get("qte") or b.get("d0",0)!=ecart(S,s,b["n"])):
                    print(f'{s} n{b["n"]} {b["titre"]} : {b.get("qte")} -> {r}'); poser(S,s,b,r); n+=1
            if json.dumps(L)!=avant: ecrire(s,L)
        print(n,"fiches reportées"); return
    s=a[1]; L=fiches(s)
    if cmd=="libre":
        vus=[b["n"] for b in L]+[int(k) for c in S.get(s,{}).values() for k in c]
        print(max(vus,default=0)+1); return
    b=next((b for b in L if b["n"]==int(a[2])),None)
    if b is None: sys.exit("fiche introuvable")
    avant=reel(S,s,b)
    if cmd!="lire":
        poser(S,s,b,int(a[3]) if cmd=="total" else (avant or 0)+int(a[3])); ecrire(s,L)
    print(f'{b["titre"]} : {avant}'+("" if cmd=="lire" else f' -> {reel(S,s,b)}')+(" (supprimée par Abou)" if S.get(s,{}).get("x",{}).get(str(b["n"])) else ""))
main(sys.argv[1:])
