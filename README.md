# Design Iteration

An [Agent Skill](https://agentskills.io/) for improving visual design and showing what changed. It works with the browser, design tools, and review capabilities already available to your agent.

The skill captures the starting point, checks the result in the workflow people use, and includes visual evidence with each design handoff. For a redesign or an explicit critique, it adds a structured review and repeats the cycle when material findings warrant it.

## Install

Clone this repository and copy the [`skills/design-iteration`](skills/design-iteration) folder into the corresponding destination. Keep the folder name `design-iteration` with `SKILL.md` directly inside it.

```sh
git clone https://github.com/merteraslan/design-iteration.git
```

| Agent | Per project | Across your local projects | Invoke explicitly |
| --- | --- | --- | --- |
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `.agents/skills/design-iteration/` | `~/.agents/skills/design-iteration/` | `$design-iteration` via the skill picker |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/design-iteration/` | `~/.claude/skills/design-iteration/` | `/design-iteration` |
| [Google Antigravity](https://antigravity.google/docs/skills) | `.agents/skills/design-iteration/` | `~/.gemini/config/skills/design-iteration/` | `/design-iteration` in the App or CLI |

Project paths are relative to your project root. `~` means your user home folder. Start a fresh session if the skill does not appear after installation. For another host that supports the Agent Skills standard, place the same folder in its documented skills directory.

## Use it

Ask for an outcome and name the workflow that matters. For example, “Improve the dashboard so I can see which orders need attention on my phone.” A minor spacing fix can end with one image pair. A larger redesign can include a review of distinct perspectives, verified fixes, and one marked comparison for each meaningful round.

The host can choose the skill when the request matches its description.

### Visual evidence in design handoffs

**Built into the skill.** Whenever `design-iteration` runs, it includes visual evidence in the handoff, even for routine changes without a formal review. Installing the skill is sufficient for this behavior.

**Optional rule for every design task.** To also require visual evidence on tasks where the skill is skipped, copy this rule into your user-level or project-level `AGENTS.md`, or your agent's equivalent instructions file.

```text
For every design deliverable, share visual evidence in the handoff, even when
no design review is requested or no design skill is used. For changes to an
existing design, capture the baseline before editing and show a labeled
before-and-after comparison under comparable conditions when possible. For new
work or when the baseline is unavailable, show the actual rendered result,
export, preview, or recording. If visual capture is blocked, state what was
verified and share the best available artifact.
```

## License

[MIT](LICENSE)
