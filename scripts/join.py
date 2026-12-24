"""Joins the rendered pieces, adds the sound, writes the publishing sheet: python scripts/join.py <episode>"""
import glob, json, os, re, shutil, subprocess, sys
EP = sys.argv[1]; D = f"public/episodes/{EP}"; C = json.load(open(f"{D}/video.json", encoding="utf-8")); P = json.load(open(f"{D}/plan.json"))
F = f"out/{EP}"; os.makedirs(F, exist_ok=True)
ff = lambda *a: subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *a], check=True)
dur = lambda f: float(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "csv=p=0", f]).decode().strip().strip(","))
for o in P["outputs"]:
    for lang in P["langs"]:
        base = f"{EP}-{o['id']}-{lang}"; parts = sorted(glob.glob(f"out/parca/{o['id']}_{lang}_*.mp4"))
        if parts:
            open("out/l.txt", "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
            ff("-f", "concat", "-safe", "0", "-i", "out/l.txt", "-i", f"out/{base}.m4a", "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest", "-movflags", "+faststart", f"{F}/{base}.mp4")
            want = o["frames"] / P["fps"]; got = dur(f"{F}/{base}.mp4")
            if abs(want - got) > .15: sys.exit(f"✗ {base}: {got:.2f} sn çıktı, {want:.2f} sn olmalıydı. Eksik parça var, iş akışını yeniden çalıştır.")
        if lang != "en": shutil.copy(f"out/{base}.m4a", f"{F}/{EP}-{o['id']}-almanca-ses.m4a")
        shutil.copy(f"out/{base}.srt", F)
for f in glob.glob(f"out/kapak-*.png"): shutil.copy(f, F)
src = open(f"{D}/sources.md", encoding="utf-8").read().strip() if os.path.exists(f"{D}/sources.md") else ""
y = C.get("youtube", {}); tx = lambda x, l: x[l] if isinstance(x, dict) else x
o = [f"# {EP}: YouTube metinleri\n"]
for l, name in (("en", "İngilizce (ana dil)"), ("de", "Almanca (çeviri)")):
    o += [f"## {name}\n", f"**Uzun video başlığı:** {tx(C['title'], l)}\n"] + [f"**Short {s['id']} başlığı:** {tx(s['title'], l)} #shorts\n" for s in C.get("shorts", [])]
    o += ["**Açıklama:**\n", "```", y.get("description", {}).get(l, ""), "", {"en": "Sources:", "de": "Quellen:"}[l], src, "", {"en": "Animation and voice are made with AI-assisted tools. Script, research and characters are our own.", "de": "Animation und Stimme entstehen mit KI-Werkzeugen. Text, Recherche und Figuren sind unsere eigenen."}[l], "```\n"]
o.append("**Etiketler:** " + ", ".join(y.get("tags", [])))
open(f"{F}/youtube-metinleri.md", "w", encoding="utf-8").write("\n".join(o))
print("\n".join(sorted(os.listdir(F))))
