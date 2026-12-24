"""Audits what Claude wrote. python scripts/taslak.py <issue> prepares the owner's comment; yaz.py imports audit() for its repair rounds."""
import glob, json, os, re, subprocess, sys
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
base = "origin/" + os.environ.get("ANA", "main")
ok = lambda f: re.match(r"^(public/episodes/ms\d+-[a-z0-9-]+/(video\.json|sources\.md|notlar\.md)|src/scenes/[\w./-]+\.tsx?|src/(icons|Stage)\.tsx|src/poses\.ts)$", f)
names = lambda ref: [f for f in run("git", "-c", "core.quotepath=off", "diff", "--cached", "--name-only", ref).stdout.split("\n") if f]

def audit():
    """Undoes changes outside the allowed files and returns (episode, problems)."""
    subprocess.run(["git", "add", "-A"], check=True)
    for f in [f for f in names("HEAD") if not ok(f)]:
        if run("git", "cat-file", "-e", f"HEAD:{f}").returncode == 0: run("git", "checkout", "-q", "HEAD", "--", f)
        else: run("git", "rm", "-q", "-f", "--cached", "--", f); os.path.exists(f) and os.remove(f)
        print("geri alındı:", f)
    problems, eps = [], sorted({f.split("/")[2] for f in names(base) if f.startswith("public/episodes/")})
    if len(eps) != 1: return "", [f"Exactly one new episode folder is expected in public/episodes/, found: {', '.join(eps) or 'none'}. Restore any other episode you touched."]
    ep = eps[0]; D = f"public/episodes/{ep}"
    if run("git", "cat-file", "-e", f"{base}:{D}/video.json").returncode == 0: return ep, [f"{ep} is already published and must not change. Use the next free number."]
    for f in ("video.json", "sources.md"):
        if not os.path.exists(f"{D}/{f}"): problems.append(f"{D}/{f} is missing.")
    if os.path.exists(f"{D}/notlar.md"): problems.append("notlar.md still exists: finish its open items, then delete it.")
    if not problems:
        for cmd in (["npx", "tsc", "--noEmit"], ["node", "scripts/check.mjs", ep, "--before-voice"]):
            r = run(*cmd)
            if r.returncode: problems.append((r.stdout + r.stderr).strip()[-2500:])
    return ep, problems

def main():
    N = sys.argv[1]; os.makedirs("out", exist_ok=True); ep, problems = audit()
    st = json.load(open("out/yaz.json")) if os.path.exists("out/yaz.json") else {"durum": "hata"}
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
    if problems:
        why = {"sinir": "Claude'un kullanım sınırı doldu.", "sure": "Yazım tek seferde sığmadı."}.get(st["durum"], "Yazım henüz tamamlanmadı.")
        o = [f"⏸️ {why} Yazılanlar kaydedildi. **Kendim devam edeceğim, bir şey yapmana gerek yok.**", "", "<details><summary>Teknik ayrıntı</summary>", "", "```", *[p[:1500] for p in problems], st.get("son", "")[-500:], "```", "</details>"]
    else: o += ["---", "**Ne yapmak istersin?** Buraya yorum olarak yaz:", "- `onay` → ses ve videolar üretilir", "- `düzelt: ...` → isteğini yazarsın, taslak yenilenir"]
    open("out/yorum.md", "w", encoding="utf-8").write("\n".join(o)[:60000])
    json.dump({"ep": ep, "ok": not problems, "durum": st["durum"]}, open("out/durum.json", "w")); print(ep, problems or "tamam")

if __name__ == "__main__": main()
