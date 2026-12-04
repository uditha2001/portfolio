# Architecture

React, React DOM and esbuild remain the only direct packages. The site is a static application. The existing local editor reads and exports the owner’s portfolio JSON independently.

| Module | Responsibility |
|---|---|
| `src/journey.js` | Home, universe and five section hashes. Navigation uses guarded opening, focusing and closing phases. A generation counter rejects stale completions. |
| `src/site.jsx` | Hash history, focus restoration, media preferences, canvas lifecycle, HTML fallback and lazy section loading. |
| `src/PortfolioUI.jsx`, `src/SectionPage.jsx`, `src/content.json` | Shared masthead, bio, CV, socials, credits and the owner’s professional records. |
| `src/universe/stage.js` | Visible-time animation clock, camera position, aim and projection offset, tablet-origin projection growth, drag/pinch/wheel gestures and upright HTML labels. |
| `src/universe/actor.js`, `actorParts.js`, `tablet.js` | Authored clip blending, ground contact, wave state, rigid-part batching, silhouette picking, wrist attachment and tablet activation. |
| `src/crew/rig.js`, `math.js`, `groundSeat.js` | Reused rigid GLB reader, pose interpolation, transforms and ground-sitting adjustments. |
| `src/universe/graphics.js`, `geometry.js`, `shaders.js`, `atlas.js` | Shared raw WebGL context, reusable sphere/ring/beam buffers, perspective projection and compact geographic atlas. |
| `tools/build.mjs`, `tools/astronaut.mjs`, `src/firstPaint.jsx` | Pre-rendered homepage markup, production ESM bundles, asset allowlist, lossless mesh-buffer deduplication and clip selection. |

## Rendering and interaction

A single canvas persists from the initial home through the universe and back. Section views suspend it. A direct link to a section can be read without requesting the model. Home and map share world coordinates and the same tablet projection point. Orbital positions stay fixed in local coordinates during rotation. Labels use the camera projection and remain HTML buttons.

The stage requests frames for character clips, camera transitions, selection, input and resize. Once settled, it keeps the last displayed frame. The canvas starts at its intended backing size before requesting WebGL. The default drawing scale is at most 0.85 times the CSS size. Low uses 0.72 and High allows 1.15, subject to the device DPR and a two-megapixel limit. Sustained slow frames queue a smaller buffer for the next quiet period. Shader links are submitted together and polled asynchronously where the parallel compilation extension is available.

`SpaceSky.jsx` retains the original starfield and nebula across camera moves. Two persistent HTML elements provide the meteor and illustrated asteroid. Each appearance samples its trajectory and duration once. CSS animates transform and opacity, and animation completion schedules the next appearance. Narrow screens, data saving and constrained hardware use longer intervals and one flight at a time. Visibility, section, dialog and motion-preference changes cancel pending appearances.

The suit is a single indexed mesh. Per-vertex joint indices and material values preserve the supplied rigid model. Each active pose uploads one joint-matrix palette. Picking and grounding still use the original parts. Earth and the planet spheres share a 512 × 256 geographic texture.

The original GLB contains 60 rigid meshes on articulated nodes, 10 untextured materials and 12 clips. It uses a parent-child transform rig rather than a glTF skin. The shipping copy retains Jump, Wave, StandUp, SitIdle and SitWave. StandUp plays backward for sitting. Model positions, normals and triangle indices keep their source precision. The tablet is a shared rounded mesh drawn as casing, display and interface marks. Its projection origin follows the right wrist.

## Navigation and data

Routes are `#home`, `#universe`, `#work-experience`, `#research`, `#projects`, `#skills` and `#contact`. The previous map hash resolves to the universe. Unknown hashes resolve to home. Browser Back and Forward feed the same reducer as explicit navigation. A section return restores focus to its planet when available. Direct section links load the article independently of the renderer.

The build writes `dist/` and prunes stale generated files there. Original illustration, model and authoring files remain available in the repository. Only active scene resources ship. The local editor, source packs, old scene implementations and verification captures are outside the production output.
