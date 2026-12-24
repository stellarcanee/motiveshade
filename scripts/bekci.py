"""Watchman: restarts whatever stopped because of a limit or an outage, and starts the next queued topic."""
import json, os, subprocess, time
from datetime import datetime
REPO, OWNER = os.environ["GITHUB_REPOSITORY"], os.environ["GITHUB_REPOSITORY_OWNER"]
gh = lambda *a: subprocess.run(["gh", *a], capture_output=True, text=True, check=True).stdout
HOURS, MAX = {"devam": 1, "ses": 3, "video": 1}, {"devam": 60, "ses": 60, "video": 6}
BUSY = {"yaziliyor", "bekliyor-devam", "onay-bekliyor"}
issues = [i for i in json.loads(gh("api", f"repos/{REPO}/issues?state=open&per_page=100")) if "pull_request" not in i and i["user"]["login"] == OWNER and i["title"].startswith("Bölüm")]
label = lambda i: {l["name"] for l in i["labels"]}
hours = lambda t: (time.time() - datetime.fromisoformat(t.replace("Z", "+00:00")).timestamp()) / 3600
for i in issues:   # a writing run that vanished without a trace
    if "yaziliyor" in label(i) and hours(i["updated_at"]) > 7:
        gh("issue", "edit", str(i["number"]), "-R", REPO, "--remove-label", "yaziliyor", "--add-label", "bekliyor-devam"); i["labels"] = [{"name": "bekliyor-devam"}]
def start(no, cmd, text):
    gh("issue", "comment", str(no), "-R", REPO, "-b", text); gh("workflow", "run", "bolum.yml", "-R", REPO, "-f", f"sayfa={no}", "-f", f"komut={cmd}"); print(no, cmd)
for i in issues:
    for cmd in ("devam", "ses", "video"):
        if f"bekliyor-{cmd}" not in label(i): continue
        com = json.loads(gh("api", f"repos/{REPO}/issues/{i['number']}/comments?per_page=100", "--paginate", "--slurp")); com = [c for p in com for c in p]
        human = max([k for k, c in enumerate(com) if c["user"]["login"] == OWNER], default=-1); tries = sum("🔁" in c["body"] for c in com[human + 1:]); unfit = sum("🔧" in c["body"] for c in com[human + 1:])
        if hours((com[-1] if com else i)["created_at"]) < min(6, HOURS[cmd] + tries // 6) * .9: continue
        if tries >= MAX[cmd] or unfit >= 3:   # limits cost nothing to wait for, failed repairs do
            gh("issue", "edit", str(i["number"]), "-R", REPO, "--remove-label", f"bekliyor-{cmd}"); gh("issue", "comment", str(i["number"]), "-R", REPO, "-b", "🆘 Defalarca denedim ama bunu kendim çözemedim. Bu sayfanın bağlantısını Claude'a gönder."); continue
        start(i["number"], cmd, f"🔁 Kendiliğinden yeniden deniyorum ({tries + 1}/{MAX[cmd]}).")
if not any(BUSY & label(i) for i in issues):
    queue = sorted((i for i in issues if "sirada" in label(i)), key=lambda i: i["number"])
    if queue: start(queue[0]["number"], "yaz", "▶️ Sıra bu bölümde.")
