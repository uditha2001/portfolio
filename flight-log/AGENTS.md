# Working on Flight Log

These rules apply throughout the Git repository rooted at `flight-log/`, including the visitor site and local editor. s’s current brief is a single illustrated home page. Discovery and planning do not authorize implementation.

## Permanent rules

1. Read the applicable project documentation before starting work. Start with the three sources of truth below, then review [progress](docs/PROGRESS.md), [tasks](docs/TASKS.md) and the task-specific guide.
2. Maintain a consistent visual identity and architecture across the visitor experience. Reconcile proposed changes with the documented contracts.
3. Reuse existing functionality, artwork and content where appropriate. Inspect the source and asset inventory before introducing dependencies or replacement assets.
4. Use owner-supplied evidence for professional experience, qualifications and research results. Keep missing details open. Never invent claims, outcomes or portfolio links.
5. Preserve other agents’ and the owner’s changes, including untracked files. Read the working tree immediately before editing. Coordinate overlapping changes with their owner.
6. Before parallel implementation, record a named owner, exclusive file paths, dependencies and handoff criteria for each task in [TASKS.md](docs/TASKS.md). One writer owns each shared path at a time.
7. After each completed task, update [PROGRESS.md](docs/PROGRESS.md) with the result and verification. Record important decisions and their consequences in [DECISIONS.md](docs/DECISIONS.md).
8. Report limitations honestly. Distinguish an observed behavior, an inference, a proposed feature and a verified delivery.
9. Test changes before marking a task complete. Record what ran, its result and any remaining gaps. Use [TESTING.md](docs/TESTING.md).
10. On every new or resumed session, reconstruct the current state from documentation, Git changes and actual source. Check the preview when relevant. Resolve discrepancies before relying on historical notes.
11. [VISION.md](docs/VISION.md) is the source of truth for product requirements.
12. [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) is the source of truth for visual decisions.
13. [ARCHITECTURE.md](docs/ARCHITECTURE.md) is the source of truth for technical integration contracts.
14. The main agent owns shared documentation and integration. Contributors return their paths, checks, decisions and unresolved issues to the main agent.
15. Preserve attribution, source links, modification credit and applicable licensing requirements. Trace the rights for each newly introduced asset.

## Session handoff

From the repository root, run `git status --short --branch --untracked-files=all`, `git diff` and `git diff --cached`. Check whether HEAD exists before comparing against it. During discovery, the entire application was untracked. An empty diff alone cannot establish a clean baseline.

Use [STORYBOARD.md](docs/STORYBOARD.md) for interaction changes and [IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) for sequencing. Publish only the static output. Keep the local editor and source data outside the hosting root.


## Working on the 8 GB development computer

These are permanent operating rules for the lead and every contributor.

- The team may have **at most two concurrent subagents** in total. Close completed subagent threads before spawning replacements. File ownership still applies. With low available memory, work alone.
- Run installs, builds, asset conversions, browser tests and profiling **sequentially** whenever they are resource-intensive. Check the existing preview first and maintain **one development server**. Reuse one browser instance and one test tab when possible. Avoid opening multiple browser instances simultaneously.
- Check OS available memory and relevant process working sets before, during and after demanding work. Use Task Manager or an existing lightweight sampler. If paging or sustained memory pressure appears, pause new work, release task-owned resources and reduce the workload. Record observed values and sampling conditions in [TESTING.md](docs/TESTING.md).
- Close task-owned temporary tabs, browser contexts, profilers, workers and helper processes after use. Leave the owner's applications and the shared preview under their existing ownership. Prefer installed tools and current dependencies. Avoid unnecessary packages, watchers, daemons and background services.
- Target smooth interaction on integrated graphics with 8 GB of **system** RAM. Keep the astronaut, cyan horizon, typography, accessible controls and static fallback recognizable at every quality level.
- For 3D work, load each planetary environment on demand. Use optimized GLB/glTF assets, suitable compressed textures, shared materials and geometry, and LOD where it produces a measured benefit. Bound particles, shadows and post-processing. Stop unnecessary work in hidden tabs. Release GPU and CPU resources when their final consumer leaves.
- Implement the **Low, Medium and High** adaptive-quality contract in [ARCHITECTURE.md](docs/ARCHITECTURE.md) when renderer implementation is authorized. Verify each mode on target hardware. Label budgets as targets and enter actual measurements separately.
