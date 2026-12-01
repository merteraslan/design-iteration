# Prototype Review

Review one important user task. This board role uses the preview, browser, or design tools available to the agent.

1. Open the current candidate in the normal user workflow. Identify the decision or action that needs to be clearer and capture the relevant starting state.
2. Describe one implementable alternative using the existing component library and product constraints. Explain what the user would see or do differently. Cover the relevant outcome and any consequential error, empty, loading, or narrow-screen state.
3. Show a focused sketch, annotated capture, or small interactive prototype when seeing or trying the change helps resolve the design decision. Use an isolated artifact for exploration and keep project changes within the user's request. Exercise the prototype when possible and distinguish observed behavior from proposed behavior.
4. Return the exact task, the current friction, the proposed alternative, up to two useful evidence views or a preview link, and the tradeoff that matters to the user. Name the tools used and document any remaining verification.

## Use the active agent's tools

Choose the entry for the active agent. Use capabilities available in the current session. When the preferred tools are unavailable, use the project's existing preview, renderer, or browser workflow. If execution is blocked, document which behavior still needs verification.

- **Codex.** When Build Web Apps is enabled, use the skills exposed by its installed version. Use `frontend-app-builder` for a prototype concept when appropriate and `frontend-testing-debugging` to verify the relevant flow. Use the available Codex browser for live checks when the plugin is unavailable.
- **Claude Code.** Use the desktop Preview pane to run and inspect a local web app. In sessions with Claude in Chrome already connected, use it to exercise the flow and capture evidence.
- **Antigravity.** Use the built-in browser when available, or the agent's `/browser` command with its configured Chrome connection. Run the prototype locally and use the browser to exercise the flow and capture evidence.
