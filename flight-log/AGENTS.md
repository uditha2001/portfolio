# Working on Terralis

The visitor app lives in `flight-log/`. Use the current [vision](docs/VISION.md), [storyboard](docs/STORYBOARD.md), [visual specifications](docs/DESIGN_SYSTEM.md) and [architecture](docs/ARCHITECTURE.md). The holographic portfolio supersedes the earlier illustrated journey.

- Inspect staged, unstaged and untracked work. Preserve owner changes and all original assets in `asserts/` and `public/`.
- Use the profile, skills, experience, links and project records in `src/content.json`. The local editor stays outside the visitor build.
- Keep the homepage readable at first paint. Use one persistent on-demand WebGL context, the original articulated astronaut, a wrist-mounted tablet and five section-name planets. Render section content in semantic HTML.
- Keep the sky independent of the stage. Reuse the static starfield, nebula and two CSS sprite elements. Verify that a settled foreground submits zero WebGL frames while a sprite crosses the screen.
- Preserve vertex-based ground contact, seated interaction, hash navigation, keyboard focus, OS reduced motion, the motion control and the model-derived HTML fallback.
- Keep the production output allowlist narrow. Changes to shipping model clips must match the actor and build-time packer. Preserve attribution and third-party notices.
- Use one loopback preview on port 4173 and one browser on the 8 GB machine. Run demanding checks sequentially. When delegating independent work, use at most two concurrent contributors and record exclusive paths and handoffs in [tasks](docs/TASKS.md).
- Run `npm.cmd run build` and `npm.cmd test`. See [testing](docs/TESTING.md) for production measurements and verification boundaries. Update affected contracts, decisions, progress and test evidence after changes.
