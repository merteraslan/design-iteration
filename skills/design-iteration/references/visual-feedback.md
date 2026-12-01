# Visual feedback by agent

Show the two original captures side by side in the conversation using the [chat delivery format](comparison-report.md#chat-delivery). Open the review surface below in the same chat in addition to showing the captures. When opening the surface requires a user click, prepare it and link directly to the relevant report, preview, or artifacts. Identify which view is ready and where to leave feedback. Use the available evidence if the review surface is unavailable.

## Codex desktop

Open the comparison as a page in the built-in Browser in the same chat, even for a single pair. Try the file-backed page first. If it cannot open there, use a localhost preview for the report. Verify that the labels and both images render. Leave the Browser page open and point the user to **Annotate** in its toolbar. They can click an element or drag over a region, save the comment, and send a follow-up in the chat. [Codex browser annotations](https://learn.chatgpt.com/docs/browser#comment-on-the-page)

## Claude Code Desktop

Prepare the comparison HTML for the Browser pane. Open the report in that pane when the session can do so. When opening a local HTML file requires the user to click its path in chat, provide that path. For precise element feedback, also prepare the running app in the same state and viewport in the Browser pane. The user can select the actual element there and send feedback to Claude, referring to the corresponding Before or After frame. If only static captures are available, open the comparison for reference and use the labeled images in chat to describe the exact region and desired change. [Desktop preview](https://code.claude.com/docs/en/desktop#preview-your-app) · [Feedback on live elements](https://claude.com/resources/articles/preview-review-and-merge-with-claude-code)

## Antigravity App or IDE

Save the labeled Before and After PNGs in the conversation's artifact directory and include a separate file link for each below the chat comparison. Open the After file link in Antigravity's image artifact viewer and verify that it offers region selection. A local PNG file link opened in this viewer is enough to enable comments. The user can drag a box over a region, select **Add Comment**, and submit the comment from the same conversation. [Comments on screenshots](https://antigravity.google/docs/screenshots) · [Artifact tabs](https://antigravity.google/docs/side-panel#tabs-in-the-side-panel)
