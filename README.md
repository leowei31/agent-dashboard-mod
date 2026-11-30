# agent-dashboard

A Claude Code mod that opens a live side pane showing every sub-agent in your session.

When one large agent orchestrates many sub-agents, you can't see what each one is doing.
This pane shows it as it happens.

## What it shows

For each sub-agent:

- Status: running, done, failed or stopped, with elapsed time.
- A work bar based on tool-call count.
- A context bar showing tokens used against the context window.
- The tool it is using right now.
- The prompt it was given and the result it returned, behind a show and hide button.

The view is read-only.
There are no stop or message controls yet.

## Install

You need a recent Claude Code.
This version was tested on 2.1.330 and 2.1.332.
Check yours with `claude --version`.

From a shell:

```
claude plugin install agent-dashboard --marketplace leowei31/agent-dashboard-mod
```

Or at the prompt of a terminal session:

```
/plugin install agent-dashboard --marketplace leowei31/agent-dashboard-mod
```

Or in the desktop app, click + next to the prompt box, then Plugins, then Add marketplace with `leowei31/agent-dashboard-mod`, then Add plugin.

Then start a new session.
The terminal and the desktop app share installed mods, so you install once per computer.

The pane opens at session start.
Run `/subagents` to open it again.

An old Claude Code has no `claude plugin` command and reads those words as a prompt.
If that happens, update Claude Code first.
For an npm install, run `npm install -g @anthropic-ai/claude-code@latest`.

## Update

From a shell, run both commands:

```
claude plugin marketplace update agent-dashboard-mod
claude plugin update agent-dashboard@agent-dashboard-mod
```

Then start a new session.

The first command fetches the latest list of versions.
Without it, the second can say you are up to date when you are not.
Run them in a shell even if you use the desktop app.

`claude plugin list` shows the version you have.
`claude plugin uninstall agent-dashboard@agent-dashboard-mod` removes the mod.

### Coming from 0.1

The command is now `/subagents`.
It was `/dashboard`, a name Claude Code reserves.

## What the bars mean

A sub-agent has no known total amount of work, so the work bar can't be a true percentage.
It fills as the agent makes tool calls and is full at 20 calls, or when the agent finishes.
The context bar is exact.
It uses the token counts of the agent's latest model request against the context window of your session's model.

## Limits

- The elapsed time of a running agent updates when something else redraws the pane, such as a tool call, not on a timer.
- A sub-agent started by a workflow outside the normal Agent tool may not report its details.
- The context window size is your session's model window, so a sub-agent on a different model can show a slightly wrong percentage.

## Development

Run these from the top folder of the repository:

- Run `claude --plugin-dir ./agent-dashboard` to try your working copy in a session.
- Run `claude plugin test ./agent-dashboard` to run the tests.
- Run `claude plugin validate ./agent-dashboard` to validate the manifest and the hooks module.

Raise `version` in `agent-dashboard/.claude-plugin/plugin.json` with every change to the mod.
Claude Code compares versions, so people who already have that version do not get the change.

## License

MIT.
See [LICENSE](LICENSE).
