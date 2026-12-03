# Decision record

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
