# Verification guide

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
