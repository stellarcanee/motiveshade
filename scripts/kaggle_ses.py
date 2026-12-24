"""Runs the voice notebook on Kaggle and brings the sound back: python scripts/kaggle_ses.py <episode>
Needs KAGGLE_API_TOKEN, KAGGLE_KULLANICI and SES_VERISI (slug of the private dataset with the voice sample)."""
import csv, glob, io, json, os, re, shutil, subprocess, sys, time, zipfile
EP, USER, DATA = sys.argv[1], os.environ["KAGGLE_KULLANICI"].strip(), (os.environ.get("SES_VERISI") or "stellarcane-voice").strip()
WAIT = int(os.environ.get("BEKLE", 60)); KERNEL = f"{USER}/motiveshade-ses"
def dur(msg, log=""):
    """Stops and leaves the reason for the owner's comment."""
    os.makedirs("out", exist_ok=True); open("out/ses-hata.md", "w", encoding="utf-8").write(msg); sys.exit(f"✗ {msg}\n{log}")
def kg(*a, tries=1):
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
VOICE = find_voice()
W = "out/kaggle"; shutil.rmtree(W, ignore_errors=True); os.makedirs(W)
nb = json.load(open("kaggle/motiveshade_ses.ipynb", encoding="utf-8")); done = 0
for c in nb["cells"]:
    s = c["source"] if isinstance(c["source"], str) else "".join(c["source"])
    s, a = re.subn(r'(?m)^EPISODE\s*=.*$', f'EPISODE  = "{EP}"', s); s, b = re.subn(r'(?m)^REPO_URL\s*=.*$', f'REPO_URL = "https://github.com/{os.environ["GITHUB_REPOSITORY"]}"', s); c["source"] = s; done += a + b
assert done == 2, "Defterde EPISODE veya REPO_URL satırı bulunamadı."
json.dump(nb, open(f"{W}/ses.ipynb", "w", encoding="utf-8"), ensure_ascii=False)
json.dump({"id": KERNEL, "title": "motiveshade-ses", "code_file": "ses.ipynb", "language": "python", "kernel_type": "notebook", "is_private": "true", "enable_gpu": "true", "enable_internet": "true", "machine_shape": "NvidiaTeslaT4", "dataset_sources": [VOICE], "competition_sources": [], "kernel_sources": [], "model_sources": []}, open(f"{W}/kernel-metadata.json", "w"))
out = kg("kernels", "push", "-p", W, "--accelerator", "NvidiaTeslaT4", "-t", "18000"); print(out.strip())
if "not valid dataset" in out: dur("Kaggle ses örneği veri setini deftere bağlayamadı.", out[-400:])
m = re.search(r"version (\d+) successfully", out)
if not m: dur("Kaggle defteri başlatmadı.", out[-400:])
run = f"{KERNEL}/{m[1]}"; t0 = time.time(); last = ""
while True:
    time.sleep(WAIT); st = kg("kernels", "status", run, tries=5); s = (re.search(r'status "(?:\w+\.)?(\w+)"', st) or [0, "?"])[1].upper()
    if s != last: print(f"{int(time.time() - t0) // 60} dk: {s}", flush=True); last = s
    if s == "COMPLETE": break
    if s in ("ERROR", "CANCEL_ACKNOWLEDGED", "CANCEL_REQUESTED"): dur(f"Kaggle defteri hata verdi. Kaydı: https://www.kaggle.com/code/{KERNEL}", st.strip()[-600:])
    if time.time() - t0 > 5 * 3600: dur("Kaggle 5 saatte bitmedi.")
kg("kernels", "output", run, "-p", f"{W}/cikti", "-o", "--file-pattern", r"-ses\.zip$", "--page-size", "200", tries=3)
z = glob.glob(f"{W}/cikti/**/{EP}-ses.zip", recursive=True)
if not z: sys.exit(f"✗ {EP}-ses.zip bulunamadı.")
want = {"timing.json", "narration.mp3", "narration-de.mp3", "captions.json", "captions-de.json", "heard.json"}
with zipfile.ZipFile(z[0]) as f:
    for n in f.namelist():
        if os.path.basename(n) in want: open(f"public/episodes/{EP}/{os.path.basename(n)}", "wb").write(f.read(n)); want.discard(os.path.basename(n))
if want: sys.exit(f"✗ Eksik ses dosyası: {', '.join(want)}")
low = [r for r in json.load(open(f"public/episodes/{EP}/heard.json", encoding="utf-8")) if r["score"] < .95]
with open("out/ses-notu.md", "w", encoding="utf-8") as f:
    if low: f.write(f"⚠️ {len(low)} cümlede telaffuz şüpheli, videoda dikkatle dinle:\n" + "\n".join(f"- {r['lang']} {r['scene']}: “{r['script']}” → duyulan: “{r['heard']}”" for r in low[:15]))
    else: f.write("Telaffuz kontrolü temiz.")
print("✓ ses hazır")
