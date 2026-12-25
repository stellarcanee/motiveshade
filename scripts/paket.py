"""Everything for publishing except the videos, sorted into one folder per upload. Alone: python scripts/paket.py <episode>"""
import glob, json, os, shutil, sys
tx = lambda x, l: x[l] if isinstance(x, dict) else (x or "")
AI = {"en": "Animation and voice are made with AI-assisted tools. The voice is my own, cloned. Story, characters and final approval are ours.", "de": "Animation und Stimme entstehen mit KI-Werkzeugen. Die Stimme ist meine eigene, geklont. Geschichte, Figuren und Freigabe kommen von uns."}

def folder(C, out):
    if out == "long": return "1-uzun-video"
    ids = [s["id"] for s in C.get("shorts", [])]; k = out.replace("short-", "")
    return f"{ids.index(k) + 2}-short-{k}"

def chapters(C, P, l):
    """YouTube wants the first at 0:00, at least three, each at least ten seconds."""
    want, t, out = {c["scene"]: c["title"] for c in C.get("youtube", {}).get("chapters", [])}, 0, []
    for i in next(o for o in P["outputs"] if o["id"] == "long")["scenes"]:
        if i in want: out.append((t, tx(want[i], l)))
        t += P["scenes"][i]["frames"] / P["fps"]
    ok = len(out) >= 3 and out[0][0] == 0 and all(b[0] - a[0] >= 10 for a, b in zip(out, out[1:] + [(t, "")]))
    return [f"{int(a // 60)}:{int(a % 60):02d} {n}" for a, n in out] if ok else []

def texts(EP, C, P, F):
    y = C.get("youtube", {}); tags = y.get("tags", []); hash_ = lambda n: " ".join("#" + "".join(w.capitalize() if k else w for k, w in enumerate(t.split())) for t in tags[:n])
    for o in P["outputs"]:
        G = f"{F}/{folder(C, o['id'])}"; os.makedirs(G, exist_ok=True); long = o["id"] == "long"; sh = None if long else next(s for s in C["shorts"] if f"short-{s['id']}" == o["id"])
        for l, n in (("en", "ingilizce"), ("de", "almanca")):
            if os.path.exists(f := f"out/{EP}-{o['id']}-{l}.srt"): shutil.copy(f, f"{G}/altyazi-{n}.srt")
            if os.path.exists(f := f"out/kapak-{o['id']}-{l}.png"): shutil.copy(f, f"{G}/kapak-{n}.png")
        if os.path.exists(f := f"out/{EP}-{o['id']}-de.m4a"): shutil.copy(f, f"{G}/almanca-ses.m4a")
        def body(l):
            if not long: return "\n\n".join(x for x in (tx(sh.get("description"), l) or tx(sh["title"], l) + ".", {"en": "Full story: tap the related video on this Short.", "de": "Die ganze Geschichte: das verlinkte Video antippen."}[l], AI[l], hash_(3) + " #shorts") if x)
            ch = chapters(C, P, l); return "\n\n".join(x for x in (tx(y.get("description"), l), "\n".join(ch), AI[l], hash_(3)) if x)
        T = [("BAŞLIK", tx((C if long else sh)["title"], "en")), ("AÇIKLAMA", body("en"))]
        if long: T += [("ETİKETLER", ", ".join(tags))]
        if long and y.get("comment"): T += [("SABİTLENECEK YORUM", tx(y["comment"], "en"))]
        T += [("ALMANCA BAŞLIK (Diller bölümüne)", tx((C if long else sh)["title"], "de")), ("ALMANCA AÇIKLAMA (Diller bölümüne)", body("de"))]
        for name, v in T:
            m = 100 if "BAŞLIK" in name else 500 if name == "ETİKETLER" else 5000
            if len(v) > m: print(f"! {o['id']} {name}: {len(v)} karakter, sınır {m}")
        open(f"{G}/metinler.txt", "w", encoding="utf-8").write("\n\n".join(f"===== {n} =====\n{v}" for n, v in T) + "\n")

if __name__ == "__main__":
    EP = sys.argv[1]; D = f"public/episodes/{EP}"; texts(EP, json.load(open(f"{D}/video.json", encoding="utf-8")), json.load(open(f"{D}/plan.json")), f"out/{EP}")
