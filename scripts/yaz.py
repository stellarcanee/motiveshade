"""Lets Claude write, audits the result and sends every problem straight back to Claude until nothing is left. python scripts/yaz.py"""
import json, os, re, subprocess, time
from taslak import audit
TOTAL, ROUNDS, T0 = int(os.environ.get("SURE_DK", 300)) * 60, 8, time.time()
TOKEN = os.environ.pop("CLAUDE_CODE_OAUTH_TOKEN", "")   # only the claude process gets it, never the checks
ALLOW = "Read,Write,Edit,Glob,Grep,WebSearch,WebFetch,Bash(npx tsc --noEmit),Bash(node scripts/check.mjs *),Bash(node scripts/preview.mjs *),Bash(python scripts/build.py plan *),Bash(python scripts/build.py info *),Bash(node scripts/nesne.mjs *),Bash(ls *)"
DENY = ",".join(f"{t}({p})" for p in ("scripts/**", ".github/**", "kaggle/**", "package.json", "package-lock.json") for t in ("Edit", "Write"))

def claude(prompt, more):
    cmd = ["claude", *(["-c"] if more else []), "-p", prompt, *(["--model", os.environ["MODEL"]] if os.environ.get("MODEL") else []), "--permission-mode", "acceptEdits", "--allowedTools", ALLOW, "--disallowedTools", DENY]
    try: r = subprocess.run(cmd, capture_output=True, text=True, timeout=max(60, TOTAL - (time.time() - T0)), env={**os.environ, "CLAUDE_CODE_OAUTH_TOKEN": TOKEN})
    except subprocess.TimeoutExpired: return "sure", "süre doldu"
    out = (r.stdout + "\n" + r.stderr).strip(); print(out[-3000:], flush=True)
    if r.returncode == 0: return "ok", out
    return ("sinir" if re.search(r"limit|quota|overloaded|\b(429|529)\b", out, re.I) else "hata"), out

def restore(): subprocess.run(["git", "checkout", "-q", "HEAD", "--", "scripts", "package.json", "package-lock.json", ".github", "kaggle"])
os.makedirs("out", exist_ok=True)
def save(d, last): json.dump({"durum": d, "son": last[-600:]}, open("out/yaz.json", "w"), ensure_ascii=False)

if not TOKEN: save("hata", "CLAUDE_CODE_OAUTH_TOKEN eksik"); raise SystemExit("CLAUDE_CODE_OAUTH_TOKEN eksik")
prompt, more, errors, judged = open("scripts/gorev.md", encoding="utf-8").read(), False, 0, False
for i in range(ROUNDS):
    state, out = claude(prompt, more); restore()
    if state in ("sinir", "sure"):
        ok = judged and not audit()[1]   # stopped during the polish of a draft that already passed
        save("tamam" if ok else state, "" if ok else out); break
    if state == "hata":
        errors += 1
        if errors > 2: save("hata", out); break
        time.sleep(int(os.environ.get("ARA_SN", 60))); continue
    ep, problems = audit(); print(f"== tur {i + 1}: {ep} {'tamam' if not problems else problems}", flush=True)
    if not problems and judged: save("tamam", ""); break
    if not problems:   # one round with fresh eyes before the owner sees it
        judged, more = True, False; save("eksik", ""); prompt = open("scripts/elestirmen.md", encoding="utf-8").read().replace("<id>", ep); continue
    more = True; save("eksik", "\n".join(problems))
    prompt = "The automatic check of your episode still finds problems. Fix every one of them now, without asking. If the video is too short, add real content (a new experiment, twist or example with a source), never repetition or slower talking. If it is too long or repetitive, cut. Then run the checks and the preview again and look at the pictures.\n\n" + "\n\n".join(problems)
