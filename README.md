# Design Iteration

An [Agent Skill](https://agentskills.io/) for improving visual design and showing what changed. It works with the browser, design tools, and review capabilities already available to your agent.

The skill captures the starting point, checks the result in the workflow people use, and includes visual evidence with each design handoff. For a redesign or an explicit critique, it adds a structured review and repeats the cycle when material findings warrant it.

## Install

From your project directory, run the command for your agent. The installer requires Node.js 22 or later, npm, and Git. It installs Design Iteration and fetches the original Hallmark, Impeccable, and Design Taste skill directories at the commits in [the board manifest](skills/design-iteration/references/board-sources.json). Prototype Review comes with Design Iteration.

```sh
npm exec --yes --package=github:merteraslan/design-iteration -- design-iteration --agent codex
npm exec --yes --package=github:merteraslan/design-iteration -- design-iteration --agent claude-code
npm exec --yes --package=github:merteraslan/design-iteration -- design-iteration --agent antigravity
```

Append `--global` to use the board across projects. If any selected skill already exists, the installer reports the conflict. To install the pinned board and retain the existing copies in a backup folder, add `--replace`. The installer prints the backup location.

| Agent | Project skill directory | Global skill directory | Invoke explicitly |
| --- | --- | --- | --- |
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `.agents/skills/` | `~/.agents/skills/` | `$design-iteration` via the skill picker |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/` | `~/.claude/skills/` | `/design-iteration` |
| [Google Antigravity](https://antigravity.google/docs/skills) | `.agents/skills/` | `~/.gemini/config/skills/` | `/design-iteration` in the App or CLI |

Project paths are relative to the directory where you run the command. Codex and Antigravity share the project directory. Global installs let each agent keep its own upstream Impeccable variant. Start a fresh agent session if the skill doesn't appear after installation.

From a local checkout, run `node /path/to/design-iteration/scripts/install.mjs --agent codex` from the target project. To install the standalone workflow on another Agent Skills host, copy [`skills/design-iteration`](skills/design-iteration) into that host's skills directory.

### Review board

| Member | Focus |
| --- | --- |
| [Impeccable](https://github.com/pbakaus/impeccable) | Usability and visual hierarchy |
| [Hallmark](https://github.com/Nutlope/hallmark) | Technical and visual audit |
| [Design Taste](https://github.com/Leonxlnx/taste-skill) | Art direction and layout |
| [Prototype Review](skills/design-iteration/references/prototype-review.md) | A concrete alternative for a user flow, with evidence |

The installer sets up the shared board. [Prototype Review](skills/design-iteration/references/prototype-review.md) uses tools available in the active session. It can use the installed Build Web Apps plugin in Codex, Preview or connected Chrome in Claude Code, and the browser in Antigravity. The agent manages the availability and versions of its own tools. Individual browser-driven checks may require the runtimes documented upstream.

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

### Before-and-after report

For several captures, the bundled comparison script builds a single offline HTML report. It accepts PNG, JPEG, and WebP from any browser or tool and flags nonmatching capture conditions and missing images. It runs locally with Node.js and has no extra package dependencies. See the [command and example manifest](skills/design-iteration/references/comparison-report.md).

### Give feedback on a specific region

At delivery and between review rounds, the agent shows separate Before and After images side by side in chat using the [two-column format](skills/design-iteration/references/comparison-report.md#chat-delivery). It also opens the appropriate review surface when it can, or links directly to the preview or artifacts when you need to open them. Point to the specific area and describe the result you want. For example, select the button in the **After** view and write “At 390 px, align this button with the left edge of the match card.” Ask the agent to show the same screen and state in the next round.

- **Codex desktop.** Ask Codex to open the comparison as a page in the same chat's built-in Browser. PNG links and inline images can be shared as evidence. Use the Browser page for region comments. Choose **Annotate**, click an element or drag over an area, and save the comment. Send a follow-up in the same chat asking Codex to address the comments. If the report cannot open directly, ask Codex to serve it on localhost. [Browser annotations](https://learn.chatgpt.com/docs/browser#comment-on-the-page)
- **Claude Code Desktop.** Open the comparison HTML in the Browser pane. For feedback on a specific element, open the running app there, select the live element, and refer to the corresponding capture in your message. For static-only work, name the frame, region, and expected change in chat. [Desktop preview](https://code.claude.com/docs/en/desktop#preview-your-app) · [Feedback in the live preview](https://claude.com/resources/articles/preview-review-and-merge-with-claude-code)
- **Antigravity App or IDE.** Open the individual Before or After PNG file link below the comparison. Antigravity opens it in the image artifact viewer. Drag to select a region, choose **Add Comment**, and send the comment from the same conversation. [Comments on screenshot artifacts](https://antigravity.google/docs/screenshots)

### Help test Claude Code Desktop

The Claude Code installation target was tested in a temporary project. Live Claude Code Desktop verification is open for the side-by-side chat layout, opening the comparison and live preview in the Browser pane, and receiving feedback with the selected visual context in the same conversation.

Test results are welcome. Include the Claude Code version, operating system, which of those steps worked, and where the behavior differed. [Share a test result](https://github.com/merteraslan/design-iteration/issues/new)

## License

[MIT](LICENSE)
