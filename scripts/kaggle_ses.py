"""Runs the voice notebook on Kaggle and brings the sound back: python scripts/kaggle_ses.py <episode>
Needs KAGGLE_API_TOKEN, KAGGLE_KULLANICI and SES_VERISI (slug of the private dataset with the voice sample)."""
import csv, glob, io, json, os, re, shutil, subprocess, sys, time, zipfile
EP, USER, DATA = sys.argv[1], os.environ["KAGGLE_KULLANICI"].strip(), (os.environ.get("SES_VERISI") or "stellarcane-voice").strip()
WAIT = int(os.environ.get("BEKLE", 60)); KERNEL = f"{USER}/motiveshade-ses"
def dur(msg, log=""):
    """Stops and leaves the reason for the owner's comment."""
    os.makedirs("out", exist_ok=True); open("out/ses-hata.md", "w", encoding="utf-8").write(msg); sys.exit(f"✗ {msg}\n{log}")
class Again(Exception): pass
def kg(*a, tries=3):
    for i in range(tries):
        r = subprocess.run(["kaggle", *a], capture_output=True, text=True); t = r.stdout + r.stderr
        if r.returncode == 0: return t
        if i + 1 < tries: time.sleep(WAIT)
    dur("Kaggle bağlantısı hata verdi (" + a[1] + "). Anahtar ve kullanıcı adı aynı hesaba ait olmalı.", t.strip()[-800:])
def find_voice():
    """The voice sample must live in this account. Accepts a slug, owner/slug or a full address; otherwise looks for it by name."""
    ref = "/".join(DATA.split("?")[0].rstrip("/").split("/")[-2:]) if "/" in DATA else f"{USER}/{DATA}"
    out = kg("datasets", "list", "--mine", "--csv", tries=2)
    mine = [x["ref"] for x in csv.DictReader(io.StringIO(out[out.find("ref,"):]))] if "ref," in out else []
    if ref in mine: return ref
    near = [x for x in mine if re.search(r"stellarcane|voice|ses", x.split("/")[-1])]
    if len(near) == 1: print("Ses örneği adından bulundu."); return near[0]
    if len(mine) == 1: print("Hesaptaki tek veri seti kullanılıyor."); return mine[0]   # the notebook checks that it holds a voice recording
    if mine: dur(f"`{USER}` hesabında {len(mine)} veri seti var ama ses örneği olan seçilemedi. Adresinin son kısmını GitHub'da `SES_VERISI` değişkenine yaz.")
    dur(f"`{USER}` Kaggle hesabında hiç veri seti yok. Ses örneği başka bir hesapta olabilir ya da bu hesaba henüz yüklenmemiş.")
def note():
    low = [r for r in json.load(open(f"public/episodes/{EP}/heard.json", encoding="utf-8")) if r["score"] < .95]; os.makedirs("out", exist_ok=True)
    with open("out/ses-notu.md", "w", encoding="utf-8") as f:
        if low: f.write(f"⚠️ {len(low)} cümlede telaffuz şüpheli, videoda dikkatle dinle:\n" + "\n".join(f"- {r['lang']} {r['scene']}: “{r['script']}” → duyulan: “{r['heard']}”" for r in low[:15]))
        else: f.write("Telaffuz kontrolü temiz.")
# other uses:  kaggle_ses.py <episode> ornek <folder> (only the voice sample) · kaggle_ses.py <episode> not (only the note)
if sys.argv[2:3] == ["ornek"]: kg("datasets", "download", find_voice(), "-p", sys.argv[3], "--unzip"); sys.exit(0)
if sys.argv[2:3] == ["not"]: note(); sys.exit(0)
QUEUE = 15 * 60   # Kaggle sometimes leaves a notebook in the queue for hours; after this the backup on GitHub takes over
W = "out/kaggle"; shutil.rmtree(W, ignore_errors=True); os.makedirs(W); D = f"public/episodes/{EP}"
FILES = {"timing.json", "narration.mp3", "narration-de.mp3", "captions.json", "captions-de.json", "heard.json"}

def fetch(run, quiet=False):
    """Downloads the finished sound of one notebook run. True when it belongs to exactly this text."""
    out = f"{W}/cikti"; shutil.rmtree(out, ignore_errors=True)
    a = ["kernels", "output", run, "-p", out, "-o", r"--file-pattern=-ses\.zip$", "--page-size", "200"]   # "=": the pattern starts with a dash
    if quiet:
        if subprocess.run(["kaggle", *a], capture_output=True).returncode: return False
    else: kg(*a, tries=3)
    z = glob.glob(f"{out}/**/{EP}-ses.zip", recursive=True)
    if not z: return False
    with zipfile.ZipFile(z[0]) as f: got = {os.path.basename(n): f.read(n) for n in f.namelist() if os.path.basename(n) in FILES}
    if FILES - set(got): return False
    said = {}
    for r in json.loads(got["heard.json"]): said.setdefault((r["scene"], r["lang"]), []).append(r["script"])
    flat = lambda t: " ".join(t.split())
    for s in json.load(open(f"{D}/video.json", encoding="utf-8"))["scenes"]:
        for i, l in enumerate(s["lines"]):
            if any(flat(" ".join(said.get((f"{s['id']}-{i + 1}", g), []))) != flat(l[g]) for g in ("en", "de")): return False
    for n, x in got.items(): open(f"{D}/{n}", "wb").write(x)
    return True

# Kaggle has no way to cancel a waiting notebook from outside. So the notebook asks first whether the GitHub job that
# started it still waits; if not (the backup took over), it stops at once and uses no GPU time. No answer = carry on.
GUARD = '''import json, urllib.request
def _bekleyen_var():
    try:
        with urllib.request.urlopen("https://api.github.com/repos/%s/actions/runs/%s/jobs?per_page=100", timeout=20) as f: jobs = json.load(f)["jobs"]
        return not any(j["name"].startswith("Ses (Kaggle)") and j["status"] == "completed" for j in jobs)
    except Exception: return True
if not _bekleyen_var(): raise SystemExit("Bu sesi artık bekleyen yok, GitHub üretti. Ekran kartı harcanmadan duruldu.")
'''
def produce():
    VOICE = find_voice()
    nb = json.load(open("kaggle/motiveshade_ses.ipynb", encoding="utf-8")); done = 0
    for c in nb["cells"]:
        s = c["source"] if isinstance(c["source"], str) else "".join(c["source"])
        s, a = re.subn(r'(?m)^EPISODE\s*=.*$', f'EPISODE  = "{EP}"', s); s, b = re.subn(r'(?m)^REPO_URL\s*=.*$', f'REPO_URL = "https://github.com/{os.environ["GITHUB_REPOSITORY"]}"', s); c["source"] = s; done += a + b
    if os.environ.get("GITHUB_RUN_ID"): c = next(c for c in nb["cells"] if c["cell_type"] == "code"); c["source"] = GUARD % (os.environ["GITHUB_REPOSITORY"], os.environ["GITHUB_RUN_ID"]) + c["source"]
    assert done == 2, "Defterde EPISODE veya REPO_URL satırı bulunamadı."
    json.dump(nb, open(f"{W}/ses.ipynb", "w", encoding="utf-8"), ensure_ascii=False)
    json.dump({"id": KERNEL, "title": "motiveshade-ses", "code_file": "ses.ipynb", "language": "python", "kernel_type": "notebook", "is_private": "true", "enable_gpu": "true", "enable_internet": "true", "machine_shape": "NvidiaTeslaT4", "dataset_sources": [VOICE], "competition_sources": [], "kernel_sources": [], "model_sources": []}, open(f"{W}/kernel-metadata.json", "w"))
    out = kg("kernels", "push", "-p", W, "--accelerator", "NvidiaTeslaT4", "-t", "18000"); print(out.strip())
    if "not valid dataset" in out: dur("Kaggle ses örneği veri setini deftere bağlayamadı.", out[-400:])
    m = re.search(r"version (\d+) successfully", out)
    if not m: raise Again("Kaggle defteri başlatmadı (haftalık GPU süresi dolmuş olabilir).")
    wait(f"{KERNEL}/{m[1]}")

def state(run): return (re.search(r'status "(?:\w+\.)?(\w+)"', kg("kernels", "status", run, tries=5)) or [0, "?"])[1].upper()
def wait(run):
    t0 = time.time(); last = ""
    while True:
        time.sleep(WAIT); s = state(run)
        if s != last: print(f"{int(time.time() - t0) // 60} dk: {s}", flush=True); last = s
        if s == "COMPLETE": break
        if s in ("ERROR", "CANCEL_ACKNOWLEDGED", "CANCEL_REQUESTED"): raise Again(f"Kaggle defteri hata verdi. Kaydı: https://www.kaggle.com/code/{KERNEL}")
        if s == "QUEUED" and time.time() - t0 > QUEUE: dur("Kaggle işi sıraya aldı ama başlatmadı.")
        if time.time() - t0 > 2.5 * 3600: dur("Kaggle 2,5 saatte bitmedi.")
    if not fetch(run): raise Again(f"Ses üretildi ama indirilen dosya bu metne uymuyor ya da eksik. Defter: https://www.kaggle.com/code/{KERNEL}")

# a sound that was made but never arrived is used again; a notebook that still waits in the queue is not started twice
def old():
    r = subprocess.run(["kaggle", "kernels", "status", KERNEL], capture_output=True, text=True); return next((x for x in ("QUEUED", "RUNNING") if x in (r.stdout + r.stderr).upper()), "")
if not os.path.exists(f"{D}/timing.json") and fetch(KERNEL, quiet=True): print("Son çalıştırmada üretilen hazır ses kullanıldı.")
elif old() == "QUEUED": dur("Kaggle'da önceki iş hâlâ sırada bekliyor.")
else:
    for i in range(2):
        try: produce(); break
        except Again as e:
            print(f"! {i + 1}. deneme: {e}", flush=True)
            if i == 1: dur(str(e))
            time.sleep(WAIT * 5)
note(); print("✓ ses hazır")
