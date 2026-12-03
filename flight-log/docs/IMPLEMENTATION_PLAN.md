# Implementation plan

Discovery is the completed phase. The work below is proposed sequencing. No application phase is in progress.

| Order | Work | Depends on | Completion evidence |
|---|---|---|---|
| 1 | Establish a recoverable source baseline. Review untracked files, ignored directories and the hosting manifest. Reproduce dependency resolution in a separate checkout, then adopt the lockfile and baseline commit when authorized. | Owner review of initial source | A recoverable commit and clean-install build. No local CV, credentials, dependencies or generated output in that commit. |
| 2a | Reproduce and correct MOTION-01 with a focused browser check. | Recoverable baseline and authorized implementation | Repeated reduced-motion transitions and resize events leave a usable home and a clean browser error log. |
| 2b | Document the source and applicable grant for each art group. Check attribution in the visitor UI and license text in a packaged build. | Original listing, license record or owner-provided documentation | Source, creator, license and modifications recorded with evidence. Any unknown asset remains identified. |
| 3 | Convert the home smoke checks into project-owned regression coverage. Establish a performance baseline with animation on, paused and reduced. | Reproducible build and an available browser | Keyboard, mobile, contact and editor-boundary results plus cold-load and frame-time measurements with device details. |
| 4 | Review the home with the owner. Address a measured problem such as crop alignment, typography or unused atlas payload in an isolated change. | Owner direction and baseline measurements | Side-by-side desktop/mobile review, repeated checks, and a documented decision about the change. |
| 5 | If 3D character motion becomes a product goal, compare an additional 2D pose with one licensed rigged-character prototype. | Agreed visitor action, source rights, asset budget and still fallback | Demonstrate one interaction, record clip/rig compatibility and measured mobile cost. Decide whether to integrate. |

Protect the sole visitor scene throughout. A wider redesign starts with the owner’s intended interaction and [VISION.md](VISION.md). Keep experiment code away from the main integration path until the owner chooses it. For staffing and boundaries, use [TASKS.md](TASKS.md).


## Delivery on an 8 GB workstation

Schedule these steps serially for expensive operations. The lead may assign at most two concurrent subagents across the team. Close finished threads before replacing them. Share the existing preview on port 4173 and reuse one browser. Monitor available system memory and process working sets throughout builds, texture conversion and profiling. Close temporary processes between steps. Use the current tools unless a specific requirement justifies another dependency or background service.

| Step | Future implementation work | Evidence for completion |
|---|---|---|
| Establish a repeatable baseline | After protecting the source baseline, address MOTION-01. Use one browser on the physical integrated-GPU target. Record current home loading, frame pacing, responsiveness and memory in running, paused and reduced-motion states. | Device, driver/browser, viewport, DPR, measurement duration, sampling method and raw results in [TESTING.md](TESTING.md). The recorded CPU-only test is a starting comparison. |
| Implement the three presets on the home | Wire the Low/Medium/High limits to render scale, particle count and animation cadence. Keep the DOM, horizon alignment and pilot placement stable. Add user selection, then adaptive downgrade and gradual recovery within the selected ceiling. | Each choice visibly takes effect. Pause, reduced motion and hidden-tab behavior pass. A sustained slow workload produces a downgrade without switching back and forth on successive frames. |
| Bound asset lifetime | Isolate the home texture from unused bands. For any approved future 3D scene, load one selected planet on demand, reuse shared assets and dispose of resources on exit, cancellation and replacement. Convert and inspect one optimized GLB/glTF or texture set at a time. | A cold home load requests only its active environment. Repeated loads and interrupted transitions release owned resources and keep shared assets usable. |
| Tune on the target computer | Exercise each preset, starting at Low. Profile before enabling extra shadows, particles, LODs or post-processing. Compare stills for the astronaut silhouette, cyan rim, color and label readability. | Auditable measurements and a visual comparison for each mode. Record misses and changes to budgets. Claim target performance only for the specific hardware, mode and workload tested. |

Planet loading and a 3D prototype depend on a future product decision. The home and its current 2D renderer can receive quality controls independently. A testable implementation of all three presets and physical-browser validation remain outstanding.
