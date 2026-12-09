# Decision record

## Foreground rendering and occasional sky motion

The production profile found repeated idle sky submissions and 54 draws per seated wave frame. Keep the original static artwork and use a pooled 2D asteroid and meteor. Submit the entire rigid suit in one draw. Keep startup paint independent of model and shader readiness, and defer adaptive backing-store changes until the current animation or interaction has settled. [Rendering contract](ARCHITECTURE.md)

## Holographic navigation · 2026-12-04

The current owner brief supersedes the illustrated travel and temporary destination specifications below. Keep React, esbuild, the original rigid character, animation sampler, profile records and licensed sources. Build the tablet and orbital system with small reusable meshes. Use named portfolio sections, projected HTML controls and HTML articles. Use Natural Earth coastlines for the full sphere because the existing globe art covers a cropped horizon.

Generate a smaller shipping GLB from the original without modifying source geometry. A static homepage shell and matching scene still provide first paint. The HTML directory remains usable during model loading and when rendering is unavailable. The renderer sleeps once each character, camera or input action settles. [Architecture](ARCHITECTURE.md)

These entries reconstruct the current baseline on 2026-12-03. They are grounded in the owner’s directions and inspected implementation. Proposed alternatives remain open until a recorded decision changes the baseline.

| ID | Status | Decision and basis | Consequence or revisit trigger |
|---|---|---|---|
| D01 | Accepted product direction | Keep a single home page. The owner removed the other sections after finding the journey inconsistent. | Stored project, skill and experience data stay available to the owner. A new destination requires an explicit product decision. |
| D02 | Accepted implementation | Use React and a static esbuild output to deliver the visitor experience. The visitor site has no server dependency. | Hosting serves `dist/`. Revisit if a future approved feature needs remote persistence or authentication. |
| D03 | Accepted visual direction | Use the supplied space artwork with a seated astronaut, falling stars and rotating Earth. The astronaut opens the biography. | CSS and Canvas 2D support the current interaction. A rigged-character pipeline is a separate design and engineering choice. |
| D04 | Existing integration contract | Source content is edited locally. The owner editor is excluded from the static build. | Anyone who holds the source file can edit their copy. A hosted owner console would require a new access-control design. |
| D05 | Accepted content policy | Derive claims from the CV and owner corrections. Optional project media and links may be absent. | Avoid implying research validation, deployment, publication or performance metrics beyond the evidence. |
| D06 | Existing attribution | Preserve creator, original-file and license links and identify adaptation in the Contact dialog. | Verify the upstream grant and keep replacement assets independently traceable. |
| D07 | Current phase | Discovery delivers documentation only. The main agent owns the sources of truth, integration and handoff. | No renderer migration, reinstated scenes, dependency changes, commits or deployment are part of this task. |

For each new decision add its date, status, rationale, consequences and the decision it supersedes. Unresolved questions include the next visual direction, whether the astronaut needs articulated movement and the measured cost target for any future prototype.


## D08 · 2026-12-03 · Accepted hardware constraint

The owner develops on an 8 GB machine and targets integrated graphics. The team will use one preview, serialize demanding tasks and limit concurrency as specified in [AGENTS.md](../AGENTS.md). Low, Medium and High are required quality ceilings for the planned adaptive renderer. Preserve the home composition across tiers. Measured outcomes and target budgets have separate records in [TESTING.md](TESTING.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

## D09 · First contact opening approved

The owner selected the astronaut as main character, narrator and navigation guide. The next homepage introduction replaces D03’s seated-only opening with an authored stand, jump, landing and wave synchronized to camera cues and dialogue. The single-home delivery boundary in D01 still applies. The affirmative choice’s destination and the character asset pipeline remain open. [Product requirements](VISION.md) · [Storyboard](STORYBOARD.md)

## D10 · Guided adventure and direct portfolio access specified

For the target experience, this decision supersedes D01’s home-only product scope and resolves D09’s open destination after acceptance. Yes leads to launch and the galaxy selector. Maybe later offers reconsideration or direct browsing. All five destinations share accessible content, consistent return navigation and silent-by-default operation. The home-only build remains the implementation baseline. No renderer or asset pipeline has been chosen. [Vision](VISION.md) · [Storyboard](STORYBOARD.md)

## D11 · Phase 1 implementation

The current brief supersedes the earlier home-only, jump-first, vertical travel and final-interior proposals. Terralis is home, Nexora represents Work Experience. The seated wave leads to Yes or No. Every journey uses a horizontal right-facing loading ship. Five temporary pages keep the destination routes usable until their interiors are commissioned.

Use the supplied rigid GLBs for the foreground performance, with named anchor handoffs and one disposable canvas. Use separate illustrations for layered environments, accessible labels and the piloted loading ship. The loader waits for destination images to decode. URLs and browser history represent completed trips. The public CV control exposes the verified email request path until an approved public document arrives.

## D12 · Motion and dialogue revision

Use a single indigo transmission panel with cyan highlights. Page through the conversation one utterance at a time. Give the illustrated map planets a slow rotation, keep labels fixed and route ships from left to right across each scene. Reduced motion keeps manual message navigation and the static art.

## D14 · Original astronaut and launch reliability

Use the supplied astronaut.glb for the Terralis performance, with pilot stills rendered from that model for loading, reduced motion, fallback and cockpit views. Retain the illustrated ship exterior and destination-specific courses from D13. Time the performance independently of asset readiness. Mount the galaxy navigation while its artwork streams.

## D13 · Cartoon crew and destination targeting

Use the original illustrated astronaut at every loading state and animate its matching cutouts. Assemble the home spacecraft from the approved galaxy ship artwork. Limit the left-to-right transit to Terralis. On the galaxy map, course and travel distance come from the selected portrait. Keep each planet upright and rotate around the vertical Y axis in both the selector and destination view.

## D15 · Welcome-page background music · 2026-12-09

Play the supplied Quiet Orbit track automatically on the welcome page when browser policy permits. Retry after a pointer or keyboard interaction when audible autoplay is blocked, and provide a persistent footer toggle so visitors can disable music. Pause it outside the welcome page.
