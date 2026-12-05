"""Batch-build Dear Claude episodes 3-10: generate natural voices (robust, with timeout+fallback),
assemble voice.wav, and write ep.json + timeline.json for each. Then render/sound are run separately."""
import asyncio, edge_tts, subprocess, json, os
ENG = os.path.dirname(os.path.abspath(__file__))
SR = 48000
DEV_M, CLA_M = "en-US-BrianMultilingualNeural", "en-US-AndrewMultilingualNeural"
DEV_S, CLA_S = "en-US-BrianNeural", "en-US-AndrewNeural"
DEV_RATE, CLA_RATE = "+3%", "-4%"
CODE, DIM, GOODT = "#d6dcea", "#8aa0c8", "#b6f0c8"

def L(bad, good, tag): return {"bad": [[bad, CODE]], "good": [[good, GOODT]], "tag": tag}

# project-dir, terminal-slug, metric, 3 lines, 9 dialog [sp, spoken, caption]
SPECS = [
 ("dear-growth", "growth", ("VIEWS (24h)", "0", "14.2k"), [
   L("title: \"Dev log #14\"", "title: \"I deleted 4,000 lines\"", "NO HOOK"),
   L("posted 3:00 AM", "posted 9 AM + a question", "DEAD TIMING"),
   L("replies: ignored", "reply to everyone < 1h", "NO LOOP")], [
   ("dev","Claude, why can't I get an audience?","Why can't I get an audience?"),
   ("dev","I post every single day. It's just crickets.","I post daily. Just crickets."),
   ("cla","Let's see your last post. The title has no hook.","Your title has no hook."),
   ("cla","You posted at 3 AM, and gave no reason to reply.","3 AM. No reason to reply."),
   ("dev","So I'm shouting into the void.","So I'm shouting into the void."),
   ("cla","Not anymore. Watch this.","Not anymore. Watch."),
   ("cla","A real hook. Human timing. Answer every comment.","Hook. Timing. Answer everyone."),
   ("cla","Zero views, turning into fourteen thousand.","0 views → 14,000."),
   ("dev","...people are actually showing up.","...people actually showed up.")]),

 ("dear-api", "api", ("LATENCY", "3200ms", "80ms"), [
   L("users.map(u => db.get(u.id))", "db.getMany(ids) // 1 trip", "N+1 QUERY"),
   L("SELECT * FROM orders", "INDEX (user_id) added", "NO INDEX"),
   L("no cache", "cache(60s)", "EVERY REQUEST")], [
   ("dev","Claude, why is my app so slow?","Why is my app so slow?"),
   ("dev","One page takes three whole seconds to load.","One page takes 3 seconds."),
   ("cla","Here. You're calling the database inside a loop.","You query inside a loop."),
   ("cla","No index, no cache. Every click does real work.","No index. No cache."),
   ("dev","So it repeats the same work a thousand times.","Same work, a thousand times."),
   ("cla","It did. One moment.","It did. One moment."),
   ("cla","Batch the query. Add an index. Cache the rest.","Batch. Index. Cache."),
   ("cla","Three thousand milliseconds, down to eighty.","3200ms → 80ms."),
   ("dev","...it's instant now.","...it's instant now.")]),

 ("dear-ci", "ci", ("CI PIPELINE", "FAILED", "PASSED"), [
   L("Type 'string' not 'number'", "Number(input)", "TYPE ERROR"),
   L("Cannot find module 'zod'", "npm i zod", "MISSING DEP"),
   L("test timeout 5000ms", "await + mock", "FLAKY TEST")], [
   ("dev","Claude, why does my build keep failing?","Why does my build keep failing?"),
   ("dev","It's been red for two hours. I'm losing it.","Red for 2 hours."),
   ("cla","Line forty-one. A string where a number should be.","Line 41: string vs number."),
   ("cla","And one package was never installed.","A package was never installed."),
   ("dev","So it never had a chance.","So it never had a chance."),
   ("cla","Small fixes. Watch the pipeline.","Small fixes. Watch."),
   ("cla","Parse the input. Install the package. Steady the test.","Parse. Install. Stabilize."),
   ("cla","Red, turning green.","Red → green."),
   ("dev","...it passed. Finally.","...it passed. Finally.")]),

 ("dear-web", "web", ("BUNDLE SIZE", "8.4MB", "240KB"), [
   L("import _ from 'lodash'", "import pick from 'lodash/pick'", "WHOLE LIB"),
   L("import moment from 'moment'", "native Intl.DateTimeFormat", "300KB DATE"),
   L("no code splitting", "lazy() per route", "ONE BUNDLE")], [
   ("dev","Claude, why is my bundle eight megabytes?","Why is my bundle 8MB?"),
   ("dev","The page takes forever just to start.","The page takes forever to start."),
   ("cla","You're importing entire libraries for one function.","Whole libs for one function."),
   ("cla","And everything ships in a single bundle.","Everything in one bundle."),
   ("dev","So users download my whole node_modules.","Users download node_modules."),
   ("cla","Basically. Watch.","Basically. Watch."),
   ("cla","Import only what you use. Drop moment. Split routes.","Import less. Drop moment. Split."),
   ("cla","Eight megabytes, down to two hundred kilobytes.","8.4MB → 240KB."),
   ("dev","...it loads instantly now.","...it loads instantly now.")]),

 ("dear-aws", "aws", ("AWS BILL", "$4,210", "$12"), [
   L("while(true){ invoke(fn) }", "queue + backoff", "RUNAWAY LOOP"),
   L("Lambda: 10GB RAM", "512MB is enough", "OVERSIZED"),
   L("logs: never expire", "retention: 14 days", "INFINITE LOGS")], [
   ("dev","Claude, why did my AWS bill explode?","Why did my AWS bill explode?"),
   ("dev","Four thousand dollars. Overnight. I feel sick.","$4,000. Overnight."),
   ("cla","Found it. A function calling itself in a loop.","A function calls itself."),
   ("cla","Oversized memory, and logs that never expire.","Oversized. Logs never expire."),
   ("dev","So it was quietly burning money all night.","Burning money all night."),
   ("cla","It was. Let me stop the bleeding.","Let me stop the bleeding."),
   ("cla","Kill the loop. Right-size it. Expire the logs.","Kill loop. Right-size. Expire."),
   ("cla","Four thousand dollars, down to twelve.","$4,210 → $12."),
   ("dev","...I can breathe again.","...I can breathe again.")]),

 ("dear-deploy", "deploy", ("ENVIRONMENTS", "1/5", "5/5"), [
   L("node: whatever's installed", ".nvmrc -> node 20", "NO VERSION"),
   L("works locally only", "Dockerfile added", "NO CONTAINER"),
   L("env vars: hardcoded", ".env + CI secrets", "HIDDEN CONFIG")], [
   ("dev","Claude, why does it only work on my machine?","Why does it only work for me?"),
   ("dev","It runs perfectly here and breaks everywhere else.","Perfect here, broken elsewhere."),
   ("cla","You're on a different Node version than your server.","Different Node than the server."),
   ("cla","No container, and your config is hardcoded.","No container. Hardcoded config."),
   ("dev","So 'it works for me' means nothing.","'Works for me' means nothing."),
   ("cla","Right. Let's make it run anywhere.","Let's make it run anywhere."),
   ("cla","Pin the version. Add a Dockerfile. Externalize config.","Pin. Containerize. Externalize."),
   ("cla","One environment, now all five.","1 of 5 → 5 of 5."),
   ("dev","...it runs the same everywhere.","...same everywhere now.")]),

 ("dear-node", "node", ("CPU", "100%", "2%"), [
   L("/(a+)+$/", "/a+$/", "CATASTROPHIC"),
   L("regex on user input", "cap input length", "NO LIMIT"),
   L("runs on main thread", "validate early", "BLOCKS ALL")], [
   ("dev","Claude, why is one request pinning my CPU to a hundred?","One request pins my CPU to 100%."),
   ("dev","A single user froze my entire server.","One user froze the whole server."),
   ("cla","Your regex backtracks forever on crafted input.","Your regex backtracks forever."),
   ("cla","It runs on every request, with no length limit.","No input limit. Every request."),
   ("dev","So one string can take the whole app down.","One string kills the app."),
   ("cla","A classic ReDoS. One edit.","Classic ReDoS. One edit."),
   ("cla","Rewrite the pattern. Cap the input. Fail fast.","Rewrite. Cap. Fail fast."),
   ("cla","CPU from a hundred percent, down to two.","CPU 100% → 2%."),
   ("dev","...the server's calm again.","...the server is calm again.")]),

 ("dear-skills", "my-claude", ("MISSING SKILLS", "7", "0"), [
   L("copy-pasting the same prompt", "/review as a skill", "NO WORKFLOW"),
   L("re-explaining my stack daily", "CLAUDE.md added", "NO MEMORY"),
   L("deploying by hand", "/ship skill", "MANUAL")], [
   ("dev","Claude, everyone has a skill for this but me.","Everyone has a skill but me."),
   ("dev","I keep doing the same things by hand, over and over.","Same things, by hand, daily."),
   ("cla","Because you never saved them. Look.","You never saved them."),
   ("cla","The same prompt, the same context, every day.","Same prompt. Same context. Daily."),
   ("dev","So I've been reinventing my own wheel.","Reinventing my own wheel."),
   ("cla","Let's fix that. Watch.","Let's fix that. Watch."),
   ("cla","Your review, your setup, your deploy — now skills.","Review. Setup. Deploy → skills."),
   ("cla","Seven missing, down to zero.","7 missing → 0."),
   ("dev","...it finally feels like mine.","...it finally feels like mine.")]),
]

async def save(voice, rate, text, out):
    await asyncio.wait_for(edge_tts.Communicate(text, voice, rate=rate).save(out), timeout=25)
async def gen(out, sp, text):
    vm, vs, rate = (DEV_M, DEV_S, DEV_RATE) if sp == "dev" else (CLA_M, CLA_S, CLA_RATE)
    for v in (vm, vm, vm, vm, vs, vs):
        try:
            await save(v, rate, text, out)
            if os.path.getsize(out) > 1500: return "M" if v in (vm,) else "S"
        except Exception: await asyncio.sleep(0.6)
    return "FAIL"

def sh(c): subprocess.run(c, check=True)
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip())

async def build(spec):
    pdir, slug, metric, lines, dialog = spec
    base = f"{ENG}/projects/{pdir}"; parts = f"{base}/audio/parts"
    os.makedirs(parts, exist_ok=True)
    res = []
    for i, (sp, spoken, cap) in enumerate(dialog):
        res.append(await gen(f"{parts}/l{i:02d}.mp3", sp, spoken))
    # assemble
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
