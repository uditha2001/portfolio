# Holographic redesign assignments

Character agent owns src/universe/actor.js and new actor-only helpers. Deliver the rig, tablet, animation and picking through the shared graphics API.

Graphics agent owns src/universe/graphics.js and new geometry/shader helpers. Deliver the renderer, camera projection, Earth and holographic drawing primitives.

Main agent owns the scene integration, state, orbital navigation, homepage, build, documentation and browser measurements.

All three handoffs are integrated and verified. The public CV needs an owner-approved PDF. Physical phone frame pacing remains an outstanding device measurement. The task registers below describe superseded releases.

# Phase 1 task register

| Owner | Exclusive paths during implementation | Handoff |
|---|---|---|
| Main agent | Shared entry point, scene reducer, dialogue, loading, professional navigation, build and documentation | Integrated all seven routes and performed the end-to-end checks. |
| Model agent | `src/crew/`, `public/models/` | Supplied GLB rendering, adaptive resolution, seated performance, boarding, launch, return and fallback choreography. |
| Interface agent | `src/scenes/`, `public/art/universe/` | Reference-derived layers, responsive scenes, labeled planet navigation and temporary destinations. |

## Remaining work

| Item | Owner or dependency | Completion condition |
|---|---|---|
| Public CV | Uditha supplies a release-approved PDF | Link the same edition from the professional navigation and future contact page. |
| Planet interiors | Owner approves the next destination and its content | Start with one complete environment using the established route and return behavior. |
| Device profiling | Physical 8 GB integrated-GPU test session | Measure frame pacing, memory and tier selection during repeated trips. |
| Original art provenance | Publisher or owner source records | Confirm the existing upstream grant and retain the adaptation notice. |

## Motion and dialogue revision
Main agent owns the scene UI, dialogue, sky motion, loading and browser verification. Model agent owns src/crew/ and delivered left-entry/right-exit flight for both the real crew and illustrated fallback, with docking contact preserved. Integration and browser verification are complete.

## Cartoon crew and planetary flight
Crew contributor owns src/crew/ and new crew-specific illustrated layers in public/art/universe/. Deliver the original first-frame pilot, matched cartoon ship, and home boarding and return. Main agent owns planetary rotation, destination targeting, loading, integration, docs and final browser checks.
Planet contributor owns src/scenes/PlanetPortrait.jsx and its isolated renderer/style modules. Deliver a reusable, resource-bounded vertical-axis turntable of each supplied illustration for both the selector and destination pages. Main agent connects instances and removes the old in-plane CSS animation.

Both contributions are integrated. The main agent verified first-frame continuity, boarding, vertical-axis rendering, every flight endpoint, and reduced-motion and slow-load behavior in Chrome.

## Original astronaut and launch reliability
Crew contributor owns src/crew/, the matching model-derived pilot stills and updated cockpit artwork. Restore the original astronaut clips while retaining the illustrated ship and home course. Main agent owns launch-path diagnostics, galaxy loading, integration, documentation and browser verification. Both parts are complete. Current verification and the remaining physical-device profiling item are recorded in [testing](TESTING.md).
