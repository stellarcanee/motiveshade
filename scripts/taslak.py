"""After Claude has written: accept only allowed files, check again, prepare the owner's summary. python scripts/taslak.py <issue>"""
import glob, json, os, re, subprocess, sys
N = sys.argv[1]; run = lambda *a: subprocess.run(a, capture_output=True, text=True)
os.makedirs("out", exist_ok=True)
subprocess.run(["git", "add", "-A"], check=True)
base = "origin/" + os.environ.get("ANA", "main")
new = [f for f in run("git", "-c", "core.quotepath=off", "diff", "--cached", "--name-only", "HEAD").stdout.split("\n") if f]
total = [f for f in run("git", "-c", "core.quotepath=off", "diff", "--cached", "--name-only", base).stdout.split("\n") if f]
ok = lambda f: re.match(r"^(public/episodes/ms\d+-[a-z0-9-]+/(video\.json|sources\.md|notlar\.md)|src/scenes/[\w./-]+\.tsx?|src/(icons|Stage)\.tsx|src/poses\.ts)$", f)
bad = [f for f in new if not ok(f)]
eps = sorted({f.split("/")[2] for f in total if f.startswith("public/episodes/")})
problems = []
if bad: problems.append("İzin verilmeyen dosya değişti: " + ", ".join(bad))
if len(eps) != 1: problems.append(f"Tam bir bölüm klasörü bekleniyordu, bulunan: {', '.join(eps) or 'yok'}")
ep = eps[0] if len(eps) == 1 else ""
if ep and run("git", "cat-file", "-e", f"{base}:public/episodes/{ep}/video.json").returncode == 0: problems.append(f"{ep} zaten yayın dalında var, değiştirilemez.")
if ep and os.path.exists(f"public/episodes/{ep}/notlar.md"): problems.append("Yazım yarıda: notlar.md hâlâ duruyor.")
if ep and not problems:
    for cmd in (["npx", "tsc", "--noEmit"], ["node", "scripts/check.mjs", ep, "--before-voice"]):
        r = run(*cmd)
        if r.returncode: problems.append((r.stdout + r.stderr).strip()[-1500:])
if bad: subprocess.run(["git", "reset", "-q", "--", *bad]); 
open("out/degisiklik.patch", "wb").write(subprocess.run(["git", "diff", "--cached", "--binary", "HEAD"], capture_output=True).stdout)
o = []
if ep and os.path.exists(f"public/episodes/{ep}/video.json"):
    try:
        C = json.load(open(f"public/episodes/{ep}/video.json", encoding="utf-8")); info = run(sys.executable, "scripts/build.py", "info", ep).stdout.split("\n")
        o += [f"## {C['title']['en']}", "", f"`{ep}` · " + " · ".join(l for l in info if re.match(r"^(long|short)", l)), ""]
        if os.path.exists("out/ozet-metin.md"): o += [open("out/ozet-metin.md", encoding="utf-8").read().strip()[:3000], ""]
        o += ["### Anlatımın Türkçesi", ""] + [f"{i}. {l['tr']}" for i, l in enumerate((l for s in C["scenes"] for l in s["lines"]), 1)] + [""]
        o += ["<details><summary>İngilizce ve Almanca metin</summary>", ""] + [f"- {l['en']}  \n  {l['de']}" for s in C["scenes"] for l in s["lines"]] + ["", "</details>", ""]
        src = f"public/episodes/{ep}/sources.md"
        if os.path.exists(src): o += ["<details><summary>Kaynaklar</summary>", "", open(src, encoding="utf-8").read().strip(), "", "</details>", ""]
    except Exception as e: problems.append(f"video.json okunamadı: {e}")
pics = sorted(glob.glob("out/resimler/ozet-*.jpg"), key=lambda p: ("short" in p, p))
if pics: o += ["### Sahneler", ""] + [f"**{os.path.basename(p)[5:-4]}**\n\n![{os.path.basename(p)}](@@RESIM@@/{os.path.basename(p)})\n" for p in pics]
if problems: o = ["⚠️ **Taslak henüz bitmedi.** Kaldığı yerden sürdürmek için `devam` yaz.", "", "```", *problems, "```", ""] + o
else: o += ["---", "**Ne yapmak istersin?** Buraya yorum olarak yaz:", "- `onay` → ses ve videolar üretilir", "- `düzelt: ...` → isteğini yazarsın, taslak yenilenir"]
open("out/yorum.md", "w", encoding="utf-8").write("\n".join(o)[:60000])
json.dump({"ep": ep, "ok": not problems}, open("out/durum.json", "w")); print(ep, problems or "tamam")
