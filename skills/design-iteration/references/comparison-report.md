# Comparison report

Use the bundled script when a review round has several captures or needs a comparison page. Capture the screens with the project's normal browser, renderer, or native preview. Show the capture pair in chat and open the relevant [visual review surface](visual-feedback.md) when available.

## Chat delivery

Use a two-column Markdown table to display the two original images side by side in the chat on Codex, Claude Code, and Antigravity. Use the host's image URI or attachment reference for each cell. Keep one row per pair and label the entire comparison with its screen or state when necessary.

```md
| Before | After |
| --- | --- |
| ![Before](before.png) | ![After](after.png) |
```

Check that both cells show images when you can inspect the chat. A native two-column image layout is also suitable when the host exposes one. When the chat cannot display separate images side by side, open the comparison HTML in a preview and keep the original images available individually for review.

## Generate the HTML report

Run the script with Node.js 22 or later. Give it a JSON manifest and an output `.html` path.

```sh
node "/path/to/design-iteration/scripts/compare.mjs" evidence.json comparison.html
```

```json
{
  "title": "Dashboard comparison",
  "comparisons": [
    {
      "label": "Mobile order queue",
      "note": "The primary action moved above the first order. Tested with the same fixture.",
      "before": {
        "image": "captures/orders-before.png",
        "surface": "/orders",
        "state": "Three open orders",
        "viewport": { "width": 390, "height": 844 }
      },
      "after": {
        "image": "captures/orders-after.png",
        "surface": "/orders",
        "state": "Three open orders",
        "viewport": { "width": 390, "height": 844 }
      }
    }
  ]
}
```

- `title`, `comparisons`, `label`, and `after.image` are required. Include `before.image` when you have a baseline. Omit `before` for a new design or unavailable baseline. An optional `note` can explain what changed, which area matters, and how it was verified.
- Use PNG, JPEG, or WebP. Relative image paths are resolved from the manifest's directory. The report embeds the images and opens offline. Resize or crop large captures when a smaller image gives the same evidence. Keep comparable crops aligned.
- `surface`, `state`, and `viewport` are optional. Record them from the capture context. The report flags mismatches in those fields and in encoded image dimensions. A difference can be intentional, such as a shorter full-page capture after a layout change. Use the note to explain it when relevant.
- Exit `0` means the report was generated with readable image headers. Exit `2` means it was generated with one or more image errors marked for follow-up. Exit `1` means the input or output operation failed. Open the finished report and inspect the captures before sharing.
