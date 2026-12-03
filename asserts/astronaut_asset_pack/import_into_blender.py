"""Run inside Blender, not ordinary Python. Not executed in the build environment."""
import bpy
from pathlib import Path
folder = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(folder / 'astronaut.glb'))
bpy.context.scene.render.fps = 30
bpy.ops.wm.save_as_mainfile(filepath=str(folder / 'astronaut.blend'))
