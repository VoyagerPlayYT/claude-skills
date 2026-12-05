"""Batch-build Dear Claude episodes 11-15 (second wave). Same pipeline as build_all.py."""
import asyncio, edge_tts, subprocess, json, os
ENG = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DEV_M, CLA_M = "en-US-BrianMultilingualNeural", "en-US-AndrewMultilingualNeural"
DEV_S, CLA_S = "en-US-BrianNeural", "en-US-AndrewNeural"
DEV_RATE, CLA_RATE = "+3%", "-4%"
CODE, DIM, GOODT = "#d6dcea", "#8aa0c8", "#b6f0c8"

def L(bad, good, tag): return {"bad": [[bad, CODE]], "good": [[good, GOODT]], "tag": tag}

SPECS = [
 ("dear-leak", "leak", ("MEMORY", "14.2GB", "180MB"), [
   L("cache[key] = data // forever", "new LRUCache({ max: 500 })", "UNBOUNDED"),
   L("setInterval(poll, 1000)", "clearInterval on unmount", "NEVER CLEARED"),
   L("listeners: 48,912", "removeListener() added", "LEAKED HANDLERS")], [
   ("dev","Claude, why does my app crash every single night?","Why does my app crash every night?"),
   ("dev","It runs fine all day, then dies at 3 AM.","Fine all day. Dead at 3 AM."),
   ("cla","Your memory climbs and never comes back down.","Memory climbs. Never drops."),
   ("cla","A cache with no limit, and timers you never clear.","No cache limit. Timers never cleared."),
   ("dev","So it eats itself alive while I sleep.","It eats itself while I sleep."),
   ("cla","Every night. Let me cap it.","Every night. Let me cap it."),
   ("cla","Bound the cache. Clear the timers. Drop the listeners.","Bound. Clear. Drop."),
   ("cla","Fourteen gigabytes, down to one eighty.","14.2GB → 180MB."),
   ("dev","...it survived the night.","...it survived the night.")]),

 ("dear-secrets", "secrets", ("EXPOSED KEYS", "23", "0"), [
   L("git add .env", "echo .env >> .gitignore", "COMMITTED SECRET"),
   L("API_KEY = \"sk-live-7f2a...\"", "process.env.API_KEY", "HARDCODED"),
   L("history: 412 commits", "rotated + purged", "STILL IN HISTORY")], [
   ("dev","Claude, how did someone get my API keys?","How did someone get my API keys?"),
   ("dev","I woke up to charges I never made.","Charges I never made."),
   ("cla","Your dot-env file is in your public repo.","Your .env is in a public repo."),
   ("cla","Twenty-three live keys, hardcoded and committed.","23 live keys. Committed."),
   ("dev","So I published my own passwords.","I published my own passwords."),
   ("cla","Bots scan for this in seconds. Moving fast.","Bots find this in seconds."),
   ("cla","Rotate every key. Purge the history. Ignore the file.","Rotate. Purge. Ignore."),
   ("cla","Twenty-three exposed, down to zero.","23 exposed → 0."),
   ("dev","...nothing's leaking anymore.","...nothing is leaking now.")]),

 ("dear-tests", "tests", ("COVERAGE", "0%", "94%"), [
   L("// TODO: write tests", "checkout.test.ts (31 cases)", "NO TESTS"),
   L("tested by hand, sometimes", "npm test on every push", "MANUAL ONLY"),
   L("found in production", "caught in 400ms", "USERS DEBUG")], [
   ("dev","Claude, why does every deploy break something?","Why does every deploy break something?"),
   ("dev","My users find the bugs before I do.","Users find bugs before I do."),
   ("cla","Because nothing checks your code but you.","Nothing checks your code but you."),
   ("cla","Zero percent coverage. Your users are your test suite.","0% coverage. Users are the tests."),
   ("dev","So I ship and pray.","So I ship and pray."),
   ("cla","Let's end that. Watch.","Let's end that. Watch."),
   ("cla","Cover checkout. Run on every push. Fail before prod.","Cover. Automate. Fail early."),
   ("cla","Zero percent, now ninety-four.","0% → 94%."),
   ("dev","...it caught a bug before I did.","...it caught a bug before I did.")]),

 ("dear-forgot", "my-code", ("CODE I UNDERSTAND", "12%", "100%"), [
   L("pasted 400 lines, never read", "read + renamed every function", "NO IDEA WHY"),
   L("can't debug it without AI", "explain first, then I type", "ZERO CONTEXT"),
   L("asked AI for a for-loop", "wrote it myself", "SKILL ROT")], [
   ("dev","Claude, I don't think I can code without you anymore.","I can't code without you anymore."),
   ("dev","I open an empty file and just freeze.","I open an empty file and freeze."),
   ("cla","Look at what you shipped yesterday. You never read it.","You never read what you shipped."),
   ("cla","Four hundred lines, and you can't explain one of them.","400 lines. You can't explain one."),
   ("dev","So I'm not a developer. I'm a paste button.","So I'm just a paste button."),
   ("cla","Not yet. Let's change how we work.","Not yet. Let's change this."),
   ("cla","I explain it. You type it. You own it.","I explain. You type. You own it."),
   ("cla","Twelve percent understood, now all of it.","12% → 100%."),
   ("dev","...I wrote that function myself.","...I wrote that one myself.")]),

 ("dear-git", "git", ("LOST COMMITS", "63", "0"), [
   L("git push --force", "git push --force-with-lease", "OVERWROTE TEAM"),
   L("git reset --hard // oops", "git reflog -> recovered", "63 COMMITS GONE"),
   L("everyone commits to main", "branch + PR required", "NO BRANCHES")], [
   ("dev","Claude, I think I just deleted my whole team's work.","I deleted my team's work."),
   ("dev","One force push and two weeks vanished.","One force push. Two weeks gone."),
   ("cla","Breathe. Git almost never actually deletes anything.","Breathe. Git rarely deletes."),
   ("cla","Sixty-three commits are still sitting in your reflog.","63 commits are in your reflog."),
   ("dev","Wait. They're not gone?","Wait — they're not gone?"),
   ("cla","Not gone. Watch.","Not gone. Watch."),
   ("cla","Recover from reflog. Force-with-lease. Protect main.","Recover. Lease. Protect."),
   ("cla","Sixty-three lost, down to zero.","63 lost → 0."),
   ("dev","...everything's back. I owe you one.","...everything is back.")]),
]

async def save(voice, rate, text, out):
    await asyncio.wait_for(edge_tts.Communicate(text, voice, rate=rate).save(out), timeout=28)

def valid(p):
    if not os.path.exists(p) or os.path.getsize(p) < 1500: return False
    r = subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],
                       capture_output=True, text=True)
    try: return float(r.stdout.strip()) > 0.3
    except Exception: return False

async def gen(out, sp, text):
    vm, vs, rate = (DEV_M, DEV_S, DEV_RATE) if sp == "dev" else (CLA_M, CLA_S, CLA_RATE)
    for v in [vm, vm, vs, vm, vs, vm, vs, vm, vs, vm, vs, vm, vs, vm]:
        try:
            await save(v, rate, text, out)
            if valid(out): return "M" if v == vm else "S"
        except Exception: pass
        await asyncio.sleep(2.2)
    return "FAIL"

def sh(c): subprocess.run(c, check=True)
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip())

async def build(spec):
    pdir, slug, metric, lines, dialog = spec
    base = f"{ENG}/projects/{pdir}"; parts = f"{base}/audio/parts"
    os.makedirs(parts, exist_ok=True)
    res = []
    for i, (sp, spoken, cap) in enumerate(dialog):
        mp3 = f"{parts}/l{i:02d}.mp3"
        res.append("ok" if valid(mp3) else await gen(mp3, sp, spoken))
    bad = [i for i in range(len(dialog)) if not valid(f"{parts}/l{i:02d}.mp3")]
    if bad:
        print(pdir, "INVALID", bad, "- not assembled"); return
    durs = []
    for i in range(len(dialog)):
        sh(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",f"{parts}/l{i:02d}.mp3","-ar",str(SR),"-ac","1",f"{parts}/l{i:02d}.wav"]); durs.append(dur(f"{parts}/l{i:02d}.mp3"))
    sps = [d[0] for d in dialog]
    gaps = [(2.4 if i == len(dialog)-1 else (0.5 if sps[i] != sps[i+1] else 0.35)) for i in range(len(dialog))]
    lead = 0.3
    def sil(x, p): sh(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","lavfi","-i",f"anullsrc=r={SR}:cl=mono","-t",f"{x:.3f}",p])
    sil(lead, f"{parts}/lead.wav"); order = [f"{parts}/lead.wav"]; starts = []; cur = lead
    for i in range(len(dialog)):
        starts.append(round(cur,3)); order.append(f"{parts}/l{i:02d}.wav"); cur += durs[i]
        sil(gaps[i], f"{parts}/g{i:02d}.wav"); order.append(f"{parts}/g{i:02d}.wav"); cur += gaps[i]
    with open(f"{base}/audio/_concat.txt","w") as fo:
        for p in order: fo.write(f"file '{p}'\n")
    sh(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",f"{base}/audio/_concat.txt","-ar",str(SR),"-ac","1",f"{base}/audio/voice.wav"])
    ends = [round(starts[i]+durs[i],3) for i in range(len(dialog))]
    beats = [{"sp": dialog[i][0], "start": starts[i], "end": ends[i], "cap": dialog[i][2]} for i in range(len(dialog))]
    ep = {"slug": slug, "total": round(cur,3), "fixAt": round(ends[5],3),
          "metric": {"label": metric[0], "from": metric[1], "to": metric[2]}, "lines": lines, "beats": beats}
    json.dump(ep, open(f"{base}/ep.json","w"), indent=1)
    json.dump({"total": ep["total"]}, open(f"{base}/timeline.json","w"))
    print(pdir, "voices", res, "total", ep["total"])

async def main():
    for spec in SPECS: await build(spec)
    print("ALL BUILT")
asyncio.run(main())
