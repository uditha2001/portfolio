# Verification guide

## Welcome-page background music · 2026-12-09

The production build includes `asserts/musics/quiet_orbit.mp3`. On the welcome page the player attempts autoplay at reduced volume; if the browser rejects it with `NotAllowedError`, it retries on pointer or keyboard input. The footer toggle persists the visitor's preference, and playback pauses outside the welcome page. In the local production preview, the MP3 returned HTTP 200 and played without prior interaction; the footer toggle stopped and restarted it, and leaving and returning to the welcome page paused and resumed playback. Audible autoplay remains browser-policy dependent.

## Foreground performance and static space background · 2026-12-04

Two production builds were exercised with the same Chrome DevTools Protocol harness on Windows, Chrome 158.0.8127.107, Intel UHD Graphics via ANGLE D3D11, 1440 × 900 CSS pixels, device DPR 1 and default quality. Each run used a fresh browser context. Playwright fulfilled requests directly from that build's dist directory. There was no network throttling. Available system memory at the end of the two sessions was 815 and 745 MiB. Driver and file caches and competing system work were uncontrolled. [Recorded samples](verification/render-profile.json)

| Observed metric | Previous build | Optimized build |
|---|---:|---:|
| WebGL frames during three settled seconds | 13 | 0 |
| Median draws per seated wave frame | 54 | 12 |
| Median draws per tablet-opening frame | 72 | 30 |
| Median submitted triangles per opening frame | 29,868 | 25,324 |
| Wave render callback, median / p95 | 0.9 / 1.8 ms | 0.4 / 0.7 ms |
| Opening render callback, median / p95 | 0.7 / 1.6 ms | 0.8 / 1.3 ms |
| Wave submission interval, p95 / worst | 16.8 / 17.0 ms | 16.8 / 16.9 ms |
| Opening submission interval, p95 / worst | 16.8 / 99.9 ms | 16.8 / 17.1 ms |
| Maximum entrance frame gap | 2,497.8 ms | 349.9 ms |
| Longest observed main-thread task through first round trip | 3,750 ms | 127 ms |
| React commits during 109 seated-wave frames | 0 | 0 |
| Live GL buffers / textures / programs | 140 / 2 / 5 | 15 / 1 / 4 |
| Median summed GPU time for sampled wave draw groups | 0.513 ms | 0.565 ms |

The harness recorded Chrome's CPU sampling profile through startup and idle, then counted draw submissions and React commits across a wave, tablet opening, Skills selection and return. Cold context acquisition and canvas sizing stood out in the baseline. The driving animation frame callback was timed around foreground work. Intervals measure consecutive application submissions. The p95 calculation excludes gaps of 500 ms or more and the maximum includes every gap. The run rendered seven baseline entrance frames and 166 optimized entrance frames, so the startup result is sensitive to system load. A separate intermediate build under load also recorded a 399 ms wave gap. The retained foreground still incurred a noticeable cold-start stall.

GPU elapsed time was sampled separately with EXT_disjoint_timer_query every tenth animation callback. Summed GPU segments covered 11 baseline and 12 optimized wave frames. The median character-and-tablet segment rose from approximately 0.176 to 0.229 ms. The observed gain was primarily in CPU submission and eliminated idle work. Neither the GPU queries nor application frame intervals measure compositor presentation on a physical display.

A separate reduced-motion memory run forced garbage collection after 2, 6 and 12 round trips through Skills. The optimized run held at one document, 189 DOM nodes and 198 listeners at all three checkpoints, compared with 207 nodes and 201 listeners before. JS heap rose from 4.30 to 4.49 MB, compared with 5.29 to 5.69 MB before. GL resource counts also stayed constant through four animated trips. These short runs cannot rule out longer-session retention.

The sky check observed two meteor appearances with different positions, directions and durations, plus a 23.8-second illustrated asteroid flight. The same two DOM elements persisted into the map, and the settled stage recorded zero clears through the sampled flights. Manual motion control, OS reduced motion and section navigation suspended the pool.

A visibility-handler check interrupted a live wave, dispatched a hidden visibility state, and observed zero pending sky timers, zero flights and no increase in WebGL clears over 1.6 seconds. Restoring visibility resumed the wave and scheduled two appearances. The headless lifecycle freeze did not emit a native visibility event, so this specifically verifies the application's handler.

On the loopback preview, cold-context desktop first contentful paint ranged from 0.132 to 1.112 seconds over two visits. The observed homepage transfer was 585,632 bytes including request overhead. A full desktop tablet activation took 2.521 seconds. The 390 × 844 touch run used DPR 2, 4× CPU slowdown, 45 ms network latency and 10 Mbit/s download. First contentful paint was 0.464 seconds and tablet activation took 2.522 seconds with a 16.7 ms median and 18.3 ms p95 submission interval.

Desktop and touch checks passed for character picking, greeting visibility, drag, pinch or wheel zoom, planet selection and return. Desktop checks also covered keyboard selection, all five sections, browser history, original links, direct routes, delayed model loading and WebGL fallback. The 320-pixel touch greeting stayed within the viewport. The production build and all five Node tests passed, and browser checks reported zero page or console errors. Physical phone presentation times remain unmeasured.

## Prior instanced space environment

The existing loopback preview served the production-minified application to Chrome at 1440 × 900. The preceding static background transferred about 567 KB on a cache-disabled homepage visit. The living environment transferred about 589 KB. Before the change, tablet activation recorded a 16.7 ms median and 17.6 ms 95th-percentile interval between WebGL clears.

With adaptive low activity on the 8 GB machine, three tablet activations took 2.52–2.54 seconds. Their median interval was 16.7 ms and their 95th percentiles ranged from 17.5 to 17.7 ms. A medium-budget run measured a 16.7 ms median and 18.6 ms at the 95th percentile on repeat activation. One earlier run during system stalls took 7.0 seconds. These samples measure CPU-side draw submissions and do not establish a minimum frame rate on physical phones.

During a two-second settled desktop sample, the environment submitted 13 sky frames and zero indexed foreground draws. It reused one canvas and one instanced draw for three rocks. The 390 × 844 viewport selected two rocks. The sky DOM element survived opening and returning, and its three layer transforms showed distinct displacement. Browser checks covered meteor trajectory and fading, opening a section, resuming, the visibility-change pause path, reduced motion, the manual motion control and missing instancing. Disabling the instancing extension retained the full five-section WebGL map with the illustrated asteroid fallback. The integration run recorded zero WebGL, page or console errors.

## Greeting bubble · 2026-12-04

Chrome showed one greeting during the entrance wave and each seated wave. At 1440 × 900, pointer re-entry showed the greeting again, and Explore hid it immediately during a wave. At a 320-pixel touch viewport, the bubble stayed inside the viewport, cleared the professional links and appeared on an astronaut tap. Both runs returned to a hidden bubble at seated idle and recorded zero console errors or page exceptions. The production build and five automated tests passed.

## Holographic redesign · 2026-12-04

Both versions were built with the production esbuild configuration and served by the same static loopback server on port 4173. Desktop measurements used Windows, Chrome 158.0.8127.107, Intel UHD Graphics with ANGLE D3D11, 1440 × 900, DPR 1, normal motion and disabled browser HTTP cache. The machine has approximately 8 GB RAM. The server served the files without HTTP compression.

| Desktop measurement | Previous journey | Holographic portfolio |
|---|---:|---:|
| Homepage transfer, including favicon | 805,040 B | 565,397 B |
| Shipping astronaut GLB | 408,272 B | 227,680 B |
| First contentful paint, sampled cold navigation | 3.036 s | 0.104 s |
| Primary action to interactive map | 7.068 s | 2.536 s |
| WebGL clears in two seconds at rest | 62 | 0 |

Transfer sums navigation and resource timing `transferSize`. The original home requested both large environment layers and the full GLB. Its ordinary departure added illustrated hull, cockpit and transition assets. The new transition added zero requests in the measured round trip. A fresh desktop browser context included the favicon. Repeat visits that reused Chrome’s favicon reported 9,860 fewer bytes. First paint varies with machine load and filesystem and shader caches. These are local samples.

Across final desktop checks, first contentful paint ranged from 0.104 to 0.988 seconds. The entrance reached seated idle in 3.70 seconds from its first live jump frame. During desktop tablet activation the median interval between WebGL clears was 16.7 ms and the 95th percentile was 17.6 ms. A separate 390 × 844 touch-emulated run used DPR 2, a 4× CPU slowdown, 45 ms network latency and 10 Mbit/s download. It recorded first contentful paint at 0.396 seconds, a 2.532-second transition, 16.7 ms median and 18.2 ms at the 95th percentile. Its drawing buffer was 448 × 826. Clear intervals measure application submissions. Physical phone presentation rate and long-session battery behavior remain unmeasured.

### Integration checks

- Built production output and ran five Node tests covering all section routes, stale/repeated navigation, reverse transitions, the packed mesh and clip data, the complete entrance and interrupted waves.
- Observed jump, landing, greeting, sitting and seated idle. Hovered the projected helmet, held the pointer through completion, left and re-entered. A second wave started. Explore interrupted both a standing jump and a seated wave. A return restored the seated pose.
- Rotated the map by dragging, zoomed with the wheel, and used arrow keys, reset, Tab and Enter. Checked all five articles, Back/Forward and restored planet focus. A direct Skills visit fetched zero GLBs.
- Used Chrome touch events for an astronaut tap, two-finger pinch, drag starting on a planet label, reset, article selection and return. A drag kept the map open. Checked horizontal layout at 320, 390, 768, 1024 and 1440 pixels.
- Exercised reduced motion, a lost WebGL context, unavailable WebGL at startup and a deliberately held model request. The HTML directory supported a complete round trip while the GLB was pending. Releasing it restored the seated astronaut. Ordinary desktop, touch and context-loss journeys logged zero page exceptions and zero console errors.
- Verified the configured GitHub and LinkedIn destinations and the CV email-request path. A public CV PDF remains an owner-supplied dependency. External profile availability was outside the local test.
- Inspected the packaged asset list and text bundles. The deployable directory contains the original rig’s optimized runtime copy, the matching WebP poses, star field, favicon, notices and active application chunks.

[Desktop and touch screenshots](verification/holographic-universe.webp)

### Reproduce

From `flight-log/`, run `npm.cmd test` and `npm.cmd run build`. Serve `dist/` from one loopback server. Use a fresh browser context, disable the HTTP cache and record navigation, paint and resource timing. Observe the app’s `data-phase` and canvas `data-actor` attributes for the two animation sequences. Count `WebGLRenderingContext.clear` calls during activation and in a separate two-second window after the seated breathing cycle ends. Use the same viewport, motion settings and server for comparisons.

## Earlier release evidence

## Original astronaut and launch regression

On the previous build an ordinary Yes reached the map in 7.06 seconds. With a single planet thumbnail held pending, the page remained on the loading screen until the request was released. This reproduces an asset-dependent stall. The visitor's own device was unavailable for profiling.

Desktop Chrome at 1280 × 800 loaded astronaut.glb successfully and showed the original astronaut. Yes reached the six selectable planets in 7.28 seconds including screenshot capture. Nexora, return to the map, homecoming, decline, reconsider and Skip launch worked. A second trip reached both the map and Nexora while its image request remained unresolved. Suppressing animation-frame callbacks after Yes still reached the map. Serving invalid model data exercised the matching fallback through launch. The browser recorded zero page or console errors across these checks. [Homepage, boarding and galaxy captures](verification/original-astronaut.webp)

At 390 × 844 with reduced motion, the matching astronaut still appeared, Enter accepted the invitation, and the galaxy opened without page overflow. The production build and all three journey reducer tests passed.

## Cartoon crew, planetary rotation and destination flight

Chrome checked the first frame, animated boarding and homecoming using the illustrated pilot and ship. The full trip requested zero GLB files. Desktop and mobile emulation covered all six choices, keyboard activation, reduced motion and return navigation. The production build and three reducer tests passed. [Browser captures](verification/cartoon-journey.webp)

The recorded ship centre reached each selected portrait within 0.01 CSS pixels. Resizing during a desktop approach retained its endpoint. Holding a Terralis image request open kept the map visible and the ship at Terralis until release. With Canvas 2D unavailable, the original planet illustrations remained visible and selectable.

Sampling the six map canvases and five destination pages showed changing surface colours with stable silhouette alpha. At 390 × 844, three partially or fully visible portraits began rendering on initial map entry. Reduced motion restored the original still. The checks observed zero page exceptions or console errors. The turntable infers unseen surface detail from a single front illustration.

## Motion and dialogue revision

Chrome exercised the real GLB departure, map selection, loading, return focus and the illustrated fallback round trip. While one destination image was held pending, the loading ship reached the centre and cruised until release. At a 1440-pixel viewport its left edge advanced from −438 to 511 pixels on entry and from 511 to 1461 on exit. The map ship advanced from −1567 to 91 on entry and reached 1692 on departure. All six planet image transforms and the three asteroid track transforms changed between samples. The journey produced zero browser console errors.

The introduction advanced automatically, revealed the current line on request, presented the next line separately and exposed both choices after the question. The map used the same message controls. Reduced motion supported manual paging, skipping to the choice and immediate travel. The mobile and desktop layout checks covered widths from 320 to 1440 pixels. The longest map dialogue with its controls cleared the map and footer at the five sampled sizes. All three scene reducer tests passed.

## Phase 1 verification · 2026-12-03

**Environment.** The initial loopback check found no listener. One esbuild preview was started at `http://127.0.0.1:4173/`. Playwright used one temporary Chrome 158 instance on Windows, with an Intel UHD Graphics ANGLE Direct3D 11 renderer. Desktop captures used 1440 × 900, DPR 1. The mobile checks used 390 × 844 browser emulation.

| Check | Observed result |
|---|---|
| Build and unit checks | `npm.cmd run build` produced the ESM entry, CSS and lazy crew module. `node --test tests/journey.test.mjs` passed three tests covering six destinations, both choices, stale callbacks, history and selection locks. |
| First contact | The astronaut GLB loaded, the pilot stayed seated through the wave, then the typewriter began. Full-message reveal preserved both choices. The ship GLB was absent from the initial request log. |
| Boarding and homecoming | No displayed the specified reply. Reconsidering loaded the ship, ran the approach, open canopy, walk, board and launch, and arrived at the map. The captured boarding and occupied cockpit showed one astronaut. Returning to Terralis reached the welcome-back choice. Repeated departure and Skip launch reached the map again. |
| All routes | Selected every map button, including Terralis. Each of the five temporary pages displayed its own heading, category and return action. Keyboard return restored focus to the previously selected planet. Back and Forward restored the expected scenes. |
| Loading | With one planet image held pending, the visible right-facing piloted ship, left-moving stars, destination message and indeterminate indicator stayed on screen. Releasing the image completed the trip. |
| Professional navigation | GitHub and LinkedIn hrefs match the configured profile links. The CV dialog opened and Escape dismissed it. A verified email request is available until the owner supplies a public PDF. External profile availability was outside the local check. |
| Mobile, keyboard and motion | The planet strip scrolled horizontally. Tab, Enter, Space and End supported selection. Reduced motion loaded zero GLBs, permitted immediate choices and completed repeat trips. Changing the OS preference during an active home scene removed the canvas and restored it when motion resumed. |
| Failure paths | Disabling WebGL exercised the illustrated launch and return. Serving a corrupted starship in a separate check switched to the fallback and completed departure. The normal journeys, motion toggles and both failure-path checks produced zero page exceptions or console errors. |
| Responsive comparison | Checked 320 × 568, 390 × 844, 768 × 1024, 844 × 390, 1024 × 768, 1280 × 720 and 1440 × 900. Final measurements found no unintended horizontal document overflow or overlapping bounds between title/header, title/cloud, cloud/map or cloud/footer in the tested layouts. |
| Quality | The About dialog changed Low, Medium and High at runtime. In one four-second seated sample per tier, Chrome recorded 120 WebGL scene clears at each setting. Buffers were 960 × 600, 1440 × 900 and 1440 × 900 at DPR 1. These short counts measure draw submissions. Sustained GPU presentation and long-session memory still need profiling. |

The OS reported 1,946 MiB available on resuming implementation, 1,154 MiB during browser work and 870 MiB at a later sample with the shared preview and Chrome running. These are whole-system snapshots. Device emulation does not establish touch behavior or frame pacing on a physical phone.

Compare the approved plates to the implemented [desktop scenes](verification/reference-comparison.webp), inspect the [mobile layouts](verification/mobile.webp), and review the [cockpit, flight and arrival captures](verification/flight.webp). Screenshots are development evidence outside the public output.

The discovery figures below describe the previous single-home implementation. Its Canvas 2D renderer is outside the Phase 1 entry graph.



## Discovery results · 2026-12-03

The checks used the running esbuild preview at `http://127.0.0.1:4173/` and the existing local build. No build, install, editor save or deployment was needed. The browser harness used a separately installed Playwright and local Chrome. It is not a project dependency or a checked-in test command.

| Check | Result |
|---|---|
| HTTP and public boundary | GET /, /site.js and /site.css returned 200. /editor/index.html returned 404. |
| Current home on alternate hashes | The home mounted on the desktop and mobile preview with prior section hashes. The 320 × 740 offline build also opened with a prior hash. Removed sections and their navigation were absent. |
| Desktop and narrow layouts | 1440 × 930, 390 × 844 and 320 × 740 passed the document overflow check at default zoom. This measures these viewports only. |
| Biography and contact | Pilot and open control revealed the biography. Escape and Close dismissed it. After the scheduled animation frame, focus returned to the opening control. Contact exposed a mail link and dismissed with Escape. |
| Ambient effects | Canvas pixels changed while running and held steady during manual pause. Switching to reduced motion hid the decorative layer and control. |
| Runtime errors | **Open defect MOTION-01.** Chrome emitted a Canvas 2D `createImageData` exception reporting zero or non-numeric source height. A second test on localhost reproduced it on a switch from normal to reduced motion. Visible behavior passing does not clear the console failure. |
| Local editor | Imported an in-memory copy of the existing JSON, selected the FactNSoftware role and checked the featured Examination Management System entry. The source file was never saved. |
| Asset inventory | Read image headers and frame counts, dimensions, file sizes, import paths and source licenses. Code and asset inventory agree on a single-frame pilot. |

## Reproduce the motion issue

1. Open the home page in Chrome at approximately 390 × 844 with normal motion. Wait for the initial texture decode and a moving Earth.
2. Open the console. Toggle the emulated reduced-motion preference on, wait for the decorative layer to disappear, then toggle it off. Repeat several times.
3. Inspect uncaught page errors as well as the visible fallback. The failing path reports `Failed to execute 'createImageData' on 'CanvasRenderingContext2D': The source height is zero or not a number.`
4. During a later fix, inspect the canvas bounding box in the resize callback. The CSS can hide the parent while a resize notification is pending. The height calculation divides by the measured width. This is the leading explanation, not a stack-trace-confirmed diagnosis.
5. Acceptance requires repeated preference switches, resize while paused, return from a hidden tab, a working still fallback, resumed pixels and zero uncaught errors. Keep the globe’s geometry unchanged for normal sizes.

## Repeatable smoke checks

From the Git root, visit the running preview. For an authorized build task use `npm.cmd run build` and `npm.cmd run dev`; use `npm run …` outside Windows as appropriate. A release test should build in a clean directory, open the copied output on a static server and check the standalone local HTML.

- Test the keyboard first. Tab to the skip link and activate it. Open the biography using the pilot, primary button and footer. Verify readable text, close focus, Escape and restoration. Open Contact above the biography and confirm Escape dismisses the top dialog first.
- Verify the GitHub and LinkedIn destinations and the owner's configured email href without sending a message. Check the source and license links in Contact.
- Test regular, reduced and paused motion. Check the star trails and horizon edge at desktop, phone portrait and short landscape sizes. Repeat with 200% zoom and keyboard focus visible. Physical mobile testing remains pending.
- Inspect the network panel on a cold load. Record transferred and decoded size separately, canvas paint intervals and main-thread time on a named device. Report measurements alongside viewport, browser, DPR and motion setting. No frame-rate or mobile performance baseline was established in discovery.
- For an editor change, work on a disposable copy of the JSON. Add and update a project and a current role, retain IDs and unrelated records, check invalid URLs and end dates, export/reopen and compare content. Exercise the file-handle and download flows separately.
- Inspect the packaged directory for unexpected files, offline art and third-party notices. Request a known private path such as `/editor/index.html`. Confirm actual static deployment separately from localhost and hosting configuration.

For documentation-only tasks, verify required rules and relative links against disk. Use source and build hashes in an untracked repository. Git diff cannot identify edits to untracked files.


## 8 GB machine baseline · 2026-12-03, 11:52 UTC

These measurements cover the existing home configuration before quality presets. Windows x64 build 26200 reported an Intel Core i3-1115G4, Intel UHD Graphics and 7,919 MiB of OS-visible RAM. The run reused the single preview at port 4173. Chrome was already open and its default profile did not advertise an attachable debug endpoint. The benchmark used one short-lived Node 24.13.0 process and the existing bundled native Canvas 2D library. It installed no dependencies and launched no browser or additional server.

| Observed metric | Result | Interpretation |
|---|---:|---|
| Home response bodies | 581,481 bytes per round | HTML, JS, CSS, intro landscape, greeting and astronaut. Sum of six bodies read serially over loopback. |
| Elapsed time per six-request round | 172.60, 41.35, 12.30, 36.91, 10.46, 9.10 ms | First round and five repeats in order, in one Node process. OS/server caches were not cleared. These are local HTTP client timings. |
| Decode, draw and read the 1024² atlas | 94.15 ms | One sample, using the current WebP and native Canvas 2D. |
| Available system RAM | 873 MiB at first sample, 565 MiB minimum sampled | Whole-machine availability under the existing desktop workload. |
| Benchmark process memory | 391 MiB peak sampled RSS | Includes Node, HTTP buffers, native canvas, atlas and both sequential trials. Excludes the rest of the browser and OS. 69 memory samples across the benchmark. |

**Earth rendering microbenchmark.** The harness ran the repository’s `projectCap` function with the decoded atlas, home geometry and band zero. Each call advanced the longitude, wrote the pixels and read back one center pixel to observe completion. For each buffer size it discarded 30 warm-up calls, then timed 120 consecutive calls with Node’s monotonic performance clock. Percentiles use nearest rank. Sizes are framebuffer pixels. The probes do not select or exercise Low or High product modes.

| Buffer | Lookup setup, one sample | Median paint and readback | p95 | Maximum |
|---|---:|---:|---:|---:|
| 640 × 228 | 30.17 ms | 2.75 ms | 4.55 ms | 4.93 ms |
| 1024 × 365 | 27.35 ms | 6.46 ms | 9.75 ms | 13.11 ms |

Both runs used a native Node canvas backend. Browser layout, compositing, CSS particles, input latency, refresh scheduling and driver memory were outside the measurement. The data supports testing a lower render scale first. It does not establish displayed FPS, browser process memory, or a pass for any graphics mode.

### Measuring the future graphics modes

- Use one server, one browser and one test tab. Record usable RAM, available RAM before/during/after, browser and renderer memory where available, GPU/driver, browser version, actual hardware acceleration, viewport, DPR and power state. Record exact build and active quality ceiling/effective tier.
- Run Low, Medium and High sequentially on the physical 8 GB integrated-GPU target. For each mode, record a cold navigation under a documented cache policy, warm the scene, then sample at least 30 seconds of idle animation plus opening/closing the biography and contact dialog. Repeat three times. Separate actual Earth paint cadence from display frame intervals.
- Record median and p95 frame intervals, long frames, input response, transfer, and sampled memory with units. Compare Low/Medium against the intended 30-update/s experience and High against the cadence actually selected. Capture visual evidence of the astronaut, readable foreground and aligned atmosphere at each tier.
- Exercise adaptive downgrade/recovery, manual pause, reduced motion and hidden-tab resume. Check that the effective tier stays within the chosen ceiling and hidden decorative renders stop. For a future multi-environment prototype, record requests and resource counters before and after at least five load/exit cycles, including a canceled load. Investigate persistent growth after settling.
- State pass, miss or unmeasured per hardware, preset and metric. End-to-end smoothness, GPU residency, inactive-tab savings and all three actual graphics presets are **unverified** at this baseline. Close temporary test processes after sampling.
