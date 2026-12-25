"""Backup for Kaggle: the same voice notebook on GitHub's own machines, without a graphics card, split into parts that run side by side.
  python scripts/ses_github.py parca <episode> <k> <n> <folder with the voice sample>   -> out/parca-ses/<k>.pkl
  python scripts/ses_github.py topla <episode>                                          -> sound files in the episode folder"""
import glob, json, os, pickle, re, shutil, sys, time
MODE, EP = sys.argv[1:3]; D = f"public/episodes/{EP}"
code = "\n".join("".join(c["source"]) for c in json.load(open("kaggle/motiveshade_ses.ipynb", encoding="utf-8"))["cells"] if c["cell_type"] == "code")
S = {m[1]: m[0] for m in re.finditer(r"(?ms)^# (\d)\) .*?(?=^# \d\) |\Z)", code)}
assert set("134567") <= set(S), "Defterin bölümleri bulunamadı."
def fit(t, *pairs):
    for a, b in pairs:
        assert a in t, f"Defterde beklenen satır yok: {a}"; t = t.replace(a, b)
    return t
os.makedirs("out/ses", exist_ok=True); os.makedirs("out/parca-ses", exist_ok=True); g = {"__name__": "ses"}
exec(re.sub(r"(?m)^EPISODE\s*=.*$", f'EPISODE = "{EP}"', S["1"]), g)
three = fit(S["3"], ("/kaggle/working/", "out/ses/"), ('f"repo/public', 'f"public'), ('os.path.exists(f"{EP}/redo.json")', "False"))
if MODE == "parca":
    k, n, sample = int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    import torch; torch.set_num_threads(os.cpu_count() or 4); load = torch.load
    torch.load = lambda *a, **q: load(*a, **{**q, "map_location": "cpu"})
    exec(fit(three, ("/kaggle/input/**/*", f"{sample}/**/*")), g); exec(S["4"], g)
    work = [(l, s) for l in g["LANGS"] for s in g["scenes"]]; mine = work[len(work) * k // n: len(work) * (k + 1) // n]
    clips, report, t0 = {}, [], time.time()
    five = fit(S["5"], ('device="cuda", compute_type="float16"', 'device="cpu", compute_type="int8"'), ('from_pretrained(device="cuda")', 'from_pretrained(device="cpu")'))
    for lang in g["LANGS"]:   # a part may hold the end of one language and the start of the other
        g["scenes_all"] = g["scenes"]; todo = [s for l, s in mine if l == lang]
        if not todo: continue
        q = {**g, "LANGS": [lang], "scenes": todo}; exec(five, q); report += q["report"]
        for sid, by in q["clips"].items(): clips.setdefault(sid, {}).update(by)
    pickle.dump({"clips": clips, "report": report}, open(f"out/parca-ses/{k}.pkl", "wb"))
    print(f"✓ parça {k + 1}/{n}: {len(mine)} cümle, {(time.time() - t0) / 60:.0f} dk")
else:
    three = three[three.index("path = f"):]; three = "import glob, json, os, subprocess\nref_len = 0\n" + three
    exec(three, g); exec(S["4"], g); clips, report = {}, []
    for f in glob.glob("out/parca-ses/**/*.pkl", recursive=True):   # written by the jobs of this same run
        p = pickle.load(open(f, "rb")); report += p["report"]
        for sid, by in p["clips"].items(): clips.setdefault(sid, {}).update(by)
    miss = [f"{l} {s['id']}" for s in g["scenes"] for l in g["LANGS"] if l not in clips.get(s["id"], {})]
    if miss: sys.exit(f"✗ {len(miss)} cümle eksik: {', '.join(miss[:8])}")
    order = {(l, s["id"]): i for i, (l, s) in enumerate((l, s) for l in g["LANGS"] for s in g["scenes"])}
    g.update(clips=clips, report=sorted(report, key=lambda r: order[r["lang"], r["scene"]]), SR=24000)
    exec(fit(S["6"], ("/kaggle/working/", "out/ses/")), g)
    for f in os.listdir(f"out/ses/{EP}-ses"): shutil.copy(f"out/ses/{EP}-ses/{f}", f"{D}/{f}")
    print("✓ ses hazır")
