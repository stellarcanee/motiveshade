"""Episode engine: python scripts/build.py plan|audio|srt|voice-test <episode>

plan   voice length -> exact time of every line and scene (plan.json) + the render jobs
audio  voice + music + effects -> one finished sound file per video and language, plus subtitles
The narration arrives from Kaggle as one tight track; here every line is cut out and put where the picture needs it.
"""
import json, math, os, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CMD, EP = sys.argv[1], sys.argv[2]
D = f"{ROOT}/public/episodes/{EP}"
C = json.load(open(f"{D}/video.json", encoding="utf-8"))
FPS, SR = C.get("fps", 30), 48000
PAUSE, LEAD, GAP, TAIL = .35, .35, .28, .6      # PAUSE must match the notebook
has = lambda n: os.path.exists(f"{D}/{n}")
rd = lambda n: json.load(open(f"{D}/{n}", encoding="utf-8"))
TIMING = rd("timing.json")["scenes"] if has("timing.json") else None
LANGS = ["en", "de"] if all(l.get("de") for s in C["scenes"] for l in s["lines"]) else ["en"]

def talk(lid, line):
    if TIMING:
        if lid not in TIMING: sys.exit(f"✗ {lid}: ses dosyasında yok. Kaggle'ı güncel metinle yeniden çalıştır.")
        return TIMING[lid]["duration"] - PAUSE
    est = lambda t, cps: len(t) / cps + .25
    return max(est(line["en"], 14), est(line.get("de", ""), 14.5) / 1.2)

MIN_LONG, PAD = 486, 0.0   # a long video never ends below 8 minutes: small extra breaths close a gap
def scene_plan(s):
    """Lines never overlap. A drawn scene (with `seconds`/`at`) waits for a long sentence; a library scene follows the voice."""
    ids = [f"{s['id']}-{i + 1}" for i in range(len(s["lines"]))]
    dur = [talk(i, l) for i, l in zip(ids, s["lines"])]
    if "seconds" in s:
        a = [l["at"] for l in s["lines"]] + [s["seconds"]]
        r = [a[0]]
        for i, d in enumerate(dur): r.append(r[-1] + max(a[i + 1] - a[i], d + (.12 if i + 1 < len(dur) else .3)))
        warp = [[0, 0]] + [[round(x, 3), round(y, 3)] for x, y in zip(a, r)]
        length = r[-1]
    else:
        r = [s.get("lead", LEAD)]
        for d in dur: r.append(r[-1] + d + GAP + PAD)
        length, warp = r[-1] - GAP + s.get("tail", TAIL), None
    frames = math.ceil(length * FPS)
    return {"id": s["id"], "frames": frames, "warp": warp, "lines": [{"id": i, "start": round(t, 3), "dur": round(d, 3)} for i, t, d in zip(ids, r, dur)]}

def make_plan():
    global PAD
    sc = {s["id"]: scene_plan(s) for s in C["scenes"]}
    if C.get("long", True) and C.get("episode", 0) > 1:
        short = MIN_LONG - sum(x["frames"] for x in sc.values()) / FPS; n = sum(len(s["lines"]) for s in C["scenes"] if "seconds" not in s)
        if short > 0 and n: PAD = min(.45, short / n); sc = {s["id"]: scene_plan(s) for s in C["scenes"]}
    outs = []
    if C.get("long", True): outs.append({"id": "long", "w": 1920, "h": 1080, "scenes": [s["id"] for s in C["scenes"]]})
    for sh in C.get("shorts", []): outs.append({"id": f"short-{sh['id']}", "w": 1080, "h": 1920, "scenes": sh["scenes"]})
    for o in outs: o["frames"] = sum(sc[i]["frames"] for i in o["scenes"])
    p = {"fps": FPS, "langs": LANGS, "voice": bool(TIMING), "scenes": sc, "outputs": outs}
    json.dump(p, open(f"{D}/plan.json", "w"), indent=1)
    return p

def starts(plan, out):
    f, r = 0, {}
    for i in out["scenes"]: r[i] = f / FPS; f += plan["scenes"][i]["frames"]
    return r

def real(warp, t):
    if not warp: return t
    for (a0, r0), (a1, r1) in zip(warp, warp[1:]):
        if t <= a1: return r0 + (r1 - r0) * (t - a0) / max(1e-6, a1 - a0)
    return warp[-1][1]

# ---------------------------------------------------------------- sound
def ff(*a): subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", *a], check=True)
def load(path):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def flt(x, f, kind): return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x)
env = lambda n, a, d: np.minimum(1, np.arange(n) / SR / a) * np.exp(-np.arange(n) / SR * d)
rng = np.random.default_rng(7)

_c = {}
def note(kind, midi):
    if (kind, midi) in _c: return _c[kind, midi]
    f = 440 * 2 ** ((midi - 69) / 12)
    n = int(SR * {"mar": .9, "bass": .7, "pad": 2.6, "pluck": .6}[kind]); t = np.arange(n) / SR
    if kind == "mar": x = np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + .3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22) + .1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 55)
    elif kind == "bass": x = (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 4.5)
    elif kind == "pluck": x = sum(np.sin(2 * np.pi * f * h * t) / h ** 1.4 * np.exp(-t * (6 + 5 * h)) for h in range(1, 7))
    else: x = sum(np.sin(2 * np.pi * f * (1 + d) * t) for d in (-.002, .0023)) * .5 * np.clip(t / .5, 0, 1) * np.clip((2.6 - t) / 1.1, 0, 1)
    x[:96] *= np.linspace(0, 1, 96); x[-960:] *= np.linspace(1, 0, 960)
    _c[kind, midi] = x.astype(np.float32); return _c[kind, midi]

MOODS = {  # chords as semitones from the key note; how busy each layer is
    "play": dict(ch=[(0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)], mar=.75, bass=1, sh=1, pad=.25),
    "think": dict(ch=[(9, 12, 16), (5, 9, 12), (0, 4, 7), (7, 11, 14)], mar=.4, bass=.55, sh=.35, pad=.7),
    "tense": dict(ch=[(9, 12, 16), (9, 12, 17), (8, 11, 16), (9, 12, 16)], mar=.25, bass=.9, sh=0, pad=.8),
    "warm": dict(ch=[(5, 9, 12), (0, 4, 7), (5, 9, 12), (7, 11, 14)], mar=.35, bass=.5, sh=.2, pad=1),
}
def music(sections, total):
    """Original computed music (no licence needed). Key and tempo change with every episode."""
    r = np.random.default_rng(sum(map(ord, EP)) * 31)
    key, beat = 48 + int(r.integers(-3, 5)), 60 / int(r.integers(98, 112))
    n = int((total + 1) * SR); out = np.zeros((2, n), np.float32)
    motif = r.choice([0, 1, 2, 1, 2, 0], 8)
    def put(x, t, g, pan):
        i = int(t * SR); m = min(len(x), n - i)
        if m > 0: out[0, i:i + m] += x[:m] * g * (1 - pan); out[1, i:i + m] += x[:m] * g * (1 + pan)
    step, k = beat / 2, 0
    while k * step < total:
        t = k * step; mood = next((m for a, b, m in sections if a <= t < b), "play")
        if mood == "off": k += 1; continue
        M = MOODS.get(mood, MOODS["play"]); bar, s8 = divmod(k, 8); ch = M["ch"][bar % 4]
        if s8 == 0 and M["pad"]:
            for c in ch: put(note("pad", key + 12 + c), t, .05 * M["pad"], .25 * (1 if c % 2 else -1))
        if s8 in (0, 3, 4) and r.random() < M["bass"] * (1 if s8 == 0 else .7): put(note("bass", key - 12 + (ch[0] if s8 != 3 else ch[2] - 12)), t, .26, 0)
        if r.random() < M["mar"] * (1 if s8 % 2 == 0 else .62):
            c = ch[motif[s8]] + (12 if (bar % 2 and s8 > 4) else 0)
            put(note("mar", key + 24 + c), t + r.uniform(0, .008), .12 * r.uniform(.75, 1.1), .3 if k % 2 else -.3)
        if s8 in (2, 6) and M["sh"]: put(note("pluck", key + 12 + ch[1]), t, .055 * M["sh"], -.4); put(note("pluck", key + 12 + ch[2]), t, .055 * M["sh"], .4)
        if M["sh"] and s8 % 2: x = (flt(rng.standard_normal(2600), 6500, "high") * env(2600, .003, 60)).astype(np.float32); put(x, t, .035 * M["sh"], .15)
        k += 1
    f = np.clip((total - np.arange(n) / SR) / 1.6, 0, 1)
    return out * f

def fx(name):
    if ("fx", name) in _c: return _c["fx", name]
    T = lambda s: np.arange(int(s * SR)) / SR
    sw = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)
    if name == "pop": t = T(.12); x = sw(420 + 700 * np.exp(-t * 45)) * np.exp(-t * 38)
    elif name == "tick": t = T(.06); x = np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 95) * .7
    elif name == "ding": t = T(1.3); x = sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * d) for f, a, d in [(1318, .5, 4), (1976, .3, 5), (2637, .16, 8)])
    elif name == "boing": t = T(.55); x = sw(190 + 150 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4) + 160 * t) * np.exp(-t * 5.5)
    elif name == "down": t = T(.8); x = sw(620 * np.exp(-t * 1.7)) * np.exp(-t * 3) * .6
    elif name == "up": t = T(.5); x = sw(330 * np.exp(t * 2.2)) * np.exp(-t * 3.5) * .6
    elif name == "servo": t = T(1.0); x = (sw(210 + 130 * t) + .4 * sw(630 + 390 * t)) * np.clip(t / .08, 0, 1) * np.clip((1 - t) / .15, 0, 1) * .28
    elif name == "whoosh": t = T(.5); e = np.sin(np.pi * np.clip(t / .5, 0, 1)) ** 2; x = (flt(rng.standard_normal(len(t)), [500, 2600], "band")) * e * .9
    elif name == "thud": t = T(.4); x = sw(60 + 90 * np.exp(-t * 30)) * np.exp(-t * 11)
    elif name == "tune":   # five notes of our own: doo-bi doo, pur-ple shoe
        x = np.zeros(int(SR * 3.4), np.float32)
        for at, m in [(0, 76), (.21, 72), (.42, 76), (.84, 79), (1.05, 77), (1.26, 74)]:
            n = note("mar", m) * .8 + 0; b = note("pluck", m - 12); i = int(at * SR); x[i:i + len(n)] += n; x[i:i + len(b)] += b * .5
        x = x[: int(SR * 2.4)]
    else: sys.exit(f"✗ bilinmeyen efekt: {name}")
    x = x * np.minimum(1, np.arange(len(x)) / 60); _c["fx", name] = x.astype(np.float32); return _c["fx", name]

FXVOL = dict(pop=.2, tick=.16, ding=.15, boing=.24, down=.2, up=.18, servo=.2, whoosh=.16, thud=.4, tune=.3)
AUTO = {"focus": "pop", "compare": "pop", "fact": "up", "bars": "up", "moti": "pop", "brain": "ding", "chain": "tick", "outro": "ding", "question": "thud", "crowd": "pop"}
def cues(s, sp):
    """Effects written in the episode, otherwise one small sound whenever something new appears."""
    L = sp["lines"]
    for c in s.get("tune", []): yield L[c.get("on", 0)]["start"] + c.get("add", 0), "tune"
    if "sfx" in s:
        for c in s["sfx"]: yield (real(sp["warp"], c["at"]) if "at" in c else L[c.get("on", 0)]["start"] + c.get("add", 0)), c["s"]
        return
    if s["type"] == "story":   # quiet by default: a sound only where something happens
        if s.get("enter", "cut") != "cut": yield -.18, "whoosh"
        when = lambda x: L[min(x.get("on", 0), len(L) - 1)]["start"] + x.get("add", 0)
        ev = [(when(x["from"]), "pop") for x in s.get("things", []) if x.get("from")] + [(when(x), "pop") for x in s.get("say", [])]
        ev += [(when(a), {"drop": "thud", "bounce": "boing", "gone": "down", "spin": "servo"}[a["do"]]) for x in s.get("things", []) for a in x.get("acts", []) if a.get("do") in ("drop", "bounce", "gone", "spin")]
        ev += [(when(a), {"fall": "down", "hop": "boing", "jump": "boing", "shrink": "down"}[a["do"]]) for x in s.get("cast", []) for a in x.get("acts", [])[1:] if a.get("do") in ("fall", "hop", "jump", "shrink")]
        ev += [(when(f), {"burst": "ding", "quake": "thud", "shock": "ding"}[f["kind"]]) for f in s.get("fx", []) if f["kind"] in ("burst", "quake", "shock")]
        last = -9
        for t, n in sorted(ev):
            if t - last > .45: yield t, n; last = t
        return
    yield 0, "whoosh"
    base = AUTO.get(s["type"])
    if base:
        ons = {(i.get("on", 0), i.get("add", 0)) for key in ("items", "show") for i in s.get(key, [])} or {(s.get("on", s.get("hot", 0)), s.get("add", 0))}
        for on, add in sorted(ons): yield L[on]["start"] + add + .05, base

def ts(t): ms = int(round(t * 1000)); return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"
def srt(plan, out, lang):
    at, cuesx = starts(plan, out), []
    for s in C["scenes"]:
        if s["id"] not in at: continue
        for l, p in zip(s["lines"], plan["scenes"][s["id"]]["lines"]):
            t0, words = at[s["id"]] + p["start"], l[lang].split()
            n = max(1, math.ceil(len(l[lang]) / 60)); size = math.ceil(len(words) / n); done = 0
            for k in range(0, len(words), size):
                w = " ".join(words[k:k + size]); a = t0 + p["dur"] * done / len(l[lang]); done += len(w) + 1
                cuesx.append((a, t0 + p["dur"] * min(1, done / len(l[lang])), w))
    return "\n".join(f"{i + 1}\n{ts(a)} --> {ts(b)}\n{w}\n" for i, (a, b, w) in enumerate(cuesx))

def make_audio(plan):
    os.makedirs(f"{ROOT}/out", exist_ok=True)
    voice = {l: load(f"{D}/narration{'' if l == 'en' else '-de'}.mp3") for l in LANGS} if TIMING else None
    by = {s["id"]: s for s in C["scenes"]}
    for o in plan["outputs"]:
        at, total = starts(plan, o), o["frames"] / FPS; n = int(total * SR) + 1
        sec = [(at[i], at[i] + plan["scenes"][i]["frames"] / FPS, by[i].get("music", "play")) for i in o["scenes"]]
        mus, eff = music(sec, total)[:, :n], np.zeros(n + SR * 2, np.float32)
        for i in o["scenes"]:
            for t, name in cues(by[i], plan["scenes"][i]):
                x = fx(name); a = int(max(0, at[i] + t) * SR)
                if a < n: eff[a:a + len(x)] += x[:len(eff) - a] * FXVOL[name]
        for lang in LANGS:
            v = np.zeros(n, np.float32)
            if voice:
                for i in o["scenes"]:
                    for l in plan["scenes"][i]["lines"]:
                        q = TIMING[l["id"]]; x = voice[lang][int(q["start"] * SR): int((q["start"] + q["duration"] - PAUSE * .55) * SR)].copy()
                        x[:240] *= np.linspace(0, 1, 240); x[-1200:] *= np.linspace(1, 0, 1200)
                        a = int((at[i] + l["start"]) * SR); m = min(len(x), n - a); v[a:a + m] += x[:m]
            hop = 480; e = np.sqrt(np.convolve(np.add.reduceat(v ** 2, np.arange(0, n, hop)) / hop, np.ones(25) / 25, "same"))
            duck = np.interp(np.arange(n), np.arange(len(e)) * hop, 1 - .62 * np.clip(e / .035, 0, 1)).astype(np.float32)
            mix = mus[:, :n] * duck * 1.0 + eff[:n] * .8 + v
            path = f"{ROOT}/out/{EP}-{o['id']}-{lang}"
            subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "256k", path + ".m4a"], input=mix.T.astype(np.float32).tobytes(), check=True)
            open(path + ".srt", "w", encoding="utf-8").write(srt(plan, o, lang))
        print(f"✓ ses: {o['id']} {total:.1f} sn ({', '.join(LANGS)})")

def voice_test():
    """A robot voice instead of Kaggle, only for testing the pipeline (needs espeak-ng)."""
    lines = [(f"{s['id']}-{i + 1}", l) for s in C["scenes"] for i, l in enumerate(s["lines"])]
    raw = {}
    for lang in LANGS:
        for lid, l in lines:
            subprocess.run(["espeak-ng", "-v", "en-us" if lang == "en" else "de", "-s", "150", "-w", "/tmp/v.wav", l[lang]], check=True); raw[lang, lid] = load("/tmp/v.wav")
    slots, cur, tr = {}, 0, {l: [] for l in LANGS}
    for lid, _ in lines:
        d = max(len(raw["en", lid]) / SR, len(raw[LANGS[-1], lid]) / SR / 1.2); slots[lid] = {"start": round(cur, 3), "duration": round(d + PAUSE, 3)}
        for l in LANGS:
            x = raw[l, lid]
            if l == "de" and len(x) / SR > d:
                x.tofile("/tmp/a.f32"); ff("-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "/tmp/a.f32", "-af", f"atempo={len(x) / SR / d:.4f}", "/tmp/b.wav"); x = load("/tmp/b.wav")
            y = np.zeros(int(round((cur + d + PAUSE) * SR)) - int(round(cur * SR)), np.float32); m = min(len(x), len(y)); y[:m] = x[:m]; tr[l].append(y)
        cur += d + PAUSE
    for l in LANGS:
        np.concatenate(tr[l]).tofile("/tmp/t.f32"); ff("-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "/tmp/t.f32", "-b:a", "192k", f"{D}/narration{'' if l == 'en' else '-de'}.mp3")
    json.dump({"total": cur, "scenes": slots}, open(f"{D}/timing.json", "w"), indent=1)

if CMD == "voice-test": voice_test(); sys.exit()
P = make_plan()
if CMD == "plan":
    chunk, langs = 900, LANGS if "--langs=both" in sys.argv else LANGS[:1]
    print(json.dumps([{"out": o["id"], "lang": l, "a": a, "b": min(o["frames"], a + chunk) - 1} for o in P["outputs"] for l in langs for a in range(0, o["frames"], chunk)]))
elif CMD == "audio": make_audio(P)
elif CMD == "info":
    for o in P["outputs"]: print(f"{o['id']}: {o['frames'] / FPS:.1f} sn")
    for k, s in P["scenes"].items():
        if s["warp"]: print(k, [round((b[1] - a[1]) / max(.01, b[0] - a[0]), 2) for a, b in zip(s["warp"], s["warp"][1:])])
