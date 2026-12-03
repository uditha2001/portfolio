# Architecture and integration contracts

## Runtime boundary

Flight Log is a static React application. A browser loads HTML, CSS, JavaScript and local artwork. React owns the home interface, CSS moves the stars and pilot, and Canvas 2D draws the rotating surface of Earth. The native browser dialog handles contact. The inspected source contains no application server, router, database, authentication service, WebGL engine or network-backed content API.

| Path | Responsibility |
|---|---|
| `public/index.html` | Defines metadata, preload for the intro landscape, favicon, root element, stylesheet and deferred script. Metadata is maintained separately from profile JSON. |
| `src/site.jsx` | `createRoot` mounts `Home`. It owns biography state, dialog and opener refs, motion preferences and event cleanup. `Socials`, `Contact` and `External` render links. External web URLs are limited to HTTP(S). |
| `src/SpaceMotion.jsx` | Accepts `index`, `active` and `running`. Home passes index zero and an active scene. Decorative layers have no pointer interaction. |
| `src/site.css` | Layout, desktop/mobile breakpoints, focus, text, panels, astronaut entrance, stars and reduced motion. Several former carousel/grid selectors remain. |
| `src/content.json` | Owner-editable content, imported at build time. Home imports only `name`, `title`, `bio`, `email` and `socials`. |
| `public/art/`, `src/earth-surfaces.webp` | Public raster files are copied as separate assets. The source texture atlas is bundled as a data URL. |
| `editor/index.html`, `editor/editor.js` | Standalone local form in plain HTML and JavaScript. It edits an explicitly selected file or exports a replacement download. |
| `package.json`, `tools/build.mjs` | The two scripts build and preview the site. esbuild bundles JSX, extracts imported CSS, minifies and selects the production React branch. |
| `dist/`, `.openai/hosting.json` | Generated static output and existing Sites identity. The manifest selects `dist` as the hosting directory. A manifest alone does not establish a live deployment. |

### Build and data flow

Run commands from the Git root. `npm.cmd run build` copies `public/` into `dist/` and builds `dist/site.js` and `dist/site.css`. `npm.cmd run dev` also watches the bundled source and serves on loopback, default port 4173, configurable with `PORT`. Restart after changes to the build script or copied public assets. The script merges into the output directory, so files removed from the source can persist in an old build. Test a fresh output for releases. Host only `dist/`.

Declared dependencies are React and React DOM 19.2.3, with esbuild 0.25.10 as a development dependency. Installed React DOM uses scheduler 0.27.0. Discovery used Node 24.13.0 and npm 11.6.2 on Windows. The manifest pins direct packages. The checkout lacks a project lockfile, test script and CI configuration. The installed tree includes the Windows x64 esbuild binary and an extraneous `esbuild.exe`. Platform-specific optional packages for other systems are expected to be absent.

### Navigation and content contracts

Home is the sole mount. The brand and skip link target `#intro`. The biography is an inline disclosure with focus restoration. Contact is a modal state independent of biography. Old hashes do not select another scene. Preserve these entry points during maintenance.

| Record | Fields and conventions |
|---|---|
| Profile | Name, professional title, bio and email are strings. Skills are strings in an array. Socials are label/URL pairs. |
| Project | Stable `id`, required `title` and `description`, contribution, technologies array, outcome, screenshots array, optional demo and repository URLs, boolean `featured`. Screenshots can be web URLs or PNG/JPEG/WebP data URLs supplied by the editor. |
| Experience | Stable `id`, company, title, `start` and `end` in YYYY-MM, boolean `current`, arrays of responsibilities and achievements. Current roles store an empty end date. |

The editor clones content on save, updates entries by ID, writes through the selected file handle, and compares file text before overwriting. This comparison catches ordinary intervening edits but does not implement a multi-user transaction. The download fallback requires the owner to replace the local JSON. Rebuild after saving and deploy the resulting output to update a hosted site. The editor’s privacy comes from local file possession and exclusion from the visitor build. There is no hosted owner account.

### Artwork and animation inventory

Sizes below are source bytes. Each file is a single raster frame.

| File | Dimensions | Bytes | Use |
|---|---:|---:|---|
| `public/art/intro.webp` | 1728 × 1117 | 99,324 | Home landscape with static Earth fallback |
| `public/art/astronaut.webp` | 106 × 128 RGBA | 9,560 | Transparent seated astronaut and favicon |
| `public/art/greeting.png` | 902 × 54 RGBA | 47,029 | Outlined greeting with text alternative |
| `public/art/projects.webp` | 1728 × 1117 | 108,590 | Retired scene, still copied into output |
| `public/art/skills.webp` | 1728 × 1117 | 122,064 | Retired scene, still copied into output |
| `public/art/experience.webp` | 1728 × 1117 | 119,760 | Retired scene, still copied into output |
| `src/earth-surfaces.webp` | 1024 × 1024 | 158,822 | Four 1024 × 256 texture bands, with band zero used on home |

The external reference folder in Downloads contains 25 PNGs, including the seven MacBook Pro frames. It is outside the repository and is not needed to run the build. Original layered authoring files and a reproducible art extraction pipeline are absent from the source tree.

The pilot’s pose is baked into its pixels. CSS supports whole-image translation, rotation, opacity and glow. A wave, change of view or walking cycle would require new poses, a sprite sequence or a rigged model. The inventory contains no meshes, character material maps, bones, skin weights, authored clips, camera paths or asset loader. The Earth atlas is a color texture for a projected spherical cap, not an astronaut texture.

### Rendering and cost

The renderer decodes the atlas once, caches packed color data and precomputes latitude-row bounds, longitude and rim alpha per canvas size. For the home artwork the sphere center is (872, 1304), radius 653 in reference pixels. A frame advances a longitude offset and writes the result with `putImageData`. The 1024-wide texture and bit mask in the lookup are coupled. Changing dimensions, band order or crop requires coordinated changes to the atlas, projection and CSS alignment.

The canvas has a 1024-pixel width cap and a 1.5 device-pixel-ratio cap. The loop schedules animation frames and targets up to 30 paints per second. Low-end devices may deliver less. Reallocation on resize and main-thread pixel writes deserve profiling. The decoded 1024-square RGBA pixels alone occupy 4 MiB before canvas and lookup buffers. Hidden tabs, manual pause and reduced motion gate updates. The design retains a visible static image if the animated texture fails.

The audited output totaled 931,895 bytes on disk. The JavaScript bundle was 414,242 bytes, CSS 10,618 bytes. The three retired backgrounds account for 350,414 bytes of output storage. These are raw artifact sizes, not network transfer or measured frame times. The atlas increases bundle size even for reduced-motion visitors. Profile before choosing an optimization or a rendering engine.

### Provenance and release boundary

Keep the original artwork attribution accessible as specified in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). React, React DOM, scheduler and esbuild carry MIT licenses in their installed packages. The JS bundle contains React-family license comments. Check the distributed copies for applicable copyright and permission notices. esbuild is build tooling. No repository-wide license or authoritative per-asset rights inventory was found. A new character or animation needs its own source and rights record.

### Risks to resolve first

1. **Recoverability.** There is no Git commit to restore. Review the working tree, including untracked files, before establishing the first baseline.
2. **Reproducibility.** A copied local dependency tree and temporary browser helpers conceal fresh-install and regression-test risk.
3. **Visual alignment.** Hard-coded positions tie the Earth, pilot and skyline to a particular crop. Font fallbacks, zoom and short screens can change the result.
4. **Output drift.** The build retains unused public files and can leave stale output. Keep editor files and the original CV outside the hosted root.
5. **Content drift.** The stored Space Portfolio entry still describes four scenes. Reconcile it before any future public project listing.
6. **Asset rights.** The current credit documents a license claim. Primary-source confirmation of the original asset grant remains open.

7. **Motion lifecycle.** A preference switch reproduced an uncaught zero-height canvas allocation. The resize handler derives height from a width ratio even when the element can become hidden. Confirm the failing ordering before changing the resize or cleanup path. See [TESTING.md](TESTING.md).

## Graphics contract for the 8 GB target

The baseline machine has 8 GB of system RAM and integrated graphics. The OS, browser, development tools and graphics driver share that budget. The current home has one Canvas 2D configuration, a motion switch and a static fallback. The three modes below specify future renderer behavior. Their numerical caps are initial tuning values, subject to measurements on the target machine.

| Mode | Intended experience | Initial decorative-render caps | Lighting and effects if 3D is introduced |
|---|---|---|---|
| **Low** | Low-end computers. Keep the seated astronaut, cyan rim and falling-star direction legible. | DPR up to 1, Earth buffer up to 640 px wide, up to 12 visible stars. Aim for 30 updates/s. | Baked lighting and contact shadows. No dynamic shadow map or full-screen post-processing. |
| **Medium** | Balanced default. Use the established illustration as the visual reference. | DPR up to 1.25, Earth buffer up to 896 px wide, up to 24 stars. Aim for 30 updates/s. | Prefer baked shadows. Allow one shadow-casting light with a map up to 512² only where it adds visible depth. |
| **High** | Enhanced cinematic presentation when the device has headroom. | DPR up to 1.5, Earth buffer up to 1024 px wide, up to 40 stars. Up to 60 updates/s if measured pacing permits. | Up to one 1024² shadow map and one half-resolution effect such as glow, subject to profiling. |

The pixel caps apply to the decorative surface. Keep DOM text and controls at native CSS resolution. Preserve the same composition, identity, actions and Earth rotation period at every level. Quality changes adjust detail and cost. Manual pause and reduced motion take priority over every preset.

### Adaptive selection

Offer Low, Medium and High as user-selectable ceilings. Start at Medium for a first visit and remember a selection locally where storage is available. Keep a separate effective quality so the renderer can step down without losing that preference. Do not infer available RAM from CPU count or require a browser-specific memory API.

Measure foreground frame intervals and rendering work after warm-up. Ignore hidden, paused, resize and loading intervals when deciding steady-state quality. As an initial policy, step down after three consecutive two-second windows over the active frame budget. Restore one step only after at least 15 seconds with stable headroom. At 30 updates/s one interval is about 33.3 ms, at 60 it is about 16.7 ms. Account for intentionally skipped refreshes when interpreting samples. Reduce effects, render scale and particle density before simplifying the focal artwork. If Low still misses its budget, keep the still illustration and all HTML interactions available. Validate these thresholds against real pacing and input response.

### On-demand environments and resource ownership

1. Home loads only its required artwork and motion texture. The present four-band embedded atlas is a known gap. Separate that active band before adding another environment. If the owner later authorizes planetary destinations, begin loading the selected environment on entry and show its still fallback during loading.
2. Give each load an owner and cancellation or generation token. On exit, cancel pending work and discard late completions. Keep at most one full environment resident on the constrained path. A shared asset cache must have a bounded lifetime.
3. Prefer optimized GLB/glTF with unused nodes, animation tracks and materials removed. Size textures to their displayed detail. Use GPU-compressed textures when supported and worthwhile after counting decoder memory and load time. Preserve a compatible fallback. Reuse geometry, materials and textures by asset ID. Add lower-detail meshes or textures when projected size justifies the extra storage and switching cost.
4. Releasing an environment stops animation and detaches observers, event listeners and mixers. Dispose of exclusively owned geometries, materials, textures, render targets and post-processing buffers. Release shared resources after their last consumer. Close owned image bitmaps and release CPU staging arrays or object URLs when finished. Verify resource counts after repeated entries and exits.
5. For an inactive browser tab, suspend render loops, particle simulation and expensive effects. Resume from a fresh clock sample to avoid a catch-up burst. Keep explicit pause and reduced-motion settings in force on return. Use a single render loop for the active environment.

For development limits, follow [AGENTS.md](../AGENTS.md). For measured baseline values and the target-device acceptance procedure, see [TESTING.md](TESTING.md).
