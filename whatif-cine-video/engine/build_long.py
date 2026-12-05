"""Build a Dear Claude long-form tutorial: narration per segment (robust edge-tts), assemble voice.wav,
write long.json (segments with start/dur + visual payload). usage: python build_long.py p1|p2"""
import asyncio, edge_tts, subprocess, json, os, sys
ENG = os.path.dirname(os.path.abspath(__file__)); SR = 48000
VOICE_M, VOICE_S = "en-US-AndrewMultilingualNeural", "en-US-AndrewNeural"
RATE = "-2%"
CODE, DIM, GREEN, RED, BLUE, ORANGE, GOLD = "#d6dcea", "#8aa0c8", "#7CF29A", "#FF6A5A", "#8CC8FF", "#F2A24A", "#F2C14E"
def c(t, col=CODE): return [[t, col]]            # one-color code line

P1 = ("long-p1", "PART 1", [
 {"type":"hook","narr":"You open Claude Code, you type fix it, and it does something. Just not what you meant. So you try again, and again, and slowly you decide the thing is kind of dumb. Here is the secret nobody tells you: it is almost never the model. It is your setup. Three things turn Claude from a slot machine into a senior engineer who already knows your codebase. Let me show you all three.","text":"Stop fighting|Claude Code.","sub":"SET IT UP RIGHT"},
 {"type":"model","narr":"Think of it as three layers. Instructions, the rules it reads every single time. Prompts, what you want right now. And skills, how you do the things you do over and over. Almost everyone lives in the middle layer and ignores the other two, then wonders why Claude keeps forgetting everything.","blocks":[{"label":"RULES","color":BLUE},{"label":"PROMPTS","color":ORANGE},{"label":"SKILLS","color":GREEN}],"text":"Most people only use the middle one."},
 {"type":"title","narr":"Layer one: your instructions file. This is the biggest free win.","num":"1","title":"CLAUDE.md"},
 {"type":"code","narr":"Drop a file called CLAUDE dot M D in your repo root, and Claude loads it into context automatically, before you say a single word. This is where you stop explaining your project five times a day. Put your stack, your commands, and your hard nevers.","file":"CLAUDE.md","lines":[c("# Project: payments-api",DIM),c("Stack: Node 20, Postgres, Drizzle."),c("Test: pnpm test   Lint: pnpm lint"),c("Rules:",DIM),c("- never edit /generated",GREEN),c("- every endpoint needs a test",GREEN),c("- use the logger, never console.log",GREEN)]},
 {"type":"point","narr":"Say it once, and Claude obeys it on every task, in every session. No more repeating your conventions. But keep it short and high signal, because this file is loaded every time, so it costs tokens. Bullet points, not essays.","text":"Say it once.|Claude obeys it every time.","sub":"it's always loaded — keep it tight"},
 {"type":"point","narr":"Do not have one yet? Run slash init, and Claude reads your codebase and drafts a CLAUDE dot M D for you. Then you just trim it. Thirty seconds, and the thing finally understands your project.","text":"/init|and Claude drafts it for you.","sub":"then trim it to the essentials"},
 {"type":"code","narr":"And it is not just one file. A CLAUDE dot M D in a subfolder adds rules that only apply there. One in your home config applies to every project you touch. Project rules, folder rules, and your personal defaults, all stacked.","file":"where CLAUDE.md lives","lines":[c("~/.claude/CLAUDE.md",GOLD),c("   your personal defaults",DIM),c("./CLAUDE.md",GOLD),c("   this project's rules",DIM),c("packages/api/CLAUDE.md",GOLD),c("   rules just for the api",DIM)]},
 {"type":"point","narr":"And for a quick one off fact, you do not even open the file. Start a line in chat with a hash, and Claude saves it to memory for next time. Small thing, saves you constantly.","text":"Start a line with #|to save a memory instantly.","sub":""},
 {"type":"title","narr":"Layer two: the prompt itself. Same model, very different results.","num":"2","title":"How to ask"},
 {"type":"split","narr":"Look at these two. Same bug, same model. One gets you a shrug, the other gets you a fix. The only difference is how much you told it.","left":{"label":"VAGUE","lines":[c("fix the login bug")]},"right":{"label":"SHARP","lines":[c("login fails with 2FA on."),c("repro: login to 500 on /verify."),c("fix auth/verify.ts,"),c("keep the flow, add a test.")]}},
 {"type":"model","narr":"Four things make that difference. Context, the error and how to reproduce it. A target, point at the files so it does not have to guess. Done, say what finished looks like. And for anything big, ask for a plan first.","blocks":[{"label":"CONTEXT","color":BLUE},{"label":"TARGET","color":ORANGE},{"label":"DONE","color":GREEN},{"label":"PLAN","color":GOLD}],"text":"What every good prompt gives Claude."},
 {"type":"point","narr":"That plan step is the one people skip. Hit plan mode, Claude lays out the steps, you read them, you approve, and only then it writes code. One habit, and you stop getting two hundred lines in completely the wrong direction.","text":"Plan first.|Approve. Then it codes.","sub":"your best defense against wasted work"},
 {"type":"code","narr":"Two more tricks. Point at files directly with an at sign, so Claude reads the right code instead of searching blindly. And give it an example of the output you want. Claude matches patterns, so one example beats a paragraph of description.","file":"a sharp prompt","lines":[c("add pagination to @api/users.ts"),c("match the style of @api/orders.ts"),c("",DIM),c("# one example > a paragraph",GREEN)]},
 {"type":"point","narr":"And do not dump the whole feature in one message. Small step, check the result, next step. You are the senior reviewer. Claude is a very fast pair of hands. Keep your hand on the wheel.","text":"You are the reviewer.|Claude is the hands.","sub":"small steps — verify — repeat"},
 {"type":"title","narr":"Layer three, the one almost nobody turns on. Skills.","num":"3","title":"Skills"},
 {"type":"code","narr":"A skill is a reusable instruction pack that Claude pulls in automatically when the task fits. It is just a folder with a SKILL dot M D inside. You write down how you do a thing once, and you never explain it again.","file":".claude/skills/pr-review/SKILL.md","lines":[c("---",DIM),c("name: pr-review"),c("description: Review a PR for bugs,"),c("  missing tests, our conventions"),c("---",DIM),c("Steps: run the diff, check errors,"),c("verify tests, flag console.log...")]},
 {"type":"point","narr":"That description line is the magic. Claude reads it, and when you ask it to review a PR, it invokes the skill on its own. No command needed. Or you can call it directly with a slash, P R review. Automatic when it fits, manual when you want.","text":"Claude runs it automatically.|Or type /pr-review.","sub":"the same workflow, every time"},
 {"type":"code","narr":"And skills are not just text. A skill can bundle scripts, templates, checklists, whatever the workflow needs. Here is a deploy skill that runs real steps, the same way, every single time, for you and for your whole team.","file":".claude/skills/deploy/SKILL.md","lines":[c("name: deploy",CODE),c("description: Ship to prod safely",CODE),c("---",DIM),c("1. run tests + typecheck",GREEN),c("2. bump version, tag",GREEN),c("3. deploy, then smoke-test",GREEN)]},
 {"type":"point","narr":"Do not want to write one by hand? Just tell Claude: turn this workflow into a skill. Or use the skill creator. And there are whole marketplaces of ready made skills you can install with slash plugin.","text":"“Turn this into a skill.”|Or install with /plugin.","sub":"commit it to your repo — the team gets it too"},
 {"type":"title","narr":"Quick one: three mistakes that quietly waste your time.","num":"!","title":"3 mistakes"},
 {"type":"model","narr":"One, the giant prompt, five tasks at once, so you cannot tell what broke. Two, no verification, you never told it how to check its own work. Three, a stale CLAUDE dot M D that still describes last month's stack. Fix those three and everything gets smoother.","blocks":[{"label":"GIANT PROMPT","color":RED},{"label":"NO CHECK","color":RED},{"label":"STALE RULES","color":RED}],"text":"Avoid these and Claude stays sharp."},
 {"type":"model","narr":"So, put the three layers together. Your CLAUDE dot M D gives Claude your rules. A sharp prompt gives it the target for right now. And your skills give it your playbook for the recurring stuff.","blocks":[{"label":"RULES","color":BLUE},{"label":"TARGET","color":ORANGE},{"label":"PLAYBOOK","color":GREEN}],"text":"Now 'fix it' actually means something."},
 {"type":"outro","narr":"Set up those three today, and tomorrow you will stop arguing with your tools. Which one are you missing right now, instructions, prompts, or skills? Tell me in the comments. And in part two, we go deeper, subagents, M C P, and hooks. See you there.","text":"Which one are you missing?|Tell me below 👇","sub":"PART 2: SUBAGENTS · MCP · HOOKS"},
])

P2 = ("long-p2", "PART 2", [
 {"type":"hook","narr":"Part one made Claude reliable. Your CLAUDE dot M D, sharp prompts, a few skills. Part two makes it scale, like a whole engineering team, working in parallel, wired into your real tools, and enforcing your rules automatically. Four upgrades most people never turn on, and every one of them removes a different bottleneck.","text":"Claude Code,|like a whole team.","sub":"THE ADVANCED SETUP"},
 {"type":"model","narr":"Here is the map. Subagents give you scale. M C P gives you real data. Hooks enforce your rules. And context control keeps the whole thing sharp. Let us turn them on one at a time.","blocks":[{"label":"SUBAGENTS","color":BLUE},{"label":"MCP","color":ORANGE},{"label":"HOOKS","color":GREEN},{"label":"CONTEXT","color":GOLD}],"text":"Four tools. Four bottlenecks gone."},
 {"type":"title","narr":"Tool one: subagents. This is how you scale past one brain.","num":"1","title":"Subagents"},
 {"type":"code","narr":"Big task? Do not make a single Claude do everything, its context fills up and it loses the thread. Instead, spawn subagents. Each one gets its own fresh context window and works in parallel. One explores the codebase, one writes tests, one reviews.","file":"claude — subagents","lines":[c("you> use a subagent to find every"),c("     call to chargeCard()"),c("",DIM),c("explorer agent   ... scanning",GREEN),c("test agent       ... writing",GREEN),c("review agent     ... checking",GREEN)]},
 {"type":"point","narr":"They fan out, do the work, and report just the result back. Your main conversation stays clean and focused. You are not the one doing every step anymore, you are the orchestrator.","text":"They work in parallel.|You stay the orchestrator.","sub":"each agent gets its own clean context"},
 {"type":"point","narr":"When should you reach for them? Big searches across the whole repo, independent tasks that can run side by side, or anything that would flood your main context with noise. For a tiny one line edit, do not bother, just ask directly.","text":"Use them for big, parallel work.|Not for one-line edits.","sub":""},
 {"type":"title","narr":"Tool two: M C P. This is how Claude touches the real world.","num":"2","title":"MCP"},
 {"type":"code","narr":"M C P connects Claude to your actual tools. Your database, your GitHub, your error tracker, your docs. One command each, and now Claude can reach them directly instead of you copy pasting everything into the chat.","file":"connect your tools","lines":[c("$ claude mcp add postgres"),c("$ claude mcp add github"),c("$ claude mcp add sentry"),c("",DIM),c("3 servers connected",GREEN)]},
 {"type":"point","narr":"Now watch what a prompt can do. Why did checkout fail for user ninety one? Claude pulls the real error from Sentry, reads the real row from the database, and tells you. Not a guess from stale context, the actual data.","text":"Claude reads your real data.|No more copy-paste.","sub":"logs, rows, issues — straight from the source"},
 {"type":"point","narr":"One caution, because this is power. Only connect servers you trust, and check what permissions you give them. An M C P server can read real data and take real actions, so treat it like any dependency, review it first.","text":"Only connect servers you trust.|Review their permissions.","sub":"it reads real data and takes real actions"},
 {"type":"title","narr":"Tool three: hooks. This is how your rules enforce themselves.","num":"3","title":"Hooks"},
 {"type":"code","narr":"A hook runs your own command automatically around Claude's actions. And here is the key, the harness runs it, not Claude, so it fires every time, no matter what. After every edit, format the file and run the related tests. Automatically.","file":".claude/settings.json","lines":[c("\"hooks\": {",DIM),c("  \"PostToolUse\": ["),c("    prettier --write $FILE,",GREEN),c("    pnpm test --related",GREEN),c("  ]"),c("}",DIM)]},
 {"type":"code","narr":"You can also block things before they happen. A pre tool use hook can reject any edit to a protected path, your migrations, your generated files, your secrets. Claude literally cannot touch them.","file":"a guardrail hook","lines":[c("\"PreToolUse\": [",DIM),c("  if $FILE in /migrations:",CODE),c("    deny \"protected path\"",RED),c("]",DIM)]},
 {"type":"point","narr":"So your conventions stop being polite suggestions in a file that Claude might skim. They become guardrails that run on every single action, whether Claude remembers them or not.","text":"Rules that|enforce themselves.","sub":"the harness runs them — always"},
 {"type":"title","narr":"Tool four: context control. This is how you keep it smart.","num":"4","title":"Context"},
 {"type":"point","narr":"Here is a thing people miss. The longer a session runs, the more the context fills with old junk, and a bloated context makes Claude vague and forgetful. A clean context is literally a smarter Claude.","text":"A bloated context|is a dumber Claude.","sub":"keep it focused on the task"},
 {"type":"point","narr":"So, three habits. When a session gets long, run slash compact to summarize it and keep the thread. Start a fresh session for each new task. And at reference only the files that matter, instead of letting it wander the repo.","text":"/compact · fresh sessions · @files","sub":"a focused context is a fast one"},
 {"type":"title","narr":"One more level: let agents work on isolated copies.","num":"+","title":"Worktrees"},
 {"type":"point","narr":"For bigger or riskier work, point agents at separate git worktrees, so each one builds on its own copy of the repo without stepping on your main branch. They work, you review the diff, then you merge. Parallel work, zero chaos.","text":"Isolated copies.|You review, then merge.","sub":"git worktrees + plan mode for risky work"},
 {"type":"model","narr":"So, add it all up. Subagents give you scale. M C P gives you real data. Hooks give you enforcement. Context control gives you focus. That is the jump, from a smart autocomplete to an actual engineering team that works the way you do.","blocks":[{"label":"SCALE","color":BLUE},{"label":"DATA","color":ORANGE},{"label":"RULES","color":GREEN},{"label":"FOCUS","color":GOLD}],"text":"From autocomplete to a team."},
 {"type":"outro","narr":"You do not need all four today. Pick the one bottleneck that hurts most, scale, data, rules, or focus, and turn that one on this week. Which is it for you? Tell me below. And if part one helped, go watch it next. Dear Claude.","text":"Which bottleneck is yours?|Turn one on this week 👇","sub":"DEAR CLAUDE"},
])

def sh(cmd): subprocess.run(cmd, check=True)
def dur(p): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip())
def valid(p):
    try: return os.path.exists(p) and dur(p) > 0.3
    except Exception: return False
async def save(voice, text, out):
    await asyncio.wait_for(edge_tts.Communicate(text, voice, rate=RATE).save(out), timeout=28)
async def gen(out, text):
    voices = [VOICE_M, VOICE_S] * 7           # alternate, be patient against throttling
    for v in voices:
        try:
            await save(v, text, out)
            if valid(out): return
        except Exception: pass
        await asyncio.sleep(2.2)

async def build(spec):
    pdir, part, segs = spec
    base = f"{ENG}/projects/{pdir}"; parts = f"{base}/audio/parts"; os.makedirs(parts, exist_ok=True)
    for i, s in enumerate(segs):
        mp3 = f"{parts}/s{i:02d}.mp3"
        if not valid(mp3): await gen(mp3, s["narr"])
    durs = []
    for i in range(len(segs)):
        sh(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",f"{parts}/s{i:02d}.mp3","-ar",str(SR),"-ac","1",f"{parts}/s{i:02d}.wav"]); durs.append(dur(f"{parts}/s{i:02d}.mp3"))
    # gaps: a touch more before chapter cards and after sections
    gaps = []
    for i, s in enumerate(segs):
        if i == len(segs)-1: gaps.append(1.6)
        else:
            nxt = segs[i+1]["type"]
            gaps.append(0.8 if nxt == "title" else (0.45 if s["type"] in ("code","split") else 0.5))
    lead = 0.3
    def sil(x,p): sh(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","lavfi","-i",f"anullsrc=r={SR}:cl=mono","-t",f"{x:.3f}",p])
    sil(lead, f"{parts}/lead.wav"); order=[f"{parts}/lead.wav"]; starts=[]; cur=lead
    for i in range(len(segs)):
        starts.append(round(cur,3)); order.append(f"{parts}/s{i:02d}.wav"); cur+=durs[i]
        sil(gaps[i], f"{parts}/g{i:02d}.wav"); order.append(f"{parts}/g{i:02d}.wav"); cur+=gaps[i]
    with open(f"{base}/audio/_concat.txt","w") as fo:
        for p in order: fo.write(f"file '{p}'\n")
    sh(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",f"{base}/audio/_concat.txt","-ar",str(SR),"-ac","1",f"{base}/audio/voice.wav"])
    segments=[]
    for i,s in enumerate(segs):
        seg={k:v for k,v in s.items() if k!="narr"}
        seg["start"]=starts[i]; seg["dur"]=round(durs[i]+gaps[i],3)
        segments.append(seg)
    out={"part":part,"total":round(cur,3),"segments":segments}
    json.dump(out, open(f"{base}/long.json","w"), indent=1)
    json.dump({"total":out["total"]}, open(f"{base}/timeline.json","w"))
    print(pdir,"total",out["total"],"segments",len(segments))

which = sys.argv[1] if len(sys.argv)>1 else "p1"
asyncio.run(build(P1 if which=="p1" else P2))
print("BUILT", which)
