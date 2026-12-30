---
title: "/goal stops when it's getting nowhere"
description: "I had a /goal waiting for a service that was offline, and instead of going on forever Claude Code paused and handed it back to me."
pubDate: 2027-01-14
liveFrom: 2027-01-14
category: til
draft: false
tags: ["ai", "claude-code", "agents", "developer-experience"]
---

I was trying to build a new and improved recommendation algorithm, and I used `/goal` in Claude Code for it, which I do more and more. I tell it what done looks like and it keeps working, turn after turn, until it gets there. But the recommendation service it needed had an outage, so there wasn't much it could do except wait ... and then I got this:

```text
A hook blocked the turn from ending 9 consecutive times—overriding and ending turn. [...]

Goal paused · goal checks kept finding it unmet this turn · send a message to continue
```

Which is awesome! It doesn't just continue in perpetuity, it stops and waits for me.

My first thought was that the agent had realised by itself that it couldn't finish. It's a bit simpler than that 😅. After every turn a separate model checks if the goal is met, and if it isn't, Claude has to keep going. When that has happened more than eight times in a row, without Claude using a single tool in between, Claude Code ends the turn anyway. So it's a counter, but a very helpful one.

The goal is still set when this happens, so when the service is back I can send a message and it continues. There is another case too, where the model that checks decides that the goal is impossible, and then the goal is cleared instead.

**What I take with me:** it would be a good idea to get checks like this into the goal itself, so it can understand that the goal can't be achieved right now, and stop and ask for directions instead of burning tokens. Maybe I can get that into my central `CLAUDE.md` or `AGENTS.md` file.

## Links

- [Keep Claude working toward a goal](https://code.claude.com/docs/en/goal)
- [Stop hook hits the block cap](https://code.claude.com/docs/en/hooks-guide#stop-hook-hits-the-block-cap)
