"""Joins the rendered pieces, adds the sound, writes the publishing sheet: python scripts/join.py <episode>"""
import glob, json, os, shutil, subprocess, sys
EP = sys.argv[1]; D = f"public/episodes/{EP}"; C = json.load(open(f"{D}/video.json", encoding="utf-8")); P = json.load(open(f"{D}/plan.json"))
F = f"out/{EP}"; os.makedirs(F, exist_ok=True)
ff = lambda *a: subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *a], check=True)
dur = lambda f: float(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "csv=p=0", f]).decode().strip().strip(","))
from paket import folder, texts
for o in P["outputs"]:
    for lang in P["langs"]:
        base = f"{EP}-{o['id']}-{lang}"; parts = sorted(glob.glob(f"out/parca/{o['id']}_{lang}_*.mp4")); G = f"{F}/{folder(C, o['id'])}"; X = G if lang == "en" else f"{F}/9-ayri-almanca-kanal"; os.makedirs(X, exist_ok=True); os.makedirs(G, exist_ok=True)
        if parts:
            v = f"{X}/{'video' if lang == 'en' else o['id']}-{lang}.mp4"
            open("out/l.txt", "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
            ff("-f", "concat", "-safe", "0", "-i", "out/l.txt", "-i", f"out/{base}.m4a", "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest", "-movflags", "+faststart", v)
            want = o["frames"] / P["fps"]; got = dur(v)
            if abs(want - got) > .15: sys.exit(f"✗ {base}: {got:.2f} sn çıktı, {want:.2f} sn olmalıydı. Eksik parça var, iş akışını yeniden çalıştır.")
texts(EP, C, P, F)
print("\n".join(sorted(os.path.relpath(os.path.join(d, f), F) for d, _, fs in os.walk(F) for f in fs)))
