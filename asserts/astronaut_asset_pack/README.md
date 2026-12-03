# Portfolio astronaut — animated GLB prototype

Original procedural low-poly character based on the supplied portfolio screenshot (white suit, oversized plum visor, lavender joints, cyan accents). No external textures or models. The character is exported directly as glTF 2.0 binary, not authored or tested in Blender. It uses a hierarchy of articulated rigid body parts rather than a skinned mesh/armature. The model is Y-up, faces +Z, and has a standing height of approximately 2.5 scene units.

## Files
- `astronaut.glb`: ready-to-load animated model; 408,272 bytes, 16,748 triangles, 10 materials, 12 clips.
- `astronaut_preview.png`: still pose contact sheet.
- `astronaut_animation.gif`: software-rendered motion preview; not a browser render.
- `create_astronaut.py`: generation source (Python, numpy, scipy, trimesh).
- `import_into_blender.py`: optional Blender import/save script, not executed here.

## Animation clips
SitIdle, SitWave, TalkGesture, StandUp, Idle, Wave, Walk, Jump, BoardShip, PilotIdle, ExitShip, Celebrate.

The loop clips are SitIdle, Idle, Walk and PilotIdle. Play other clips once (TalkGesture can also loop if desired). Walk is in place. BoardShip and ExitShip are approximate poses, not fitted to an actual ship. Control world position on an external parent group, since the animation channels include the model root's vertical position. Tune the seated placement against the Earth surface and ship seat. Use short crossfades and avoid replaying the greeting on every render.

## Integration prompt for Codex

Read AGENTS.md, docs/VISION.md and docs/STORYBOARD.md. Inspect the current renderer before changing code. Integrate public/models/astronaut.glb as a replacement for the existing astronaut only if it can be done without compromising the visual style or performance. Load using the existing glTF-capable renderer, or Three.js GLTFLoader and AnimationMixer if appropriate. Preserve the existing Earth, background and site UI. Play SitIdle on first entry, followed by SitWave and dialogue. Use TalkGesture for dialogue, and on Yes play StandUp, walk in place while moving the outer group toward the ship, BoardShip, then PilotIdle. Fit the ship entrance and seat coordinates to the actual model. Make world movement independent of the animated GLB root. Keep one render loop and one character instance, support reduced motion and retain a static fallback. Verify clip names, scale, orientation, lighting, scene placement, transitions, mobile layout and actual resource consumption. Update the project documentation and report what was tested. Do not redesign the other planetary pages yet.

## Optional Blender editing
If Blender becomes available, run `blender -b -t 2 --python import_into_blender.py` in this folder (or open Blender and import the GLB). The script imports the GLB and saves an editable Blender file with animated object hierarchy. It has not been tested in Blender here.

## Validation and limitations
The GLB was parsed, loaded as a scene using trimesh, and its animation keyframes were sampled for the supplied CPU-rendered previews. No browser/Three.js runtime or Blender testing was performed. This is a prototype, not a professionally hand-rigged production character. BoardShip and ExitShip must be aligned with the eventual ship, and the actual website performance and art-style match need to be tested on the user's hardware.
