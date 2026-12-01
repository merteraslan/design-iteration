---
name: design-iteration
description: Improve, redesign, polish, or review a visual interface or design deliverable. Use for websites, apps, dashboards, design files, and other rendered work when layout, hierarchy, interaction, accessibility, or visual quality is at issue. Capture comparable visual evidence for design changes and run a structured review when the scope calls for it.
license: MIT
---

# Design Iteration

## Start with the user's workflow

1. Identify what the user needs to see or do, which surfaces the request covers, and which existing design constraints apply. Capture the current design before editing. Use the real product workflow or the source artifact's native renderer and include the states, inputs, and viewport sizes that can change the outcome.
2. Scale review to the work. For a narrow change, inspect the affected surface and any immediate regressions. Use the full board when requested or when redesigning a major flow, several screens, or a shared design system. For a targeted design review, choose perspectives that match the request. A review-only request ends with findings and evidence. Implement changes when the user's request calls for them.
3. Make the requested changes. Exercise the changed workflow and check relevant interactions as well as appearance. If a shared component changed, verify the affected uses and states. Capture the updated version under the same conditions as the baseline. Document any differences needed to read the comparison correctly.

## Run a structured review

- Choose distinct perspectives to match the job. For a redesign, review the candidate after it renders or runs. Use independent reviewers when available and permitted. Give them the same brief, real surfaces, and expected task. During a fresh pass, keep earlier findings out of their brief. If you review the perspectives yourself, identify it as a single-agent review.
- For a full board review, use the installed `impeccable` skill for usability critique, `hallmark` in audit mode for technical and visual checks, and `design-taste-frontend` for visual direction and layout. Use [Prototype Review](references/prototype-review.md) for the fourth perspective. Give each reviewer a distinct remit and ask for findings and evidence. For a missing skill, apply its perspective with available tools and state the substitution. Record the skills or tools that actually contributed.
- Record each finding with impact, location, and reproduction steps or the exact visual state. Attach a marked screenshot or another inspectable artifact where it helps locate the problem. Verify reports firsthand and prioritize them by user impact before acting. Distinguish reproducible issues from subjective preferences or decisions about design direction.
- Fix verified findings within scope. Recheck the affected workflow, then run a fresh review when significant findings or wide-ranging changes warrant it. Close the review when the requested outcome is verified and any open findings or decisions are documented.

## Deliver visual evidence

- Include visual evidence in every design handoff, including routine changes and work without a structured review. For changes to an existing design, prefer labeled before-and-after views of the same task, data, state, and viewport. For new work, show the rendered result and relevant states. Use a short recording or interactive preview when a static image misses the behavior.
- At each design handoff and between meaningful review rounds, show each Before and After pair side by side in the chat as two separate images. Use the [two-column delivery format](references/comparison-report.md#chat-delivery) on every host. If the chat renderer cannot display the pair side by side, open the side-by-side HTML view and state the limitation. When a baseline is unavailable, show labeled Current captures. Mark the relevant area and include what changed, how it was checked, and any open decision.
- For several capture pairs or when the review surface needs a comparison page, use the [comparison script](references/comparison-report.md) when Node.js is available. Record the conditions from the actual captures and inspect the generated report before sharing. Use a recording or interactive preview when behavior needs additional evidence.
- In addition to showing the captures, prepare and open the agent's [native visual review surface](references/visual-feedback.md) in the same chat when available. Do this for a single pair as well. When the host requires the user to open a report or artifact, provide its link and the exact review action.
- Attach or link to evidence the user can open and verify it before sharing. Use an actual rendered output, export, recording, or preview that represents the delivered state. If the baseline is unavailable, label the result as the current state. If a render or capture is blocked, say what could be verified and link to the best available artifact. Label mockups and unverified states clearly.
