# Task register

The main agent owns integration, this register and shared documentation. No parallel implementation is assigned. Before starting parallel work, replace the proposed role with a named agent, record exact paths and the expected handoff, and resolve overlaps here.

| ID | Status | Owner and boundary | Next action or acceptance |
|---|---|---|---|
| DISC-01 | Complete | Main agent · `AGENTS.md`, `docs/*.md` | Audit current source, Git, assets and localhost. Deliver the ten requested documents and verify document links and the application fingerprint. See [PROGRESS.md](PROGRESS.md). |
| BASE-01 | Proposed, first | Unassigned · dependency worker would own `package-lock.json`, main agent owns Git operations | Review the initial untracked tree and reproduce a fresh install. Preserve existing work before a baseline commit. |
| RIGHTS-01 | Open | Main agent · provenance section in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Verify the original art grant and dependency notice delivery. Record supporting evidence and any unresolved origins. |
| MOTION-01 | Reproduced, first application fix after baseline | Unassigned · nominate one owner for `src/SpaceMotion.jsx` and coordinate regression coverage with QA-01 | Reproduce the zero-height canvas error during a reduced-motion switch. Guard the verified failing path, preserve the static fallback and pass repeated toggles without uncaught errors. |
| QA-01 | Proposed | Unassigned · nominate a test owner for `tests/`. Main agent integrates any `package.json` or lockfile changes | Turn the manual acceptance checks into repeatable coverage for the home and local editor. |
| PERF-01 | Proposed | Unassigned · read-only profiling, main agent records results | Measure cold load and frame time on a named mobile target. Compare normal, paused and reduced motion. |
| CONTENT-01 | Deferred | Owner supplies corrections, designated content editor owns `src/content.json` | Reconcile the historical Space Portfolio description before future publication. Collect demos, repository URLs and screenshots when available. |
| DESIGN-01 | Requirements documented | Main agent · product, visual and storyboard documents | Scenes 1–5, recruiter access and acceptance criteria are specified. Review the open questions in [STORYBOARD.md](STORYBOARD.md) before implementation. |
| CHAR-01 | Conditional | Unassigned · rights and design decision first | If requested, inventory candidate character, rig, animation clips and redistribution rights before choosing a renderer. |

For an approved implementation task, record the starting Git state, exclusive paths, dependencies, tests and final handoff. Only the main agent integrates shared entry points and reconciles documentation. Update [DECISIONS.md](DECISIONS.md) when the choice will affect another task.
