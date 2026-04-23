# skills

Agent skills I write and use every day with Claude Code, Codex and [Pi](https://github.com/badlogic/pi-mono). Each folder is one skill: a `SKILL.md` that tells the agent when to use it and how, sometimes with references and scripts.

They follow the [Agent Skills](https://agentskills.io) format, so most of them work in any agent that loads `SKILL.md` folders.

## Working with several agents

| Skill | What it does |
|---|---|
| [agent-watchdog](agent-watchdog) | Audits another agent's work from its session or transcript: reconstructs the original request, checks what was really done, flags drift |
| [plan-arbiter](plan-arbiter) | Compares competing plans from several agents (Codex, Claude Code…) and merges them into one decision |
| [read-the-damn-docs](read-the-damn-docs) | Forces the agent to check official docs before writing code against an external API, instead of trusting model memory |
| [worktree](worktree) | Decides when a Pi session should work in an isolated git worktree, and orchestrates it |

## Plans and recaps

| Skill | What it does |
|---|---|
| [visual-plan](visual-plan) | Turns a plan into a visual, reviewable document with wireframes and diagrams |
| [visual-recap](visual-recap) | Turns a finished session into a visual recap of what changed and why |
| [autoresearch](autoresearch) | Improves a skill automatically: runs it, scores outputs against binary evals, mutates the prompt, keeps what wins |

## Building and shipping

| Skill | What it does |
|---|---|
| [github-showcase](github-showcase) | Publishes a filtered public copy of a private Gitea repo to GitHub, with its real history, scanned for secrets and personal data *(French)* |
| [creating-pi-extensions](creating-pi-extensions) | Writing Pi extensions: slash commands, shortcuts, TUI overlays, forms and pickers |
| [landing-page-polisher](landing-page-polisher) | Final design pass on a landing page: hierarchy, rhythm, spacing, depth, motion |
| [nvim-puppet-debug](nvim-puppet-debug) | Debugs Neovim UI bugs with the nvim-puppet CLI: isolated instances, text and image snapshots |

## Tools

| Skill | What it does |
|---|---|
| [notion-cli](notion-cli) | Reads and edits Notion from the command line |
| [bgremove-cli](bgremove-cli) | Removes image backgrounds locally with BiRefNet |
| [codepen-single-html](codepen-single-html) | Extracts a CodePen pen into one standalone `index.html` (needs a CDP browser helper) |

Some skills point to my own local paths or tools (`~/code/...`); adapt them to your setup.

## Credits

- `visual-plan` and `visual-recap` are adapted from the plans app of [Agent-Native](https://github.com/BuilderIO/agent-native) by Builder.io.
- `autoresearch` applies Andrej Karpathy's autoresearch loop to agent skills.

## License

[MIT](LICENSE), except where a skill credits another source.
