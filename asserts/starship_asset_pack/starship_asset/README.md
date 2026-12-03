# Portfolio starship — animated GLB prototype

Original procedural white/lavender cartoon spacecraft with twin cyan ion engines, opening transparent plum cockpit, pilot seat and retractable landing gear. Based on the approved galaxy navigation reference. No external models/textures. Exported directly to GLB; not Blender-authored.

## Model
- Y-up, forward +Z, ground at y≈0, model units match astronaut.glb.
- 6,120 triangles; 8 animation clips; approximately 152 KiB.
- Default: landed, canopy closed, exhaust hidden.
- `Pilot_Anchor` (0,1.24,-0.30): attach astronaut's external parent group here with identity orientation and unit scale, then play PilotIdle. Use visual tests to adjust the position for final clearance.
- `Boarding_Anchor`, `Cockpit_Entry`, `Dialogue_Anchor`, `Ground_Anchor`: named empty transforms for coordination. Boarding path and dialogue projection require app logic.

## Animation clips
OpenCockpit (0.8s), CloseCockpit (0.8s), RetractGear (0.75s), DeployGear (0.75s), EngineStart (0.8s), Cruise (0.6s, loop), EngineStop (0.7s), Boost (1.1s).
Use LoopOnce and clampWhenFinished for one-shot clips; Cruise loops. Keep final poses when switching clips. Cockpit, gear and engine animations use separate transform tracks and can be controlled independently. Stop/fade previous actions affecting the same property before starting the next. Animate arrival, takeoff, direction and flight path on a separate world-space parent group, not through the model's clips. Engine effects are scale-animated emissive meshes, not particles. The astronaut is a separate GLB and is not bundled inside the ship model.

## Codex integration
Place starship.glb and astronaut.glb in public/models/. Load with existing glTF renderer or Three.js GLTFLoader. Run one shared renderer, not separate canvases for each object. Use the supplied mockups as visual specifications; use the GIF only as a preview. On Yes, animate ship approach/landing, open canopy, play StandUp and Walk on astronaut, move astronaut's outer group along Boarding_Anchor and Cockpit_Entry, play BoardShip, attach to Pilot_Anchor preserving visual continuity, crossfade to PilotIdle, close canopy, start engines, retract gear and move ship upward. On landing, reverse the sequence using DeployGear, EngineStop, OpenCockpit and ExitShip. Use Dialogue_Anchor to project the white thought bubble position. For the simple rocket loading screen use a lightweight image/CSS animation, not another WebGL renderer. Validate character clearance, transforms, visibility, material transparency, animation sequencing, responsive layout and performance locally. Preserve existing project requirements and update documentation.

## Validation and limits
GLB structure, clip data and geometry checked programmatically; preview generated with a CPU rasterizer using sampled clips and the existing astronaut model. The preview approximates transparency and lighting. Not tested in Blender or the actual browser/site. Cockpit sizing is approximate; boarding path, fit, retracted gear clipping and final art-style match require local adjustment. Arrival/flight are deliberately not baked animations. This is a lightweight functional prototype, not a hand-modeled production asset.

## Regeneration
`python create_starship.py` (numpy, scipy, trimesh). `python preview.py` (also Pillow, numba; optionally reads ../astronaut_asset/astronaut.glb). No Blender required. Optional Blender import script is provided but untested.
